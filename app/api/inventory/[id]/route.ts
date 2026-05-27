export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(params.id);
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(row);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { sku, name, description, unit_price, quantity_on_hand, reorder_level } = body;
  if (!sku || !name) return NextResponse.json({ error: 'SKU and name are required' }, { status: 400 });
  db.prepare(
    `UPDATE products SET sku=?, name=?, description=?, unit_price=?, quantity_on_hand=?, reorder_level=?, updated_at=datetime('now') WHERE id=?`
  ).run(sku, name, description || null, unit_price ?? 0, quantity_on_hand ?? 0, reorder_level ?? 0, params.id);
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(params.id);
  return NextResponse.json(row);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  db.prepare('DELETE FROM products WHERE id = ?').run(params.id);
  return NextResponse.json({ success: true });
}
