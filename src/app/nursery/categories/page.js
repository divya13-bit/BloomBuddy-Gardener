'use client';
import useSWR from 'swr';
import { useState } from 'react';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function NurseryCategories() {
  const { data, mutate } = useSWR('/api/categories', fetcher);
  const [name, setName] = useState('');
  const [season, setSeason] = useState('');
  const [type, setType] = useState('');
  const [image, setImage] = useState('');

  const create = async () => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ name, season: season || undefined, type: type || undefined, image: image || undefined }),
    });
    if (res.ok) { setName(''); setSeason(''); setType(''); setImage(''); mutate(); }
  };

  const update = async (id, fields) => {
    const res = await fetch('/api/categories', {
      method: 'PATCH',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ id, ...fields }),
    });
    if (res.ok) mutate();
  };

  const del = async (id) => {
    const res = await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-white p-4 shadow">
        <h1 className="text-xl font-semibold">Categories</h1>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
          <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Name" className="rounded-xl border px-3 py-2" />
          <select value={season} onChange={(e)=>setSeason(e.target.value)} className="rounded-xl border px-3 py-2">
            <option value="">Season</option>
            <option>Winter</option>
            <option>Summer</option>
            <option>Monsoon</option>
          </select>
          <select value={type} onChange={(e)=>setType(e.target.value)} className="rounded-xl border px-3 py-2">
            <option value="">Type</option>
            <option>Indoor</option>
            <option>Outdoor</option>
          </select>
          <input value={image} onChange={(e)=>setImage(e.target.value)} placeholder="/images/categories/air.jpg" className="rounded-xl border px-3 py-2" />
          <button onClick={create} className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white">Add</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {(data || []).map(c => (
          <div key={c._id} className="rounded-2xl border bg-white p-4 shadow">
            <div className="font-medium">{c.name}</div>
            <div className="text-sm text-gray-600">{c.season || '—'} · {c.type || '—'}</div>
            <div className="mt-2 flex gap-2">
              <button onClick={()=>update(c._id, { name: prompt('Name', c.name) || c.name })} className="rounded-xl bg-gray-100 px-3 py-1 text-sm">Edit</button>
              <button onClick={()=>del(c._id)} className="rounded-xl bg-red-100 px-3 py-1 text-sm text-red-700">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
