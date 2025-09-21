import mongoose, { Schema } from 'mongoose';

const SubscriptionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  nurseryId: { type: Schema.Types.ObjectId, ref: 'Nursery', required: true },
  planType: { type: String, enum: ['GreenCare', 'LushLuxe', 'SkyGarden'], required: true },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  status: { type: String, enum: ['Active', 'Paused', 'Cancelled', 'Expired'], default: 'Active' },
});

SubscriptionSchema.index(
  { userId: 1, planType: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: 'Active' } }
);

export default mongoose.models.Subscription || mongoose.model('Subscription', SubscriptionSchema);
