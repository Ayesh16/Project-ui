import { RENEWAL_WINDOW_DAYS } from '../config/options.js';
import { daysUntil } from './format.js';

// Where a listing stands in its 90-day validity, for the owner's portal.
// The server's rule (canRenewYet in listingWorkflow.js) is the real one; this
// only decides whether to show the Renew button and the reminder.
//
// Returns null for listings that have never been live (no expiry to talk
// about), otherwise { expired, daysLeft, soon, canRenew }.
export function expiryInfo(property, now = Date.now()) {
  const { status, expiresAt, pausedBy } = property;
  if (!expiresAt || !['approved', 'paused', 'expired'].includes(status)) return null;

  const daysLeft = daysUntil(expiresAt, now);
  // The date can pass a little before the server's hourly job marks it expired.
  const expired = status === 'expired' || new Date(expiresAt).getTime() <= now;
  const soon = !expired && daysLeft <= RENEWAL_WINDOW_DAYS;
  // Only EstateHub can lift a moderator's pause, so renewing would not help.
  const canRenew = pausedBy !== 'admin' && (expired || soon);
  return { expired, daysLeft, soon, canRenew };
}
