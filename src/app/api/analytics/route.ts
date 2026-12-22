import { NextResponse } from "next/server";
import {
  ApiError,
  apiErrorResponse,
  assertNonEmptyString,
  FUNNEL_STEP_KEYS,
  generateId,
  isFunnelStepKey,
  isTrackedPagePath,
  mutateDb,
  parseJsonObject,
  readDb,
  TRACKED_PAGE_PATHS,
} from "@/lib/db";
import type { AnalyticsData } from "@/types/roofera";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json<{ analytics: AnalyticsData }>(
      { analytics: db.analytics },
      { status: 200 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonObject(request);
    const type = assertNonEmptyString(body.type, "type", 40);
    const target = assertNonEmptyString(body.target, "target", 60);

    if (type !== "page_view" && type !== "funnel_step") {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        'type must be either "page_view" or "funnel_step".'
      );
    }

    if (type === "page_view" && !isTrackedPagePath(target)) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        `target for page_view must be one of: ${TRACKED_PAGE_PATHS.join(", ")}.`
      );
    }

    if (type === "funnel_step" && !isFunnelStepKey(target)) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        `target for funnel_step must be one of: ${FUNNEL_STEP_KEYS.join(", ")}.`
      );
    }

    const updatedAnalytics = await mutateDb((db) => {
      if (type === "page_view" && isTrackedPagePath(target)) {
        db.analytics.pageViews[target] += 1;
      } else if (type === "funnel_step" && isFunnelStepKey(target)) {
        db.analytics.funnelSteps[target] += 1;
      }

      db.analytics.recentEvents.push({
        id: generateId("evt"),
        type,
        target,
        timestamp: new Date().toISOString(),
      });

      return db.analytics;
    });

    return NextResponse.json<{ analytics: AnalyticsData }>(
      { analytics: updatedAnalytics },
      { status: 200 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
