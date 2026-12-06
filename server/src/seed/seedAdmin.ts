import { connectDatabase, disconnectDatabase } from '../config/db';
import { getAdminSeedEnv } from '../config/env';
import { User } from '../models/User';
import { hashPassword } from '../services/auth.service';

const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Idempotent: safe to run any number of times. Never overwrites an existing account. */
async function seedAdmin(): Promise<number> {
  const admin = getAdminSeedEnv();

  if (admin.name.length < 2 || admin.name.length > 80) throw new Error('ADMIN_NAME must be 2–80 characters.');
  if (!EMAIL_PATTERN.test(admin.email)) throw new Error('ADMIN_EMAIL is not a valid email address.');
  if (!PASSWORD_POLICY.test(admin.password)) {
    throw new Error('ADMIN_PASSWORD must be 8–72 characters with an uppercase letter, a lowercase letter and a number.');
  }

  await connectDatabase();

  const existing = await User.findOne({ email: admin.email });
  if (existing) {
    if (existing.role === 'admin') {
      console.log(`[seed] Administrator ${admin.email} already exists. Nothing to do.`);
      return 0;
    }
    console.error(
      `[seed] ${admin.email} already exists as a regular user. ` +
        'Use a different ADMIN_EMAIL (roles are never changed automatically).',
    );
    return 1;
  }

  const passwordHash = await hashPassword(admin.password);
  await User.create({ name: admin.name, email: admin.email, passwordHash, role: 'admin' });
  console.log(`[seed] Administrator created: ${admin.email}`);
  return 0;
}

seedAdmin()
  .then(async (code) => {
    await disconnectDatabase();
    process.exit(code);
  })
  .catch(async (error) => {
    console.error('[seed] failed:', error instanceof Error ? error.message : error);
    await disconnectDatabase().catch(() => undefined);
    process.exit(1);
  });
