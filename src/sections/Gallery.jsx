import { useState } from 'react';

// Main photo plus a row of thumbnails (FR-021). The thumbnails are buttons, so
// they work with a keyboard (Tab + Enter) as well as a mouse or finger.
export default function Gallery({ images, title }) {
  const [index, setIndex] = useState(0);
  if (!images?.length) return <div className="gallery gallery--empty">No photos yet</div>;

  const current = images[Math.min(index, images.length - 1)];
  const go = (step) => setIndex((i) => (i + step + images.length) % images.length);

  return (
    <div className="gallery">
      <div className="gallery__main">
        {/* Meaningful alt text (NFR accessibility): which photo of what. */}
        <img src={current.url} alt={`Photo ${index + 1} of ${images.length}: ${title}`} width={current.width} height={current.height} />
        {images.length > 1 && (
          <>
            <button className="gallery__nav gallery__nav--prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
            <button className="gallery__nav gallery__nav--next" onClick={() => go(1)} aria-label="Next photo">›</button>
            <span className="gallery__count">{index + 1} / {images.length}</span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery__thumbs">
          {images.map((img, i) => (
            <button
              key={img.id}
              className={i === index ? 'is-active' : ''}
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
            >
              <img src={img.thumbnailUrl} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
