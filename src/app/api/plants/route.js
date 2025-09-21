import { dbConnect } from '@/lib/db';
import Plant from '@/models/Plant';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { PlantCreateSchema, PaginationSchema } from '@/lib/validators';

export async function GET(req) {
  await dbConnect();
  const { searchParams } = new URL(req.url);
  const season = searchParams.get('season');
  const type = searchParams.get('type');
  const categoryId = searchParams.get('category');
  const min = Number(searchParams.get('min') || 0);
  const max = Number(searchParams.get('max') || Number.MAX_SAFE_INTEGER);
  const mine = searchParams.get('mine') === '1';
  const { page, limit } = PaginationSchema.parse({ page: searchParams.get('page'), limit: searchParams.get('limit') });

  const filter = { price: { $gte: min, $lte: max } };
  if (season) filter.season = season;
  if (type) filter.type = type;
  if (categoryId) filter.categoryId = categoryId;

  if (mine) {
    const session = await getServerSession(authOptions);
    if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });
    filter.nurseryId = session.user.nurseryId;
  }

  const total = await Plant.countDocuments(filter);
  const plants = await Plant.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
  return Response.json({ total, page, limit, plants });
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.roleName !== 'NurseryOwner') return new Response('Forbidden', { status: 403 });

  const json = await req.json();
  const parsed = PlantCreateSchema.safeParse(json);
  if (!parsed.success) return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });

  await dbConnect();
  const doc = await Plant.create({ ...parsed.data, nurseryId: session.user.nurseryId });
  return Response.json(doc, { status: 201 });
}
