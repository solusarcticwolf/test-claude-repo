export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const order = db.prepare(`
    SELECT o.*, c.name as customer_name FROM orders o
    JOIN customers c ON c.id = o.customer_id WHERE o.id = ?
  `).get(params.id);
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const items = db.prepare(`
    SELECT oi.*, p.name as product_name, p.sku FROM order_items oi
    JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?
  `).all(params.id);
  return NextResponse.json({ ...order as object, items });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { customer_id, status, order_date, notes, items } = body;
  const lineItems: { product_id: number; quantity: number; unit_price: number }[] = items ?? [];
  const total = lineItems.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

  const update = db.transaction(() => {
    db.prepare(
      `UPDATE orders SET customer_id=?, status=?, order_date=?, notes=?, total_amount=?, updated_at=datetime('now') WHERE id=?`
    ).run(customer_id, status, order_date, notes || null, total, params.id);
    db.prepare('DELETE FROM order_items WHERE order_id = ?').run(params.id);
    for (const item of lineItems) {
      db.prepare(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?)`
      ).run(params.id, item.product_id, item.quantity, item.unit_price, item.quantity * item.unit_price);
    }
  });
  update();

  const order = db.prepare(`
    SELECT o.*, c.name as customer_name FROM orders o
    JOIN customers c ON c.id = o.customer_id WHERE o.id = ?
  `).get(params.id);
  const updatedItems = db.prepare(`
    SELECT oi.*, p.name as product_name, p.sku FROM order_items oi
    JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?
  `).all(params.id);
  return NextResponse.json({ ...order as object, items: updatedItems });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  db.prepare('DELETE FROM orders WHERE id = ?').run(params.id);
  return NextResponse.json({ success: true });
}
