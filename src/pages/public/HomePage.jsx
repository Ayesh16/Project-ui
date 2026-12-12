import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { PropertyGrid } from '../../components/PropertyCard.jsx';
import { ErrorState, Loading } from '../../components/States.jsx';
import { useSearchProperties } from '../../hooks/useProperties.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { CATEGORY_LABELS, CITIES, PRICE_OPTIONS } from '../../config/options.js';
import { toQueryString } from '../../services/api.js';
import { formatPriceShort } from '../../utils/format.js';

export default function HomePage() {
  useDocumentTitle(null);
  return (
    <>
      <Hero />
      <Categories />
      <RecentListings />
      <Locations />
      <HowItWorks />
    </>
  );
}

function Hero() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ city: '', category: '', maxPrice: '' });
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function onSubmit(e) {
    e.preventDefault(); // stop the browser's own full-page form submission
    navigate(`/properties${toQueryString(form)}`);
  }

  return (
    <section className="hero">
      <div className="container">
        <h1>Find your next property in Tamil Nadu</h1>
        <p className="hero__lead">Homes, plots and commercial spaces from verified owners and agents. Every listing is reviewed before it goes live.</p>

        <form className="hero__search" onSubmit={onSubmit} role="search">
          <label>
            <span>City</span>
            <select value={form.city} onChange={set('city')}>
              <option value="">Any city</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>
            <span>Property type</span>
            <select value={form.category} onChange={set('category')}>
              <option value="">Any type</option>
              {Object.entries(CATEGORY_LABELS).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
          <label>
            <span>Budget up to</span>
            <select value={form.maxPrice} onChange={set('maxPrice')}>
              <option value="">Any budget</option>
              {PRICE_OPTIONS.map((p) => <option key={p} value={p}>{formatPriceShort(p)}</option>)}
            </select>
          </label>
          <button className="btn btn--accent" type="submit">Search</button>
        </form>
      </div>
    </section>
  );
}

const CATEGORY_ICONS = { apartment: '🏢', independent_house: '🏠', villa: '🏡', plot: '📐', commercial: '🏬' };

function Categories() {
  return (
    <section className="section container" aria-labelledby="categories-title">
      <h2 id="categories-title">Browse by type</h2>
      <div className="categories">
        {Object.entries(CATEGORY_LABELS).map(([value, text]) => (
          <Link key={value} to={`/properties?category=${value}`} className="category-tile">
            <span aria-hidden="true">{CATEGORY_ICONS[value]}</span>
            {text}
          </Link>
        ))}
      </div>
    </section>
  );
}

// FR-004 allows "featured" listings only with an active paid promotion, which
// doesn't exist yet, so the home page honestly shows the newest listings instead.
function RecentListings() {
  const { data, isPending, error, refetch } = useSearchProperties({ sort: 'newest', limit: 6 });
  return (
    <section className="section container" aria-labelledby="recent-title">
      <div className="section__head">
        <h2 id="recent-title">Recently listed</h2>
        <Link to="/properties">View all →</Link>
      </div>
      {isPending ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.data.properties.length === 0 ? (
        <p className="muted">New listings will appear here soon.</p>
      ) : (
        <PropertyGrid properties={data.data.properties} />
      )}
    </section>
  );
}

function Locations() {
  return (
    <section className="section container" aria-labelledby="locations-title">
      <h2 id="locations-title">Popular locations</h2>
      <ul className="locations">
        {CITIES.map((city) => (
          <li key={city}>
            <Link to={`/properties?city=${encodeURIComponent(city)}`}>{city}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="section how" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title">How EstateHub works</h2>
        <ol className="how__steps">
          <li>
            <h3>Search</h3>
            <p>Filter by city, type, budget and size. Only reviewed, current listings are shown.</p>
          </li>
          <li>
            <h3>Shortlist</h3>
            <p>Save properties you like and compare them from your account.</p>
          </li>
          <li>
            <h3>Enquire</h3>
            <p>Send a question or request a visit. Your details go only to that listing's owner or agent.</p>
          </li>
        </ol>
        <div className="how__cta">
          <p>Selling a property?</p>
          <Link className="btn btn--accent" to="/register?role=owner">List your property</Link>
        </div>
      </div>
    </section>
  );
}
