export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const row = db.prepare(`
    SELECT i.*, c.name as customer_name, o.order_date, o.total_amount as order_total
    FROM invoices i
    JOIN customers c ON c.id = i.customer_id
    JOIN orders o ON o.id = i.order_id
    WHERE i.id = ?
  `).get(params.id);
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const items = db.prepare(`
    SELECT oi.*, p.name as product_name, p.sku FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = (SELECT order_id FROM invoices WHERE id = ?)
  `).all(params.id);
  return NextResponse.json({ ...row as object, items });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { status, due_date, notes } = body;
  db.prepare(
    `UPDATE invoices SET status=?, due_date=?, notes=?, updated_at=datetime('now') WHERE id=?`
  ).run(status, due_date, notes || null, params.id);
  const row = db.prepare('SELECT * FROM invoices WHERE id = ?').get(params.id);
  return NextResponse.json(row);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  db.prepare('DELETE FROM invoices WHERE id = ?').run(params.id);
  return NextResponse.json({ success: true });
}
