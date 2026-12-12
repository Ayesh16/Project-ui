import { Link, useLocation } from 'react-router';
import FavouriteButton from './FavouriteButton.jsx';
import { CATEGORY_LABELS } from '../config/options.js';
import { formatArea, formatPriceShort, label } from '../utils/format.js';

// A listing in a grid. Works with both shapes the API sends:
//   - full public listings (search results): images[], specs
//   - summaries (favourites, enquiries): thumbnailUrl, available
export default function PropertyCard({ property }) {
  const location = useLocation();
  const thumbnail = property.thumbnailUrl ?? property.images?.[0]?.thumbnailUrl;
  const unavailable = property.available === false;
  const { bedrooms, bathrooms, builtUpArea, plotArea } = property.specs ?? {};
  const area = property.category === 'plot' ? plotArea : builtUpArea;

  const body = (
    <>
      <div className="card__image">
        {thumbnail ? (
          // loading="lazy": images below the fold are only downloaded when scrolled to.
          <img src={thumbnail} alt="" loading="lazy" width="480" height="320" />
        ) : (
          <div className="card__no-image">No photo</div>
        )}
        <span className="badge badge--light">{label(CATEGORY_LABELS, property.category)}</span>
      </div>
      <div className="card__body">
        <p className="card__price">{formatPriceShort(property.price)}</p>
        <h3 className="card__title">{property.title}</h3>
        <p className="card__location muted">
          {[property.location?.locality, property.location?.city].filter(Boolean).join(', ')}
        </p>
        {(bedrooms != null || area != null) && (
          <ul className="card__facts">
            {bedrooms != null && <li>{bedrooms} bed</li>}
            {bathrooms != null && <li>{bathrooms} bath</li>}
            {area != null && <li>{formatArea(area)}</li>}
          </ul>
        )}
        {unavailable && <p className="badge badge--muted">No longer available</p>}
      </div>
    </>
  );

  return (
    <article className={`card ${unavailable ? 'card--unavailable' : ''}`}>
      {unavailable ? (
        <div className="card__link">{body}</div>
      ) : (
        // state.from lets the detail page offer "Back to results" with the
        // same filters (FR-016).
        <Link className="card__link" to={`/properties/${property.id}`} state={{ from: location.pathname + location.search }}>
          {body}
        </Link>
      )}
      {/* Outside the link: a button inside a link is invalid HTML and confusing for keyboard users. */}
      <div className="card__fav">
        <FavouriteButton propertyId={property.id} title={property.title} />
      </div>
    </article>
  );
}

export function PropertyGrid({ properties }) {
  return (
    <div className="grid">
      {properties.map((p) => (
        <PropertyCard key={p.id} property={p} />
      ))}
    </div>
  );
}
