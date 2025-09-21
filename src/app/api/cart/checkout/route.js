import Razorpay from 'razorpay';
import { dbConnect } from '@/lib/db';
import Invoice from '@/models/Invoice';
import { OrderCreateSchema } from '@/lib/validators';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { isMockPayments } from '@/lib/utils';

let rz = null;
if (!isMockPayments()) {
    rz = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  }

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response('Unauthorized', { status: 401 });

  const json = await req.json();
  const parsed = OrderCreateSchema.safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  const amount = parsed.data.items.reduce((sum, it) => sum + (it.price || 0) * it.quantity, 0);
  await dbConnect();
  const invoice = await Invoice.create({ amount, status: 'Unpaid', userId: session.user.id });
  
  if (isMockPayments()) {
    // Simulate an order object like Razorpay would return
    return Response.json({
      invoiceId: invoice._id,
      razorpayOrder: { id: `order_mock_${invoice._id}`, amount: Math.round(amount * 100), currency: 'INR', status: 'created', notes: { mock: true } },
      mock: true,
    });
  }

  const order = await rz.orders.create({
    amount: Math.round(amount * 100),
    currency: 'INR',
    receipt: invoice._id.toString(),
    notes: {
      invoiceId: invoice._id.toString(),
      userId: session.user.id,
      address: parsed.data.address,
      cart: JSON.stringify(parsed.data.items), // snapshot for order creation
    },
  });

  return Response.json({ invoiceId: invoice._id, razorpayOrder: order });
}
