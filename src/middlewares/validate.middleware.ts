import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      const error = new Error('Validation failed') as Error & {
        statusCode: number;
        details: typeof errors;
      };
      error.statusCode = 400;
      error.details = errors;
      next(error);
      return;
    }
    req.body = parsed.data;
    next();
  };
}
