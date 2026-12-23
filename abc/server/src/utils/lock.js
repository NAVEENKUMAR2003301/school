const MAX = () => Number(process.env.MAX_LOGIN_ATTEMPTS || 5);
const MINUTES = () => Number(process.env.LOCKOUT_MINUTES || 15);

export function lockStatus(attempts) {
  if (attempts?.lockedUntil && attempts.lockedUntil > new Date()) {
    return { locked: true, until: attempts.lockedUntil };
  }
  return { locked: false };
}

export function bumpAttempts(attempts) {
  // A lock that has expired starts a fresh count.
  const expired = attempts?.lockedUntil && attempts.lockedUntil <= new Date();
  const count = (expired ? 0 : attempts?.count || 0) + 1;
  const lockedUntil = count >= MAX() ? new Date(Date.now() + MINUTES() * 60000) : null;
  return { count, lockedUntil };
}
