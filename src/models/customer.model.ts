import { Schema, model, InferSchemaType } from 'mongoose';

const customerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    address: { type: String, trim: true, default: '' },
  },
  { timestamps: true },
);

customerSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_document, returned: Record<string, unknown>) => {
    delete returned._id;
  },
});

export type CustomerDocument = InferSchemaType<typeof customerSchema>;
export const Customer = model('Customer', customerSchema);
