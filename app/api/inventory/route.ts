export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const rows = db.prepare('SELECT * FROM products ORDER BY name').all();
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { sku, name, description, unit_price, quantity_on_hand, reorder_level } = body;
  if (!sku || !name) return NextResponse.json({ error: 'SKU and name are required' }, { status: 400 });
  const result = db.prepare(
    `INSERT INTO products (sku, name, description, unit_price, quantity_on_hand, reorder_level)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(sku, name, description || null, unit_price ?? 0, quantity_on_hand ?? 0, reorder_level ?? 0);
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json(row, { status: 201 });
}
