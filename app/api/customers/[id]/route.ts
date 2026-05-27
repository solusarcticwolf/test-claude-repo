export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(params.id);
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(row);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { name, email, phone, address, city, country } = body;
  if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  db.prepare(
    `UPDATE customers SET name=?, email=?, phone=?, address=?, city=?, country=?, updated_at=datetime('now') WHERE id=?`
  ).run(name, email || null, phone || null, address || null, city || null, country || null, params.id);
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(params.id);
  return NextResponse.json(row);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  db.prepare('DELETE FROM customers WHERE id = ?').run(params.id);
  return NextResponse.json({ success: true });
}
