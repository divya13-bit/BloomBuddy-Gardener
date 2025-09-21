import mongoose, { Schema } from 'mongoose';

const PaymentSchema = new Schema({
  invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true },
  paymentGatewayId: { type: String, required: true }, // Razorpay payment id
  amount: { type: Number, required: true },
  transactionDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['Success', 'Failed', 'Pending', 'Refunded'], default: 'Pending' },
});

export default mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
