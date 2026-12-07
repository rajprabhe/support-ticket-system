import type { ApiSuccess, DashboardStats } from '../types';
import { api } from './client';

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<ApiSuccess<DashboardStats>>('/dashboard/stats');
  return data.data;
}
