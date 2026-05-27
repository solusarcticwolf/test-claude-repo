export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const rows = db.prepare(`
    SELECT o.*, c.name as customer_name
    FROM orders o
    JOIN customers c ON c.id = o.customer_id
    ORDER BY o.created_at DESC
  `).all();
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { customer_id, status, order_date, notes, items } = body;
  if (!customer_id) return NextResponse.json({ error: 'Customer is required' }, { status: 400 });

  const lineItems: { product_id: number; quantity: number; unit_price: number }[] = items ?? [];
  const total = lineItems.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

  const insertOrder = db.transaction(() => {
    const result = db.prepare(
      `INSERT INTO orders (customer_id, status, order_date, notes, total_amount)
       VALUES (?, ?, ?, ?, ?)`
    ).run(customer_id, status || 'draft', order_date || new Date().toISOString().slice(0, 10), notes || null, total);

    const orderId = result.lastInsertRowid;
    for (const item of lineItems) {
      db.prepare(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?)`
      ).run(orderId, item.product_id, item.quantity, item.unit_price, item.quantity * item.unit_price);
    }
    return orderId;
  });

  const orderId = insertOrder();
  const row = db.prepare(`
    SELECT o.*, c.name as customer_name FROM orders o
    JOIN customers c ON c.id = o.customer_id WHERE o.id = ?
  `).get(orderId);
  return NextResponse.json(row, { status: 201 });
}
