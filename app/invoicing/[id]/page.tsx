'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import FormField from '@/components/FormField';
import StatusBadge from '@/components/StatusBadge';

interface Order { id: number; customer_id: number; customer_name: string; total_amount: number; order_date: string; }
interface InvoiceDetail {
  id: number; invoice_number: string; customer_name: string; issue_date: string; due_date: string;
  status: string; amount_due: number; notes: string; order_date: string;
  items: { id: number; product_name: string; sku: string; quantity: number; unit_price: number; line_total: number }[];
}

export default function InvoiceFormPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';

  const [orders, setOrders] = useState<Order[]>([]);
  const [detail, setDetail] = useState<InvoiceDetail | null>(null);

  const [orderId, setOrderId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [amountDue, setAmountDue] = useState('0');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('unpaid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isNew) {
      fetch('/api/orders').then(r => r.json()).then(setOrders);
    } else {
      fetch(`/api/invoices/${id}`).then(r => r.json()).then((data: InvoiceDetail) => {
        setDetail(data);
        setStatus(data.status);
        setDueDate(data.due_date);
        setNotes(data.notes ?? '');
      });
    }
  }, [id, isNew]);

  const handleOrderChange = (oid: string) => {
    setOrderId(oid);
    const o = orders.find(o => String(o.id) === oid);
    if (o) { setCustomerId(String(o.customer_id)); setAmountDue(String(o.total_amount)); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('');
    const res = await fetch('/api/invoices', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: parseInt(orderId), customer_id: parseInt(customerId), issue_date: issueDate, due_date: dueDate, amount_due: parseFloat(amountDue), notes }),
    });
    setLoading(false);
    if (res.ok) router.push('/invoicing');
    else setError((await res.json()).error ?? 'Something went wrong');
  };

  const handleUpdate = async (newStatus?: string) => {
    setLoading(true);
    await fetch(`/api/invoices/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus ?? status, due_date: dueDate, notes }),
    });
    setLoading(false);
    router.push('/invoicing');
  };

  const handleDelete = async () => {
    if (!confirm('Delete this invoice?')) return;
    await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
    router.push('/invoicing');
  };

  const inputClass = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  if (!isNew && !detail) return <p className="text-gray-400">Loading…</p>;

  if (!isNew && detail) {
    return (
      <div className="max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => router.push('/invoicing')} className="text-gray-400 hover:text-gray-600">←</button>
          <h1 className="text-2xl font-bold text-gray-900">{detail.invoice_number}</h1>
          <StatusBadge status={detail.status} />
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-4 print:border-0">
          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div><span className="text-gray-500">Customer:</span> <span className="font-medium">{detail.customer_name}</span></div>
            <div><span className="text-gray-500">Order Date:</span> <span className="font-medium">{detail.order_date}</span></div>
            <div><span className="text-gray-500">Issue Date:</span> <span className="font-medium">{detail.issue_date}</span></div>
            <div><span className="text-gray-500">Due Date:</span> <span className="font-medium">{detail.due_date}</span></div>
          </div>
          <table className="w-full text-sm mb-4">
            <thead><tr className="border-b border-gray-200"><th className="text-left py-2 text-gray-600">Product</th><th className="text-right py-2 text-gray-600">Qty</th><th className="text-right py-2 text-gray-600">Price</th><th className="text-right py-2 text-gray-600">Total</th></tr></thead>
            <tbody>
              {detail.items.map(item => (
                <tr key={item.id} className="border-b border-gray-100">
                  <td className="py-2">{item.product_name} <span className="text-gray-400 text-xs">({item.sku})</span></td>
                  <td className="text-right py-2">{item.quantity}</td>
                  <td className="text-right py-2">${item.unit_price.toFixed(2)}</td>
                  <td className="text-right py-2">${item.line_total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-right font-bold text-gray-900 text-lg">Total Due: ${Number(detail.amount_due).toFixed(2)}</div>
          {detail.notes && <p className="mt-4 text-sm text-gray-500">Notes: {detail.notes}</p>}
        </div>
        <div className="flex gap-3 flex-wrap">
          {detail.status === 'unpaid' && (
            <button onClick={() => handleUpdate('paid')} disabled={loading} className="bg-green-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50">
              Mark as Paid
            </button>
          )}
          <button onClick={() => window.print()} className="border border-gray-300 px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">Print</button>
          <button onClick={handleDelete} className="text-red-600 border border-red-200 px-5 py-2 rounded-lg text-sm font-medium hover:bg-red-50">Delete</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/invoicing')} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-2xl font-bold text-gray-900">New Invoice</h1>
      </div>
      {error && <p className="text-red-600 text-sm mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}
      <form onSubmit={handleCreate} className="flex flex-col gap-4 bg-white border border-gray-200 rounded-xl p-6">
        <FormField label="Order" required>
          <select className={inputClass} value={orderId} onChange={e => handleOrderChange(e.target.value)} required>
            <option value="">Select order…</option>
            {orders.map(o => <option key={o.id} value={o.id}>#{o.id} — {o.customer_name} (${Number(o.total_amount).toFixed(2)})</option>)}
          </select>
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Issue Date"><input type="date" className={inputClass} value={issueDate} onChange={e => setIssueDate(e.target.value)} /></FormField>
          <FormField label="Due Date" required><input type="date" className={inputClass} value={dueDate} onChange={e => setDueDate(e.target.value)} required /></FormField>
        </div>
        <FormField label="Amount Due"><input type="number" step="0.01" className={inputClass} value={amountDue} onChange={e => setAmountDue(e.target.value)} /></FormField>
        <FormField label="Notes"><textarea className={inputClass} value={notes} onChange={e => setNotes(e.target.value)} rows={2} /></FormField>
        <button type="submit" disabled={loading} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'Creating…' : 'Create Invoice'}
        </button>
      </form>
    </div>
  );
}
