import { NextFunction, Request, RequestHandler, Response } from 'express';

type AsyncFn = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/** Forwards rejected promises to the centralized error handler. */
export const asyncHandler =
  (fn: AsyncFn): RequestHandler =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };


// export const asyncHandler = (fn: AsyncFn) => {
//   return (req, res, next) => {
//     fn(req, res, next).catch(next);
//   };
// };