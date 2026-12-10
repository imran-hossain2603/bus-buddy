import { NextResponse } from 'next/server';
import { load, save, uid, err, tripView, departed, validDate } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const regNo = (new URL(req.url).searchParams.get('regNo') || '').trim();
  if (!regNo) return err('Enter your registration number.');
  const db = load();
  const bookings = db.bookings
    .filter((b) => b.regNo === regNo)
    .map((b) => {
      const trip = db.trips.find((t) => t.id === b.tripId);
      const route = trip && db.routes.find((r) => r.id === trip.routeId);
      const notice = db.notices.find((n) => n.tripId === b.tripId && n.date === b.date) || null;
      return { ...b, time: trip?.time || '', route: route?.name || 'Removed route', notice, departed: trip ? departed(b.date, trip.time) : true };
    })
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  return NextResponse.json({ bookings });
}

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const db = load();
  const trip = db.trips.find((t) => t.id === b.tripId);
  const name = String(b.name || '').trim();
  const regNo = String(b.regNo || '').trim();
  const seats = Number(b.seats);
  if (!trip) return err('Choose a valid trip.');
  if (!name || !regNo) return err('Enter your name and registration number first.');
  if (!validDate(b.date) || !Number.isInteger(seats) || seats < 1 || seats > 4) return err('Pick a date and 1 to 4 seats.');
  if (departed(b.date, trip.time)) return err('This bus has already departed.');
  const view = tripView(db, trip, b.date);
  if (view.notice?.type === 'cancelled') return err('This trip is cancelled.');
  if (view.seatsLeft < seats) return err(`Only ${view.seatsLeft} seat(s) left on this trip.`);
  const booking = { id: uid(), tripId: trip.id, date: b.date, name, regNo, seats, status: 'booked', createdAt: new Date().toISOString() };
  db.bookings.push(booking);
  save(db);
  return NextResponse.json({ booking });
}
