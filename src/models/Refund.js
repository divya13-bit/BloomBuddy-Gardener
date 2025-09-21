import mongoose, { Schema } from 'mongoose';

const RefundSchema = new Schema({
  invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true },
  transactionId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true },
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  plantId: { type: Schema.Types.ObjectId, ref: 'Plant' },
  refundGatewayId: String, // Razorpay refund id
  quantity: Number,
  partialAmount: Number,
  refundDate: { type: Date, default: Date.now },
  reason: String,
  status: { type: String, enum: ['Success', 'Failed', 'Pending', 'Refunded'], default: 'Pending' },
});

export default mongoose.models.Refund || mongoose.model('Refund', RefundSchema);
