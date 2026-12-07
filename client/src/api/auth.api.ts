import type { ApiSuccess, AuthPayload, User } from '../types';
import { api } from './client';

export interface LoginInput {
  email: string;
  password: string;
  remember: boolean;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export async function loginRequest(input: LoginInput): Promise<AuthPayload> {
  const { data } = await api.post<ApiSuccess<AuthPayload>>('/auth/login', input);
  return data.data;
}

export async function registerRequest(input: RegisterInput): Promise<{ message: string }> {
  const { data } = await api.post<ApiSuccess<{ user: User }>>('/auth/register', input);
  return { message: data.message ?? 'Registration successful. You can now log in.' };
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout');
}

export async function meRequest(): Promise<User> {
  const { data } = await api.get<ApiSuccess<{ user: User }>>('/auth/me');
  return data.data.user;
}
