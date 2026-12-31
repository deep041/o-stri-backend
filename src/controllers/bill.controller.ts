import { Request, RequestHandler } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';
import { Bill } from '../models/bill.model';
import { Category } from '../models/category.model';
import { calculateBilling } from '../services/billing-calculation.service';
import { createBillSchema } from '../validators/bill.validator';

function httpError(message: string, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

type BillInput = z.infer<typeof createBillSchema>;

function paramId(req: Request): string {
  return typeof req.params.id === 'string' ? req.params.id : '';
}

async function prepareBill(input: BillInput) {
  const categoryIds = input.items
    .map((item) => item.categoryId)
    .filter((id): id is string => Boolean(id));
  if (categoryIds.some((id) => !Types.ObjectId.isValid(id))) {
    throw httpError('Invalid category ID format', 400);
  }

  const categories = await Category.find({ _id: { $in: categoryIds } });
  const categoriesById = new Map(categories.map((category) => [category._id.toString(), category]));

  for (const item of input.items) {
    if (item.categoryId && !categoriesById.has(item.categoryId)) {
      throw httpError(`Category not found: ${item.categoryId}`, 404);
    }
  }

  const normalizedItems = input.items.map((item) => ({
    ...item,
    categoryName: item.categoryName || (item.categoryId ? categoriesById.get(item.categoryId)?.name : undefined) || 'Custom item',
  }));
  const calculation = calculateBilling(
    normalizedItems,
    input.totalDiscountType,
    input.totalDiscountValue,
  );

  return {
    customerName: input.customerName,
    whatsappNumber: input.whatsappNumber,
    paymentMethod: input.paymentMethod,
    items: calculation.calculatedItems,
    subtotal: calculation.subtotal,
    totalDiscountType: input.totalDiscountType,
    totalDiscountValue: input.totalDiscountValue,
    totalDiscountAmount: calculation.totalDiscountAmount,
    grandTotal: calculation.grandTotal,
  };
}

async function generateBillNumber(): Promise<string> {
  const year = new Date().getUTCFullYear();
  const prefix = `INV-${year}-`;
  const latest = await Bill.findOne({ billNumber: { $regex: `^${prefix}` } })
    .sort({ billNumber: -1 })
    .select('billNumber');

  let sequence = 1;
  if (latest?.billNumber) {
    const parsed = Number(latest.billNumber.slice(prefix.length));
    if (Number.isFinite(parsed)) sequence = parsed + 1;
  }
  return `${prefix}${String(sequence).padStart(4, '0')}`;
}

export const listBills: RequestHandler = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const filter: Record<string, any> = { isActive: { $ne: false } };

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const search = req.query.search.trim();
      filter.$or = [
        { customerName: { $regex: search, $options: 'i' } },
        { billNumber: { $regex: search, $options: 'i' } },
      ];
    }

    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (typeof req.query.from === 'string') filter.createdAt.$gte = new Date(req.query.from);
      if (typeof req.query.to === 'string') {
        const end = new Date(req.query.to);
        if (!Number.isNaN(end.getTime())) end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const [bills, total] = await Promise.all([
      Bill.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Bill.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: bills,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getBill: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const bill = await Bill.findById(id);
    if (!bill) throw httpError('Bill not found', 404);
    res.json({ success: true, data: bill });
  } catch (error) {
    next(error);
  }
};

export const createBill: RequestHandler = async (req, res, next) => {
  try {
    const bill = await Bill.create({
      billNumber: await generateBillNumber(),
      ...await prepareBill(req.body),
    });

    res.status(201).json({ success: true, data: bill });
  } catch (error) {
    next(error);
  }
};

export const updateBill: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);

    const bill = await Bill.findById(id);
    if (!bill) throw httpError('Bill not found', 404);

    Object.assign(bill, await prepareBill(req.body));
    await bill.save();
    res.json({ success: true, data: bill });
  } catch (error) {
    next(error);
  }
};

export const deleteBill: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const bill = await Bill.findByIdAndUpdate(id, { isActive: false }, { new: true });
    if (!bill) throw httpError('Bill not found', 404);
    res.json({ success: true, data: bill, message: 'Invoice deactivated' });
  } catch (error) {
    next(error);
  }
};
