import { NextResponse } from 'next/server';
import { err } from '../../../../lib/db';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  if (b.password !== (process.env.ADMIN_PASSWORD || 'admin123')) return err('Wrong admin password.', 401);
  return NextResponse.json({ ok: true });
}
