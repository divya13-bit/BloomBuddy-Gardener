import { dbConnect } from '@/lib/db';
import Order from '@/models/Order';
import Plant from '@/models/Plant';
import Subscription from '@/models/Subscription';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });
  await dbConnect();
  const nurseryId = session.user.nurseryId;

  const orders = await Order.find({ 'items.nurseryId': nurseryId }).lean();
  const revenue = orders.filter(o => ['Paid','Completed'].includes(o.status)).reduce((s,o)=>s+o.totalAmount,0);

  const subs = await Subscription.find({ nurseryId }).lean();
  const activeSubs = subs.filter(s=>s.status==='Active').length;

  const lowStock = await Plant.find({ nurseryId, stock: { $lt: 5 } }, { name: 1, stock: 1 }).lean();

  return Response.json({ revenue, orders: orders.length, activeSubs, lowStock });
}

