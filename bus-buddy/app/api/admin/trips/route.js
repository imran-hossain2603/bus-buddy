import { NextResponse } from 'next/server';
import { load, save, uid, err, isAdmin } from '../../../../lib/db';

export async function POST(req) {
  if (!isAdmin(req)) return err('Admin login required.', 401);
  const b = await req.json().catch(() => ({}));
  const db = load();
  const capacity = Number(b.capacity);
  if (!db.routes.some((r) => r.id === b.routeId)) return err('Choose a valid route.');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time || '')) return err('Enter the time as HH:MM.');
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100) return err('Capacity must be 1 to 100.');
  if (db.trips.some((t) => t.routeId === b.routeId && t.time === b.time)) return err('That route already has a trip at this time.');
  const trip = { id: `${b.routeId}-${uid()}`, routeId: b.routeId, time: b.time, capacity };
  db.trips.push(trip);
  save(db);
  return NextResponse.json({ trip });
}

export async function DELETE(req) {
  if (!isAdmin(req)) return err('Admin login required.', 401);
  const id = new URL(req.url).searchParams.get('id');
  const db = load();
  if (!db.trips.some((t) => t.id === id)) return err('Trip not found.', 404);
  db.trips = db.trips.filter((t) => t.id !== id);
  db.notices = db.notices.filter((n) => n.tripId !== id);
  db.bookings.forEach((b) => { if (b.tripId === id && b.status === 'booked') b.status = 'cancelled'; });
  save(db);
  return NextResponse.json({ ok: true });
}
