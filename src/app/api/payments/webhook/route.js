import crypto from 'crypto';
import { dbConnect } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Payment from '@/models/Payment';
import Order from '@/models/Order';
import Plant from '@/models/Plant';
import User from '@/models/User';
import { sendMail } from '@/lib/email';
import { tplOrderConfirmation } from '@/lib/email-templates';

export const runtime = 'nodejs';

export async function POST(req) {
  const payload = await req.text();
  const signature = req.headers.get('x-razorpay-signature') || '';
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  if (expected !== signature) return new Response('Invalid signature', { status: 400 });

  const event = JSON.parse(payload);
  await dbConnect();

  if (event.event === 'payment.captured') {
    const paid = event.payload.payment.entity;
    const invoiceId = paid.notes?.invoiceId || paid.order_id;

    // Update invoice and record payment
    const invoice = await Invoice.findByIdAndUpdate(invoiceId, {
      status: 'Paid',
      paidAmount: paid.amount / 100,
      paidDate: new Date(),
    }, { new: true });

    await Payment.create({
      invoiceId,
      paymentGatewayId: paid.id,
      amount: paid.amount / 100,
      status: 'Success',
    });

    // Create Order if not exists
    if (invoice && !invoice.orderId) {
      const items = JSON.parse(paid.notes?.cart || '[]');
      const address = paid.notes?.address || '';
      // Enrich items with nurseryId from Plant
      const plantDocs = await Plant.find({ _id: { $in: items.map(i => i.plantId) } }, { _id: 1, nurseryId: 1, price: 1, name: 1 });
      const itemsFull = items.map(it => {
        const p = plantDocs.find(d => d._id.toString() === it.plantId);
        return {
          plantId: it.plantId,
          quantity: it.quantity,
          price: it.price || p?.price || 0,
          nurseryId: p?.nurseryId,
        };
      });
      const totalAmount = itemsFull.reduce((s, it) => s + it.price * it.quantity, 0);

      const order = await Order.create({
        userId: invoice.userId,
        totalAmount,
        address,
        status: 'Paid',
        items: itemsFull,
      });

      await Invoice.findByIdAndUpdate(invoice._id, { orderId: order._id });

      // Send order confirmation email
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
    }
  }

  return new Response('ok', { status: 200 });
}
    