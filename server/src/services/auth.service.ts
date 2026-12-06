import bcrypt from 'bcrypt';
import { HydratedDocument } from 'mongoose';
import { IUser, User } from '../models/User';
import { AppError } from '../utils/AppError';

export const BCRYPT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

let dummyHashPromise: Promise<string> | undefined;
/** Used to keep login timing similar whether or not the email exists. */
function getDummyHash(): Promise<string> {
  const promise = dummyHashPromise ?? bcrypt.hash('timing-equalizer-not-a-real-password', BCRYPT_ROUNDS);
  dummyHashPromise = promise;
  return promise;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<HydratedDocument<IUser>> {
  const email = input.email.toLowerCase();
  const existing = await User.exists({ email });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists.', 'EMAIL_TAKEN', [
      { field: 'email', message: 'An account with this email already exists.' },
    ]);
  }
  const passwordHash = await hashPassword(input.password);
  try {
    // role is deliberately NOT taken from input: public registration always creates a regular user.
    return await User.create({ name: input.name, email, passwordHash, role: 'user' });
  } catch (error) {
    if (typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000) {
      throw new AppError(409, 'An account with this email already exists.', 'EMAIL_TAKEN', [
        { field: 'email', message: 'An account with this email already exists.' },
      ]);
    }
    throw error;
  }
}

export async function authenticateUser(email: string, password: string): Promise<HydratedDocument<IUser>> {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const hash = user?.passwordHash ?? (await getDummyHash());
  const matches = await bcrypt.compare(password, hash);
  if (!user || !matches) {
    throw AppError.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
  }
  return user;
}
