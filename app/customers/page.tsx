'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable, { Column } from '@/components/DataTable';

interface Customer { id: number; name: string; email: string; phone: string; city: string; country: string; }

const columns: Column<Customer>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Email', accessor: 'email' },
  { header: 'Phone', accessor: 'phone' },
  { header: 'City', accessor: 'city' },
  { header: 'Country', accessor: 'country' },
];

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => { fetch('/api/customers').then(r => r.json()).then(setCustomers); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <button onClick={() => router.push('/customers/new')} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          + New Customer
        </button>
      </div>
      <DataTable columns={columns} rows={customers} onRowClick={r => router.push(`/customers/${r.id}`)} />
    </div>
  );
}
