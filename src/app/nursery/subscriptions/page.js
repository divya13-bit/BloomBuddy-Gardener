'use client';
import useSWR from 'swr';
import { useState } from 'react';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function NurserySubscriptions() {
  const { data: subs, mutate } = useSWR('/api/subscriptions', fetcher);
  const { data: workers } = useSWR('/api/workers', fetcher);
  const [selectedWorker, setSelectedWorker] = useState('');

  const assign = async (subscriptionId) => {
    if (!selectedWorker) return alert('Pick a worker');
    const res = await fetch('/api/subscriptions', {
      method: 'PATCH',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ assign: { subscriptionId, workerId: selectedWorker } }),
    });
    if (res.ok) mutate();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-white p-4 shadow">
        <h1 className="text-xl font-semibold">Subscriptions</h1>
        <div className="mt-4 space-y-3">
          {(subs || []).map((s) => (
            <div key={s._id} className="flex items-center justify-between rounded-xl border p-3">
              <div>
                <div className="font-medium">{s.planType}</div>
                <div className="text-sm text-gray-600">Status: {s.status}</div>
              </div>
              <div className="flex items-center gap-2">
                <select value={selectedWorker} onChange={(e)=>setSelectedWorker(e.target.value)} className="rounded-xl border px-3 py-2 text-sm">
                  <option value="">Select worker</option>
                  {(workers || []).map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
                </select>
                <button onClick={()=>assign(s._id)} className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-3 py-2 text-sm text-white">Assign</button>
              </div>
            </div>
          ))}
          {!subs?.length && <div className="text-sm text-gray-600">No subscriptions</div>}
        </div>
      </div>
    </div>
  );
}
