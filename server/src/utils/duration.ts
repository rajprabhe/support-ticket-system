const UNIT_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

/** Parses strings such as "15m", "12h" or "7d" into milliseconds. */
export function parseDuration(value: string, name = 'duration'): number {
  const match = /^(\d+)([smhd])$/.exec(value.trim());
  if (!match) {
    throw new Error(`Invalid ${name} "${value}". Use a number followed by s, m, h or d (e.g. 15m, 7d).`);
  }
  const amount = Number(match[1]);
  const unit = UNIT_MS[match[2] as string] as number;
  const ms = amount * unit;
  if (ms <= 0) throw new Error(`Invalid ${name} "${value}". It must be greater than zero.`);
  return ms;
}
