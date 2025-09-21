'use client';
import useSWR from 'swr';
import { useState } from 'react';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function NurseryWorkers() {
  const { data, mutate } = useSWR('/api/workers', fetcher);
  const [name, setName] = useState(''); const [phone, setPhone] = useState('');

  const create = async () => {
    const res = await fetch('/api/workers', {
      method: 'POST', headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ name, phone }),
    });
    if (res.ok) { setName(''); setPhone(''); mutate(); }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-white p-4 shadow">
        <h1 className="text-xl font-semibold">Workers</h1>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name" className="rounded-xl border px-3 py-2" />
          <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone" className="rounded-xl border px-3 py-2" />
          <button onClick={create} className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white">Add</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {(data || []).map(w => (
          <div key={w._id} className="rounded-2xl border bg-white p-4 shadow">
            <div className="font-medium">{w.name}</div>
            <div className="text-sm text-gray-600">{w.phone || '—'}</div>
            <div className="mt-1 text-xs text-gray-500">Assigned: {w.assignedSubscriptions?.length || 0}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
