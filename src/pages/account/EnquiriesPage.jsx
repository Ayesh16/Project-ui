import { Link, useSearchParams } from 'react-router';
import Pagination from '../../components/Pagination.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import { useMyEnquiries } from '../../hooks/useEnquiries.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { ENQUIRY_STATUS_LABELS, VISIT_SLOT_LABELS } from '../../config/options.js';
import { formatCalendarDate, formatDate, formatPriceShort, label } from '../../utils/format.js';

const FILTERS = [['', 'All'], ['new', 'Awaiting reply'], ['contacted', 'Contacted'], ['closed', 'Closed']];

// Enquiry history with statuses (FR-035, BRD screen 9).
export default function EnquiriesPage() {
  useDocumentTitle('My enquiries');
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const page = Number(searchParams.get('page') ?? 1);
  const { data, isPending, error, refetch } = useMyEnquiries({ page, status: status || undefined });

  return (
    <>
      <h2>My enquiries</h2>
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
      ) : data.data.enquiries.length === 0 ? (
        <EmptyState title={status ? 'No enquiries with this status' : 'No enquiries yet'} action={{ to: '/properties', label: 'Find a property' }}>
          When you contact an owner or agent, your enquiry and its status appear here.
        </EmptyState>
      ) : (
        <>
          <ul className="enquiry-list">
            {data.data.enquiries.map((e) => <EnquiryItem key={e.id} enquiry={e} />)}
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

function EnquiryItem({ enquiry }) {
  const p = enquiry.property;
  return (
    <li className="enquiry-item">
      {p?.thumbnailUrl ? <img src={p.thumbnailUrl} alt="" loading="lazy" /> : <div className="enquiry-item__noimg" />}
      <div className="enquiry-item__body">
        <div className="enquiry-item__top">
          <span className={`status status--${enquiry.status}`}>{label(ENQUIRY_STATUS_LABELS, enquiry.status)}</span>
          <span className="muted small">{enquiry.reference} · {formatDate(enquiry.createdAt)}</span>
        </div>
        <h3>
          {p?.available ? <Link to={`/properties/${p.id}`}>{p.title}</Link> : p?.title ?? enquiry.propertyReference}
          {p && !p.available && <span className="badge badge--muted">No longer available</span>}
        </h3>
        {p && <p className="muted small">{[p.location?.locality, p.location?.city].filter(Boolean).join(', ')} · {formatPriceShort(p.price)}</p>}
        {enquiry.type === 'visit_request' && enquiry.visit && (
          <p className="small"><strong>Visit requested:</strong> {formatCalendarDate(enquiry.visit.preferredDate)}, {label(VISIT_SLOT_LABELS, enquiry.visit.timeSlot)}</p>
        )}
        <p className="enquiry-item__message">{enquiry.message}</p>
        {enquiry.lister && <p className="muted small">Sent to {enquiry.lister.name} ({enquiry.lister.role})</p>}
      </div>
    </li>
  );
}
