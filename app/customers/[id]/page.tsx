'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import FormField from '@/components/FormField';

interface FormState { name: string; email: string; phone: string; address: string; city: string; country: string; }
const empty: FormState = { name: '', email: '', phone: '', address: '', city: '', country: '' };

export default function CustomerFormPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const isNew = id === 'new';
  const [form, setForm] = useState<FormState>(empty);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isNew) fetch(`/api/customers/${id}`).then(r => r.json()).then(d => setForm({ name: d.name ?? '', email: d.email ?? '', phone: d.phone ?? '', address: d.address ?? '', city: d.city ?? '', country: d.country ?? '' }));
  }, [id, isNew]);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('');
    const res = await fetch(isNew ? '/api/customers' : `/api/customers/${id}`, {
      method: isNew ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) router.push('/customers');
    else setError((await res.json()).error ?? 'Something went wrong');
  };

  const handleDelete = async () => {
    if (!confirm('Delete this customer?')) return;
    await fetch(`/api/customers/${id}`, { method: 'DELETE' });
    router.push('/customers');
  };

  const inputClass = 'border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="max-w-lg">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push('/customers')} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-2xl font-bold text-gray-900">{isNew ? 'New Customer' : 'Edit Customer'}</h1>
      </div>
      {error && <p className="text-red-600 text-sm mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-2">{error}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 bg-white border border-gray-200 rounded-xl p-6">
        <FormField label="Name" required><input className={inputClass} value={form.name} onChange={set('name')} required /></FormField>
        <FormField label="Email"><input type="email" className={inputClass} value={form.email} onChange={set('email')} /></FormField>
        <FormField label="Phone"><input className={inputClass} value={form.phone} onChange={set('phone')} /></FormField>
        <FormField label="Address"><textarea className={inputClass} value={form.address} onChange={set('address')} rows={2} /></FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="City"><input className={inputClass} value={form.city} onChange={set('city')} /></FormField>
          <FormField label="Country"><input className={inputClass} value={form.country} onChange={set('country')} /></FormField>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {loading ? 'Saving…' : 'Save'}
          </button>
          {!isNew && <button type="button" onClick={handleDelete} className="text-red-600 border border-red-200 px-5 py-2 rounded-lg text-sm font-medium hover:bg-red-50">Delete</button>}
        </div>
      </form>
    </div>
  );
}
