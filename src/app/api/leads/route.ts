import { NextResponse } from "next/server";
import {
  ApiError,
  apiErrorResponse,
  assertEmailString,
  assertNonEmptyString,
  generateId,
  mutateDb,
  parseJsonObject,
  readDb,
} from "@/lib/db";
import type {
  LeadAttachment,
  LeadCustomer,
  LeadRequest,
  LeadSpecs,
} from "@/types/roofera";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseOptionalString(
  value: unknown,
  fieldName: string,
  maxLength = 300
): string {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      `${fieldName} must be a string.`
    );
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      `${fieldName} must be at most ${maxLength} characters.`
    );
  }
  return trimmed;
}

function validateSpecs(raw: unknown): LeadSpecs {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "specs is required and must be an object."
    );
  }

  const obj = raw as Record<string, unknown>;
  const roofingSystem = assertNonEmptyString(
    obj.roofingSystem,
    "specs.roofingSystem"
  );
  const coating = assertNonEmptyString(obj.coating, "specs.coating");
  const insulation = parseOptionalString(obj.insulation, "specs.insulation");
  const linearDeck = parseOptionalString(obj.linearDeck, "specs.linearDeck");
  const foam = parseOptionalString(obj.foam, "specs.foam");

  let cappingFlashing: string | null = null;
  if (obj.cappingFlashing !== undefined && obj.cappingFlashing !== null) {
    const parsed = parseOptionalString(
      obj.cappingFlashing,
      "specs.cappingFlashing"
    );
    cappingFlashing = parsed.length > 0 ? parsed : null;
  }

  const specs: LeadSpecs = {
    roofingSystem,
    insulation,
    linearDeck,
    cappingFlashing,
    foam,
    coating,
  };

  if (obj.category !== undefined && obj.category !== null) {
    const category = parseOptionalString(obj.category, "specs.category");
    if (category.length > 0) {
      specs.category = category;
    }
  }

  return specs;
}

function validateAttachment(raw: unknown): LeadAttachment | null {
  if (raw === undefined || raw === null) {
    return null;
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "attachment must be an object or null."
    );
  }

  const obj = raw as Record<string, unknown>;
  const name = assertNonEmptyString(obj.name, "attachment.name", 260);
  if (
    typeof obj.size !== "number" ||
    !Number.isFinite(obj.size) ||
    obj.size < 0
  ) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "attachment.size must be a non-negative number."
    );
  }
  const type = parseOptionalString(obj.type, "attachment.type", 150);

  return {
    name,
    size: obj.size,
    type,
  };
}

function validateCustomer(raw: unknown): LeadCustomer {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "customer is required and must be an object."
    );
  }

  const obj = raw as Record<string, unknown>;
  return {
    name: assertNonEmptyString(obj.name, "customer.name", 150),
    company: assertNonEmptyString(obj.company, "customer.company", 200),
    phone: assertNonEmptyString(obj.phone, "customer.phone", 60),
    email: assertEmailString(obj.email, "customer.email"),
    location: assertNonEmptyString(obj.location, "customer.location", 250),
    quotationDeadline: assertNonEmptyString(
      obj.quotationDeadline,
      "customer.quotationDeadline",
      60
    ),
  };
}

export async function GET() {
  try {
    const db = await readDb();
    const leads = [...db.leads].sort((a, b) => {
      const timeB = Date.parse(b.createdAt);
      const timeA = Date.parse(a.createdAt);
      if (Number.isNaN(timeA) || Number.isNaN(timeB)) {
        return 0;
      }
      return timeB - timeA;
    });

    return NextResponse.json<{ leads: LeadRequest[] }>({ leads }, { status: 200 });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonObject(request);
    const specs = validateSpecs(body.specs);
    const attachment = validateAttachment(body.attachment);
    const customer = validateCustomer(body.customer);

    const now = new Date().toISOString();
    const newLead: LeadRequest = {
      id: generateId("lead"),
      createdAt: now,
      status: "pending",
      claimedBy: null,
      claimedAt: null,
      specs,
      attachment,
      customer,
    };

    const created = await mutateDb((db) => {
      db.leads.unshift(newLead);
      db.analytics.funnelSteps.submitted += 1;
      db.analytics.recentEvents.push({
        id: generateId("evt"),
        type: "funnel_step",
        target: "submitted",
        timestamp: now,
      });
      return newLead;
    });

    return NextResponse.json<{ lead: LeadRequest }>(
      { lead: created },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
