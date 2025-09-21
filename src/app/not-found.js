import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto mt-24 max-w-md rounded-2xl border bg-white p-6 text-center shadow">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-gray-600">The page might be moved or deleted.</p>
      <Link href="/" className="mt-4 inline-block rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white">
        Go home
      </Link>
    </div>
  );
}
