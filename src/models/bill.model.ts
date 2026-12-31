import { Schema, model, InferSchemaType } from 'mongoose';

const billItemSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category' },
    categoryName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    discountType: { type: String, enum: ['flat', 'percentage'], required: true },
    discountValue: { type: Number, required: true, min: 0, default: 0 },
    itemDiscount: { type: Number, required: true, min: 0, default: 0 },
    itemTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const billSchema = new Schema(
  {
    billNumber: { type: String, required: true, unique: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    whatsappNumber: { type: String, required: true, trim: true },
    paymentMethod: { type: String, enum: ['cash', 'online'], required: true },
    items: { type: [billItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    totalDiscountType: { type: String, enum: ['flat', 'percentage'], required: true },
    totalDiscountValue: { type: Number, required: true, min: 0, default: 0 },
    totalDiscountAmount: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

billSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_document, returned: Record<string, unknown>) => {
    delete returned._id;
  },
});

export type BillDocument = InferSchemaType<typeof billSchema>;
export const Bill = model('Bill', billSchema);
