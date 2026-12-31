import { Request, RequestHandler } from 'express';
import { Types } from 'mongoose';
import { Category } from '../models/category.model';
import { Bill } from '../models/bill.model';

function httpError(message: string, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

function paramId(req: Request): string {
  return typeof req.params.id === 'string' ? req.params.id : '';
}

export const listCategories: RequestHandler = async (req, res, next) => {
  try {
    const filter: Record<string, unknown> = {};
    if (req.query.activeOnly === 'true') filter.isActive = true;
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      filter.name = { $regex: req.query.search.trim(), $options: 'i' };
    }
    const categories = await Category.find(filter).sort({ name: 1 });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const getCategory: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const category = await Category.findById(id);
    if (!category) throw httpError('Category not found', 404);
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const createCategory: RequestHandler = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const updateCategory: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const category = await Category.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!category) throw httpError('Category not found', 404);
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const category = await Category.findById(id);
    if (!category) throw httpError('Category not found', 404);

    const referenced = await Bill.exists({ 'items.categoryId': category._id });
    if (referenced) {
      category.isActive = false;
      await category.save();
      res.json({ success: true, data: category, message: 'Category is referenced by bills and was deactivated' });
      return;
    }

    await category.deleteOne();
    res.json({ success: true, data: null, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};
