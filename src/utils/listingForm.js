// The listing form's data logic, kept out of the components so it can be unit
// tested without rendering anything.
//
// Why a separate "form shape"? HTML inputs always hold STRINGS ("3", "", "85,00,000"),
// while the API wants numbers, null for "no value" and nested groups. So:
//   listing from API ──fromListing()──▶ form strings ──(user edits)──▶ toPayload() ──▶ API
import { IMAGE_RULES, REQUIRED_SPECS, SPECS_BY_CATEGORY } from '../config/options.js';

const ALL_SPECS = ['bedrooms', 'bathrooms', 'builtUpArea', 'plotArea', 'floor', 'totalFloors', 'facing', 'furnishing', 'ageYears'];
const TEXT_SPECS = ['facing', 'furnishing']; // chosen from a list, not numbers
const LOCATION_FIELDS = ['addressLine', 'locality', 'city', 'district', 'pincode'];

const str = (v) => (v == null ? '' : String(v));

export function emptyForm() {
  return {
    title: '',
    category: 'apartment',
    description: '',
    price: '',
    location: Object.fromEntries(LOCATION_FIELDS.map((f) => [f, ''])),
    specs: Object.fromEntries(ALL_SPECS.map((f) => [f, ''])),
    amenities: [],
  };
}

// API listing → form strings.
export function fromListing(p) {
  return {
    title: str(p.title),
    category: p.category,
    description: str(p.description),
    price: str(p.price),
    location: Object.fromEntries(LOCATION_FIELDS.map((f) => [f, str(p.location?.[f])])),
    specs: Object.fromEntries(ALL_SPECS.map((f) => [f, str(p.specs?.[f])])),
    amenities: p.amenities ?? [],
  };
}

// "85,00,000" or "85 00 000" → 8500000. Anything that is not a plain number is
// passed through unchanged so the SERVER reports it as invalid (one source of
// truth for the rules) instead of the browser silently dropping it.
export function parseNumber(text) {
  const cleaned = text.replace(/[,\s]/g, '');
  if (cleaned === '') return null;
  return /^-?\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : cleaned;
}

// Form strings → the body for POST/PATCH /properties.
export function toPayload(form) {
  const payload = {
    title: form.title.trim(),
    category: form.category,
    description: form.description.trim(),
    amenities: form.amenities,
  };

  const price = parseNumber(form.price);
  if (price != null) payload.price = price; // the API cannot clear a price, only change it

  // Location: the API rejects an EMPTY locality/city/PIN code (they have
  // minimum lengths), so empty ones are left out. The optional address line and
  // district may be sent empty, which clears them.
  payload.location = {};
  for (const f of LOCATION_FIELDS) {
    const value = form.location[f].trim();
    if (value || f === 'addressLine' || f === 'district') payload.location[f] = value;
  }

  // Specs: every spec is sent. Ones this category doesn't use, or that were left
  // empty, are sent as null, which clears them on the server. So switching an
  // apartment to a plot really removes its bedrooms, instead of leaving stale
  // values that would show up on the plot's page.
  const used = SPECS_BY_CATEGORY[form.category] ?? [];
  payload.specs = {};
  for (const f of ALL_SPECS) {
    const raw = form.specs[f].trim();
    if (!used.includes(f) || raw === '') payload.specs[f] = null;
    else payload.specs[f] = TEXT_SPECS.includes(f) ? raw : parseNumber(raw);
  }

  return payload;
}

// Number boxes that hold something other than digits ("12 lakh", "2.5k").
// Caught in the browser because the server's answer for a string where a
// number belongs is a technical "expected number" message. The RULES (ranges,
// whole rupees) stay on the server; this only checks the text is a number.
export function numberFormatErrors(form) {
  const errors = {};
  if (typeof parseNumber(form.price) === 'string') errors.price = 'Use digits only, e.g. 85,00,000';
  for (const f of SPECS_BY_CATEGORY[form.category] ?? []) {
    if (!TEXT_SPECS.includes(f) && typeof parseNumber(form.specs[f]) === 'string') errors[`specs.${f}`] = 'Use digits only';
  }
  return errors;
}

// Human names for the fields the API may report as missing or invalid.
export const FIELD_NAMES = {
  title: 'Title',
  description: 'Description (at least 30 characters)',
  price: 'Price',
  category: 'Category',
  'location.locality': 'Locality',
  'location.city': 'City',
  'location.pincode': 'PIN code',
  'specs.bedrooms': 'Bedrooms',
  'specs.bathrooms': 'Bathrooms',
  'specs.builtUpArea': 'Built-up area',
  'specs.plotArea': 'Plot area',
  images: 'At least one photo',
};

// What still needs filling in before the listing can be submitted. A copy of
// Property.missingFieldsForSubmit() on the server, used to show a checklist;
// the server repeats the check when "Submit" is pressed.
export function missingForSubmit(p) {
  const missing = [];
  if (!p.title || p.title.length < 10) missing.push('title');
  if (!p.description || p.description.length < 30) missing.push('description');
  if (!p.price) missing.push('price');
  for (const f of ['locality', 'city', 'pincode']) if (!p.location?.[f]) missing.push(`location.${f}`);
  for (const f of REQUIRED_SPECS[p.category] ?? []) if (p.specs?.[f] == null) missing.push(`specs.${f}`);
  if (!p.images?.length) missing.push('images');
  return missing;
}

// Checks chosen files before uploading, so an obvious mistake (a PDF, a
// 12 MB photo) is reported at once instead of after a slow upload.
// Returns an error message, or null when the files look fine.
export function checkImageFiles(files, existingCount) {
  if (files.length === 0) return null;
  if (files.length > IMAGE_RULES.maxFilesPerRequest) {
    return `Choose at most ${IMAGE_RULES.maxFilesPerRequest} photos at a time.`;
  }
  if (existingCount + files.length > IMAGE_RULES.maxImagesPerProperty) {
    const left = IMAGE_RULES.maxImagesPerProperty - existingCount;
    return left > 0
      ? `A listing can have ${IMAGE_RULES.maxImagesPerProperty} photos. You can add ${left} more.`
      : `This listing already has the maximum of ${IMAGE_RULES.maxImagesPerProperty} photos.`;
  }
  for (const f of files) {
    if (!IMAGE_RULES.allowedTypes.includes(f.type)) return `"${f.name}" is not a JPEG, PNG or WebP image.`;
    if (f.size > IMAGE_RULES.maxFileBytes) return `"${f.name}" is larger than 5 MB.`;
  }
  return null;
}

// Moves item `index` by `delta` places (−1 = earlier, +1 = later) in a copy of the list.
export function move(list, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}
