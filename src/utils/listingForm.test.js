import { describe, expect, it } from 'vitest';
import {
  checkImageFiles, emptyForm, fromListing, missingForSubmit, move, numberFormatErrors, parseNumber, toPayload,
} from './listingForm.js';

const apartment = {
  title: '3 BHK apartment near the IT park',
  category: 'apartment',
  description: 'Bright, airy flat on a quiet street with covered parking.',
  price: 8_500_000,
  location: { addressLine: '12 Lake Road', locality: 'Saravanampatti', city: 'Coimbatore', pincode: '641035' },
  specs: { bedrooms: 3, bathrooms: 2, builtUpArea: 1450, floor: 0, facing: 'east' },
  amenities: ['lift'],
  images: [{ id: 'a' }],
};

describe('parseNumber', () => {
  it('accepts Indian digit grouping and spaces', () => {
    expect(parseNumber('85,00,000')).toBe(8_500_000);
    expect(parseNumber(' 1 450 ')).toBe(1450);
    expect(parseNumber('0')).toBe(0);
  });
  it('returns null for empty and passes junk through for the server to reject', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('85 lakh')).toBe('85lakh');
  });
});

describe('fromListing / toPayload', () => {
  it('round-trips a listing through the form', () => {
    const payload = toPayload(fromListing(apartment));
    expect(payload).toMatchObject({ title: apartment.title, category: 'apartment', price: 8_500_000, amenities: ['lift'] });
    expect(payload.location).toEqual({ addressLine: '12 Lake Road', locality: 'Saravanampatti', city: 'Coimbatore', district: '', pincode: '641035' });
    // floor 0 (ground) must survive: 0 is a value, not "empty".
    expect(payload.specs).toMatchObject({ bedrooms: 3, floor: 0, facing: 'east', plotArea: null, furnishing: null });
  });

  it('clears specs the new category does not use', () => {
    const form = { ...fromListing(apartment), category: 'plot' };
    form.specs = { ...form.specs, plotArea: '2400' };
    const { specs } = toPayload(form);
    expect(specs.plotArea).toBe(2400);
    expect(specs.facing).toBe('east');
    expect(specs.bedrooms).toBeNull();
    expect(specs.builtUpArea).toBeNull();
  });

  it('leaves out an empty price, locality, city and PIN code', () => {
    const payload = toPayload({ ...emptyForm(), title: 'A new listing title' });
    expect(payload).not.toHaveProperty('price');
    expect(payload.location).toEqual({ addressLine: '', district: '' });
  });
});

describe('numberFormatErrors', () => {
  it('flags words in number boxes, only for specs the category uses', () => {
    const form = { ...emptyForm(), price: '12 lakh', category: 'plot' };
    form.specs = { ...form.specs, plotArea: '2400 sq ft', bedrooms: 'three' };
    expect(numberFormatErrors(form)).toEqual({ price: 'Use digits only, e.g. 85,00,000', 'specs.plotArea': 'Use digits only' });
    expect(numberFormatErrors({ ...emptyForm(), price: '85,00,000' })).toEqual({});
  });
});

describe('missingForSubmit', () => {
  it('is empty for a complete listing', () => {
    expect(missingForSubmit(apartment)).toEqual([]);
  });
  it('lists what is missing, depending on the category', () => {
    const draft = { title: 'Plot near the bypass road', category: 'plot', location: { city: 'Salem' }, specs: {}, images: [] };
    expect(missingForSubmit(draft)).toEqual(['description', 'price', 'location.locality', 'location.pincode', 'specs.plotArea', 'images']);
  });
});

describe('checkImageFiles', () => {
  const file = (name, type = 'image/jpeg', size = 1000) => ({ name, type, size });
  it('accepts valid photos', () => {
    expect(checkImageFiles([file('a.jpg'), file('b.png', 'image/png')], 0)).toBeNull();
  });
  it('rejects wrong types, big files and too many photos', () => {
    expect(checkImageFiles([file('deed.pdf', 'application/pdf')], 0)).toMatch(/deed\.pdf/);
    expect(checkImageFiles([file('big.jpg', 'image/jpeg', 6 * 1024 * 1024)], 0)).toMatch(/5 MB/);
    expect(checkImageFiles(Array.from({ length: 11 }, (_, i) => file(`${i}.jpg`)), 0)).toMatch(/at most 10/);
    expect(checkImageFiles([file('a.jpg'), file('b.jpg')], 19)).toMatch(/add 1 more/);
    expect(checkImageFiles([file('a.jpg')], 20)).toMatch(/maximum/);
  });
});

describe('move', () => {
  it('swaps neighbours and ignores moves past the ends', () => {
    expect(move(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(move(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(move(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
  });
});
