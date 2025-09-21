'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

const NavLink = ({ href, children }) => {
  const path = usePathname();
  const active = path === href;
  return (
    <Link
      href={href}
      className={`rounded-xl px-3 py-2 text-sm transition ${active ? 'bg-green-100 text-green-700' : 'text-gray-700 hover:bg-gray-100'}`}
    >
      {children}
    </Link>
  );
};

export default function Navbar() {
  const { data } = useSession();
  const role = data?.user?.roleName;

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-green-500 to-green-600 shadow" />
          <span className="text-lg font-semibold">BloomBuddy</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink href="/plants">Plants</NavLink>
          <NavLink href="/subscriptions">Subscriptions</NavLink>
          <NavLink href="/orders">Orders</NavLink>
          {role === 'NurseryOwner' && <NavLink href="/nursery">Nursery</NavLink>}
        </nav>
        <div className="flex items-center gap-2">
          <NavLink href="/cart">Cart</NavLink>
          {!data ? (
            <>
              <Link href="/auth/login" className="rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Login</Link>
              <Link href="/auth/register" className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-3 py-2 text-sm text-white shadow">Sign up</Link>
            </>
          ) : (
            <>
              <span className="hidden text-sm text-gray-700 md:inline">Hi, {data.user.name?.split(' ')[0]}</span>
              <button onClick={()=>signOut({ callbackUrl: '/' })} className="rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Logout</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
