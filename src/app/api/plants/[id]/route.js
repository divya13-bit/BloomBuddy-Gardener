import { dbConnect } from '@/lib/db';
import Plant from '@/models/Plant';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PlantUpdateSchema } from '@/lib/validators';

export async function GET(_, { params }) {
  await dbConnect();
  const plant = await Plant.findById(params.id);
  if (!plant) return new Response('Not found', { status: 404 });
  return Response.json(plant);
}

export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });

  const json = await req.json();
  const parsed = PlantUpdateSchema.safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  await dbConnect();
  const updated = await Plant.findOneAndUpdate({ _id: params.id, nurseryId: session.user.nurseryId }, parsed.data, { new: true });
  if (!updated) return new Response('Not found or not yours', { status: 404 });
  return Response.json(updated);
}

export async function DELETE(_, { params }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });
  await dbConnect();
  const deleted = await Plant.findOneAndDelete({ _id: params.id, nurseryId: session.user.nurseryId });
  if (!deleted) return new Response('Not found or not yours', { status: 404 });
  return new Response(null, { status: 204 });
}
