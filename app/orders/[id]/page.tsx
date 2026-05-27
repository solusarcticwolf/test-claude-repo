'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import FormField from '@/components/FormField';

interface Product { id: number; name: string; sku: string; unit_price: number; }
interface Customer { id: number; name: string; }
interface LineItem { product_id: number; quantity: number; unit_price: number; }

export default function OrderFormPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [status, setStatus] = useState('draft');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/customers').then(r => r.json()).then(setCustomers);
    fetch('/api/inventory').then(r => r.json()).then(setProducts);
    if (!isNew) {
      fetch(`/api/orders/${id}`).then(r => r.json()).then(data => {
        setCustomerId(String(data.customer_id));
        setStatus(data.status);
        setOrderDate(data.order_date);
        setNotes(data.notes ?? '');
        setItems((data.items ?? []).map((i: { product_id: number; quantity: number; unit_price: number }) => ({ product_id: i.product_id, quantity: i.quantity, unit_price: i.unit_price })));
      });
    }
  }, [id, isNew]);

  const addItem = () => {
    const p = products[0];
    if (p) setItems(prev => [...prev, { product_id: p.id, quantity: 1, unit_price: p.unit_price }]);
  };

  const removeItem = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i));

  const updateItem = (i: number, field: keyof LineItem, value: string) => {
    setItems(prev => {
      const next = [...prev];
      if (field === 'product_id') {
        const p = products.find(p => p.id === parseInt(value));
        next[i] = { ...next[i], product_id: parseInt(value), unit_price: p?.unit_price ?? 0 };
      } else {
        next[i] = { ...next[i], [field]: parseFloat(value) };
      }
      return next;
    });
  };

  const total = items.reduce((s, i) => s + i.quantity * i.unit_price, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('');
    const body = { customer_id: parseInt(customerId), status, order_date: orderDate, notes, items };
    const res = await fetch(isNew ? '/api/orders' : `/api/orders/${id}`, {
      method: isNew ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    setLoading(false);
    if (res.ok) router.push('/orders');
    else setError((await res.json()).error ?? 'Something went wrong');
  };

  const handleDelete = async () => {
    if (!confirm('Delete this order?')) return;
    await fetch(`/api/orders/${id}`, { method: 'DELETE' });
    router.push('/orders');
  };

  const inputClass = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/orders')} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-2xl font-bold text-gray-900">{isNew ? 'New Order' : `Edit Order #${id}`}</h1>
      </div>
      {error && <p className="text-red-600 text-sm mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Customer" required>
              <select className={inputClass} value={customerId} onChange={e => setCustomerId(e.target.value)} required>
                <option value="">Select customer…</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </FormField>
            <FormField label="Status">
              <select className={inputClass} value={status} onChange={e => setStatus(e.target.value)}>
                {['draft','confirmed','shipped','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Order Date">
            <input type="date" className={inputClass} value={orderDate} onChange={e => setOrderDate(e.target.value)} />
          </FormField>
          <FormField label="Notes">
            <textarea className={inputClass} value={notes} onChange={e => setNotes(e.target.value)} rows={2} />
          </FormField>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Line Items</h2>
            <button type="button" onClick={addItem} className="text-sm text-blue-600 hover:text-blue-800">+ Add Item</button>
          </div>
          {items.length === 0 && <p className="text-sm text-gray-400">No items yet. Click + Add Item.</p>}
          <div className="flex flex-col gap-2">
            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-[1fr_80px_100px_28px] gap-2 items-center">
                <select className={inputClass} value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)}>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                </select>
                <input type="number" min="1" className={inputClass} value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} placeholder="Qty" />
                <input type="number" step="0.01" className={inputClass} value={item.unit_price} onChange={e => updateItem(i, 'unit_price', e.target.value)} placeholder="Price" />
                <button type="button" onClick={() => removeItem(i)} className="text-gray-400 hover:text-red-500 text-lg leading-none">×</button>
              </div>
            ))}
          </div>
          {items.length > 0 && (
            <div className="mt-4 text-right font-semibold text-gray-900">
              Total: ${total.toFixed(2)}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Saving…' : 'Save Order'}
          </button>
          {!isNew && <button type="button" onClick={handleDelete} className="text-red-600 border border-red-200 px-5 py-2 rounded-lg text-sm font-medium hover:bg-red-50">Delete</button>}
        </div>
      </form>
    </div>
  );
}
