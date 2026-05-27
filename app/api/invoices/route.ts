export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const rows = db.prepare(`
    SELECT i.*, c.name as customer_name, o.order_date
    FROM invoices i
    JOIN customers c ON c.id = i.customer_id
    JOIN orders o ON o.id = i.order_id
    ORDER BY i.created_at DESC
  `).all();
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { order_id, customer_id, issue_date, due_date, amount_due, notes } = body;
  if (!order_id || !customer_id || !due_date) {
    return NextResponse.json({ error: 'order_id, customer_id, and due_date are required' }, { status: 400 });
  }

  const result = db.prepare(
    `INSERT INTO invoices (order_id, customer_id, invoice_number, issue_date, due_date, amount_due, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    order_id, customer_id,
    `INV-${String(Date.now()).slice(-5)}`,
    issue_date || new Date().toISOString().slice(0, 10),
    due_date, amount_due ?? 0, notes || null
  );

  // Update invoice_number with padded id
  const id = result.lastInsertRowid;
  db.prepare(`UPDATE invoices SET invoice_number = ? WHERE id = ?`)
    .run(`INV-${String(id).padStart(5, '0')}`, id);

  const row = db.prepare(`
    SELECT i.*, c.name as customer_name FROM invoices i
    JOIN customers c ON c.id = i.customer_id WHERE i.id = ?
  `).get(id);
  return NextResponse.json(row, { status: 201 });
}
