import { useEffect } from 'react';

// Sets the browser tab title, e.g. "Search properties · EstateHub".
// Each page has its own title, which also helps screen-reader users and bookmarks.
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · EstateHub` : 'EstateHub: Buy property in Tamil Nadu';
  }, [title]);
}
