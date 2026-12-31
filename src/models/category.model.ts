import { Schema, model, InferSchemaType } from 'mongoose';

const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    defaultPrice: { type: Number, min: 0, default: 0 },
    description: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

categorySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_document, returned: Record<string, unknown>) => {
    delete returned._id;
  },
});

export type CategoryDocument = InferSchemaType<typeof categorySchema>;
export const Category = model('Category', categorySchema);
