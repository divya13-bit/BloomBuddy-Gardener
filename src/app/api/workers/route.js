import { dbConnect } from '@/lib/db';
import Worker from '@/models/Worker';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { WorkerCreateSchema } from '@/lib/validators';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });
  await dbConnect();
  const workers = await Worker.find({ nurseryId: session.user.nurseryId });
  return Response.json(workers);
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });

  const json = await req.json();
  const parsed = WorkerCreateSchema.safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  await dbConnect();
  const worker = await Worker.create({ ...parsed.data, nurseryId: session.user.nurseryId });
  return Response.json(worker, { status: 201 });
}
