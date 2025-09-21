import mongoose, { Schema } from 'mongoose';

const CategorySchema = new Schema({
  season: { type: String, enum: ['Winter', 'Summer', 'Monsoon'] },
  type: { type: String, enum: ['Indoor', 'Outdoor'] },
  soil: String,
  watering: String,
  light: String,
  fertilizer: String,
  stockCount: Number,
  name: String,
  image: String, // local path, e.g., "/images/categories/bonsai.jpg"
});

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
