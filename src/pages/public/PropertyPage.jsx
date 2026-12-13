import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import FavouriteButton from '../../components/FavouriteButton.jsx';
import ReportForm from '../../sections/ReportForm.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { PropertyGrid } from '../../components/PropertyCard.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import Gallery from '../../sections/Gallery.jsx';
import EnquiryForm from '../../sections/EnquiryForm.jsx';
import { useProperty, useSimilarProperties } from '../../hooks/useProperties.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import {
  AMENITY_LABELS, CATEGORY_LABELS, FACING_LABELS, FURNISHING_LABELS, LISTER_ROLE_LABELS, PERMISSIONS, PROPERTY_STATUS_LABELS,
} from '../../config/options.js';
import { formatArea, formatDate, formatPrice, formatPriceShort, label } from '../../utils/format.js';

export default function PropertyPage() {
  const { id } = useParams();
  const location = useLocation();
  const { data: property, isPending, error, refetch } = useProperty(id);
  useDocumentTitle(property?.title ?? 'Property');

  // FR-016: back to the exact search the buyer came from, if any.
  // The portal's "Preview" links pass their own label ("Back to editor").
  const backTo = location.state?.from ?? '/properties';
  const backLabel = location.state?.backLabel ?? 'Back to results';

  if (isPending) return <Loading />;
  if (error?.status === 404 || error?.code === 'INVALID_ID') {
    return (
      <div className="container">
        <EmptyState title="This property is not available" action={{ to: '/properties', label: 'Search properties' }}>
          It may have been sold, expired or removed by the lister.
        </EmptyState>
      </div>
    );
  }
  if (error) return <div className="container"><ErrorState error={error} onRetry={refetch} /></div>;

  const isLive = property.status === 'approved';
  const { location: loc } = property;

  return (
    <div className="container property">
      <Link className="back-link" to={backTo}>← {backLabel}</Link>

      {/* The owner previewing their own listing sees its real status (FR-026, FR-045). */}
      {!isLive && (
        <div className="alert alert--info">
          Preview: this listing is <strong>{label(PROPERTY_STATUS_LABELS, property.status)}</strong> and is not visible to the public.
        </div>
      )}

      <header className="property__header">
        <div>
          <p className="property__meta">
            <span className="badge">{label(CATEGORY_LABELS, property.category)}</span>
            <span className="muted">Ref. {property.reference}</span>
          </p>
          <h1>{property.title}</h1>
          <p className="muted">{[loc.locality, loc.city, loc.district !== loc.city && loc.district, loc.pincode].filter(Boolean).join(', ')}</p>
        </div>
        <div className="property__price">
          <p className="property__price-main">{formatPriceShort(property.price)}</p>
          <p className="muted">{formatPrice(property.price)}</p>
          {isLive && <FavouriteButton propertyId={property.id} title={property.title} variant="full" />}
        </div>
      </header>

      <div className="property__layout">
        <div className="property__main">
          <Gallery images={property.images} title={property.title} />

          <section className="panel">
            <h2>Key details</h2>
            <KeyFacts property={property} />
          </section>

          {property.description && (
            <section className="panel">
              <h2>About this property</h2>
              <p className="property__description">{property.description}</p>
            </section>
          )}

          {property.amenities?.length > 0 && (
            <section className="panel">
              <h2>Amenities</h2>
              <ul className="amenities">
                {property.amenities.map((a) => <li key={a}>{label(AMENITY_LABELS, a)}</li>)}
              </ul>
            </section>
          )}
        </div>

        <aside className="property__aside">
          {property.listedBy && (
            <div className="panel lister">
              <p className="muted">Listed by</p>
              <p className="lister__name">{property.listedBy.name}</p>
              <p className="badge badge--light">{label(LISTER_ROLE_LABELS, property.listedBy.role)}</p>
              {property.publishedAt && <p className="muted small">Listed on {formatDate(property.publishedAt)}</p>}
            </div>
          )}
          {isLive && <EnquiryForm property={property} />}
          <p className="small muted safety-note">
            Never pay a token amount before visiting the property and verifying the documents.
          </p>
          {isLive && <ReportListing property={property} />}
        </aside>
      </div>

      {isLive && <Similar property={property} />}
    </div>
  );
}

// "Report this listing" (BR-14). Visitors are asked to log in first; staff
// don't report through the website (they moderate directly).
function ReportListing({ property }) {
  const { user, isLoading, can } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  if (isLoading) return null;
  if (!user) {
    return (
      <p className="small report-link">
        <Link to="/login" state={{ from: location.pathname, reason: 'Log in to report a listing.' }}>Report this listing</Link>
      </p>
    );
  }
  if (!can(PERMISSIONS.REPORT_CREATE)) return null;
  if (open) return <ReportForm about="listing" target={{ propertyId: property.id }} onClose={() => setOpen(false)} />;
  return (
    <p className="small report-link">
      <button type="button" className="link-button" onClick={() => setOpen(true)}>Report this listing</button>
    </p>
  );
}

// Only the specifications this listing actually has (FR-022).
function KeyFacts({ property }) {
  const s = property.specs ?? {};
  const facts = [
    ['Bedrooms', s.bedrooms],
    ['Bathrooms', s.bathrooms],
    ['Built-up area', s.builtUpArea != null && formatArea(s.builtUpArea)],
    ['Plot area', s.plotArea != null && formatArea(s.plotArea)],
    ['Floor', s.floor != null && (s.floor === 0 ? 'Ground' : s.floor) + (s.totalFloors ? ` of ${s.totalFloors}` : '')],
    ['Facing', s.facing && label(FACING_LABELS, s.facing)],
    ['Furnishing', s.furnishing && label(FURNISHING_LABELS, s.furnishing)],
    ['Age', s.ageYears != null && (s.ageYears === 0 ? 'New' : `${s.ageYears} years`)],
    ['Price per sq ft', property.price && s.builtUpArea && `₹${Math.round(property.price / s.builtUpArea).toLocaleString('en-IN')}`],
  ].filter(([, value]) => value != null && value !== false && value !== '');

  return (
    <dl className="facts">
      {facts.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Similar({ property }) {
  const { data } = useSimilarProperties(property);
  if (!data?.length) return null;
  return (
    <section className="section" aria-labelledby="similar-title">
      <h2 id="similar-title">Similar properties in {property.location.city}</h2>
      <PropertyGrid properties={data} />
    </section>
  );
}
