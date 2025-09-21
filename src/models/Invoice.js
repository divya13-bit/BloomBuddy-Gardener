import mongoose, { Schema } from 'mongoose';

const InvoiceSchema = new Schema({
  subscriptionId: { type: Schema.Types.ObjectId, ref: 'Subscription' },
  orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
  billingPeriod: String,
  amount: { type: Number, required: true },
  paidAmount: { type: Number, default: 0 },
  refundedAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['Unpaid', 'Paid', 'Failed', 'Refunded'], default: 'Unpaid' },
  issuedDate: { type: Date, default: Date.now },
  dueDate: Date,
  paidDate: Date,
});

export default mongoose.models.Invoice || mongoose.model('Invoice', InvoiceSchema);
