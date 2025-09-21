import 'dotenv/config';
import { dbConnect } from '../lib/db.js';
import Role from '../models/Role.js';
import User from '../models/User.js';
import Nursery from '../models/Nursery.js';
import Category from '../models/Category.js';
import Plant from '../models/Plant.js';
import bcrypt from 'bcryptjs';

async function main() {
  await dbConnect();

  let roleCustomer = await Role.findOne({ roleName: 'Customer' });
  if (!roleCustomer) roleCustomer = await Role.create({ roleName: 'Customer', access: ['View'] });

  let roleOwner = await Role.findOne({ roleName: 'NurseryOwner' });
  if (!roleOwner) roleOwner = await Role.create({ roleName: 'NurseryOwner', access: ['Create','Update','Delete','View'] });

  let nursery = await Nursery.findOne({ name: 'Green Leaf Nursery' });
  if (!nursery) nursery = await Nursery.create({ name: 'Green Leaf Nursery', location: 'City Center', contactInfo: 'owner@demo.local' });

  const ownerEmail = 'owner@demo.local';
  const custEmail = 'customer@demo.local';

  let owner = await User.findOne({ email: ownerEmail });
  if (!owner) {
    owner = await User.create({
      name: 'Demo Owner',
      email: ownerEmail,
      password: await bcrypt.hash('password', 10),
      roleId: roleOwner._id,
    });
  }

  let customer = await User.findOne({ email: custEmail });
  if (!customer) {
    customer = await User.create({
      name: 'Demo Customer',
      email: custEmail,
      password: await bcrypt.hash('password', 10),
      roleId: roleCustomer._id,
    });
  }

  let cat = await Category.findOne({ name: 'Air Purifying' });
  if (!cat) {
    cat = await Category.create({ name: 'Air Purifying', season: 'Summer', type: 'Indoor', image: '/images/categories/air.jpg' });
  }

  const plants = [
    { name: 'Snake Plant', price: 399, mrp: 499, images: ['/images/plants/snake.jpg'], categoryId: cat._id, nurseryId: nursery._id, stock: 12, type: 'Indoor', season: 'Summer' },
    { name: 'Money Plant', price: 299, mrp: 399, images: ['/images/plants/money.jpg'], categoryId: cat._id, nurseryId: nursery._id, stock: 20, type: 'Indoor', season: 'Summer' },
  ];

  for (const p of plants) {
    const exists = await Plant.findOne({ name: p.name, nurseryId: p.nurseryId });
    if (!exists) await Plant.create(p);
  }

  console.log('Seed complete: roles, users, nursery, category, plants.');
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
