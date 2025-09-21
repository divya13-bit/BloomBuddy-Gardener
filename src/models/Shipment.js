import mongoose, { Schema } from 'mongoose';

const ShipmentItemSchema = new Schema({
  orderItemId: { type: Schema.Types.ObjectId, required: true },
  quantity: { type: Number, required: true },
});

const ShipmentSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  nurseryId: { type: Schema.Types.ObjectId, ref: 'Nursery', required: true },
  shipmentDate: { type: Date, default: Date.now },
  deliveryDate: Date,
  status: { type: String, enum: ['Preparing', 'Shipped', 'Delivered', 'Cancelled'], default: 'Preparing' },
  items: [ShipmentItemSchema],
});

export default mongoose.models.Shipment || mongoose.model('Shipment', ShipmentSchema);
