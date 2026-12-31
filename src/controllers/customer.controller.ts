import { Request, RequestHandler } from 'express';
import { Types } from 'mongoose';
import { Customer } from '../models/customer.model';

function paramId(req: Request): string {
  return typeof req.params.id === 'string' ? req.params.id : '';
}

function httpError(message: string, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

export const listCustomers: RequestHandler = async (req, res, next) => {
  try {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const search = req.query.search.trim();
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
      ];
    }
    const customers = await Customer.find(filter).sort({ name: 1 });
    res.json({ success: true, data: customers });
  } catch (error) {
    next(error);
  }
};

export const findCustomer: RequestHandler = async (req, res, next) => {
  try {
    const mobile = typeof req.query.mobile === 'string' ? req.query.mobile.trim() : '';
    if (!mobile) throw httpError('Mobile number is required', 400);
    const customer = await Customer.findOne({ mobile });
    if (!customer) throw httpError('Customer not found', 404);
    res.json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

export const createCustomer: RequestHandler = async (req, res, next) => {
  try {
    const customer = await Customer.create(req.body);
    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const customer = await Customer.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!customer) throw httpError('Customer not found', 404);
    res.json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer: RequestHandler = async (req, res, next) => {
  try {
    const id = paramId(req);
    if (!Types.ObjectId.isValid(id)) throw httpError('Invalid ID format', 400);
    const customer = await Customer.findByIdAndDelete(id);
    if (!customer) throw httpError('Customer not found', 404);
    res.json({ success: true, data: null, message: 'Customer deleted' });
  } catch (error) {
    next(error);
  }
};
