import { Types } from 'mongoose';

export interface BillItemInput {
  categoryId?: string;
  categoryName: string;
  quantity: number;
  price: number;
  discountType: 'flat' | 'percentage';
  discountValue: number;
}

export interface CalculatedBillItem extends BillItemInput {
  itemDiscount: number;
  itemTotal: number;
}

export function calculateBilling(
  items: BillItemInput[],
  totalDiscountType: 'flat' | 'percentage',
  totalDiscountValue: number,
) {
  const calculatedItems: CalculatedBillItem[] = items.map((item) => {
    const lineTotal = item.quantity * item.price;
    if (item.discountType === 'percentage') {
      if (item.discountValue < 0 || item.discountValue > 100) {
        throw new Error('Percentage item discount must be between 0 and 100');
      }
    }
    const itemDiscount = item.discountType === 'percentage'
      ? lineTotal * (item.discountValue / 100)
      : item.discountValue;
    const itemTotal = Math.max(0, Number((lineTotal - itemDiscount).toFixed(2)));

    return {
      ...item,
      categoryId: item.categoryId,
      itemDiscount: Number(Math.min(itemDiscount, lineTotal).toFixed(2)),
      itemTotal,
    };
  });

  const subtotal = Number(calculatedItems.reduce((sum, item) => sum + item.itemTotal, 0).toFixed(2));

  if (totalDiscountType === 'percentage') {
    if (totalDiscountValue < 0 || totalDiscountValue > 100) {
      throw new Error('Percentage bill discount must be between 0 and 100');
    }
  }
  const totalDiscountAmount = Number((
    totalDiscountType === 'percentage'
      ? subtotal * (totalDiscountValue / 100)
      : Math.min(totalDiscountValue, subtotal)
  ).toFixed(2));
  const grandTotal = Math.max(0, Number((subtotal - totalDiscountAmount).toFixed(2)));

  return { calculatedItems, subtotal, totalDiscountAmount, grandTotal };
}
