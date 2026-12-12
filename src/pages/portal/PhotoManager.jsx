import { useRef, useState } from 'react';
import { useDeleteImage, useReorderImages, useUploadImages } from '../../hooks/usePortal.js';
import { IMAGE_RULES, LIVE_STATUSES } from '../../config/options.js';
import { checkImageFiles, move } from '../../utils/listingForm.js';

// Photos (FR-044): upload, choose the cover, reorder, delete.
//
// Reordering uses buttons rather than drag-and-drop: they work with a keyboard,
// a screen reader and a phone, and need no library. The first photo is the
// cover shown on search results.
export default function PhotoManager({ property, editable }) {
  const upload = useUploadImages(property.id);
  const remove = useDeleteImage(property.id);
  const reorder = useReorderImages(property.id);
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState(null);

  const images = [...property.images].sort((a, b) => a.order - b.order);
  const isLive = LIVE_STATUSES.includes(property.status);
  const full = images.length >= IMAGE_RULES.maxImagesPerProperty;

  function onFiles(e) {
    const files = [...e.target.files];
    e.target.value = ''; // so choosing the same file again still fires onChange
    upload.reset();
    const problem = checkImageFiles(files, images.length);
    setLocalError(problem);
    if (problem || files.length === 0) return;
    upload.mutate(files);
  }

  const reorderTo = (ids) => reorder.mutate(ids);
  const ids = images.map((img) => img.id);

  function onDelete(img, index) {
    if (window.confirm(`Delete photo ${index + 1}?`)) remove.mutate(img.id);
  }

  const error = localError ?? upload.error?.message ?? remove.error?.message ?? reorder.error?.message;

  return (
    <section className="panel photos" aria-labelledby="photos-title">
      <div className="section__head">
        <h2 id="photos-title">Photos <span className="muted small">({images.length} / {IMAGE_RULES.maxImagesPerProperty})</span></h2>
        {editable && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept={IMAGE_RULES.allowedTypes.join(',')}
              multiple
              hidden
              onChange={onFiles}
            />
            <button type="button" className="btn btn--outline" onClick={() => inputRef.current.click()} disabled={upload.isPending || full}>
              {upload.isPending ? 'Uploading…' : '+ Add photos'}
            </button>
          </>
        )}
      </div>
      <p className="muted small">
        JPEG, PNG or WebP, up to 5 MB each and at least 400 × 300 px. Up to 10 at a time.
        {isLive && editable && ' Adding photos to a live listing sends it back for review.'}
      </p>

      {error && <p className="alert alert--error" role="alert">{error}</p>}
      {upload.isPending && <p className="small" role="status">Uploading and optimising your photos…</p>}

      {images.length === 0 ? (
        <div className="photos__empty">
          <p>No photos yet. Listings with clear photos get far more enquiries.</p>
          <p className="muted small">At least one photo is needed before you can submit.</p>
        </div>
      ) : (
        <ol className="photo-grid">
          {images.map((img, i) => (
            <li key={img.id} className="photo">
              <img src={img.thumbnailUrl} alt={`Photo ${i + 1}`} loading="lazy" />
              {i === 0 && <span className="badge photo__cover">Cover</span>}
              {editable && (
                <div className="photo__tools">
                  <button type="button" aria-label={`Move photo ${i + 1} earlier`} disabled={i === 0} onClick={() => reorderTo(move(ids, i, -1))}>←</button>
                  <button type="button" aria-label={`Move photo ${i + 1} later`} disabled={i === images.length - 1} onClick={() => reorderTo(move(ids, i, 1))}>→</button>
                  {i > 0 && (
                    <button type="button" onClick={() => reorderTo([img.id, ...ids.filter((x) => x !== img.id)])}>Make cover</button>
                  )}
                  <button type="button" className="photo__delete" aria-label={`Delete photo ${i + 1}`} disabled={remove.isPending} onClick={() => onDelete(img, i)}>
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
