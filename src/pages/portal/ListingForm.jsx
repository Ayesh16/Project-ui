import Field from '../../components/Field.jsx';
import {
  AMENITY_LABELS, CATEGORY_LABELS, CITIES, FACING_LABELS, FURNISHING_LABELS, REQUIRED_SPECS, SPEC_LABELS, SPECS_BY_CATEGORY,
} from '../../config/options.js';
import { parseNumber } from '../../utils/listingForm.js';
import { formatPriceShort } from '../../utils/format.js';

const SELECT_SPECS = { facing: FACING_LABELS, furnishing: FURNISHING_LABELS };

// The listing details form (FR-041). A "controlled" form: the parent owns the
// values (`form`) and gets every change through `onChange`, because the parent
// also needs them, to know whether there are unsaved changes before submitting.
//
// `errors` uses the API's field names ("location.city", "specs.bedrooms"), so
// server validation messages land next to the right input with no mapping.
export default function ListingForm({ form, onChange, errors = {}, disabled = false, onSubmit, children }) {
  const set = (key) => (e) => onChange({ ...form, [key]: e.target.value });
  const setIn = (group, key) => (e) => onChange({ ...form, [group]: { ...form[group], [key]: e.target.value } });
  const toggleAmenity = (a) => (e) =>
    onChange({ ...form, amenities: e.target.checked ? [...form.amenities, a] : form.amenities.filter((x) => x !== a) });

  const specs = SPECS_BY_CATEGORY[form.category] ?? [];
  const required = REQUIRED_SPECS[form.category] ?? [];
  const price = parseNumber(form.price);

  return (
    <form className="listing-form" onSubmit={(e) => { e.preventDefault(); onSubmit(); }} noValidate>
      {/* A disabled <fieldset> disables every control inside it in one go. */}
      <fieldset disabled={disabled}>
        <section className="panel">
          <h2>Basics</h2>
          <Field label="Title" error={errors.title} hint="10–120 characters, e.g. “3 BHK apartment near Saravanampatti IT park”.">
            {(p) => <input {...p} value={form.title} onChange={set('title')} maxLength={120} />}
          </Field>
          <div className="field-row">
            <Field label="Property type" error={errors.category}>
              {(p) => (
                <select {...p} value={form.category} onChange={set('category')}>
                  {Object.entries(CATEGORY_LABELS).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              )}
            </Field>
            <Field
              label="Asking price (₹)"
              error={errors.price}
              hint={typeof price === 'number' && price > 0 ? `= ${formatPriceShort(price)}` : 'Whole rupees, e.g. 85,00,000'}
            >
              {(p) => <input {...p} inputMode="numeric" value={form.price} onChange={set('price')} />}
            </Field>
          </div>
        </section>

        <section className="panel">
          <h2>Location</h2>
          <div className="field-row">
            <Field label="Locality / area" error={errors['location.locality']}>
              {(p) => <input {...p} value={form.location.locality} onChange={setIn('location', 'locality')} />}
            </Field>
            <Field label="City" error={errors['location.city']} hint="Pick from the list so buyers searching that city find it.">
              {(p) => (
                <>
                  <input {...p} list="city-options" value={form.location.city} onChange={setIn('location', 'city')} />
                  <datalist id="city-options">
                    {CITIES.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </>
              )}
            </Field>
          </div>
          <div className="field-row">
            <Field label="District" error={errors['location.district']}>
              {(p) => <input {...p} value={form.location.district} onChange={setIn('location', 'district')} />}
            </Field>
            <Field label="PIN code" error={errors['location.pincode']}>
              {(p) => <input {...p} inputMode="numeric" maxLength={6} value={form.location.pincode} onChange={setIn('location', 'pincode')} />}
            </Field>
          </div>
          <Field label="Street address" error={errors['location.addressLine']} hint="Private: never shown on the site. Only our review team sees it.">
            {(p) => <input {...p} value={form.location.addressLine} onChange={setIn('location', 'addressLine')} />}
          </Field>
        </section>

        <section className="panel">
          <h2>{CATEGORY_LABELS[form.category]} details</h2>
          <div className="spec-grid">
            {specs.map((key) => (
              <Field
                key={key}
                label={`${SPEC_LABELS[key]}${required.includes(key) ? '' : ' (optional)'}`}
                error={errors[`specs.${key}`]}
              >
                {(p) =>
                  SELECT_SPECS[key] ? (
                    <select {...p} value={form.specs[key]} onChange={setIn('specs', key)}>
                      <option value="">Not specified</option>
                      {Object.entries(SELECT_SPECS[key]).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                    </select>
                  ) : (
                    <input {...p} inputMode="numeric" value={form.specs[key]} onChange={setIn('specs', key)} />
                  )
                }
              </Field>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Amenities</h2>
          <div className="amenity-picker">
            {Object.entries(AMENITY_LABELS).map(([value, text]) => (
              <label key={value} className="checkbox">
                <input type="checkbox" checked={form.amenities.includes(value)} onChange={toggleAmenity(value)} />
                <span>{text}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Description</h2>
          <Field
            label="Describe the property"
            error={errors.description}
            hint={`${form.description.trim().length} / 5000 characters. At least 30 are needed to submit.`}
          >
            {(p) => <textarea {...p} rows={7} maxLength={5000} value={form.description} onChange={set('description')} />}
          </Field>
        </section>
      </fieldset>

      {children /* the save bar, supplied by the page */}
    </form>
  );
}
