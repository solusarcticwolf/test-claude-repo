'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable, { Column } from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';

interface Order { id: number; customer_name: string; status: string; order_date: string; total_amount: number; }

const columns: Column<Order>[] = [
  { header: 'Order #', accessor: (r) => `#${r.id}` },
  { header: 'Customer', accessor: 'customer_name' },
  { header: 'Date', accessor: 'order_date' },
  { header: 'Status', accessor: (r) => <StatusBadge status={r.status} /> },
  { header: 'Total', accessor: (r) => `$${Number(r.total_amount).toFixed(2)}` },
];

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => { fetch('/api/orders').then(r => r.json()).then(setOrders); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <button onClick={() => router.push('/orders/new')} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          + New Order
        </button>
      </div>
      <DataTable columns={columns} rows={orders} onRowClick={r => router.push(`/orders/${r.id}`)} />
    </div>
  );
}
