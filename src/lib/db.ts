import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import type {
  AnalyticsData,
  ApiErrorEnvelope,
  DatabaseSchema,
  FunnelStepKey,
  TrackedPagePath,
} from "@/types/roofera";

const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_PATH = path.resolve(DATA_DIR, "db.json");

export const MAX_RECENT_EVENTS = 50;

export const TRACKED_PAGE_PATHS: readonly TrackedPagePath[] = [
  "/",
  "/select",
  "/contact",
  "/admin",
] as const;

export const FUNNEL_STEP_KEYS: readonly FunnelStepKey[] = [
  "step1",
  "step2",
  "step3",
  "step4",
  "step5",
  "step6",
  "submitted",
] as const;

const TRACKED_PAGE_SET = new Set<string>(TRACKED_PAGE_PATHS);
const FUNNEL_STEP_SET = new Set<string>(FUNNEL_STEP_KEYS);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function apiErrorResponse(err: unknown): NextResponse<ApiErrorEnvelope> {
  if (err instanceof ApiError) {
    return NextResponse.json<ApiErrorEnvelope>(
      {
        error: {
          code: err.code,
          message: err.message,
        },
      },
      { status: err.status }
    );
  }

  return NextResponse.json<ApiErrorEnvelope>(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected server error occurred.",
      },
    },
    { status: 500 }
  );
}

export async function parseJsonObject(
  request: Request
): Promise<Record<string, unknown>> {
  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ApiError(
      400,
      "INVALID_BODY",
      "Request body must be a JSON object."
    );
  }

  return parsed as Record<string, unknown>;
}

export function assertNonEmptyString(
  value: unknown,
  fieldName: string,
  maxLength = 300
): string {
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      `${fieldName} is required and must be a string.`
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      `${fieldName} cannot be empty.`
    );
  }
  if (trimmed.length > maxLength) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      `${fieldName} must be at most ${maxLength} characters.`
    );
  }
  return trimmed;
}

export function assertEmailString(value: unknown, fieldName: string): string {
  const email = assertNonEmptyString(value, fieldName, 254);
  if (!EMAIL_REGEX.test(email)) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      `${fieldName} must be a valid email address.`
    );
  }
  return email;
}

export function assertSafeAvatarUrl(value: unknown): string {
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value !== "string") {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "avatarUrl must be a string."
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return "";
  }
  if (trimmed.length > 1000) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "avatarUrl must be at most 1000 characters."
    );
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    // fall through to validation error
  }
  throw new ApiError(
    400,
    "VALIDATION_ERROR",
    "avatarUrl must be an http(s) URL or relative path."
  );
}

export function isTrackedPagePath(value: string): value is TrackedPagePath {
  return TRACKED_PAGE_SET.has(value);
}

