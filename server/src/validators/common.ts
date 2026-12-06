import { param } from 'express-validator';

export const objectIdParam = (name = 'id') =>
  param(name).isString().bail().isMongoId().withMessage('Invalid identifier.');
