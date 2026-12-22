import { NextResponse } from "next/server";
import {
  ApiError,
  apiErrorResponse,
  assertNonEmptyString,
  mutateDb,
  parseJsonObject,
} from "@/lib/db";
import type { LeadRequest } from "@/types/roofera";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const leadId = assertNonEmptyString(id, "id", 120);

    const body = await parseJsonObject(request);
    const agentName = assertNonEmptyString(body.agentName, "agentName", 150);

    let reassign = false;
    if (body.reassign !== undefined) {
      if (typeof body.reassign !== "boolean") {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          "reassign must be a boolean when provided."
        );
      }
      reassign = body.reassign;
    }

    const updatedLead = await mutateDb((db) => {
      const lead = db.leads.find((item) => item.id === leadId);
      if (!lead) {
        throw new ApiError(404, "LEAD_NOT_FOUND", "Lead not found.");
      }

      if (lead.status === "claimed" && !reassign) {
        throw new ApiError(
          409,
          "ALREADY_CLAIMED",
          `Lead has already been claimed by ${lead.claimedBy ?? "another agent"}.`
        );
      }

      lead.status = "claimed";
      lead.claimedBy = agentName;
      lead.claimedAt = new Date().toISOString();
      return { ...lead };
    });

    return NextResponse.json<{ lead: LeadRequest }>(
      { lead: updatedLead },
      { status: 200 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
