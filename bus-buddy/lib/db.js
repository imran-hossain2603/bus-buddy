import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { seed } from './seed';

const FILE = path.join(process.cwd(), 'data', 'db.json');
const TZ = 'Asia/Kolkata';

export function load() {
  if (!fs.existsSync(FILE)) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(seed, null, 2));
  }
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}
export function save(db) { fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); }

export const uid = () => Math.random().toString(36).slice(2, 9);
export const err = (message, status = 400) => NextResponse.json({ error: message }, { status });
export const isAdmin = (req) => req.headers.get('x-admin-password') === (process.env.ADMIN_PASSWORD || 'admin123');

export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
const nowTime = () => new Date().toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
export const departed = (date, time) => date < today() || (date === today() && time <= nowTime());
export const validDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');

export function tripView(db, trip, date) {
  const taken = db.bookings
    .filter((b) => b.tripId === trip.id && b.date === date && b.status === 'booked')
    .reduce((sum, b) => sum + b.seats, 0);
  const notice = db.notices.find((n) => n.tripId === trip.id && n.date === date) || null;
  return { ...trip, seatsLeft: Math.max(trip.capacity - taken, 0), notice, departed: departed(date, trip.time) };
}
