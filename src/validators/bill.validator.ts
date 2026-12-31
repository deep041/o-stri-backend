import { z } from 'zod';

const billItemSchema = z.object({
  categoryId: z.string().trim().min(1).optional(),
  categoryName: z.string().trim().min(1).optional(),
  quantity: z.number().int().min(1),
  price: z.number().min(0),
  discountType: z.enum(['flat', 'percentage']),
  discountValue: z.number().min(0).default(0),
}).superRefine((item, context) => {
  if (item.discountType === 'percentage' && item.discountValue > 100) {
    context.addIssue({
      code: 'custom',
      path: ['discountValue'],
      message: 'Percentage discount cannot exceed 100',
    });
  }
});

export const createBillSchema = z.object({
  customerName: z.string().trim().min(1).max(150),
  whatsappNumber: z.string().trim().regex(/^\d{8,15}$/),
  paymentMethod: z.enum(['cash', 'online']),
  items: z.array(billItemSchema).min(1),
  totalDiscountType: z.enum(['flat', 'percentage']),
  totalDiscountValue: z.number().min(0).default(0),
}).superRefine((bill, context) => {
  if (bill.totalDiscountType === 'percentage' && bill.totalDiscountValue > 100) {
    context.addIssue({
      code: 'custom',
      path: ['totalDiscountValue'],
      message: 'Percentage discount cannot exceed 100',
    });
  }
});
