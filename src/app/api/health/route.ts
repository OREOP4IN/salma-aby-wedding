import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "salma-aby-wedding-card",
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
