// Display labels for the values the API uses. The API stores keys such as
// "independent_house"; how they are worded on screen is a frontend concern.
// Keep the keys in step with estatehub-server/src/config/property.js.

export const CATEGORY_LABELS = {
  apartment: 'Apartment',
  independent_house: 'Independent house',
  villa: 'Villa',
  plot: 'Plot / land',
  commercial: 'Commercial',
};

export const FACING_LABELS = {
  north: 'North', south: 'South', east: 'East', west: 'West',
  north_east: 'North-east', north_west: 'North-west', south_east: 'South-east', south_west: 'South-west',
};

export const FURNISHING_LABELS = {
  unfurnished: 'Unfurnished',
  semi_furnished: 'Semi-furnished',
  furnished: 'Furnished',
};

export const AMENITY_LABELS = {
  lift: 'Lift',
  power_backup: 'Power backup',
  car_parking: 'Car parking',
  security: '24×7 security',
  cctv: 'CCTV',
  gated_community: 'Gated community',
  swimming_pool: 'Swimming pool',
  gym: 'Gym',
  clubhouse: 'Clubhouse',
  children_play_area: "Children's play area",
  garden: 'Garden',
  rainwater_harvesting: 'Rainwater harvesting',
  borewell: 'Borewell',
  corporation_water: 'Corporation water',
};

export const LISTER_ROLE_LABELS = { owner: 'Owner', agent: 'Agent' };

// Supported Tamil Nadu locations (FR-005). Search matches the city name exactly,
// so offering a list avoids "Trichy" vs "Tiruchirappalli" mismatches.
export const CITIES = [
  'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem',
  'Tirunelveli', 'Erode', 'Vellore', 'Thanjavur', 'Thoothukudi',
];

// Budget options in rupees (1 lakh = 1,00,000; 1 crore = 100 lakh).
export const PRICE_OPTIONS = [
  1_000_000, 2_500_000, 5_000_000, 7_500_000, 10_000_000, 15_000_000, 20_000_000, 50_000_000,
];

export const SORT_OPTIONS = {
  newest: 'Newest first',
  price_asc: 'Price: low to high',
  price_desc: 'Price: high to low',
};

export const VISIT_SLOT_LABELS = {
  morning: 'Morning (9 am – 12 pm)',
  afternoon: 'Afternoon (12 – 4 pm)',
  evening: 'Evening (4 – 7 pm)',
};

// How the buyer sees each enquiry status.
export const ENQUIRY_STATUS_LABELS = {
  new: 'Awaiting reply',
  contacted: 'Lister has contacted you',
  closed: 'Closed',
};

export const PROPERTY_STATUS_LABELS = {
  draft: 'Draft',
  submitted: 'Waiting for review',
  under_review: 'Under review',
  changes_requested: 'Changes requested',
  approved: 'Live',
  rejected: 'Rejected',
  paused: 'Paused',
  expired: 'Expired',
  sold: 'Sold',
  removed: 'Removed',
  withdrawn: 'Withdrawn',
};

// How the lister sees the same enquiry statuses.
export const LISTER_ENQUIRY_STATUS_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  closed: 'Closed',
};

export const PERMISSIONS = {
  FAVOURITE_MANAGE: 'favourite:manage',
  ENQUIRY_CREATE: 'enquiry:create',
  ENQUIRY_VIEW_OWN: 'enquiry:view_own',
  PROPERTY_CREATE: 'property:create',
  PROPERTY_MANAGE_OWN: 'property:manage_own',
  ENQUIRY_MANAGE_RECEIVED: 'enquiry:manage_received',
  REPORT_CREATE: 'report:create',
  ACCOUNT_CLOSE_OWN: 'account:close_own',
};

// "Why are you leaving?" (optional). Keys match estatehub-server/src/config/account.js.
// Which ones are offered depends on the role: a buyer hasn't sold a property.
export const CLOSURE_REASONS = {
  found_property: { label: 'I found a property', roles: ['buyer'] },
  sold_property: { label: 'I sold my property, or stopped selling', roles: ['owner', 'agent'] },
  not_useful: { label: "EstateHub wasn't useful to me" },
  too_many_messages: { label: 'I get too many messages or emails' },
  privacy: { label: "I'm worried about my privacy" },
  other: { label: 'Another reason' },
};

// Reasons for reporting (keep the keys in step with estatehub-server/src/config/report.js).
export const LISTING_REPORT_REASONS = {
  fraud: 'Fraud or scam (for example, asks for money before a visit)',
  wrong_details: 'Wrong price, location or details',
  not_available: 'Already sold or not available',
  duplicate: 'Duplicate of another listing',
  wrong_photos: 'Photos are not of this property',
  offensive: 'Offensive or inappropriate content',
  other: 'Something else',
};
export const BUYER_REPORT_REASONS = {
  spam: 'Spam or advertising',
  abusive: 'Abusive or threatening messages',
  fraud: 'Fraud or scam',
  other: 'Something else',
};

// ── Listing rules: keep in step with estatehub-server/src/config/property.js ──
// The server enforces all of these. The copies here only let the form warn
// early (wrong file type, missing fields) instead of after a round trip.

// Which specifications each category asks for, in display order...
export const SPECS_BY_CATEGORY = {
  apartment: ['bedrooms', 'bathrooms', 'builtUpArea', 'floor', 'totalFloors', 'facing', 'furnishing', 'ageYears'],
  independent_house: ['bedrooms', 'bathrooms', 'builtUpArea', 'plotArea', 'totalFloors', 'facing', 'furnishing', 'ageYears'],
  villa: ['bedrooms', 'bathrooms', 'builtUpArea', 'plotArea', 'totalFloors', 'facing', 'furnishing', 'ageYears'],
  plot: ['plotArea', 'facing'],
  commercial: ['builtUpArea', 'floor', 'totalFloors', 'facing', 'furnishing', 'ageYears'],
};

// ...and which of those must be filled in before submitting (REQUIRED_SPECS).
export const REQUIRED_SPECS = {
  apartment: ['bedrooms', 'bathrooms', 'builtUpArea'],
  independent_house: ['bedrooms', 'bathrooms', 'builtUpArea', 'plotArea'],
  villa: ['bedrooms', 'bathrooms', 'builtUpArea', 'plotArea'],
  plot: ['plotArea'],
  commercial: ['builtUpArea'],
};

export const SPEC_LABELS = {
  bedrooms: 'Bedrooms',
  bathrooms: 'Bathrooms',
  builtUpArea: 'Built-up area (sq ft)',
  plotArea: 'Plot area (sq ft)',
  floor: 'Floor (0 = ground)',
  totalFloors: 'Total floors',
  facing: 'Facing',
  furnishing: 'Furnishing',
  ageYears: 'Age of property (years)',
};

export const IMAGE_RULES = {
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxFileBytes: 5 * 1024 * 1024,
  maxFilesPerRequest: 10,
  maxImagesPerProperty: 20,
};

// Statuses in which the owner may edit (EDITABLE_STATUSES in listingWorkflow.js).
export const EDITABLE_STATUSES = ['draft', 'changes_requested', 'approved', 'paused'];
// Editing these sends the listing back to moderation (FR-048).
export const LIVE_STATUSES = ['approved', 'paused'];

// Listing validity (LISTING_VALIDITY_DAYS and RENEWAL_WINDOW_DAYS in the
// server's config/property.js): live for 90 days, renewable in the last 7.
export const LISTING_VALIDITY_DAYS = 90;
export const RENEWAL_WINDOW_DAYS = 7;
