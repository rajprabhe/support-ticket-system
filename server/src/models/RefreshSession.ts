import { Model, Schema, Types, model, models } from 'mongoose';

export interface IRefreshSession {
  jti: string;
  user: Types.ObjectId;
  remember: boolean;
  expiresAt: Date;
  revokedAt?: Date | null;
  replacedByJti?: string | null;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

const refreshSessionSchema = new Schema<IRefreshSession>(
  {
    jti: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    remember: { type: Boolean, required: true, default: false },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    replacedByJti: { type: String, default: null },
    ip: { type: String },
    userAgent: { type: String, maxlength: 300 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// MongoDB removes expired sessions automatically
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshSession: Model<IRefreshSession> =
  (models.RefreshSession as Model<IRefreshSession> | undefined) ??
  model<IRefreshSession>('RefreshSession', refreshSessionSchema);
