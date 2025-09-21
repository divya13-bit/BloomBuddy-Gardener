import { dbConnect } from '@/lib/db';
import Order from '@/models/Order';
import Shipment from '@/models/Shipment';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { sendMail } from '@/lib/email';
import { tplShipment } from '@/lib/email-templates';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });
  await dbConnect();
  // Orders that include items from this nursery
  const orders = await Order.find({ 'items.nurseryId': session.user.nurseryId }).sort({ orderDate: -1 });
  return Response.json(orders);
}

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });
  const json = await req.json();
  const { orderId, action, trackingUrl } = json || {};
  if (!orderId || !action) return new Response('Invalid', { status: 400 });

  await dbConnect();
  const order = await Order.findOne({ _id: orderId, 'items.nurseryId': session.user.nurseryId });
  if (!order) return new Response('Not found', { status: 404 });

  if (action === 'approve') {
    order.status = 'Paid'; // or custom 'Approved' state if added in schema
    await order.save();
    return Response.json({ ok: true });
  }

  if (action === 'ship') {
    order.status = 'Shipped';
    await order.save();
    await Shipment.create({
      orderId: order._id,
      nurseryId: session.user.nurseryId,
      status: 'Shipped',
      items: order.items.map(it => ({ orderItemId: it._id, quantity: it.quantity })),
      shipmentDate: new Date(),
    });
    // Optional email (needs user's email; join from user if desired)
    try {
      await sendMail({
        to: 'customer@example.com',
        subject: 'Your BloomBuddy order has shipped',
        html: tplShipment({ orderId: order._id.toString(), tracking: trackingUrl || '#', eta: '3-5 days' }),
      });
    } catch {}
    return Response.json({ ok: true });
  }

  if (action === 'cancel') {
    order.status = 'Cancelled';
    await order.save();
    // Optional: trigger refund flow here
    return Response.json({ ok: true });
  }

  return new Response('Unknown action', { status: 400 });
}

