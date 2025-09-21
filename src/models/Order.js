import mongoose, { Schema } from 'mongoose';

const OrderItemSchema = new Schema({
  plantId: { type: Schema.Types.ObjectId, ref: 'Plant', required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  nurseryId: { type: Schema.Types.ObjectId, ref: 'Nursery', required: true },
});

const OrderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  totalAmount: { type: Number, required: true },
  address: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Paid', 'Shipped', 'Completed', 'Cancelled'], default: 'Pending' },
  orderDate: { type: Date, default: Date.now },
  items: [OrderItemSchema],
});

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
