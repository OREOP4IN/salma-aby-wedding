import { NextRequest, NextResponse } from "next/server";
import { recordGuestRsvp } from "@/lib/sheets";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const uuid = String(body?.uuid || "").trim().slice(0, 160);
    const name = String(body?.name || "").trim().slice(0, 120);
    const attendance = String(body?.attendance || "");
    const rawPax = Number.parseInt(String(body?.attendingPax ?? "0"), 10);
    const attendingPax =
      attendance === "Attending"
        ? Math.max(1, Math.min(10, Number.isFinite(rawPax) ? rawPax : 1))
        : 0;
    const attendingSession = String(body?.attendingSession || "None")
      .trim()
      .slice(0, 80);
    const message = String(body?.message || "").trim().slice(0, 500);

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
