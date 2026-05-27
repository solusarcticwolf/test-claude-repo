export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const rows = db.prepare('SELECT * FROM customers ORDER BY name').all();
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { name, email, phone, address, city, country } = body;
  if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  const result = db.prepare(
    `INSERT INTO customers (name, email, phone, address, city, country)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(name, email || null, phone || null, address || null, city || null, country || null);
  const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json(row, { status: 201 });
}
