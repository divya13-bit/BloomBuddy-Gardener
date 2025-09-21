'use client';
import { useSession } from 'next-auth/react';

export default function Guard({ role, children, fallback = null }) {
  const { data, status } = useSession();
  if (status === 'loading') return <div className="p-6 text-sm text-gray-600">Loading...</div>;
  if (!data) return fallback ?? <div className="p-6 text-sm text-gray-600">Please login</div>;
  if (role && data.user.roleName !== role) return <div className="p-6 text-sm text-gray-600">Access denied</div>;
  return children;
}
