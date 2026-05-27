export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const totalProducts = (db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number }).count;
  const lowStock = (db.prepare('SELECT COUNT(*) as count FROM products WHERE quantity_on_hand <= reorder_level').get() as { count: number }).count;
  const totalCustomers = (db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number }).count;
  const openOrders = (db.prepare("SELECT COUNT(*) as count FROM orders WHERE status NOT IN ('shipped','cancelled')").get() as { count: number }).count;
  const unpaidInvoices = (db.prepare("SELECT COALESCE(SUM(amount_due),0) as total FROM invoices WHERE status='unpaid'").get() as { total: number }).total;

  return NextResponse.json({ totalProducts, lowStock, totalCustomers, openOrders, unpaidInvoices });
}
