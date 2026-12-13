// Formatting helpers. Indian conventions: lakh/crore and 12,34,567 grouping.

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

// 8500000 → "₹85,00,000"
export function formatPrice(amount) {
  return amount == null ? 'Price on request' : rupees.format(amount);
}

// Up to 2 decimals, without trailing zeros: 1.50 → "1.5", 85.00 → "85".
const compact = (n) => String(Number(n.toFixed(2)));

// 8500000 → "₹85 Lakh", 32000000 → "₹3.2 Cr"
export function formatPriceShort(amount) {
  if (amount == null) return 'Price on request';
  if (amount >= 10_000_000) return `₹${compact(amount / 10_000_000)} Cr`;
  if (amount >= 100_000) return `₹${compact(amount / 100_000)} Lakh`;
  return formatPrice(amount);
}

// 1450 → "1,450 sq ft"
export function formatArea(sqft) {
  return sqft == null ? '' : `${sqft.toLocaleString('en-IN')} sq ft`;
}

// Dates come from the API in UTC; show them in India time.
export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
}

// "2026-12-20" (a calendar day from a visit request) → "20 Dec 2026".
// Parsed as UTC noon so no time zone can push it to a neighbouring day.
export function formatCalendarDate(ymd) {
  if (!ymd) return '';
  return new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// India's date as "YYYY-MM-DD", n days from today. Same rule as the API uses
// to validate visit dates, so the date picker offers exactly the allowed days.
export function istDate(daysFromToday = 0, now = Date.now()) {
  return new Date(now + 5.5 * 3600_000 + daysFromToday * 86_400_000).toISOString().slice(0, 10);
}

// Whole days from now until `iso`, rounded up: 0 once it has passed.
// "Expires in 1 day" should still show with a few hours left.
export function daysUntil(iso, now = Date.now()) {
  if (!iso) return null;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - now) / 86_400_000));
}

// "just now", "5 min ago", "3 h ago", "2 days ago", then the date.
// Recent things are easier to judge by age; older ones by their date.
export function timeAgo(iso, now = Date.now()) {
  if (!iso) return '';
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDate(iso);
}

// Looks up a display label, falling back to the raw value.
export const label = (labels, key) => labels[key] ?? key;
