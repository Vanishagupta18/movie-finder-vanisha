# 🎬 Movie Finder

A movie discovery app built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS**, powered by the **OMDb API**. Browse popular movies, search by title with debounced live results, open a full details page, and save favorites that persist in `localStorage`.

> Repository: `movie-finder-vanisha`

---

## ✨ Features

- **Browse movies** — responsive grid showing poster, title, release year, and rating.
- **Search** — search by title with results updating as you type, debounced at 500ms so it doesn't fire a request per keystroke.
- **Movie details** — dedicated page per movie with poster, title, IMDb rating, full release date, genres, runtime, and overview.
- **Favorites** — add/remove from any card or the details page; persisted to `localStorage` and shared instantly across every screen via a `useSyncExternalStore`-backed store; survives a page refresh.
- **Manual pagination** — Previous / Next buttons, **exactly 12 movies per page** (OMDb's API is fixed at 10 per page, so this app adapts that onto a strict 12-per-page window — see [`lib/paginate.ts`](./lib/paginate.ts)). No infinite scroll.
- **States** — loading skeletons, an error state with retry, and a "no results" empty state.
- **UI** — dark "midnight screening" theme, hover/lift effects on cards, skeleton loaders, smooth transitions, responsive from mobile to desktop.

---

## 🧱 Tech Stack

| Layer       | Choice                                  |
|-------------|------------------------------------------|
| Framework   | Next.js 16 (App Router)                  |
| Language    | TypeScript                               |
| Styling     | Tailwind CSS v4                          |
| Data        | OMDb API (Open Movie Database)           |
| Persistence | `localStorage` (favorites)               |
| Deployment  | Vercel                                   |

---

## 📁 Folder Structure

```
movie-finder-vanisha/
├── app/
│   ├── layout.tsx              # Root layout: fonts, metadata, Header/Footer shell
│   ├── page.tsx                 # Home: hero, search, grid, pagination
│   ├── globals.css              # Design tokens (Tailwind v4 @theme) + base styles
│   ├── not-found.tsx            # Themed 404
│   ├── favorites/
│   │   └── page.tsx             # Favorites list page
│   └── movie/[id]/
│       ├── page.tsx             # Server wrapper, resolves the dynamic id param
│       └── MovieDetailsView.tsx # Client view: fetch + render movie details
├── components/
│   ├── MovieCard.tsx
│   ├── MovieGrid.tsx
│   ├── MovieCardSkeleton.tsx
│   ├── SearchBar.tsx
│   ├── Pagination.tsx
│   ├── FavoriteButton.tsx
│   ├── LoadingSpinner.tsx
│   ├── EmptyState.tsx
│   ├── ErrorState.tsx
│   ├── Header.tsx
│   └── Footer.tsx
├── hooks/
│   ├── useDebounce.ts           # Generic debounce hook
│   ├── useMovies.ts             # Fetches one app-page of popular/search results
│   └── useFavorites.tsx         # Shared favorites store (localStorage-backed)
├── lib/
│   ├── omdb.ts                  # OMDb API client (fetchPopularMoviesPage, fetchSearchMoviesPage, getMovieDetails)
│   ├── paginate.ts              # Adapts OMDb's 10-per-page onto this app's 12-per-page
│   └── constants.ts
├── types/
│   └── movie.ts                 # Movie, MovieDetails, OMDbSearchResponse, MoviePage
├── .env.example
└── README.md
```

---

## 🔌 API Layer

All OMDb access goes through `lib/omdb.ts`, which exposes three reusable functions:

```ts
fetchPopularMoviesPage(omdbPage: number): Promise<ApiPageResult>
fetchSearchMoviesPage(query: string, omdbPage: number): Promise<ApiPageResult>
getMovieDetails(id: string): Promise<MovieDetails>
```

Because the assignment requires **exactly 12 movies per page** while OMDb's API always returns 10, `lib/paginate.ts` contains a small adapter (`getMoviePage`) that works out which OMDb page(s) a given 12-item "app page" falls across, fetches just those, and slices out the correct 12 movies — fully encapsulated so the UI never has to think about the mismatch.

> **Note on "Popular Movies":** OMDb has no popularity endpoint. When no search query is active, the app uses a broad year-based search (`2024`) as a stand-in, returning a large pool of well-known recent titles.

The API key is read from `process.env.NEXT_PUBLIC_OMDB_API_KEY` and is never hardcoded anywhere in the source.

---

## 🚀 Getting Started

### 1. Get an OMDb API key

1. Go to [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx).
2. Enter your email and select the **Free** tier (1,000 requests/day).
3. Check your email — your API key arrives within a minute.

### 2. Clone and install

```bash
git clone https://github.com/<your-username>/movie-finder-vanisha.git
cd movie-finder-vanisha
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

```
NEXT_PUBLIC_OMDB_API_KEY=your_omdb_api_key_here
```

### 4. Run the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### 5. Build for production

```bash
npm run build
npm start
```

---

## ☁️ Deploying to Vercel

1. Push this repository to GitHub (see guide below).
2. Go to [vercel.com/new](https://vercel.com/new) and import the `movie-finder-vanisha` repository.
3. Vercel auto-detects Next.js — leave the build settings as default (`next build`).
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_OMDB_API_KEY` = your OMDb API key
5. Click **Deploy**. Vercel will build and give you a live URL (e.g. `movie-finder-vanisha.vercel.app`).
6. Any future push to your default branch automatically redeploys.

---

## 📤 Uploading to GitHub

If you haven't pushed this project yet:

```bash
cd movie-finder-vanisha
git init
git add .
git commit -m "Initial commit: Movie Finder app"
git branch -M main
git remote add origin https://github.com/<your-username>/movie-finder-vanisha.git
git push -u origin main
```

Make sure the repository is named **`movie-finder-vanisha`** to satisfy the assignment's naming requirement. `.env.local` is already excluded via `.gitignore`, so your API key is never committed.

---

## ✅ Final Verification Checklist

| # | Requirement | Status |
|---|---|---|
| 1 | Exactly 12 movies per page | ✅ `APP_PAGE_SIZE = 12` in `lib/omdb.ts`, enforced in `lib/paginate.ts` |
| 2 | Previous button exists | ✅ `components/Pagination.tsx` |
| 3 | Next button exists | ✅ `components/Pagination.tsx` |
| 4 | No infinite scroll | ✅ Manual pagination only |
| 5 | Search updates while typing, debounced | ✅ `components/SearchBar.tsx` + `hooks/useDebounce.ts` (500ms) |
| 6 | Movie details page (poster, title, rating, release date, overview) | ✅ `app/movie/[id]/MovieDetailsView.tsx` |
| 7 | Add/remove favorites | ✅ `components/FavoriteButton.tsx` |
| 8 | Favorites persist via localStorage | ✅ `hooks/useFavorites.tsx` |
| 9 | Favorites survive page refresh | ✅ Verified — store hydrates from `localStorage` on mount |
| 10 | Loading state | ✅ `components/LoadingSpinner.tsx`, `MovieCardSkeleton.tsx` |
| 11 | Error state | ✅ `components/ErrorState.tsx` with retry |
| 12 | No-results / empty state | ✅ `components/EmptyState.tsx` |
| 13 | Footer text matches exactly: "Built for Jeevan — Vanisha Gupta" | ✅ `components/Footer.tsx` |
| 14 | `AI_LOG.md` exists with required sections | ✅ See [`AI_LOG.md`](./AI_LOG.md) |
| 15 | `README.md` exists | ✅ This file |
| 16 | Repository named `movie-finder-vanisha` | ✅ |
| 17 | TypeScript types throughout, no hardcoded API keys | ✅ `types/movie.ts`, `.env.example` |
| 18 | Responsive (mobile/tablet/desktop) | ✅ Tailwind responsive grid, 2 → 3 → 4 → 6 columns |
| 19 | `npm run build` passes with no errors | ✅ Verified locally |

---

## 📜 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |

---

Built for Jeevan — Vanisha Gupta
