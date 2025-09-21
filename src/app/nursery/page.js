'use client';
import { useState } from 'react';
import Link from 'next/link';

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl border bg-white p-4 shadow">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded-xl px-3 py-1 text-sm text-gray-600 hover:bg-gray-100">Close</button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

export default function NurseryDashboard() {
  const [openCat, setOpenCat] = useState(false);
  const [openPlant, setOpenPlant] = useState(false);

  // quick-add category state
  const [catName, setCatName] = useState('');
  const [catSeason, setCatSeason] = useState('');
  const [catType, setCatType] = useState('');
  // quick-add plant state
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [file, setFile] = useState(null);

  const createCategory = async () => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ name: catName, season: catSeason || undefined, type: catType || undefined }),
    });
    if (res.ok) { setCatName(''); setCatSeason(''); setCatType(''); setOpenCat(false); alert('Category added'); }
  };

  const upload = async () => {
    if (!file) return null;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/uploads/local', { method: 'POST', body: fd });
    if (!res.ok) return null;
    const json = await res.json();
    return json.path;
  };

  const createPlant = async () => {
    const path = await upload();
    const res = await fetch('/api/plants', {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ name, price: Number(price), categoryId, images: path ? [path] : [] }),
    });
    if (res.ok) { setName(''); setPrice(''); setCategoryId(''); setFile(null); setOpenPlant(false); alert('Plant added'); }
  };

  return (
    <div className="space-y-6">
      {/* Action bar */}
      <div className="sticky top-[72px] z-10 rounded-2xl border bg-white/90 p-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={()=>setOpenCat(true)} className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-sm text-white">Add category</button>
          <button onClick={()=>setOpenPlant(true)} className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2 text-sm text-white">Add plant</button>
          <Link href="/nursery/plants" className="rounded-xl bg-gray-900 px-4 py-2 text-sm text-white">View/update/delete plants</Link>
          <Link href="/nursery/categories" className="rounded-xl bg-gray-100 px-4 py-2 text-sm text-gray-800 hover:bg-gray-200">Manage categories</Link>
        </div>
      </div>

      {/* KPIs or content below (can reuse your server-rendered KPIs component here) */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 shadow">
          <div className="text-sm text-gray-600">Welcome</div>
          <div className="mt-1 text-2xl font-semibold">Nursery dashboard</div>
        </div>
        <div className="rounded-2xl border bg-white p-5 shadow">
          <div className="text-sm text-gray-600">Quick actions</div>
          <div className="mt-1 text-sm text-gray-700">Use the bar above to manage items.</div>
        </div>
        <div className="rounded-2xl border bg-white p-5 shadow">
          <div className="text-sm text-gray-600">Tips</div>
          <div className="mt-1 text-sm text-gray-700">Low stock alerts in Reports.</div>
        </div>
      </div>

      {/* Quick-add modals */}
      <Modal open={openCat} onClose={()=>setOpenCat(false)} title="Add category">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input value={catName} onChange={e=>setCatName(e.target.value)} placeholder="Name" className="rounded-xl border px-3 py-2 md:col-span-2" />
          <select value={catSeason} onChange={e=>setCatSeason(e.target.value)} className="rounded-xl border px-3 py-2">
            <option value="">Season</option>
            <option>Winter</option>
            <option>Summer</option>
            <option>Monsoon</option>
          </select>
          <select value={catType} onChange={e=>setCatType(e.target.value)} className="rounded-xl border px-3 py-2">
            <option value="">Type</option>
            <option>Indoor</option>
            <option>Outdoor</option>
          </select>
          <button onClick={createCategory} className="md:col-span-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white">Save</button>
        </div>
      </Modal>

      <Modal open={openPlant} onClose={()=>setOpenPlant(false)} title="Add plant">
        <div className="grid grid-cols-1 gap-3">
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Plant name" className="rounded-xl border px-3 py-2" />
          <input value={price} onChange={e=>setPrice(e.target.value)} placeholder="Price" className="rounded-xl border px-3 py-2" />
          <input onChange={(e)=>setFile(e.target.files?.[0]||null)} type="file" accept="image/*" className="rounded-xl border px-3 py-2" />
          <input value={categoryId} onChange={e=>setCategoryId(e.target.value)} placeholder="Category ID (or use /nursery/plants page)" className="rounded-xl border px-3 py-2" />
          <button onClick={createPlant} className="rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2 text-white">Save</button>
        </div>
        <p className="mt-3 text-xs text-gray-500">Tip: For a better experience, add plants from the Plants page where categories are selectable.</p>
      </Modal>
    </div>
  );
}
