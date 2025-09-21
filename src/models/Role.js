import mongoose, { Schema } from 'mongoose';

const RoleSchema = new Schema({
  roleName: { type: String, enum: ['Customer', 'NurseryOwner'], required: true },
  access: [{ type: String, enum: ['Create', 'Update', 'Delete', 'View'] }],
});

export default mongoose.models.Role || mongoose.model('Role', RoleSchema);
