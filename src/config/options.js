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
};

export const PERMISSIONS = {
  FAVOURITE_MANAGE: 'favourite:manage',
  ENQUIRY_CREATE: 'enquiry:create',
  ENQUIRY_VIEW_OWN: 'enquiry:view_own',
  PROPERTY_MANAGE_OWN: 'property:manage_own',
};
