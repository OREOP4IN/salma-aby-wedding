import { NextRequest, NextResponse } from "next/server";
import { isValidGuestUuidParam, recordGuestRsvp } from "@/lib/sheets";

const MAX_BODY_BYTES = 8 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_MAX_KEYS = 2_000;
const ALLOWED_SESSIONS = new Set(["Both", "Akad Nikah", "Resepsi", "None"]);

const rateLimitStore = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  // Bounded eviction so attackers cannot exhaust memory with spoofed IPs
  if (rateLimitStore.size > RATE_LIMIT_MAX_KEYS) {
    for (const [ip, timestamps] of rateLimitStore.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) rateLimitStore.delete(ip);
      else rateLimitStore.set(ip, active);
    }
    if (rateLimitStore.size > RATE_LIMIT_MAX_KEYS) {
      rateLimitStore.clear();
    }
  }

  const recent = (rateLimitStore.get(key) || []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    rateLimitStore.set(key, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  rateLimitStore.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Non-browser / same-origin clients without Origin header

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      ""
    )
      .split(",")[0]
      ?.trim()
      .toLowerCase();

    if (requestHost && originHost === requestHost) return true;

    const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (configuredSite) {
      const configuredHost = new URL(configuredSite).host.toLowerCase();
      if (originHost === configuredHost) return true;
    }
  } catch {
    return false;
  }

  return false;
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json(
      { error: "Cross-origin RSVP requests are not allowed" },
      { status: 403 }
    );
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many RSVP requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  const contentLength = Number.parseInt(
    request.headers.get("content-length") || "0",
    10
  );
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload too large" },
      { status: 413 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload too large" },
        { status: 413 }
      );
    }
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid JSON object payload" },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON payload" },
      { status: 400 }
    );
  }

  try {
    const rawUuid =
      typeof body.uuid === "string" ? body.uuid.trim().slice(0, 128) : "";
    const uuid = rawUuid && isValidGuestUuidParam(rawUuid) ? rawUuid : "";
    const name =
      typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    const attendance =
      typeof body.attendance === "string" ? body.attendance : "";
    const rawPax = Number.parseInt(String(body.attendingPax ?? "0"), 10);
    const attendingPax =
      attendance === "Attending"
        ? Math.max(1, Math.min(10, Number.isFinite(rawPax) ? rawPax : 1))
        : 0;
    const rawSession =
      typeof body.attendingSession === "string"
        ? body.attendingSession.trim()
        : "None";
    const attendingSession = ALLOWED_SESSIONS.has(rawSession)
      ? rawSession
      : "None";
    const message =
      typeof body.message === "string" ? body.message.trim().slice(0, 500) : "";

    if (!name || (attendance !== "Attending" && attendance !== "Declined")) {
      return NextResponse.json(
        { error: "Invalid RSVP payload" },
        { status: 400 }
      );
    }

    const result = await recordGuestRsvp({
      uuid,
      name,
      attendance,
      attendingPax,
      attendingSession,
      message,
    });

    return NextResponse.json(
      {
        ok: true,
        ...result,
        receivedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[api/rsvp] Error saving RSVP:", err);
    return NextResponse.json(
      { error: "Unable to save RSVP to Google Sheets" },
      { status: 500 }
    );
  }
}
