import { getAuthUser } from '../middleware/auth';
import { getDashboardStats } from '../services/dashboard.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';

/** Scope is derived from the authenticated role: users only ever see their own numbers. */
export const dashboardStats = asyncHandler(async (req, res) => {
  const user = getAuthUser(req);
  sendSuccess(res, 200, await getDashboardStats(user));
});
