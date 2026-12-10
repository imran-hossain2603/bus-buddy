import { NextResponse } from 'next/server';
import { load, save, uid, err, isAdmin, validDate } from '../../../../lib/db';

export async function POST(req) {
  if (!isAdmin(req)) return err('Admin login required.', 401);
  const b = await req.json().catch(() => ({}));
  const db = load();
  const minutes = Number(b.minutes);
  if (!db.trips.some((t) => t.id === b.tripId)) return err('Choose a valid trip.');
  if (!validDate(b.date)) return err('Pick a date.');
  if (!['delay', 'cancelled'].includes(b.type)) return err('Choose delay or cancelled.');
  if (b.type === 'delay' && (!Number.isInteger(minutes) || minutes < 1 || minutes > 240)) return err('Delay must be 1 to 240 minutes.');
  db.notices = db.notices.filter((n) => !(n.tripId === b.tripId && n.date === b.date));
  const notice = { id: uid(), tripId: b.tripId, date: b.date, type: b.type, minutes: b.type === 'delay' ? minutes : 0, message: String(b.message || '').trim().slice(0, 200) };
  db.notices.push(notice);
  save(db);
  return NextResponse.json({ notice });
}

export async function DELETE(req) {
  if (!isAdmin(req)) return err('Admin login required.', 401);
  const id = new URL(req.url).searchParams.get('id');
  const db = load();
  db.notices = db.notices.filter((n) => n.id !== id);
  save(db);
  return NextResponse.json({ ok: true });
}
