import { dbConnect } from '@/lib/db';
import Category from '@/models/Category';
import Plant from '@/models/Plant';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { z } from 'zod';

const CategorySchema = z.object({
  name: z.string().min(2),
  season: z.enum(['Winter', 'Summer', 'Monsoon']).optional(),
  type: z.enum(['Indoor', 'Outdoor']).optional(),
  image: z.string().optional(),
});

export async function GET() {
  await dbConnect();
  const cats = await Category.find().sort({ name: 1 });
  return Response.json(cats);
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });

  const json = await req.json();
  const parsed = CategorySchema.safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  await dbConnect();
  const doc = await Category.create(parsed.data);
  return Response.json(doc, { status: 201 });
}

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });

  const json = await req.json();
  const parsed = CategorySchema.partial().extend({ id: z.string() }).safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  await dbConnect();
  const updated = await Category.findByIdAndUpdate(parsed.data.id, parsed.data, { new: true });
  if (!updated) return new Response('Not found', { status: 404 });
  return Response.json(updated);
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return new Response('Missing id', { status: 400 });

  await dbConnect();
  const inUse = await Plant.exists({ categoryId: id });
  if (inUse) return new Response(JSON.stringify({ error: 'Category in use by plants' }), { status: 409 });

  await Category.findByIdAndDelete(id);
  return new Response(null, { status: 204 });
}
