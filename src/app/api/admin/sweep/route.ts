import { NextResponse } from "next/server";
import { sweepExpired } from "@/lib/reservations";
import { sweepExpiredFittings } from "@/lib/fitting-room";

/**
 * Background job endpoint: releases expired holds/reservations and expired
 * fitting-room bookings, restoring inventory. Called by a cron/scheduler.
 */
export async function GET() {
  try {
    const [res, fit] = await Promise.all([sweepExpired(), sweepExpiredFittings()]);
    return NextResponse.json({ ok: true, ...res, ...fit });
  } catch (err) {
    console.error("sweep error:", err);
    return NextResponse.json({ error: "Sweep failed" }, { status: 500 });
  }
}
