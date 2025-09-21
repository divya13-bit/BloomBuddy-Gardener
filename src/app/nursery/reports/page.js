'use client';
import useSWR from 'swr';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function NurseryReports() {
  const { data } = useSWR('/api/nursery/reports', fetcher);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border bg-white p-5 shadow">
        <div className="text-sm text-gray-600">Revenue</div>
        <div className="mt-1 text-2xl font-semibold">₹{data?.revenue || 0}</div>
      </div>
      <div className="rounded-2xl border bg-white p-5 shadow">
        <div className="text-sm text-gray-600">Orders</div>
        <div className="mt-1 text-2xl font-semibold">{data?.orders || 0}</div>
      </div>
      <div className="rounded-2xl border bg-white p-5 shadow">
        <div className="text-sm text-gray-600">Active subscriptions</div>
        <div className="mt-1 text-2xl font-semibold">{data?.activeSubs || 0}</div>
      </div>

      <div className="md:col-span-3 rounded-2xl border bg-white p-5 shadow">
        <div className="mb-3 text-lg font-semibold">Low stock</div>
        <div className="divide-y">
          {(data?.lowStock || []).map(ls => (
            <div key={ls._id} className="flex items-center justify-between py-2">
              <div className="font-medium">{ls.name}</div>
              <div className="text-sm text-gray-600">Stock: {ls.stock}</div>
            </div>
          ))}
          {!data?.lowStock?.length && <div className="text-sm text-gray-600">All good!</div>}
        </div>
      </div>
    </div>
  );
}
