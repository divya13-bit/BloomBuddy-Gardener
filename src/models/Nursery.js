import mongoose, { Schema } from 'mongoose';

const NurserySchema = new Schema({
  name: { type: String, required: true },
  location: String,
  contactInfo: String,
}, { timestamps: { createdAt: 'createdAt' } });

export default mongoose.models.Nursery || mongoose.model('Nursery', NurserySchema);
