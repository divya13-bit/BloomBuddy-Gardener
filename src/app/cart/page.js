'use client';
import { useEffect, useState } from 'react';

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('bb_cart');
    if (saved) setItems(JSON.parse(saved));
  }, []);

  const total = items.reduce((s, it) => s + it.price * it.quantity, 0);

  const checkout = async () => {
    setLoading(true);
    const payload = {
      items: items.map(({ plantId, quantity, price }) => ({ plantId, quantity, price })),
      address,
    };
    const res = await fetch('/api/cart/checkout', {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify(payload),
    });
    setLoading(false);
    if (!res.ok) return alert('Checkout failed');
    const data = await res.json();

    if (data.mock) {
      const res2 = await fetch('/api/payments/mock-capture', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ invoiceId: data.invoiceId, address, cart: payload.items }),
      });
      if (res2.ok) {
        localStorage.removeItem('bb_cart');
        alert('Payment simulated and order created.');
        window.location.href = '/orders';
      } else {
        alert('Mock capture failed');
      }
      return;
    }

    alert('Proceed with Razorpay Checkout using order.id');
  };

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <section className="md:col-span-2 rounded-2xl border bg-white p-4 shadow">
        <h1 className="text-xl font-semibold">Cart</h1>
        <div className="mt-4 space-y-3">
          {items.length === 0 && <div className="text-sm text-gray-600">No items</div>}
          {items.map((it, idx) => (
            <div key={idx} className="flex items-center justify-between rounded-xl border p-3">
              <div>
                <div className="font-medium">{it.name}</div>
                <div className="text-sm text-gray-600">Qty: {it.quantity}</div>
              </div>
              <div className="font-semibold">₹{it.price * it.quantity}</div>
            </div>
          ))}
        </div>
      </section>
      <aside className="rounded-2xl border bg-white p-4 shadow">
        <h2 className="text-lg font-semibold">Summary</h2>
        <div className="mt-2 text-sm text-gray-700">
          Total: <span className="font-semibold">₹{total}</span>
        </div>
        <textarea
          placeholder="Delivery address"
          value={address}
          onChange={(e)=>setAddress(e.target.value)}
          className="mt-3 w-full rounded-xl border px-3 py-2"
          rows={3}
        />
        <button
          onClick={checkout}
          disabled={loading || items.length===0 || !address}
          className="mt-3 w-full rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white"
        >
          {loading ? 'Processing...' : 'Checkout'}
        </button>
      </aside>
    </div>
  );
}
