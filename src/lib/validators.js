import { z } from 'zod';

export const RegisterSchema = z.object({
  name: z.string().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Min 6 characters'),
  roleName: z.enum(['Customer', 'NurseryOwner']),
  nursery: z.object({
    name: z.string().min(2, 'Nursery name required'),
    location: z.string().optional(),
  }).optional(),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const PlantCreateSchema = z.object({
  name: z.string().min(2),
  price: z.number().positive(),
  mrp: z.number().positive().optional(),
  description: z.string().max(2000).optional(),
  categoryId: z.string(),
  images: z.array(z.string()).nonempty('At least one image').optional(),
  stock: z.number().int().nonnegative().default(0),
  season: z.enum(['Winter', 'Summer', 'Monsoon']).optional(),
  type: z.enum(['Indoor', 'Outdoor']).optional(),
});

export const PlantUpdateSchema = PlantCreateSchema.partial();

export const OrderCreateSchema = z.object({
  items: z.array(z.object({
    plantId: z.string(),
    quantity: z.number().int().positive(),
    price: z.number().positive().optional(), // client may pass price snapshot
  })).min(1),
  address: z.string().min(5),
});

export const SubscriptionCreateSchema = z.object({
  planType: z.enum(['GreenCare', 'LushLuxe', 'SkyGarden']),
  nurseryId: z.string(),
});

export const WorkerCreateSchema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
});

export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(60).default(12),
});

export const SubscriptionUpdateSchema = z.object({
    status: z.enum(['Active', 'Paused', 'Cancelled']).optional(),
    endDate: z.string().datetime().optional(),
  });
  
  export const AssignWorkerSchema = z.object({
    subscriptionId: z.string(),
    workerId: z.string(),
  });