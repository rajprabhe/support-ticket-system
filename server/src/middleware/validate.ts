import { NextFunction, Request, RequestHandler, Response } from 'express';
import { ValidationChain, validationResult } from 'express-validator';
import { AppError } from '../utils/AppError';

/** Runs express-validator chains and converts failures to a 422 AppError. */
export function validate(chains: ValidationChain[]): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      for (const chain of chains) {
        await chain.run(req);
      }
      const result = validationResult(req);
      if (result.isEmpty()) {
        next();
        return;
      }
      const errors = result.array({ onlyFirstError: true }).map((error) => ({
        field: error.type === 'field' ? error.path : error.type,
        message: String(error.msg),
      }));
      next(new AppError(422, 'Validation failed. Please check the highlighted fields.', 'VALIDATION_ERROR', errors));
    } catch (error) {
      next(error);
    }
  };
}
