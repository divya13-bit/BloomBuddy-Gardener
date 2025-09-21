import { dbConnect } from '@/lib/db';
import Plant from '@/models/Plant';
import Image from 'next/image';
import dynamic from 'next/dynamic';

const AddToCartButton = dynamic(() => import('@/components/add-to-cart'), { ssr: false });


export default async function PlantDetail({ params }) {
  await dbConnect();
  const plant = await Plant.findById(params.id).lean();
  if (!plant) return <div className="rounded-2xl bg-white p-6 shadow">Not found</div>;

  const hasDiscount = plant.mrp && plant.mrp > plant.price;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="overflow-hidden rounded-2xl border bg-white shadow">
        <Image src={plant.images?.[0] || '/images/plants/placeholder.jpg'} alt={plant.name} width={1000} height={800} className="h-auto w-full object-cover" />
      </div>
      <div className="rounded-2xl border bg-white p-6 shadow">
        <h1 className="text-2xl font-semibold">{plant.name}</h1>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-2xl font-bold">₹{plant.price}</span>
          {hasDiscount && <span className="text-gray-500 line-through">₹{plant.mrp}</span>}
        </div>
        <p className="mt-4 text-gray-700">{plant.description || 'Bring green vibes home.'}</p>
        <button className="mt-6 rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-5 py-2.5 text-white shadow">
          Add to cart
        </button>
      </div>
    </div>
  );
}
