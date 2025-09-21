'use client';

export default function GlobalError({ error, reset }) {
  return (
    <html>
      <body>
        <div className="mx-auto mt-20 max-w-lg rounded-2xl border bg-white p-6 text-center shadow">
          <h1 className="text-xl font-semibold">App crashed</h1>
          <p className="mt-2 text-sm text-gray-600">{error?.message || 'Unexpected error'}</p>
          <button onClick={() => reset()} className="mt-4 rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white">
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
