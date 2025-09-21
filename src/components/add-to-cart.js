'use client';

export default function AddToCartButton({ plant }) {
  const add = () => {
    const saved = localStorage.getItem('bb_cart');
    const items = saved ? JSON.parse(saved) : [];
    const idx = items.findIndex((it) => it.plantId === plant._id);
    if (idx >= 0) {
      items[idx].quantity += 1;
    } else {
      items.push({
        plantId: plant._id,
        name: plant.name,
        price: plant.price,
        quantity: 1,
      });
    }
    localStorage.setItem('bb_cart', JSON.stringify(items));
    alert('Added to cart');
  };

  return (
    <button onClick={add} className="rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-5 py-2.5 text-white shadow">
      Add to cart
    </button>
  );
}
