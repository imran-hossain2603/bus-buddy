import { NextResponse } from 'next/server';
import { load, save, err, departed } from '../../../../lib/db';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const db = load();
  const booking = db.bookings.find((x) => x.id === b.id && x.regNo === String(b.regNo || '').trim());
  if (!booking) return err('Booking not found.', 404);
  if (booking.status !== 'booked') return err('This booking is already cancelled.');
  const trip = db.trips.find((t) => t.id === booking.tripId);
  if (!trip || departed(booking.date, trip.time)) return err('This bus has already departed, so it can no longer be cancelled.');
  booking.status = 'cancelled';
  save(db);
  return NextResponse.json({ booking });
}
