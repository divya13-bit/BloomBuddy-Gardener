'use client';
import useSWR from 'swr';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import Image from 'next/image';

const fetcher = (url) => fetch(url).then(r => r.json());

export default function Plants() {
  const search = useSearchParams();
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const qs = new URLSearchParams({
    season: search.get('season') || '',
    type: search.get('type') || '',
    min: min || '',
    max: max || '',
  });
  const { data } = useSWR(`/api/plants?${qs.toString()}`, fetcher);

  return (
    <div className="md:grid md:grid-cols-4 md:gap-6">
      <aside className="mb-6 md:mb-0">
        <div className="rounded-2xl border bg-white p-4 shadow">
          <h3 className="font-semibold">Filters</h3>
          <div className="mt-3 space-y-2">
            <input placeholder="Min ₹" value={min} onChange={(e)=>setMin(e.target.value)} className="w-full rounded-xl border px-3 py-2" />
            <input placeholder="Max ₹" value={max} onChange={(e)=>setMax(e.target.value)} className="w-full rounded-xl border px-3 py-2" />
          </div>
        </div>
      </aside>
      <section className="col-span-3">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {(data?.plants || []).map(p => (
            <a key={p._id} href={`/plants/${p._id}`} className="group rounded-2xl border bg-white shadow-sm transition hover:shadow-lg">
              <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl">
                <Image src={p.images?.[0] || '/images/plants/placeholder.jpg'} alt={p.name} width={800} height={600} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                {p.mrp && p.mrp > p.price && (
                  <span className="absolute left-3 top-3 rounded-full bg-green-600 px-2 py-1 text-xs text-white">{Math.round(((p.mrp - p.price)/p.mrp)*100)}% OFF</span>
                )}
              </div>
              <div className="p-4">
                <h3 className="line-clamp-1 font-medium">{p.name}</h3>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-lg font-semibold">₹{p.price}</span>
                  {p.mrp && <span className="text-sm text-gray-500 line-through">₹{p.mrp}</span>}
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
