import { NextResponse } from "next/server";
import {
  ApiError,
  apiErrorResponse,
  assertEmailString,
  assertNonEmptyString,
  assertSafeAvatarUrl,
  mutateDb,
  parseJsonObject,
} from "@/lib/db";
import type { ContactMember } from "@/types/roofera";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const contactId = assertNonEmptyString(id, "id", 120);
    const body = await parseJsonObject(request);

    const updates: Partial<Omit<ContactMember, "id">> = {};

    if ("name" in body) {
      updates.name = assertNonEmptyString(body.name, "name", 150);
    }
    if ("role" in body) {
      updates.role = assertNonEmptyString(body.role, "role", 250);
    }
    if ("department" in body) {
      updates.department = assertNonEmptyString(
        body.department,
        "department",
        150
      );
    }
    if ("phone" in body) {
      updates.phone = assertNonEmptyString(body.phone, "phone", 60);
    }
    if ("whatsapp" in body) {
      updates.whatsapp = assertNonEmptyString(body.whatsapp, "whatsapp", 60);
    }
    if ("email" in body) {
      updates.email = assertEmailString(body.email, "email");
    }
    if ("avatarUrl" in body) {
      updates.avatarUrl = assertSafeAvatarUrl(body.avatarUrl);
    }
    if ("isHQ" in body) {
      if (typeof body.isHQ !== "boolean") {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          "isHQ must be a boolean."
        );
      }
      updates.isHQ = body.isHQ;
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "At least one updatable contact field must be provided."
      );
    }

    const updatedContact = await mutateDb((db) => {
      const index = db.contacts.findIndex((item) => item.id === contactId);
      if (index === -1) {
        throw new ApiError(404, "CONTACT_NOT_FOUND", "Contact not found.");
      }

      const merged: ContactMember = {
        ...db.contacts[index],
        ...updates,
        id: db.contacts[index].id,
      };
      db.contacts[index] = merged;
      return merged;
    });

    return NextResponse.json<{ contact: ContactMember }>(
      { contact: updatedContact },
      { status: 200 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const contactId = assertNonEmptyString(id, "id", 120);

    const deletedId = await mutateDb((db) => {
      const index = db.contacts.findIndex((item) => item.id === contactId);
      if (index === -1) {
        throw new ApiError(404, "CONTACT_NOT_FOUND", "Contact not found.");
      }
      db.contacts.splice(index, 1);
      return contactId;
    });

    return NextResponse.json<{ deletedId: string }>(
      { deletedId },
      { status: 200 }
    );
  } catch (err) {
    return apiErrorResponse(err);
  }
}
