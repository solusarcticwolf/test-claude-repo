'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DataTable, { Column } from '@/components/DataTable';
import StatusBadge from '@/components/StatusBadge';

interface Invoice { id: number; invoice_number: string; customer_name: string; issue_date: string; due_date: string; status: string; amount_due: number; }

const columns: Column<Invoice>[] = [
  { header: 'Invoice #', accessor: 'invoice_number' },
  { header: 'Customer', accessor: 'customer_name' },
  { header: 'Issue Date', accessor: 'issue_date' },
  { header: 'Due Date', accessor: 'due_date' },
  { header: 'Status', accessor: (r) => <StatusBadge status={r.status} /> },
  { header: 'Amount', accessor: (r) => `$${Number(r.amount_due).toFixed(2)}` },
];

export default function InvoicingPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => { fetch('/api/invoices').then(r => r.json()).then(setInvoices); }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Invoicing</h1>
        <button onClick={() => router.push('/invoicing/new')} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          + New Invoice
        </button>
      </div>
      <DataTable columns={columns} rows={invoices} onRowClick={r => router.push(`/invoicing/${r.id}`)} />
    </div>
  );
}
