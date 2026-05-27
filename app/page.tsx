export const dynamic = 'force-dynamic';
import StatsCard from '@/components/StatsCard';
import db from '@/lib/db';

function getDashboard() {
  const totalProducts = (db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number }).count;
  const lowStock = (db.prepare('SELECT COUNT(*) as count FROM products WHERE quantity_on_hand <= reorder_level').get() as { count: number }).count;
  const totalCustomers = (db.prepare('SELECT COUNT(*) as count FROM customers').get() as { count: number }).count;
  const openOrders = (db.prepare("SELECT COUNT(*) as count FROM orders WHERE status NOT IN ('shipped','cancelled')").get() as { count: number }).count;
  const unpaidInvoices = (db.prepare("SELECT COALESCE(SUM(amount_due),0) as total FROM invoices WHERE status='unpaid'").get() as { total: number }).total;
  return { totalProducts, lowStock, totalCustomers, openOrders, unpaidInvoices };
}

export default function DashboardPage() {
  const stats = getDashboard();
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatsCard label="Total Products" value={stats.totalProducts} icon="📦" color="blue" />
        <StatsCard label="Low Stock Alerts" value={stats.lowStock} icon="⚠️" color="yellow" sub="At or below reorder level" />
        <StatsCard label="Customers" value={stats.totalCustomers} icon="👥" color="purple" />
        <StatsCard label="Open Orders" value={stats.openOrders} icon="🛒" color="green" />
        <StatsCard
          label="Unpaid Invoices"
          value={`$${Number(stats.unpaidInvoices).toLocaleString('en', { minimumFractionDigits: 2 })}`}
          icon="🧾"
          color="red"
        />
      </div>
    </div>
  );
}
