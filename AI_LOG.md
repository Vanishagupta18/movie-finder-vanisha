# AI Log

This document records how AI assistance was used while building Movie Finder, the prompts that produced the most useful output, and the issues that needed manual debugging and fixing after the AI-generated code was integrated.

## Tools Used

- **Claude (Anthropic)** — used as the primary pair-programmer for scaffolding the Next.js App Router structure, generating TypeScript types, writing the OMDb API wrapper, building React components, and drafting documentation (README, this log).
- **Next.js CLI (`create-next-app`)** — used to scaffold the base project (TypeScript, Tailwind, App Router, ESLint, Turbopack).
- **ESLint (`eslint-config-next`)** + **TypeScript compiler (`tsc --noEmit`)** — used continuously during development to catch type errors and React/Next-specific lint violations before they shipped.
- **OMDb (Open Movie Database) API** — the data source for movie search and movie details.
- **Vercel** — target deployment platform (build verified locally with `npm run build` to confirm Vercel compatibility).

## Best Prompts

1. **"Design a pagination adapter that always returns exactly 12 movies per page, given that the OMDb API only returns pages of 10 results at a fixed size."**
   This was the most valuable prompt of the project because it isolated a real architectural mismatch instead of asking for generic code. OMDb's `page` parameter is hard-coded to 10 results per page server-side, but the assignment required exactly 12 per page with no infinite scroll. Asking the AI to treat this as a windowing problem (mapping an "app page" of 12 onto one or two underlying "OMDb pages" of 10, fetching them in parallel when a 12-item window spans an OMDb page boundary, then slicing the exact offset) produced a clean, isolated `lib/paginate.ts` module instead of a tangle of off-by-one logic spread across the page component. Because the prompt named the constraint precisely (fixed source page size vs. fixed target page size), the first response was usable with only minor edits.

2. **"Build a favorites store with `useSyncExternalStore` instead of React Context, so every component (header badge, card heart icon, favorites page) reads the same localStorage-backed state without prop drilling or re-render bugs, and make sure it's SSR-safe."**
   This prompt worked well because it specified both the *mechanism* (`useSyncExternalStore`) and the *constraint* (SSR safety, since Next.js renders on the server first and `localStorage` doesn't exist there). The result was a single module-level store with a safe empty snapshot for the server and a hydration step that only runs once on the client, which avoided hydration-mismatch warnings entirely. It also sidestepped an ESLint error that an earlier Context-based draft triggered (see "What I Fixed Manually").

3. **"Write the OMDb fetch wrapper so every failure mode — missing API key, 401 unauthorized, 404 not found, 429 rate limited, OMDb's application-level Response:'False' error, and generic network failure — produces a distinct, user-readable error message instead of a generic 'something went wrong'."**
   This prompt was effective because it enumerated the actual failure modes instead of just asking for "error handling." OMDb uses a mix of HTTP status codes and application-level error objects (a 200 response with `Response: "False"` and an `Error` field) for different problems. Naming each case up front meant the generated `omdbFetch` wrapper in `lib/omdb.ts` handled them individually on the first pass, which made the `ErrorState` component genuinely useful in the UI rather than a placeholder.

## What I Fixed Manually

- **ESLint `react-hooks/set-state-in-effect` violation in the favorites store.** The first draft of the favorites logic used a React Context provider that called `setState` synchronously inside a `useEffect` on mount to hydrate from `localStorage`. ESLint's React hooks plugin flagged this as unsafe. I refactored the entire store to a module-level singleton using `useSyncExternalStore`, moved the one-time `localStorage` hydration into the `subscribe()` callback guarded by a `hasHydrated` flag, and removed the now-unnecessary `FavoritesProvider` wrapper from `app/layout.tsx`. This was a structural fix, not a one-line patch — it touched `hooks/useFavorites.tsx` and `app/layout.tsx`.

- **False-positive `@next/next/no-page-custom-font` warning.** Google Fonts (Bebas Neue, Inter, JetBrains Mono) are loaded via `<link>` tags in the root `app/layout.tsx` `<head>` rather than `next/font/google`, because the build/sandbox environment's network allowlist does not include `fonts.googleapis.com` / `fonts.gstatic.com`, which would break `next/font` at build time. This is a legitimate pattern for the App Router (the `no-page-custom-font` rule was written for the old Pages Router's `pages/_document.tsx`), so I added a targeted `eslint-disable-next-line` comment with a short explanation rather than suppressing the rule globally.

- **`next/image` remote pattern configuration.** Movie posters come from `m.media-amazon.com` (OMDb's CDN), which `next/image` blocks by default for security reasons. The build failed until I added an explicit `images.remotePatterns` entry for `https://m.media-amazon.com/images/**` in `next.config.ts`.

- **Next.js 16 async route params.** In the App Router on Next 16, the `params` object passed to a dynamic route page (`app/movie/[id]/page.tsx`) is a `Promise`, not a plain object — code written against the older synchronous-params pattern failed type-checking. I updated the page to an `async` server component that `await`s `params` before passing the resolved `id` down to the client view.

- **Search input firing a request on every keystroke.** The first version of `SearchBar` called the search handler directly from `onChange`, which would have hammered the OMDb API on every keystroke and violated the debouncing requirement. I added a dedicated `useDebounce` hook and wired the search effect to the debounced value instead of the raw input state, with the input's local state kept separate so the textbox itself stays instantly responsive.

- **Pagination boundary clamping.** Manually verified and corrected an edge case where clicking "Next" on the second-to-last page (when `totalResults` isn't a clean multiple of 12) could request a page beyond `totalPages`. Added explicit `Math.min`/`Math.max` clamping around the Previous/Next handlers in `app/page.tsx`. Also capped the total navigable pages at `OMDB_MAX_PAGE * OMDB_PAGE_SIZE` (1,000 results) since OMDb returns errors for page numbers above 100.

- **OMDb application-level errors vs HTTP errors.** Unlike TMDB, OMDb returns HTTP 200 even for errors such as "Movie not found!" or "Invalid API key!" — the error is signalled by a `Response: "False"` field in the JSON body. The initial fetch wrapper only checked `response.ok`, so API key errors and missing-movie errors both silently produced empty results. I added a second check inside `omdbFetch` that reads the `Response` field and throws a typed, user-readable `Error` for each OMDb error string.

- **OMDb has no "popular movies" endpoint.** TMDB provides a `/movie/popular` endpoint; OMDb does not. I used a broad year-based default search (`s=2024`) as the "popular" fallback, which returns a large pool of well-known recent titles and keeps the home page meaningful when no search query is active. This is transparently communicated in the README.

- **Verified the exact footer text byte-for-byte.** Because the assignment required an exact string including an em dash, I checked the rendered output of `components/Footer.tsx` at the byte level to confirm it uses the Unicode em dash (U+2014) rather than a visually similar hyphen or en dash that could fail an automated string match.
