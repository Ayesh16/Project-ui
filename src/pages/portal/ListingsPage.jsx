import { Link, useSearchParams } from 'react-router';
import Pagination from '../../components/Pagination.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import ListingActions from './ListingActions.jsx';
import ModerationNote from './ModerationNote.jsx';
import { useMyListings } from '../../hooks/usePortal.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PROPERTY_STATUS_LABELS } from '../../config/options.js';
import { formatDate, formatPriceShort, label } from '../../utils/format.js';

const FILTERS = [
  ['', 'All'],
  ['draft', 'Drafts'],
  ['submitted', 'Waiting for review'],
  ['changes_requested', 'Changes requested'],
  ['approved', 'Live'],
  ['paused', 'Paused'],
  ['sold', 'Sold'],
];

// "My properties" (FR-046): every listing of this user, in every status.
// As on the buyer pages, the filter and page live in the URL.
export default function ListingsPage() {
  useDocumentTitle('My listings');
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const page = Number(searchParams.get('page') ?? 1);
  const { data, isPending, error, refetch } = useMyListings({ status: status || undefined, page });

  return (
    <>
      <div className="section__head">
        <h2>My listings</h2>
        <Link className="btn btn--primary" to="/portal/listings/new">+ Add a listing</Link>
      </div>

      <div className="tabs" role="tablist" aria-label="Filter by status">
        {FILTERS.map(([value, text]) => (
          <button
            key={value}
            role="tab"
            aria-selected={status === value}
            className={status === value ? 'is-active' : ''}
            onClick={() => setSearchParams(value ? { status: value } : {})}
          >
            {text}
          </button>
        ))}
      </div>

      {isPending ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.data.properties.length === 0 ? (
        status ? (
          <EmptyState title="No listings with this status" />
        ) : (
          <EmptyState title="You have no listings yet" action={{ to: '/portal/listings/new', label: 'Add your first listing' }}>
            Create a draft, add photos, and submit it. Our team reviews every listing before it goes live.
          </EmptyState>
        )
      ) : (
        <>
          <ul className="listing-rows">
            {data.data.properties.map((p) => <ListingRow key={p.id} property={p} />)}
          </ul>
          <Pagination
            page={page}
            totalPages={data.meta.totalPages}
            onChange={(p) => setSearchParams({ ...(status && { status }), page: p })}
          />
        </>
      )}
    </>
  );
}

function ListingRow({ property: p }) {
  const cover = [...(p.images ?? [])].sort((a, b) => a.order - b.order)[0];
  const place = [p.location?.locality, p.location?.city].filter(Boolean).join(', ');
  return (
    <li className="listing-row">
      {cover ? <img src={cover.thumbnailUrl} alt="" loading="lazy" /> : <div className="listing-row__noimg">No photo</div>}
      <div className="listing-row__body">
        <div className="enquiry-item__top">
          <span className={`pstatus pstatus--${p.status}`}>{label(PROPERTY_STATUS_LABELS, p.status)}</span>
          <span className="muted small">{p.reference} · updated {formatDate(p.updatedAt)}</span>
        </div>
        <h3><Link to={`/portal/listings/${p.id}`}>{p.title}</Link></h3>
        <p className="muted small">
          {[place, p.price && formatPriceShort(p.price), `${p.images?.length ?? 0} photo${p.images?.length === 1 ? '' : 's'}`]
            .filter(Boolean).join(' · ')}
        </p>
        {p.status === 'approved' && p.expiresAt && <p className="small muted">Live until {formatDate(p.expiresAt)}</p>}
        <ModerationNote property={p} />
        <div className="listing-row__links">
          <Link to={`/portal/listings/${p.id}`}>Edit</Link>
          <Link to={`/properties/${p.id}`} state={{ from: '/portal', backLabel: 'Back to my listings' }}>
            {p.status === 'approved' ? 'View on site' : 'Preview'}
          </Link>
          {p.status !== 'draft' && <Link to={`/portal/enquiries?propertyId=${p.id}`}>Enquiries</Link>}
        </div>
        <ListingActions property={p} />
      </div>
    </li>
  );
}
