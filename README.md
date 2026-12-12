# EstateHub – Customer Web

React + Vite site for buyers, plus the owner/agent portal (role-separated routes under `/portal`).

```
src/
  assets/  components/  sections/  hooks/  services/  store/  styles/
  pages/
    public/   home, search, property detail, policies
    auth/     login, register, password recovery
    account/  buyer dashboard, favourites, enquiries
    portal/   owner/agent dashboard, listings, enquiries
```

## Getting started

```bash
npm install
cp .env.example .env     # VITE_API_URL points at the EstateHub API
npm run dev              # http://localhost:5173
```

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
