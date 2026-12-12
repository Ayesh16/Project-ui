# EstateHub â€“ Customer Web

React + Vite site for buyers, plus the owner/agent portal under `/portal` (create and edit listings, photos, submit for review, enquiry inbox).

## Getting started

You need the API running on port 4000. Without MongoDB installed, the quickest way is the API's
in-memory mode, which also loads fictional sample listings and accounts:

```bash
# terminal 1: the API
cd ../estatehub-server
npm run dev:memory

# terminal 2: this site
npm install
npm run dev              # http://localhost:5173
```

Sample logins (printed by `dev:memory`): buyer `priya@example.com` / `password123`,
owner `owner@example.com` / `password123` (opens the portal), agent `agent@example.com` / `password123`.

`.env` is optional: `VITE_API_URL` defaults to `/api/v1`, which the Vite dev server proxies to
`http://localhost:4000` (set `API_PROXY_TARGET` to point it elsewhere).

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Unit tests (Vitest) |

## How it is organised

```
src/
  main.jsx            providers: React Query cache + router
  App.jsx             all routes
  services/api.js     fetch wrapper: one response format, ApiError
  hooks/              data hooks (React Query): useAuth, useProperties, useFavourites, useEnquiries, usePortal
  config/options.js   display labels for API values, cities, price steps, listing rules mirrored from the API
  utils/format.js     â‚¹ lakh/crore, areas, India-time dates
  components/         Layout, PropertyCard, FavouriteButton, Field, RequireAuth, States, Pagination
  sections/           larger page parts: Gallery, EnquiryForm
  pages/
    public/   home, search, property detail, 404
    auth/     login, register
    account/  buyer dashboard: favourites, enquiries, profile
    portal/   owner/agent portal: listings, editor (form, photos, submit), enquiry inbox
  styles/index.css    brand tokens (BRD Â§11) and all styles, mobile first
```

**Server data lives in React Query's cache, not in component state.** The logged-in user is the
cached answer to `GET /auth/me`; search results are cached per filter combination.

**The URL is the source of truth for search filters**, so results can be bookmarked and shared,
and Back returns to the same results (FR-016).

**The portal edits the same cached listing the public page shows** (`['properties','detail',id]`),
so after saving, the editor and its "Preview" agree without re-fetching. Listing rules (required
fields, photo limits) are copied in `config/options.js` only to warn early; the API enforces them.