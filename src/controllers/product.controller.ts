import { Request, RequestHandler } from 'express';
import { Types } from 'mongoose';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';

function paramId(req: Request): string {
  return typeof req.params.id === 'string' ? req.params.id : '';
}

function httpError(message: string, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

export const listProducts: RequestHandler = async (_req, res, next) => {
  try {
    const products = await Product.find().populate('categoryId', 'name').sort({ name: 1 });
    const data = products.map((product) => {
      const plain = product.toJSON() as any;
      plain.categoryName = plain.categoryId?.name || '';
      plain.categoryId = plain.categoryId?.id || plain.categoryId || null;
      return plain;
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const createProduct: RequestHandler = async (req, res, next) => {
  try {
    if (req.body.categoryId) {
      if (!Types.ObjectId.isValid(req.body.categoryId)) throw httpError('Invalid category ID format', 400);
      if (!await Category.findById(req.body.categoryId)) throw httpError('Category not found', 404);
    }
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    if (req.body.categoryId) {
      if (!Types.ObjectId.isValid(req.body.categoryId)) throw httpError('Invalid category ID format', 400);
      if (!await Category.findById(req.body.categoryId)) throw httpError('Category not found', 404);
    }
    const product = await Product.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!product) throw httpError('Product not found', 404);
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const product = await Product.findByIdAndDelete(id);
    if (!product) throw httpError('Product not found', 404);
    res.json({ success: true, data: null, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};
