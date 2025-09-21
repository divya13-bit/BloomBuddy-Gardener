import { dbConnect } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Payment from '@/models/Payment';
import Order from '@/models/Order';
import Plant from '@/models/Plant';
import User from '@/models/User';
import { sendMail } from '@/lib/email';
import { tplOrderConfirmation } from '@/lib/email-templates';

export async function POST(req) {
  const json = await req.json();
  const { invoiceId, address, cart } = json || {};
  if (!invoiceId || !Array.isArray(cart)) return new Response('Invalid', { status: 400 });

  await dbConnect();
  const invoice = await Invoice.findByIdAndUpdate(invoiceId, { status: 'Paid', paidAmount: (cart.reduce((s,i)=>s+(i.price||0)*i.quantity,0)), paidDate: new Date() }, { new: true });
  await Payment.create({ invoiceId, paymentGatewayId: `pay_mock_${invoiceId}`, amount: invoice.amount, status: 'Success' });

  const plantDocs = await Plant.find({ _id: { $in: cart.map(i => i.plantId) } }, { _id: 1, nurseryId: 1, price: 1, name: 1 });
  const itemsFull = cart.map(it => {
    const p = plantDocs.find(d => d._id.toString() === it.plantId);
    return { plantId: it.plantId, quantity: it.quantity, price: it.price || p?.price || 0, nurseryId: p?.nurseryId };
  });
  const totalAmount = itemsFull.reduce((s, it) => s + it.price * it.quantity, 0);

  const order = await Order.create({
    userId: invoice.userId,
    totalAmount,
    address,
    status: 'Paid',
    items: itemsFull,
  });
  await Invoice.findByIdAndUpdate(invoiceId, { orderId: order._id });

  const user = await User.findById(invoice.userId);
  if (user?.email) {
    const itemsForEmail = itemsFull.map(it => {
      const p = plantDocs.find(d => d._id.toString() === it.plantId);
      return { name: p?.name || 'Plant', qty: it.quantity, price: it.price };
    });
    try {
      await sendMail({
        to: user.email,
        subject: 'Your BloomBuddy order is confirmed',
        html: tplOrderConfirmation({ orderId: order._id.toString(), totalAmount, items: itemsForEmail }),
      });
    } catch {}
  }

  return Response.json({ ok: true, orderId: order._id });
}
    