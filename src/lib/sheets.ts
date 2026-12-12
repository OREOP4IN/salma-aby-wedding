import { GoogleAuth } from "google-auth-library";
import type { AttendanceStatus, GuestRecord, WishNote } from "./types";
import { parseInvitedSessions, WEDDING_CONFIG } from "./weddingConfig";

const SHEETS_API_BASE = "https://sheets.googleapis.com/v4/spreadsheets";
const DEFAULT_SHEET_TAB = "Guest List Master";
const CACHE_TTL_MS = 60_000;

const ALLOWED_SESSIONS = new Set(["Both", "Akad Nikah", "Resepsi", "None"]);
const SUSPICIOUS_PATH_RE =
  /(^\.|\/|\.\.|\\|\.(php|env|ico|txt|xml|json|map|js|css|html|aspx|jsp|cgi|sql|bak|zip|tar|gz)$)/i;

const RSVP_HEADERS = [
  "RSVP Status",
  "Attending Pax",
  "Attending Session",
  "Message",
  "RSVP Updated At",
] as const;

interface IndexedSheetRow {
  rowNumber: number; // 1-based row index in Google Sheets
  guest: GuestRecord;
}

interface SheetCache {
  fetchedAt: number;
  headers: string[];
  rows: IndexedSheetRow[];
  source: "sheets-api" | "public-csv" | "fallback";
}

let cache: SheetCache | null = null;

function getSheetId(): string {
  return (process.env.GOOGLE_SHEET_ID || "").trim();
}

