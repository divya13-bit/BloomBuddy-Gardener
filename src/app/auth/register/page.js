'use client';
import { useState } from 'react';
import { RegisterSchema } from '@/lib/validators';

export default function Register() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('Customer');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get('name')?.toString(),
      email: form.get('email')?.toString(),
      password: form.get('password')?.toString(),
      roleName: role,
      nursery: role === 'NurseryOwner'
        ? {
            name: form.get('nurseryName')?.toString() || undefined,
            location: form.get('nurseryLocation')?.toString() || undefined,
          }
        : undefined,
    };

    const parsed = RegisterSchema.safeParse(payload);
    if (!parsed.success) {
      setLoading(false);
      return setError('Please check your inputs');
    }

    const res = await fetch('/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify(parsed.data),
    });

    setLoading(false);
    if (!res.ok) {
      const body = await res.json().catch(()=>({}));
      return setError(body?.error || 'Registration failed');
    }

    window.location.href = '/auth/login';
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-3 rounded-2xl border bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">Create account</h1>
      {error && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</div>}

      <input name="name" placeholder="Full name" className="w-full rounded-xl border px-3 py-2" />
      <input name="email" type="email" placeholder="Email" className="w-full rounded-xl border px-3 py-2" />
      <input name="password" type="password" placeholder="Password" className="w-full rounded-xl border px-3 py-2" />

      <div className="flex gap-2">
        <button type="button" onClick={()=>setRole('Customer')} className={`rounded-xl px-3 py-2 text-sm ${role==='Customer'?'bg-green-100 text-green-700':'bg-gray-100 text-gray-700'}`}>Customer</button>
        <button type="button" onClick={()=>setRole('NurseryOwner')} className={`rounded-xl px-3 py-2 text-sm ${role==='NurseryOwner'?'bg-green-100 text-green-700':'bg-gray-100 text-gray-700'}`}>Nursery Owner</button>
      </div>

      {role === 'NurseryOwner' && (
        <div className="rounded-xl bg-gray-50 p-3">
          <input name="nurseryName" placeholder="Nursery name" className="mt-2 w-full rounded-xl border px-3 py-2" />
          <input name="nurseryLocation" placeholder="Nursery location" className="mt-2 w-full rounded-xl border px-3 py-2" />
        </div>
      )}

      <button disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white">
        {loading ? 'Creating...' : 'Register'}
      </button>
    </form>
  );
}
