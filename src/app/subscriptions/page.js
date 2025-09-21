'use client';
import useSWR from 'swr';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function SubscriptionsPage() {
  const { data, mutate } = useSWR('/api/subscriptions', fetcher);

  const setStatus = async (id, status) => {
    const res = await fetch('/api/subscriptions', {
      method: 'PATCH',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) mutate();
  };

  return (
    <div className="rounded-2xl border bg-white p-4 shadow">
      <h1 className="text-xl font-semibold">Subscriptions</h1>
      <div className="mt-4 divide-y">
        {(data || []).map((s) => (
          <div key={s._id} className="py-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{s.planType}</div>
                <div className="text-sm text-gray-600">Status: {s.status}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={()=>setStatus(s._id, 'Active')} className="rounded-xl bg-green-100 px-3 py-1 text-sm text-green-700">Activate</button>
                <button onClick={()=>setStatus(s._id, 'Paused')} className="rounded-xl bg-yellow-100 px-3 py-1 text-sm text-yellow-700">Pause</button>
                <button onClick={()=>setStatus(s._id, 'Cancelled')} className="rounded-xl bg-red-100 px-3 py-1 text-sm text-red-700">Cancel</button>
              </div>
            </div>
          </div>
        ))}
        {!data?.length && <div className="py-6 text-sm text-gray-600">No subscriptions</div>}
      </div>
    </div>
  );
}
