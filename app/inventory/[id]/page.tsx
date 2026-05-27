'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import FormField from '@/components/FormField';

interface FormState {
  sku: string; name: string; description: string;
  unit_price: string; quantity_on_hand: string; reorder_level: string;
}

const empty: FormState = { sku: '', name: '', description: '', unit_price: '0', quantity_on_hand: '0', reorder_level: '0' };

export default function ProductFormPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';
  const [form, setForm] = useState<FormState>(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isNew) {
      fetch(`/api/inventory/${id}`).then(r => r.json()).then(data => {
        setForm({
          sku: data.sku ?? '', name: data.name ?? '', description: data.description ?? '',
          unit_price: String(data.unit_price ?? 0), quantity_on_hand: String(data.quantity_on_hand ?? 0),
          reorder_level: String(data.reorder_level ?? 0),
        });
      });
    }
  }, [id, isNew]);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const body = { ...form, unit_price: parseFloat(form.unit_price), quantity_on_hand: parseInt(form.quantity_on_hand), reorder_level: parseInt(form.reorder_level) };
    const res = await fetch(isNew ? '/api/inventory' : `/api/inventory/${id}`, {
      method: isNew ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    setLoading(false);
    if (res.ok) router.push('/inventory');
    else setError((await res.json()).error ?? 'Something went wrong');
  };

  const handleDelete = async () => {
    if (!confirm('Delete this product?')) return;
    await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
    router.push('/inventory');
  };

  const inputClass = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="max-w-lg">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/inventory')} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-2xl font-bold text-gray-900">{isNew ? 'New Product' : 'Edit Product'}</h1>
      </div>
      {error && <p className="text-red-600 text-sm mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-white border border-gray-200 rounded-xl p-6">
        <FormField label="SKU" required><input className={inputClass} value={form.sku} onChange={set('sku')} required /></FormField>
        <FormField label="Name" required><input className={inputClass} value={form.name} onChange={set('name')} required /></FormField>
        <FormField label="Description"><textarea className={inputClass} value={form.description} onChange={set('description')} rows={2} /></FormField>
        <div className="grid grid-cols-3 gap-3">
          <FormField label="Unit Price"><input type="number" step="0.01" className={inputClass} value={form.unit_price} onChange={set('unit_price')} /></FormField>
          <FormField label="Qty on Hand"><input type="number" className={inputClass} value={form.quantity_on_hand} onChange={set('quantity_on_hand')} /></FormField>
          <FormField label="Reorder Level"><input type="number" className={inputClass} value={form.reorder_level} onChange={set('reorder_level')} /></FormField>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Saving…' : 'Save'}
          </button>
          {!isNew && (
            <button type="button" onClick={handleDelete} className="text-red-600 border border-red-200 px-5 py-2 rounded-lg text-sm font-medium hover:bg-red-50">
              Delete
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
