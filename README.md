# Campus Compass (Track B MVP)

Production-grade frontend MVP for college discovery and decision-making, inspired by Careers360 and Collegedunia.

## Implemented Features

1. College Listing + Search
- Search by college/city
- Filter by location, minimum rating, and max annual fees
- Sort by relevance, rating, and fees
- Server-side pagination

2. College Detail Page
- Overview
- Courses
- Placement stats
- Student reviews

3. Compare Colleges
- Compare 2-3 colleges side-by-side
- Metrics: location, annual fees, ratings, average package, highest package

4. Authentication + Saved Items
- Simple login/signup simulation
- Save/unsave colleges
- Save comparison sets
- Saved dashboard for quick revisit

5. Predictor Tool
- Inputs: exam + rank
- Dataset-driven recommendation engine
- Output: safe/target/reach college suggestions with reasoning

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- TanStack Query
- Zustand (persisted client state)
- Zod (API query validation)

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

- `/colleges` listing + filters + compare selection
- `/colleges/[id]` college detail
- `/compare` side-by-side comparison
- `/predictor` exam-rank based recommendations
- `/login` auth entry
- `/saved` saved colleges + saved comparisons

## API Endpoints

- `GET /api/colleges`
- `GET /api/colleges/:id`
- `GET /api/compare?ids=<id1,id2,id3>`
- `GET /api/predictor?exam=<exam>&rank=<rank>&limit=<n>`

## Frontend Engineering Focus (Assignment Mapping)

This section maps the implementation directly to the frontend expectations and explains the quality decisions behind the MVP.

### 1) Search UX

What is implemented:
- Debounced search input (`350ms`) to reduce unnecessary requests while typing.
- URL-synced search term (`/colleges?query=...`) for shareable, bookmarkable results.
- Real-time context messaging (`N results`, `Updating...`) so users understand system state.
- Retry action for failed requests instead of forcing full page refresh.
- Empty-result guidance that nudges users to relax filters progressively.

Why this is production-grade:
- Balances responsiveness and backend load.
- Preserves user intent in URL for collaboration and revisits.
- Makes the search journey predictable with explicit state feedback.

Where:
- `src/components/college-search-client.tsx`

### 2) Filtering Experience

What is implemented:
- Multi-dimensional filters: location, minimum rating, max annual fees, and sorting.
- Active filter chips with one-click removal for fast filter iteration.
- Full reset control to return to clean listing state.
- Filter updates reset page to 1 to avoid invalid pagination states.
- Filter/query state centralized in URL params for consistency.

Why this is production-grade:
- Reduces friction in exploration loops.
- Prevents state mismatch between UI controls and fetched data.
- Supports QA validation and user sharing with exact filter state reproduction.

Where:
- `src/components/college-search-client.tsx`
- `src/app/api/colleges/route.ts`
- `src/lib/colleges.ts`

### 3) Comparison Flows

What is implemented:
- Compare shortlist supports exactly the practical decision range (2-3 colleges).
- Persistent compare selection through a dedicated Zustand store.
- Sticky compare tray on listing page for continuous awareness and quick access.
- URL-based compare route (`/compare?ids=id1,id2,id3`) for deep links and shareability.
- Compare page supports removing single colleges and clearing full comparison.
- Login-aware save comparison action integrated into decision workflow.

Why this is production-grade:
- Preserves user momentum across routes.
- Keeps decision context visible while browsing more colleges.
- Supports common real behavior: shortlisting, editing, and revisiting comparisons.

Where:
- `src/store/compare-store.ts`
- `src/components/compare-tray.tsx`
- `src/components/compare-table.tsx`
- `src/app/api/compare/route.ts`

### 4) Responsive Design

What is implemented:
- Listing layout scales from 2-column desktop to 1-column mobile.
- Filter controls reflow into stacked rows on smaller breakpoints.
- Compare experience provides both table view (desktop) and card view (mobile).
- Sticky tray and action buttons are touch-friendly and maintain readability.
- Spacing and typography tuned for quick scanning over visual decoration.

Why this is production-grade:
- Maintains functional parity across form factors.
- Avoids horizontal-scroll-only traps for critical flows on mobile.
- Prioritizes usability and clarity over animation-heavy styling.

Where:
- `src/components/college-search-client.tsx`
- `src/components/compare-table.tsx`
- `src/components/college-card.tsx`
- `src/app/globals.css`

### 5) Reusable UI Systems

What is implemented:
- Componentized UI primitives and feature modules:
  - `CollegeCard`
  - `CollegeCardSkeleton`
  - `CompareTray`
  - `SaveCollegeButton`
- Shared formatting utility (`formatCurrency`) for consistent monetary display.
- Centralized app shell/navigation for cross-route consistency.
- Dedicated stores by concern (`auth`, `saved`, `compare`) to avoid prop-drilling.

Why this is production-grade:
- Encourages extension without rewriting screens.
- Keeps logic localized and components testable.
- Simplifies onboarding for additional contributors.

Where:
- `src/components/*`
- `src/store/*`
- `src/lib/format.ts`

### 6) Frontend Performance

What is implemented:
- TanStack Query `placeholderData: keepPreviousData` to avoid list flicker during transitions.
- Next-page prefetch on listing to make pagination feel instant.
- Query caching with tuned defaults (`staleTime`, `gcTime`, `retry`).
- Request-trigger optimization through debounced text input.
- Lightweight local state using Zustand to avoid unnecessary tree re-renders.

Why this is production-grade:
- Improves perceived performance during high-frequency interactions.
- Reduces repeated network pressure for near-term revisits.
- Keeps interactions smooth under normal mobile network variability.

Where:
- `src/components/college-search-client.tsx`
- `src/components/query-provider.tsx`
- `src/store/*.ts`

### 7) API State Handling

What is implemented:
- API lifecycle handling for loading, error, empty, success states on core flows.
- Manual retry controls for recoverable errors.
- Stable query keys tied to serialized URL params for deterministic caching.
- Input validation at route boundary using Zod.
- Filter/sort/pagination logic implemented server-side for cleaner client logic.

Why this is production-grade:
- Produces predictable UI behavior under failures and transitions.
- Protects APIs from malformed parameters.
- Keeps client rendering focused on presentation and interaction.

Where:
- `src/components/college-search-client.tsx`
- `src/components/compare-table.tsx`
- `src/app/api/colleges/route.ts`
- `src/app/api/compare/route.ts`

## Architectural Notes

- UI state is split by responsibility:
  - Query/server state: TanStack Query
  - Session-like local state: Zustand persisted stores
  - Navigation/share state: URL search params
- Data model is typed (`src/lib/types.ts`) and consumed consistently across UI and API.
- MVP avoids over-engineering (no heavy auth backend, no monolithic global store) while preserving production-like structure.

## Evaluator Demo Checklist

1. Search by city or institute and observe debounced updates.
2. Apply 2-3 filters, remove one via chip, and verify page resets correctly.
3. Select 3 colleges, open compare, remove one, then add another from listings.
4. Validate mobile behavior by shrinking viewport for filter and compare layouts.
5. Trigger retry behavior by temporarily breaking network in devtools.
6. Login, save colleges/comparison, and verify persistence in `/saved`.
