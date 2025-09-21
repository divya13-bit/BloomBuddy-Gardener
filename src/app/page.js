import Image from 'next/image';
import Link from 'next/link';

export default function Landing() {
  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl shadow-card">
        <Image
          src="/images/hero/hero.jpg"
          alt="BloomBuddy Hero"
          width={1920}
          height={800}
          priority
          className="h-[420px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/10" />
        <div className="absolute inset-0 flex items-center px-6 md:px-12">
          <div className="max-w-xl text-white">
            <h1 className="text-4xl font-semibold tracking-tight">Greener homes, happier days</h1>
            <p className="mt-3 text-white/90">Air‑purifying plants, gifting, and care subscriptions curated with love.</p>
            <div className="mt-6 flex gap-3">
              <Link href="/plants" className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-5 py-2.5 text-white shadow">
                Shop plants
              </Link>
              <Link href="/subscriptions" className="rounded-xl bg-white/90 px-5 py-2.5 text-gray-900 shadow">
                Explore plans
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured categories */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">Featured categories</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { title: 'Air Purifying', img: '/images/categories/air.jpg', q: 'air' },
            { title: 'Low Maintenance', img: '/images/categories/low.jpg', q: 'low' },
            { title: 'Hanging', img: '/images/categories/hanging.jpg', q: 'hanging' },
            { title: 'Bonsai', img: '/images/categories/bonsai.jpg', q: 'bonsai' },
          ].map((c) => (
            <Link
              key={c.title}
              href={{ pathname: '/plants', query: { tag: c.q } }}
              className="group relative overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              <Image
                src={c.img}
                alt={c.title}
                width={600}
                height={400}
                className="h-36 w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-sm">{c.title}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Plans */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">Plans</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { name: 'GreenCare', price: 299, features: ['Monthly checkup', 'Basic pruning'] },
            { name: 'LushLuxe', price: 699, features: ['Bi‑weekly care', 'Fertilization'] },
            { name: 'SkyGarden', price: 1499, features: ['Rooftop setup', 'Full maintenance'] },
          ].map((p) => (
            <div key={p.name} className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold">{p.name}</h3>
            <p className="mt-1 text-2xl font-bold">₹{p.price}/mo</p>
            <ul className="mt-3 text-sm text-gray-600">
              {p.features.map((f) => <li key={f}>• {f}</li>)}
            </ul>
            <Link
              href="/subscriptions"
              className="mt-4 inline-block rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-4 py-2 text-white shadow"
            >
              Subscribe
            </Link>
          </div>
        ))}
      </div>
    </section>
  </div>
);
}
