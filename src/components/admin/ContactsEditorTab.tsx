"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Building2,
  User,
  RefreshCw,
  X,
} from "lucide-react";
import type { ContactMember, ApiErrorEnvelope } from "@/types/roofera";

interface ContactFormState {
  name: string;
  role: string;
  department: string;
  phone: string;
  whatsapp: string;
  email: string;
  avatarUrl: string;
  isHQ: boolean;
}

const EMPTY_FORM: ContactFormState = {
  name: "",
  role: "",
  department: "",
  phone: "",
  whatsapp: "",
  email: "",
  avatarUrl: "",
  isHQ: false,
};

const AVATAR_PRESETS = [
  {
    label: "Executive Male",
    url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
  },
  {
    label: "Engineer Female",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
  },
  {
    label: "Project Lead",
    url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
  },
  {
    label: "HQ Building",
    url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80",
  },
];

function AvatarPreview({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = (name || "RF")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  if (!src || failed) {
    return (
      <div className="h-14 w-14 shrink-0 rounded-xl bg-[#0F2447] text-[#F3D28B] font-extrabold text-base flex items-center justify-center border-2 border-[#C99B3B]/40">
        {initials || "RF"}
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={name || "Avatar preview"}
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-xl object-cover border-2 border-[#C99B3B]/40 bg-slate-100"
    />
  );
}

export function ContactsEditorTab() {
  const [contacts, setContacts] = useState<ContactMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ContactFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/contacts", { cache: "no-store" });
      const data = (await res.json()) as {
        contacts?: ContactMember[];
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok || !data.contacts) {
        setError(data.error?.message || "Failed to load contact directory.");
        return;
      }
      setContacts(data.contacts);
    } catch {
      setError("Network error while fetching contacts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  const startEdit = (contact: ContactMember) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name,
      role: contact.role,
      department: contact.department,
      phone: contact.phone,
      whatsapp: contact.whatsapp,
      email: contact.email,
      avatarUrl: contact.avatarUrl,
      isHQ: Boolean(contact.isHQ),
    });
    setFeedback(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;

    if (!form.name.trim() || !form.role.trim() || !form.email.trim()) {
      setFeedback({
        type: "error",
        text: "Name, Role/Address, and Email are required.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        department: form.department.trim() || "General",
        phone: form.phone.trim(),
        whatsapp: form.whatsapp.trim() || form.phone.replace(/\D/g, ""),
        email: form.email.trim(),
        avatarUrl: form.avatarUrl.trim(),
        isHQ: form.isHQ,
      };

      const url = editingId
        ? `/api/contacts/${encodeURIComponent(editingId)}`
        : "/api/contacts";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        contact?: ContactMember;
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok || !data.contact) {
        setFeedback({
          type: "error",
          text: data.error?.message || "Unable to save contact.",
        });
        return;
      }

      const saved = data.contact;
      if (editingId) {
        setContacts((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
        setFeedback({
          type: "success",
          text: `Updated "${saved.name}". Live changes are immediately visible on /contact.`,
        });
      } else {
        setContacts((prev) => [...prev, saved]);
        setFeedback({
          type: "success",
          text: `Added "${saved.name}" to the live directory.`,
        });
      }
      resetForm();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving contact.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    setDeletingId(id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/contacts/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        deletedId?: string;
      } & Partial<ApiErrorEnvelope>;

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error?.message || "Failed to delete contact.",
        });
        return;
      }

      setContacts((prev) => prev.filter((c) => c.id !== id));
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        text: "Contact removed from directory and persisted to db.json.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting contact.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#0F2447]">
            Dynamic Contact Directory Editor
          </h2>
          <p className="text-xs text-slate-500">
            Add, edit, or delete Roofera HQ &amp; team members — updates sync
            instantly to the public Contact Us page.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadContacts}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0F2447] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2447] px-4 py-2 text-xs font-bold text-white hover:bg-[#1B3663]"
          >
            <span>Preview /contact</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#C99B3B]" />
          </Link>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="p-1 opacity-70 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Add / Edit Form with Live Avatar Preview */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="text-base font-extrabold text-[#0F2447] flex items-center gap-2">
              {editingId ? (
                <>
                  <Pencil className="h-4 w-4 text-[#C99B3B]" />
                  <span>Edit Contact</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-[#C99B3B]" />
                  <span>Add New Contact</span>
                </>
              )}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {/* Live Avatar Card Preview */}
          <div className="mt-4 rounded-xl border border-[#C99B3B]/40 bg-[#FBF5E6]/60 p-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500 mb-2.5">
              Live Card Preview
            </p>
            <div className="flex items-center gap-3.5">
              <AvatarPreview src={form.avatarUrl} name={form.name} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-extrabold text-[#0F2447]">
                    {form.name || "Contact Name"}
                  </span>
                  {form.isHQ && (
                    <span className="rounded bg-[#0F2447] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#F3D28B]">
                      HQ
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-slate-600">
                  {form.role || "Role or HQ Address"}
                </p>
                <p className="truncate font-mono text-[11px] text-slate-500">
                  {form.department || "Department"} &middot;{" "}
                  {form.phone || "01X-XXXX XXXX"}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Full Name / Office Title *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                placeholder="e.g. Daniel Tan"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F2447]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-role"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Role (or HQ Address) *
                </label>
                <input
                  id="contact-role"
                  type="text"
                  required
                  placeholder="e.g. Sales Engineer"
                  value={form.role}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, role: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F2447]"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-dept"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Department *
                </label>
                <input
                  id="contact-dept"
                  type="text"
                  required
                  placeholder="e.g. Commercial Sales"
                  value={form.department}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, department: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F2447]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Display Phone *
                </label>
                <input
                  id="contact-phone"
                  type="text"
                  required
                  placeholder="e.g. 012-345 6789"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F2447]"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-wa"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  WhatsApp Digits
                </label>
                <input
                  id="contact-wa"
                  type="text"
                  placeholder="e.g. 60123456789"
                  value={form.whatsapp}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, whatsapp: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-[#0F2447]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Email Address *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                placeholder="name@roofera.com.my"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F2447]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-avatar"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Avatar Image URL
              </label>
              <input
                id="contact-avatar"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={form.avatarUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, avatarUrl: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-[#0F2447]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, avatarUrl: preset.url }))
                    }
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600 hover:border-[#C99B3B] hover:text-[#0F2447] cursor-pointer"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-1 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isHQ}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isHQ: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 accent-[#0F2447]"
              />
              <span>Pin as Headquarters / Main Office Card</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2447] px-5 py-3 text-sm font-bold text-white hover:bg-[#1B3663] shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving to Directory...</span>
                </>
              ) : editingId ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[#C99B3B]" />
                  <span>Update Contact</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-[#C99B3B]" />
                  <span>Add Contact to Directory</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Existing Directory List */}
        <section className="lg:col-span-7 space-y-4">
          {loading && contacts.length === 0 && (
            <div className="space-y-3 animate-pulse" aria-busy="true">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-28 rounded-2xl bg-slate-200" />
              ))}
            </div>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-white p-6 text-center"
            >
              <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
              <p className="mt-2 text-sm text-slate-700">{error}</p>
              <button
                type="button"
                onClick={loadContacts}
                className="mt-3 rounded-xl bg-[#0F2447] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && contacts.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <User className="mx-auto h-9 w-9 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                No contacts in directory yet. Use the form on the left to add
                one.
              </p>
            </div>
          )}

          {!error && contacts.length > 0 && (
            <div className="space-y-3">
              {contacts.map((contact) => {
                const isEditingThis = editingId === contact.id;
                const isConfirmingDelete = confirmDeleteId === contact.id;
                return (
                  <article
                    key={contact.id}
                    className={`rounded-2xl border bg-white p-5 shadow-sm transition-all ${
                      isEditingThis
                        ? "border-[#C99B3B] ring-2 ring-[#C99B3B]/30"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <AvatarPreview
                          src={contact.avatarUrl}
                          name={contact.name}
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-extrabold text-[#0F2447] truncate">
                              {contact.name}
                            </h4>
                            {contact.isHQ && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F2447] px-2 py-0.5 text-[10px] font-bold text-[#F3D28B]">
                                <Building2 className="h-2.5 w-2.5" />
                                HQ
                              </span>
                            )}
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {contact.department}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                            {contact.role}
                          </p>
                          <p className="mt-1.5 font-mono text-[11px] text-slate-500 truncate">
                            {contact.phone} &middot; {contact.email}
                          </p>
                        </div>
                      </div>

                      {/* Edit / Delete Controls */}
                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === contact.id}
                              onClick={() => handleDelete(contact.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 cursor-pointer disabled:opacity-50"
                            >
                              {deletingId === contact.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                "Confirm Delete"
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(contact)}
                              aria-label={`Edit ${contact.name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-[#0F2447] hover:bg-slate-50 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(contact.id)}
                              aria-label={`Delete ${contact.name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
