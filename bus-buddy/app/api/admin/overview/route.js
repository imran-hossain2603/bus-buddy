import { NextResponse } from 'next/server';
import { load, err, isAdmin } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  if (!isAdmin(req)) return err('Admin login required.', 401);
  const db = load();
  const label = (id) => {
    const t = db.trips.find((x) => x.id === id);
    const r = t && db.routes.find((x) => x.id === t.routeId);
    return t ? { route: r?.name, time: t.time } : { route: 'Removed trip', time: '' };
  };
  const bookings = db.bookings.map((b) => ({ ...b, ...label(b.tripId) })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const notices = db.notices.map((n) => ({ ...n, ...label(n.tripId) })).sort((a, b) => b.date.localeCompare(a.date));
  return NextResponse.json({ routes: db.routes, trips: db.trips, bookings, notices });
}
