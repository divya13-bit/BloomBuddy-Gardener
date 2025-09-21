import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import Role from '@/models/Role';
import Nursery from '@/models/Nursery';
import { RegisterSchema } from '@/lib/validators';
import bcrypt from 'bcryptjs';
import { sendMail } from '@/lib/email';
import { tplWelcome } from '@/lib/email-templates';

export async function POST(req) {
  try {
    const json = await req.json();
    const parsed = RegisterSchema.safeParse(json);
    if (!parsed.success) {
      return new Response(JSON.stringify(parsed.error.flatten()), { status: 400 });
    }

    const { name, email, password, roleName, nursery } = parsed.data;
    await dbConnect();

    const exists = await User.findOne({ email });
    if (exists) return new Response(JSON.stringify({ error: 'Email already registered' }), { status: 409 });

    let role = await Role.findOne({ roleName });
    if (!role) role = await Role.create({ roleName, access: ['Create', 'Update', 'Delete', 'View'] });

    let nurseryDoc = null;
    if (roleName === 'NurseryOwner' && nursery?.name) {
      nurseryDoc = await Nursery.create({ name: nursery.name, location: nursery.location || '', contactInfo: email });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, roleId: role._id });

    try {
      await sendMail({ to: email, subject: 'Welcome to BloomBuddy', html: tplWelcome(name) });
    } catch (e) {
      console.warn('Welcome email failed', e?.message);
    }

    return new Response(JSON.stringify({ id: user._id, nurseryId: nurseryDoc?._id || null }), { status: 201 });
  } catch (e) {
    console.error('Register error', e);
    return new Response(JSON.stringify({ error: 'Server error' }), { status: 500 });
  }
}
