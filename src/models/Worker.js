import mongoose, { Schema } from 'mongoose';

const WorkerSchema = new Schema({
  name: { type: String, required: true },
  phone: String,
  nurseryId: { type: Schema.Types.ObjectId, ref: 'Nursery', required: true },
  assignedSubscriptions: [{ type: Schema.Types.ObjectId, ref: 'Subscription' }],
}, { timestamps: true });

export default mongoose.models.Worker || mongoose.model('Worker', WorkerSchema);
