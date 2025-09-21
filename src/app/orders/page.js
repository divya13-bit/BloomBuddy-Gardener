'use client';
import useSWR from 'swr';

const fetcher = (u) => fetch(u).then(r => r.json());

export default function OrdersPage() {
  const { data } = useSWR('/api/orders', fetcher);

  return (
    <div className="rounded-2xl border bg-white p-4 shadow">
      <h1 className="text-xl font-semibold">Orders</h1>
      <div className="mt-4 divide-y">
        {(data || []).map((o) => (
          <div key={o._id} className="py-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Order #{o._id.slice(-6)}</div>
                
                <div className="text-sm text-gray-600">{new Date(o.orderDate).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">₹{o.totalAmount}</div>
                <div className="text-sm text-gray-600">{o.status}</div>
                <div className="text-xs text-gray-500">Invoice: auto-generated after payment</div>

              </div>
            </div>
          </div>
        ))}
        {!data?.length && <div className="py-6 text-sm text-gray-600">No orders found</div>}
      </div>
    </div>
  );
}