function getSheetTab(): string {
  return (process.env.GOOGLE_SHEET_TAB || DEFAULT_SHEET_TAB)
    .replace(/^["']|["']$/g, "")
    .trim();
}

/**
 * Prevents Spreadsheet / CSV formula injection (CWE-1236) when values are
 * written to Google Sheets or later exported to Excel/CSV.
 */
export function sanitizeSheetCell(value: string, maxLength: number): string {
  const cleaned = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, maxLength);

  if (!cleaned) return "";
  if (/^[=+\-@\t\r]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

export function isValidGuestUuidParam(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 128) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  if (SUSPICIOUS_PATH_RE.test(trimmed)) return false;
  return true;
}

function normalizeUuid(value: string): string {
  try {
    return decodeURIComponent(value).trim().toLowerCase();
  } catch {
    return value.trim().toLowerCase();
  }
}

function colIndexToLetter(index: number): string {
  let n = index;
  let result = "";
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

function parseServiceAccountCredentials(): Record<string, unknown> | undefined {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return undefined;
  try {
    const jsonText = raw.startsWith("{")
      ? raw
      : Buffer.from(raw, "base64").toString("utf8");
    return JSON.parse(jsonText) as Record<string, unknown>;
  } catch (err) {
    console.error("[sheets] Failed to parse GOOGLE_SERVICE_ACCOUNT_JSON:", err);
    return undefined;
  }
}

async function getAccessToken(): Promise<string | null> {
  try {
    const credentials = parseServiceAccountCredentials();
    const auth = new GoogleAuth({
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      ...(credentials ? { credentials } : {}),
    });
    const client = await auth.getClient();
    const tokenResponse = await client.getAccessToken();
    return tokenResponse?.token || null;
  } catch {
    return null;
  }
}

/**
 * RFC-4180 compliant CSV parser that properly supports quoted multi-line fields
 * (e.g. guest wishes containing line breaks).
 */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(current);
      current = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(current);
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
      current = "";
    } else {
      current += ch;
    }
  }

  if (current.length > 0 || row.length > 0) {
    row.push(current);
    if (row.some((cell) => cell.trim().length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

function parseRowsToIndex(rawRows: string[][]): {
  headers: string[];
  rows: IndexedSheetRow[];
} {
  if (rawRows.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = rawRows[0].map((h) => String(h || "").trim());
  const findCol = (names: string[], fallbackIndex?: number): number => {
    const lowerHeaders = headers.map((h) => h.toLowerCase());
    for (const name of names) {
      const idx = lowerHeaders.indexOf(name.toLowerCase());
      if (idx !== -1) return idx;
    }
    return fallbackIndex ?? -1;
  };

  // Matches Guest List Master: A:No, B:Name, C:Side, D:Category, E:Event, F:Contacts, G:Tag, H:Pax, I:UUID, J:Hash
  const idxName = findCol(["Name", "Guest Name", "Nama"], 1);
  const idxSide = findCol(["Side"], 2);
  const idxCategory = findCol(["Category"], 3);
  const idxEvent = findCol(["Event", "Events", "Session"], 4);
  const idxPax = findCol(["Pax", "Max Pax", "Seats"], 7);
  const idxUuid = findCol(["UUID", "ID", "Guest ID"], 8);

  // Attendance tracking columns (written to K:O by default if not yet present)
  const idxRsvpStatus = findCol(["RSVP Status", "Attendance", "Status"]);
  const idxAttendingPax = findCol(["Attending Pax", "Confirmed Pax"]);
  const idxAttendingSession = findCol(["Attending Session", "Confirmed Session"]);
  const idxMessage = findCol(["Message", "Wishes", "Note"]);
  const idxUpdatedAt = findCol(["RSVP Updated At", "Updated At"]);

  const indexed: IndexedSheetRow[] = [];

  for (let i = 1; i < rawRows.length; i++) {
    const row = rawRows[i];
    const name = String(row[idxName] || "").trim();
    const uuid = String(row[idxUuid] || "").trim();
    if (!name && !uuid) continue;

    const rawEvent = String(row[idxEvent] || "").trim();
    const parsedPax = Number.parseInt(String(row[idxPax] || "").trim(), 10);
    const maxPax = Number.isFinite(parsedPax) && parsedPax > 0 ? parsedPax : 2;

    const rawStatus =
      idxRsvpStatus >= 0 ? String(row[idxRsvpStatus] || "").trim() : "";
    const rsvpStatus: AttendanceStatus =
      rawStatus === "Attending" || rawStatus === "Declined" ? rawStatus : "";

    const parsedAttendingPax =
      idxAttendingPax >= 0
        ? Number.parseInt(String(row[idxAttendingPax] || "").trim(), 10)
        : NaN;

    indexed.push({
      rowNumber: i + 1,
      guest: {
        uuid,
        name,
        side: idxSide >= 0 ? String(row[idxSide] || "").trim() : undefined,
        category:
          idxCategory >= 0 ? String(row[idxCategory] || "").trim() : undefined,
        rawEvent,
        invitedSessions: parseInvitedSessions(rawEvent),
        maxPax,
        rsvpStatus,
        attendingPax: Number.isFinite(parsedAttendingPax)
          ? parsedAttendingPax
          : undefined,
        attendingSession:
          idxAttendingSession >= 0
            ? String(row[idxAttendingSession] || "").trim() || undefined
            : undefined,
        message:
          idxMessage >= 0
            ? String(row[idxMessage] || "").trim() || undefined
            : undefined,
        updatedAt:
          idxUpdatedAt >= 0
            ? String(row[idxUpdatedAt] || "").trim() || undefined
            : undefined,
        isKnownGuest: Boolean(uuid),
      },
    });
  }

  return { headers, rows: indexed };
}

async function fetchSheetData(forceRefresh = false): Promise<SheetCache> {
  if (!forceRefresh && cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache;
  }

  const sheetId = getSheetId();
  const tab = getSheetTab();

  if (!sheetId) {
    return {
      fetchedAt: Date.now(),
      headers: [],
      rows: [],
      source: "fallback",
    };
  }

  // 1. Prefer authenticated Google Sheets v4 API (Service Account / GCP Cloud Run ADC)
  const token = await getAccessToken();
  if (token) {
    const range = encodeURIComponent(`'${tab}'!A:Z`);
    const url = `${SHEETS_API_BASE}/${encodeURIComponent(sheetId)}/values/${range}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (res.ok) {
      const json = (await res.json()) as { values?: string[][] };
      const parsed = parseRowsToIndex(json.values || []);
      cache = {
        fetchedAt: Date.now(),
        headers: parsed.headers,
        rows: parsed.rows,
        source: "sheets-api",
      };
      return cache;
    }
    console.warn(`[sheets] Sheets API read returned ${res.status}.`);
  }

  // 2. Fallback: read-only public CSV endpoint (disabled in production unless explicitly opted in)
  const allowPublicCsv =
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_PUBLIC_SHEET_CSV === "true";

  if (allowPublicCsv) {
    try {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(
        sheetId
      )}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}&headers=0`;
      const res = await fetch(csvUrl, { cache: "no-store" });
      if (res.ok) {
        const text = await res.text();
        const rawRows = parseCsv(text);
        const parsed = parseRowsToIndex(rawRows);
        cache = {
          fetchedAt: Date.now(),
          headers: parsed.headers,
          rows: parsed.rows,
          source: "public-csv",
        };
        return cache;
      }
    } catch (err) {
      console.warn("[sheets] Public CSV fallback failed:", err);
    }
  }

  // 3. Offline graceful fallback
  return {
    fetchedAt: Date.now(),
    headers: [],
    rows: [],
    source: "fallback",
  };
}

export function invalidateSheetsCache(): void {
  cache = null;
}

export async function getGuestByUuid(uuid?: string): Promise<GuestRecord> {
  const genericFallback: GuestRecord = {
    uuid: uuid || "",
    name: "",
    invitedSessions: "both",
    maxPax: 2,
    rsvpStatus: "",
    isKnownGuest: false,
  };

  if (!uuid || !isValidGuestUuidParam(uuid)) return genericFallback;

  const data = await fetchSheetData();
  const target = normalizeUuid(uuid);
  const match = data.rows.find(
    (entry) => entry.guest.uuid && normalizeUuid(entry.guest.uuid) === target
  );

  return match ? match.guest : genericFallback;
}

export async function getSheetWishes(): Promise<WishNote[]> {
  const data = await fetchSheetData();
  const liveWishes: WishNote[] = data.rows
    .filter((entry) => entry.guest.message && entry.guest.message.trim().length > 0)
    .map((entry) => ({
      id: `sheet-row-${entry.rowNumber}`,
      name: entry.guest.name || "Tamu Undangan",
      attendance:
        entry.guest.rsvpStatus === "Declined"
          ? ("Declined" as const)
          : ("Attending" as const),
      message: entry.guest.message!,
    }))
    .reverse();

  return liveWishes.length > 0 ? liveWishes : WEDDING_CONFIG.draftWishes;
}

export interface RsvpWritePayload {
  uuid: string;
  name: string;
  attendance: "Attending" | "Declined";
  attendingPax: number;
  attendingSession: string;
  message: string;
}

export interface RsvpWriteResult {
  persistedToSheet: boolean;
  mode: "sheets-api-update" | "sheets-api-append" | "local-dev-fallback";
  rowNumber?: number;
  warning?: string;
}

export async function recordGuestRsvp(
  payload: RsvpWritePayload
): Promise<RsvpWriteResult> {
  const token = await getAccessToken();
  if (!token) {
    if (process.env.ALLOW_LOCAL_RSVP_FALLBACK === "true" || process.env.NODE_ENV !== "production") {
      return {
        persistedToSheet: false,
        mode: "local-dev-fallback",
        warning:
          "Google Service Account / ADC credentials are not configured yet. Configure GCP ADC or GOOGLE_SERVICE_ACCOUNT_JSON to write RSVPs to Google Sheets.",
      };
    }
    throw new Error("Google Sheets API credentials are not configured.");
  }

  const sheetId = getSheetId();
  if (!sheetId) {
    throw new Error("GOOGLE_SHEET_ID environment variable is not configured.");
  }

  const tab = getSheetTab();
  const data = await fetchSheetData(true);
  const headers = [...data.headers];

  // Ensure RSVP tracking columns exist in Row 1 (defaults to L1:P1 so Column K stays reserved for QR)
  let statusCol = headers.findIndex(
    (h) => h.toLowerCase() === "rsvp status"
  );

  if (statusCol === -1) {
    statusCol = Math.max(headers.length, 11); // Column L (index 11) minimum — never overwrite Column K (QR)
    const startCol = colIndexToLetter(statusCol);
    const endCol = colIndexToLetter(statusCol + RSVP_HEADERS.length - 1);
    const headerRange = encodeURIComponent(`'${tab}'!${startCol}1:${endCol}1`);

    const headerRes = await fetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(sheetId)}/values/${headerRange}?valueInputOption=RAW`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values: [[...RSVP_HEADERS]] }),
      }
    );

    if (!headerRes.ok) {
      throw new Error(
        `Failed to initialize RSVP header columns (${headerRes.status})`
      );
    }
  }

  // Find existing guest row by UUID
  const targetUuid =
    payload.uuid && isValidGuestUuidParam(payload.uuid)
      ? normalizeUuid(payload.uuid)
      : "";
  const existing = targetUuid
    ? data.rows.find(
        (entry) =>
          entry.guest.uuid && normalizeUuid(entry.guest.uuid) === targetUuid
      )
    : undefined;

  // Enforce server-side seat quota and allowed session constraints
  const maxAllowedPax = existing ? Math.max(1, existing.guest.maxPax) : 4;
  const safePax =
    payload.attendance === "Attending"
      ? Math.max(1, Math.min(maxAllowedPax, payload.attendingPax))
      : 0;

  let safeSession = ALLOWED_SESSIONS.has(payload.attendingSession)
    ? payload.attendingSession
    : "None";

  if (payload.attendance === "Declined") {
    safeSession = "None";
  } else if (existing) {
    if (existing.guest.invitedSessions === "akad") safeSession = "Akad Nikah";
    else if (existing.guest.invitedSessions === "resepsi") safeSession = "Resepsi";
    else if (safeSession === "None") safeSession = "Both";
  } else if (safeSession === "None") {
    safeSession = "Both";
  }

  const safeName = sanitizeSheetCell(payload.name, 120);
  const safeMessage = sanitizeSheetCell(payload.message, 500);
  const timestamp = new Date().toISOString();

  const rsvpValues = [
    payload.attendance,
    String(safePax),
    safeSession,
    safeMessage,
    timestamp,
  ];

  if (existing) {
    const startCol = colIndexToLetter(statusCol);
    const endCol = colIndexToLetter(statusCol + RSVP_HEADERS.length - 1);
    const rowRange = encodeURIComponent(
      `'${tab}'!${startCol}${existing.rowNumber}:${endCol}${existing.rowNumber}`
    );

    const updateRes = await fetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(sheetId)}/values/${rowRange}?valueInputOption=RAW`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values: [rsvpValues] }),
      }
    );

    if (!updateRes.ok) {
      throw new Error(`Failed to update RSVP row (${updateRes.status})`);
    }

    invalidateSheetsCache();
    return {
      persistedToSheet: true,
      mode: "sheets-api-update",
      rowNumber: existing.rowNumber,
    };
  }

  // Forwarded / generic link fallback: append a new row so no RSVP is ever lost
  const newRow = new Array<string>(statusCol + RSVP_HEADERS.length).fill("");
  newRow[1] = safeName; // B: Name
  newRow[3] = "Forwarded / Walk-in"; // D: Category
  newRow[4] = safeSession; // E: Event
  newRow[7] = String(safePax); // H: Pax
  for (let i = 0; i < rsvpValues.length; i++) {
    newRow[statusCol + i] = rsvpValues[i];
  }

  const appendRange = encodeURIComponent(`'${tab}'!A1`);
  const appendRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(sheetId)}/values/${appendRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [newRow] }),
    }
  );

  if (!appendRes.ok) {
    throw new Error(`Failed to append RSVP row (${appendRes.status})`);
  }

  invalidateSheetsCache();
  return {
    persistedToSheet: true,
    mode: "sheets-api-append",
  };
}
