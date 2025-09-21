import mongoose, { Schema } from 'mongoose';

const PlantSchema = new Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  mrp: Number,
  description: String,
  images: [String], // local paths, e.g., "/images/plants/monstera-1.jpg"
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  nurseryId: { type: Schema.Types.ObjectId, ref: 'Nursery', required: true },
  stock: { type: Number, default: 0 },
  season: { type: String, enum: ['Winter', 'Summer', 'Monsoon'] },
  type: { type: String, enum: ['Indoor', 'Outdoor'] },
  createdAt: { type: Date, default: Date.now },
});

PlantSchema.index({ name: 1, nurseryId: 1 }, { unique: true });

export default mongoose.models.Plant || mongoose.model('Plant', PlantSchema);
