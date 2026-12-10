import { NextResponse } from 'next/server';
import { load, tripView, today, validDate } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const q = new URL(req.url).searchParams.get('date');
  const date = validDate(q) ? q : today();
  const db = load();
  const trips = db.trips.map((t) => tripView(db, t, date)).sort((a, b) => a.time.localeCompare(b.time));
  return NextResponse.json({ date, routes: db.routes, trips, notices: db.notices.filter((n) => n.date === date) });
}
