import { body, query } from 'express-validator';
import {
  TICKET_DESCRIPTION_MAX,
  TICKET_DESCRIPTION_MIN,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TICKET_TITLE_MAX,
  TICKET_TITLE_MIN,
} from '../models/Ticket';
import { objectIdParam } from './common';

const titleRule = (optional: boolean) => {
  const chain = body('title');
  if (optional) chain.optional();
  return chain
    .isString().withMessage('Title is required.').bail()
    .trim()
    .isLength({ min: TICKET_TITLE_MIN, max: TICKET_TITLE_MAX })
    .withMessage(`Title must be between ${TICKET_TITLE_MIN} and ${TICKET_TITLE_MAX} characters.`);
};

const descriptionRule = (optional: boolean) => {
  const chain = body('description');
  if (optional) chain.optional();
  return chain
    .isString().withMessage('Description is required.').bail()
    .trim()
    .isLength({ min: TICKET_DESCRIPTION_MIN, max: TICKET_DESCRIPTION_MAX })
    .withMessage(`Description must be between ${TICKET_DESCRIPTION_MIN} and ${TICKET_DESCRIPTION_MAX} characters.`);
};

const priorityRule = (optional: boolean) => {
  const chain = body('priority');
  if (optional) chain.optional();
  return chain
    .isString().withMessage('Priority is required.').bail()
    .isIn([...TICKET_PRIORITIES]).withMessage('Priority must be Low, Medium or High.');
};

// createdBy, status and timestamps are never validated or read from the body.
export const createTicketRules = [titleRule(false), descriptionRule(false), priorityRule(false)];

export const updateTicketRules = [
  objectIdParam('id'),
  titleRule(true),
  descriptionRule(true),
  priorityRule(true),
  body().custom((_value, { req }) => {
    const b = req.body as Record<string, unknown>;
    if (b.title === undefined && b.description === undefined && b.priority === undefined) {
      throw new Error('Provide at least one field to update.');
    }
    return true;
  }),
];

export const ticketIdRules = [objectIdParam('id')];

export const updateStatusRules = [
  objectIdParam('id'),
  body('status')
    .isString().withMessage('Status is required.').bail()
    .isIn([...TICKET_STATUSES]).withMessage('Status must be Open, In Progress or Resolved.'),
];

export const listQueryRules = [
  query('page').optional().isString().bail().isInt({ min: 1, max: 100000 }).withMessage('Invalid page.'),
  query('limit').optional().isString().bail().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.'),
  query('search').optional().isString().withMessage('Invalid search term.').bail().isLength({ max: 100 }).withMessage('Search term is too long.'),
  query('status').optional().isString().bail().isIn([...TICKET_STATUSES]).withMessage('Invalid status filter.'),
  query('priority').optional().isString().bail().isIn([...TICKET_PRIORITIES]).withMessage('Invalid priority filter.'),
  query('sortBy').optional().isString().bail().isIn(['createdAt', 'updatedAt']).withMessage('Invalid sort field.'),
  query('order').optional().isString().bail().isIn(['asc', 'desc']).withMessage('Invalid sort order.'),
];
