'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { LoginSchema } from '@/lib/validators';

export default function Login() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = {
      email: form.get('email')?.toString(),
      password: form.get('password')?.toString(),
    };
    const parsed = LoginSchema.safeParse(payload);
    if (!parsed.success) {
      setLoading(false);
      return setError('Invalid credentials');
    }
    const res = await signIn('credentials', { redirect: false, ...parsed.data });
    setLoading(false);
    if (res?.error) return setError('Invalid credentials');
    window.location.href = '/';
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-3 rounded-2xl border bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">Welcome back</h1>
      {error && <div className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</div>}
      <input name="email" type="email" placeholder="Email" className="w-full rounded-xl border px-3 py-2" />
      <input name="password" type="password" placeholder="Password" className="w-full rounded-xl border px-3 py-2" />
      <button disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white">
        {loading ? 'Signing in...' : 'Login'}
      </button>
    </form>
  );
}

