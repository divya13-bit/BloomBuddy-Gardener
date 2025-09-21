import { dbConnect } from '@/lib/db';
import Subscription from '@/models/Subscription';
import Worker from '../../../models/Worker';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { SubscriptionCreateSchema, SubscriptionUpdateSchema, AssignWorkerSchema } from '@/lib/validators';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return new Response('Unauthorized', { status: 401 });
  await dbConnect();
  const role = session.user.roleName;
  const filter = role === 'NurseryOwner' ? { nurseryId: session.user.nurseryId } : { userId: session.user.id };
  const subs = await Subscription.find(filter).sort({ startDate: -1 });
  return Response.json(subs);
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response('Unauthorized', { status: 401 });
  const json = await req.json();
  const parsed = SubscriptionCreateSchema.safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  await dbConnect();
  const doc = await Subscription.create({
    userId: session.user.id,
    nurseryId: parsed.data.nurseryId,
    planType: parsed.data.planType,
    status: 'Active',
  });
  return Response.json(doc, { status: 201 });
}

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session) return new Response('Unauthorized', { status: 401 });
  const json = await req.json();

  // Two modes: status updates by customer, or worker assignment by nursery
  if (json.assign) {
    if (session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });
    const parsed = AssignWorkerSchema.safeParse(json.assign);
    if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

    await dbConnect();
    const sub = await Subscription.findOne({ _id: parsed.data.subscriptionId, nurseryId: session.user.nurseryId });
    if (!sub) return new Response('Not found', { status: 404 });

    const worker = await Worker.findOne({ _id: parsed.data.workerId, nurseryId: session.user.nurseryId });
    if (!worker) return new Response('Worker not found', { status: 404 });

    worker.assignedSubscriptions = worker.assignedSubscriptions || [];
    if (!worker.assignedSubscriptions.find(id => id.toString() === sub._id.toString())) {
      worker.assignedSubscriptions.push(sub._id);
      await worker.save();
    }
    return Response.json({ ok: true });
  } else {
    const parsed = SubscriptionUpdateSchema.safeParse(json);
    if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

    await dbConnect();
    const filter = session.user.roleName === 'NurseryOwner'
      ? { _id: json.id, nurseryId: session.user.nurseryId }
      : { _id: json.id, userId: session.user.id };

    const updated = await Subscription.findOneAndUpdate(filter, parsed.data, { new: true });
    if (!updated) return new Response('Not found', { status: 404 });
    return Response.json(updated);
  }
}
