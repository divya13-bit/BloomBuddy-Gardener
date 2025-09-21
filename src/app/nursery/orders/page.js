'use client';
import useSWR from 'swr';
import { useState } from 'react';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function NurseryOrders() {
  const { data, mutate } = useSWR('/api/nursery/orders', fetcher);
  const [tracking, setTracking] = useState({});

  const act = async (orderId, action) => {
    const body = { orderId, action };
    if (action === 'ship') body.trackingUrl = tracking[orderId] || '';
    const res = await fetch('/api/nursery/orders', { method: 'PATCH', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body) });
    if (res.ok) mutate();
  };

  return (
    <div className="rounded-2xl border bg-white p-4 shadow">
      <h1 className="text-xl font-semibold">Orders</h1>
      <div className="mt-4 divide-y">
        {(data || []).map(o => (
          <div key={o._id} className="py-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Order #{o._id.slice(-6)}</div>
                <div className="text-sm text-gray-600">{new Date(o.orderDate).toLocaleString()}</div>
                <div className="text-sm">Status: {o.status}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={()=>act(o._id, 'approve')} className="rounded-xl bg-green-100 px-3 py-1 text-sm text-green-700">Approve</button>
                <input
                  placeholder="Tracking URL"
                  value={tracking[o._id] || ''}
                  onChange={(e)=>setTracking(prev=>({ ...prev, [o._id]: e.target.value }))}
                  className="rounded-xl border px-3 py-2 text-sm"
                />
                <button onClick={()=>act(o._id, 'ship')} className="rounded-xl bg-blue-100 px-3 py-1 text-sm text-blue-700">Ship</button>
                <button onClick={()=>act(o._id, 'cancel')} className="rounded-xl bg-red-100 px-3 py-1 text-sm text-red-700">Cancel</button>
              </div>
            </div>
          </div>
        ))}
        {!data?.length && <div className="py-6 text-sm text-gray-600">No orders</div>}
      </div>
    </div>
  );
}
