'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable, { Column } from '@/components/DataTable';

interface Product {
  id: number;
  sku: string;
  name: string;
  unit_price: number;
  quantity_on_hand: number;
  reorder_level: number;
}

const columns: Column<Product>[] = [
  { header: 'SKU', accessor: 'sku' },
  { header: 'Name', accessor: 'name' },
  { header: 'Price', accessor: (r) => `$${Number(r.unit_price).toFixed(2)}` },
  { header: 'Qty on Hand', accessor: 'quantity_on_hand' },
  {
    header: 'Status',
    accessor: (r) =>
      r.quantity_on_hand <= r.reorder_level ? (
        <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Low Stock</span>
      ) : (
        <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">OK</span>
      ),
  },
];

export default function InventoryPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch('/api/inventory').then(r => r.json()).then(setProducts);
  }, []);

  const lowCount = products.filter(p => p.quantity_on_hand <= p.reorder_level).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          {lowCount > 0 && (
            <p className="text-sm text-red-600 mt-1">⚠️ {lowCount} product{lowCount > 1 ? 's' : ''} at or below reorder level</p>
          )}
        </div>
        <button
          onClick={() => router.push('/inventory/new')}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + New Product
        </button>
      </div>
      <DataTable columns={columns} rows={products} onRowClick={r => router.push(`/inventory/${r.id}`)} />
    </div>
  );
}
