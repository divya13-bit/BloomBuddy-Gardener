import { dbConnect } from '@/lib/db';
import Order from '@/models/Order';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return new Response('Unauthorized', { status: 401 });

  await dbConnect();
  const role = session.user.roleName;
  const filter = role === 'NurseryOwner' ? { 'items.nurseryId': session.user.nurseryId } : { userId: session.user.id };
  const orders = await Order.find(filter).sort({ orderDate: -1 });
  return Response.json(orders);
}