export function isFunnelStepKey(value: string): value is FunnelStepKey {
  return FUNNEL_STEP_SET.has(value);
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function assertStrictDbPath(targetPath: string): void {
  const resolved = path.resolve(targetPath);
  const expectedPrefix = DATA_DIR.endsWith(path.sep)
    ? DATA_DIR
    : `${DATA_DIR}${path.sep}`;

  if (!resolved.startsWith(expectedPrefix)) {
    throw new ApiError(
      500,
      "STORAGE_PATH_ERROR",
      "Storage operation rejected outside data directory."
    );
  }
}

function defaultAnalytics(): AnalyticsData {
  return {
    pageViews: {
      "/": 0,
      "/select": 0,
      "/contact": 0,
      "/admin": 0,
    },
    funnelSteps: {
      step1: 0,
      step2: 0,
      step3: 0,
      step4: 0,
      step5: 0,
      step6: 0,
      submitted: 0,
    },
    recentEvents: [],
  };
}

function normalizeDatabase(raw: unknown): DatabaseSchema {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ApiError(500, "DB_CORRUPT", "Database format is invalid.");
  }

  const obj = raw as Partial<DatabaseSchema>;
  const defaults = defaultAnalytics();

  const pageViews = {
    "/": Number(obj.analytics?.pageViews?.["/"] ?? defaults.pageViews["/"]),
    "/select": Number(
      obj.analytics?.pageViews?.["/select"] ?? defaults.pageViews["/select"]
    ),
    "/contact": Number(
      obj.analytics?.pageViews?.["/contact"] ?? defaults.pageViews["/contact"]
    ),
    "/admin": Number(
      obj.analytics?.pageViews?.["/admin"] ?? defaults.pageViews["/admin"]
    ),
  };

  const funnelSteps = {
    step1: Number(obj.analytics?.funnelSteps?.step1 ?? 0),
    step2: Number(obj.analytics?.funnelSteps?.step2 ?? 0),
    step3: Number(obj.analytics?.funnelSteps?.step3 ?? 0),
    step4: Number(obj.analytics?.funnelSteps?.step4 ?? 0),
    step5: Number(obj.analytics?.funnelSteps?.step5 ?? 0),
    step6: Number(obj.analytics?.funnelSteps?.step6 ?? 0),
    submitted: Number(obj.analytics?.funnelSteps?.submitted ?? 0),
  };

  const recentEvents = Array.isArray(obj.analytics?.recentEvents)
    ? obj.analytics.recentEvents.slice(-MAX_RECENT_EVENTS)
    : [];

  return {
    leads: Array.isArray(obj.leads) ? obj.leads : [],
    contacts: Array.isArray(obj.contacts) ? obj.contacts : [],
    analytics: {
      pageViews,
      funnelSteps,
      recentEvents,
    },
  };
}

type GlobalWithDbQueue = typeof globalThis & {
  __rooferaDbQueue?: Promise<unknown>;
};

function getQueue(): Promise<unknown> {
  const g = globalThis as GlobalWithDbQueue;
  if (!g.__rooferaDbQueue) {
    g.__rooferaDbQueue = Promise.resolve();
  }
  return g.__rooferaDbQueue;
}

function setQueue(next: Promise<unknown>): void {
  const g = globalThis as GlobalWithDbQueue;
  g.__rooferaDbQueue = next;
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const previous = getQueue();
  const current = previous.then(task, task);
  setQueue(current.then(() => undefined, () => undefined));
  return current;
}

async function readDbUnsafe(): Promise<DatabaseSchema> {
  assertStrictDbPath(DB_PATH);
  let content: string;
  try {
    content = await fs.readFile(DB_PATH, "utf-8");
  } catch {
    throw new ApiError(500, "DB_READ_ERROR", "Unable to read database file.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new ApiError(500, "DB_PARSE_ERROR", "Database file contains invalid JSON.");
  }

  return normalizeDatabase(parsed);
}

async function renameWithRetry(src: string, dest: string): Promise<void> {
  const maxAttempts = 4;
  let lastErr: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await fs.rename(src, dest);
      return;
    } catch (err) {
      lastErr = err;
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if ((code === "EPERM" || code === "EBUSY") && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 20));
        continue;
      }
      throw err;
    }
  }

  throw lastErr;
}

async function writeDbAtomicUnsafe(data: DatabaseSchema): Promise<void> {
  assertStrictDbPath(DB_PATH);
  const tmpFile = path.resolve(
    DATA_DIR,
    `db.json.${crypto.randomUUID()}.tmp`
  );
  assertStrictDbPath(tmpFile);

  const payload = `${JSON.stringify(data, null, 2)}\n`;

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(tmpFile, payload, { encoding: "utf-8", flag: "wx" });
    await renameWithRetry(tmpFile, DB_PATH);
  } catch (err) {
    try {
      await fs.unlink(tmpFile);
    } catch {
      // ignore temp cleanup failure
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(500, "DB_WRITE_ERROR", "Unable to persist database changes.");
  }
}

export function readDb(): Promise<DatabaseSchema> {
  return enqueue(() => readDbUnsafe());
}

export function mutateDb<T>(
  mutator: (db: DatabaseSchema) => T | Promise<T>
): Promise<T> {
  return enqueue(async () => {
    const db = await readDbUnsafe();
    const result = await mutator(db);
    db.analytics.recentEvents = db.analytics.recentEvents.slice(
      -MAX_RECENT_EVENTS
    );
    await writeDbAtomicUnsafe(db);
    return result;
  });
}
