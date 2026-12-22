import { NextResponse } from "next/server";
import {
  ApiError,
  apiErrorResponse,
  assertEmailString,
  assertNonEmptyString,
  assertSafeAvatarUrl,
  generateId,
  mutateDb,
  parseJsonObject,
  readDb,
} from "@/lib/db";
import type { ContactMember } from "@/types/roofera";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json<{ contacts: ContactMember[] }>(
      { contacts: db.contacts },
      { status: 200 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonObject(request);

    const name = assertNonEmptyString(body.name, "name", 150);
    const role = assertNonEmptyString(body.role, "role", 250);
    const department = assertNonEmptyString(body.department, "department", 150);
    const phone = assertNonEmptyString(body.phone, "phone", 60);
    const whatsapp = assertNonEmptyString(body.whatsapp, "whatsapp", 60);
    const email = assertEmailString(body.email, "email");
    const avatarUrl = assertSafeAvatarUrl(body.avatarUrl);

    let isHQ = false;
    if (body.isHQ !== undefined) {
      if (typeof body.isHQ !== "boolean") {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          "isHQ must be a boolean when provided."
        );
      }
      isHQ = body.isHQ;
    }

    const newContact: ContactMember = {
      id: generateId("contact"),
      name,
      role,
      department,
      phone,
      whatsapp,
      email,
      avatarUrl,
      isHQ,
    };

    const created = await mutateDb((db) => {
      db.contacts.push(newContact);
      return newContact;
    });

    return NextResponse.json<{ contact: ContactMember }>(
      { contact: created },
      { status: 201 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
