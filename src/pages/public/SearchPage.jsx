import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PropertyGrid } from '../../components/PropertyCard.jsx';
import Pagination from '../../components/Pagination.jsx';
import { EmptyState, ErrorState, Loading } from '../../components/States.jsx';
import { useSearchProperties } from '../../hooks/useProperties.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { CATEGORY_LABELS, CITIES, PRICE_OPTIONS, SORT_OPTIONS } from '../../config/options.js';
import { formatPriceShort } from '../../utils/format.js';

const FILTER_KEYS = ['city', 'locality', 'category', 'minPrice', 'maxPrice', 'minBedrooms', 'minArea', 'maxArea'];

// The URL is the single source of truth for the search:
//   /properties?city=Chennai&category=apartment&page=2
// Because of that, results can be bookmarked and shared, the browser's Back
// button restores the previous search, and returning from a listing shows the
// same results again (FR-016). React state only holds the half-edited form.
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = Object.fromEntries(searchParams); // { city: 'Chennai', page: '2', ... }
  const page = Number(params.page ?? 1);
  const sort = params.sort ?? 'newest';

  const { data, isPending, isPlaceholderData, error, refetch } = useSearchProperties(params);

  const title = params.city ? `Property for sale in ${params.city}` : 'Property for sale in Tamil Nadu';
  useDocumentTitle(title);

  // Any change except paging starts again from page 1.
  function update(changes, { resetPage = true } = {}) {
    const next = { ...params, ...changes };
    if (resetPage) delete next.page;
    for (const k of Object.keys(next)) if (next[k] === '' || next[k] == null) delete next[k];
    setSearchParams(next);
  }

  const hasFilters = FILTER_KEYS.some((k) => params[k]);

  return (
    <div className="container search">
      <h1>{title}</h1>

      <div className="search__layout">
        {/* key: re-create the form (resetting its fields) whenever the URL filters change */}
        <Filters key={searchParams.toString()} params={params} onApply={(f) => update(f)} />

        <section className="search__results" aria-labelledby="results-count">
          <div className="search__toolbar">
            <p id="results-count" aria-live="polite">
              {data ? `${data.meta.total} ${data.meta.total === 1 ? 'property' : 'properties'} found` : ' '}
            </p>
            <label className="search__sort">
              Sort by{' '}
              <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
                {Object.entries(SORT_OPTIONS).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </label>
          </div>

          {isPending ? (
            <Loading label="Finding properties…" />
          ) : error ? (
            <>
              <ErrorState error={error} onRetry={refetch} />
              <p><Link to="/properties">Clear all filters</Link></p>
            </>
          ) : data.data.properties.length === 0 ? (
            // FR-015: an empty state with a way out.
            <EmptyState title="No properties match your search" action={hasFilters ? { to: '/properties', label: 'Clear all filters' } : undefined}>
              Try a different city or a wider budget.
            </EmptyState>
          ) : (
            <div className={isPlaceholderData ? 'is-refreshing' : ''}>
              <PropertyGrid properties={data.data.properties} />
              <Pagination page={page} totalPages={data.meta.totalPages} onChange={(p) => update({ page: p }, { resetPage: false })} />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Filters({ params, onApply }) {
  // A local copy of the filters while the user edits; applied on submit.
  const [form, setForm] = useState(() => Object.fromEntries(FILTER_KEYS.map((k) => [k, params[k] ?? ''])));
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const isPlot = form.category === 'plot';

  return (
    // <details> is a native collapsible: on phones the filters fold away with no JavaScript.
    <details className="filters" open>
      <summary>Filters</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onApply(form);
        }}
      >
        <label>
          City
          <select value={form.city} onChange={set('city')}>
            <option value="">Any city</option>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>
          Area / locality
          <input value={form.locality} onChange={set('locality')} placeholder="e.g. Saravanampatti" />
        </label>
        <label>
          Property type
          <select value={form.category} onChange={set('category')}>
            <option value="">Any type</option>
            {Object.entries(CATEGORY_LABELS).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Budget</legend>
          <div className="filters__pair">
            <select aria-label="Minimum price" value={form.minPrice} onChange={set('minPrice')}>
              <option value="">No min</option>
              {PRICE_OPTIONS.map((p) => <option key={p} value={p}>{formatPriceShort(p)}</option>)}
            </select>
            <select aria-label="Maximum price" value={form.maxPrice} onChange={set('maxPrice')}>
              <option value="">No max</option>
              {PRICE_OPTIONS.map((p) => <option key={p} value={p}>{formatPriceShort(p)}</option>)}
            </select>
          </div>
        </fieldset>
        {!isPlot && (
          <label>
            Bedrooms
            <select value={form.minBedrooms} onChange={set('minBedrooms')}>
              <option value="">Any</option>
              {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </label>
        )}
        <fieldset>
          <legend>{isPlot ? 'Plot area' : 'Built-up area'} (sq ft)</legend>
          <div className="filters__pair">
            <input type="number" min="0" inputMode="numeric" aria-label="Minimum area" placeholder="Min" value={form.minArea} onChange={set('minArea')} />
            <input type="number" min="0" inputMode="numeric" aria-label="Maximum area" placeholder="Max" value={form.maxArea} onChange={set('maxArea')} />
          </div>
        </fieldset>
        <button className="btn btn--primary btn--block" type="submit">Apply filters</button>
        {Object.values(params).some(Boolean) && (
          <Link className="filters__clear" to="/properties">Clear all</Link>
        )}
      </form>
    </details>
  );
}
