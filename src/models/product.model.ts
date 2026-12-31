import { Schema, model, InferSchemaType } from 'mongoose';

const productSchema = new Schema(
  {
    productCode: { type: String, trim: true, default: '' },
    name: { type: String, required: true, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    sellingPrice: { type: Number, required: true, min: 0, default: 0 },
    description: { type: String, trim: true, default: '' },
    imagePath: { type: String, trim: true, default: '' },
  },
  { timestamps: true },
);

productSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_document, returned: Record<string, unknown>) => {
    delete returned._id;
  },
});

export type ProductDocument = InferSchemaType<typeof productSchema>;
export const Product = model('Product', productSchema);
