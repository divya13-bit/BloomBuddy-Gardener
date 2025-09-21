'use client';
import useSWR from 'swr';
import { useState } from 'react';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function NurseryPlants() {
  const { data, mutate } = useSWR('/api/plants?mine=1', fetcher);
  const { data: cats } = useSWR('/api/categories', fetcher);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [season, setSeason] = useState('');
  const [type, setType] = useState('');
  const [file, setFile] = useState(null);
  const [desc, setDesc] = useState('');

  const upload = async () => {
    if (!file) return null;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/uploads/local', { method: 'POST', body: fd });
    if (!res.ok) return null;
    const json = await res.json();
    return json.path;
  };

  const create = async () => {
    const path = await upload();
    const payload = {
      name,
      price: Number(price),
      mrp: mrp ? Number(mrp) : undefined,
      description: desc || undefined,
      categoryId,
      images: path ? [path] : [],
      season: season || undefined,
      type: type || undefined,
    };
    const res = await fetch('/api/plants', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setName('');
      setPrice('');
      setMrp('');
      setCategoryId('');
      setSeason('');
      setType('');
      setFile(null);
      setDesc('');
      mutate();
    }
  };

  const update = async (p) => {
    const name2 = prompt('Name', p.name) || p.name;
    const price2 = Number(prompt('Price', p.price) || p.price);
    const res = await fetch(`/api/plants/${p._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name2, price: price2 }),
    });
    if (res.ok) mutate();
  };

  const del = async (id) => {
    const res = await fetch(`/api/plants/${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  };

  const getCategoryName = (id) => (cats || []).find((c) => c._id === id)?.name || '—';

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-white p-4 shadow">
        <h1 className="text-xl font-semibold">My plants</h1>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-6">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="rounded-xl border px-3 py-2" />
          <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price" className="rounded-xl border px-3 py-2" />
          <input value={mrp} onChange={(e) => setMrp(e.target.value)} placeholder="MRP" className="rounded-xl border px-3 py-2" />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-xl border px-3 py-2">
            <option value="">Category</option>
            {(cats || []).map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select value={season} onChange={(e) => setSeason(e.target.value)} className="rounded-xl border px-3 py-2">
            <option value="">Season</option>
            <option>Winter</option>
            <option>Summer</option>
            <option>Monsoon</option>
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-xl border px-3 py-2">
            <option value="">Type</option>
            <option>Indoor</option>
            <option>Outdoor</option>
          </select>
          <input placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} className="md:col-span-3 rounded-xl border px-3 py-2" />
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="rounded-xl border px-3 py-2" />
          <button onClick={create} className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white md:col-span-3">
            Add
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {(data?.plants || []).map((p) => (
          <div key={p._id} className="rounded-2xl border bg-white p-4 shadow">
            <div className="font-medium">{p.name}</div>
            <div className="text-xs text-gray-500">{getCategoryName(p.categoryId)}</div>
            <div className="text-sm text-gray-600">
              ₹{p.price} {p.mrp ? <span className="text-gray-400 line-through">₹{p.mrp}</span> : null}
            </div>
            <div className="mt-2 flex gap-2">
              <button onClick={() => update(p)} className="rounded-xl bg-gray-100 px-3 py-1 text-sm">
                Edit
              </button>
              <button onClick={() => del(p._id)} className="rounded-xl bg-red-100 px-3 py-1 text-sm text-red-700">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
