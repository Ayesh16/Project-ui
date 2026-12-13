import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import ReportForm from '../../sections/ReportForm.jsx';
import Pagination from '../../components/Pagination.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import { useReceivedEnquiries, useUpdateEnquiryStatus } from '../../hooks/usePortal.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { LISTER_ENQUIRY_STATUS_LABELS, VISIT_SLOT_LABELS } from '../../config/options.js';
import { formatCalendarDate, formatDate, label } from '../../utils/format.js';

const FILTERS = [['', 'All'], ['new', 'New'], ['contacted', 'Contacted'], ['closed', 'Closed']];

// Enquiries received about this user's listings (FR-073, BRD screen 10).
export default function InboxPage() {
  useDocumentTitle('Enquiries');
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const propertyId = searchParams.get('propertyId') ?? '';
  const page = Number(searchParams.get('page') ?? 1);
  const { data, isPending, error, refetch } = useReceivedEnquiries({
    status: status || undefined,
    propertyId: propertyId || undefined,
    page,
  });

  // Change one filter, keep the others, and go back to page 1.
  const setFilter = (changes) => {
    const next = { status, propertyId, ...changes };
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)));
  };

  const enquiries = data?.data.enquiries ?? [];
  const forListing = propertyId && enquiries[0]?.property;

  return (
    <>
      <h2>Enquiries</h2>
      <p className="muted small">
        Buyers agreed to share their contact details with you for this enquiry only. Please use them only to reply about the property.
      </p>

      {propertyId && (
        <p className="filter-chip">
          Showing enquiries for {forListing ? <strong>{forListing.title}</strong> : 'one listing'}
          <button className="btn btn--ghost" onClick={() => setFilter({ propertyId: '' })}>Show all</button>
        </p>
      )}

      <div className="tabs" role="tablist" aria-label="Filter by status">
        {FILTERS.map(([value, text]) => (
          <button
            key={value}
            role="tab"
            aria-selected={status === value}
            className={status === value ? 'is-active' : ''}
            onClick={() => setFilter({ status: value })}
          >
            {text}
          </button>
        ))}
      </div>

      {isPending ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : enquiries.length === 0 ? (
        <EmptyState title={status || propertyId ? 'No enquiries match' : 'No enquiries yet'}>
          When a buyer contacts you about a live listing, it appears here.
        </EmptyState>
      ) : (
        <>
          <ul className="enquiry-list">
            {enquiries.map((e) => <ReceivedEnquiry key={e.id} enquiry={e} />)}
          </ul>
          <Pagination
            page={page}
            totalPages={data.meta.totalPages}
            onChange={(p) => setSearchParams(Object.fromEntries(Object.entries({ status, propertyId, page: p }).filter(([, v]) => v)))}
          />
        </>
      )}
    </>
  );
}

function ReceivedEnquiry({ enquiry }) {
  const update = useUpdateEnquiryStatus();
  const [reporting, setReporting] = useState(false);
  const { contact, property: p, status } = enquiry;
  const setStatus = (next) => update.mutate({ id: enquiry.id, status: next });
  // A buyer who closed their account leaves an anonymised enquiry: no email,
  // no message, nobody left to contact or report.
  const buyerGone = !contact.email;

  return (
    <li className={`enquiry-item received ${status === 'new' ? 'received--new' : ''}`}>
      {p?.thumbnailUrl ? <img src={p.thumbnailUrl} alt="" loading="lazy" /> : <div className="enquiry-item__noimg" />}
      <div className="enquiry-item__body">
        <div className="enquiry-item__top">
          <span className={`status status--${status}`}>{label(LISTER_ENQUIRY_STATUS_LABELS, status)}</span>
          <span className="muted small">{enquiry.reference} · {formatDate(enquiry.createdAt)}</span>
        </div>
        <h3>
          {enquiry.type === 'visit_request' ? 'Visit request' : 'Enquiry'} about{' '}
          {p ? <Link to={`/portal/listings/${p.id}`}>{p.title}</Link> : enquiry.propertyReference}
        </h3>
        {enquiry.type === 'visit_request' && enquiry.visit && (
          <p className="small">
            <strong>Preferred visit:</strong> {formatCalendarDate(enquiry.visit.preferredDate)}, {label(VISIT_SLOT_LABELS, enquiry.visit.timeSlot)}
          </p>
        )}
        {/* Full message here (the buyer's list clamps it to two lines). */}
        <p className="received__message">{enquiry.message}</p>

        <div className="received__contact">
          <strong>{contact.name}</strong>
          {contact.phone && <a href={`tel:+91${contact.phone}`}>{contact.phone}</a>}
          {contact.email && (
            <a href={`mailto:${contact.email}?subject=${encodeURIComponent(`Your enquiry ${enquiry.reference} on EstateHub`)}`}>{contact.email}</a>
          )}
        </div>

        {status !== 'closed' && (
          <div className="listing-actions__buttons">
            {status === 'new' && (
              <button className="btn btn--primary" disabled={update.isPending} onClick={() => setStatus('contacted')}>
                Mark as contacted
              </button>
            )}
            <button className="btn btn--outline" disabled={update.isPending} onClick={() => setStatus('closed')}>
              Close
            </button>
          </div>
        )}
        {update.error && <p className="field__error" role="alert">{update.error.message}</p>}

        {buyerGone ? null : reporting ? (
          <ReportForm about="buyer" target={{ enquiryId: enquiry.id }} onClose={() => setReporting(false)} />
        ) : (
          <p className="small report-link">
            <button type="button" className="link-button" onClick={() => setReporting(true)}>Report this buyer</button>
          </p>
        )}
      </div>
    </li>
  );
}
