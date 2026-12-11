# The Wok app

Next.js App Router, React, TypeScript, Tailwind CSS 4, and a custom responsive design based on the supplied [screenshots and prompts](docs/reference/README.md).

## Run locally

```sh
npm ci
cp .env.example .env.local   # then set DATABASE_URL to your Neon connection string
npm run db:setup             # creates tables and loads demo data (empty database only)
npm run dev
```

Staff admin is at `/admin` (Clerk login). Set the Clerk keys and `OWNER_EMAILS` in `.env.local`; those emails become owners on first sign-in. Owners edit the menu, invite team members by email and set their roles at `/admin/staff`; staff can mark dishes sold out. Sign-up is invite-only (set this on each Clerk instance).

The menu is read from Postgres (`src/lib/menu.ts`) and cached for 5 minutes. Schema: `db/migrations/`. Demo data: `db/seed.sql`. Prices are stored in fils (AED × 100).

Open http://localhost:3000. Validate with `npm run lint`, `npm run typecheck`, and `npm run build`.

## Current implementation

Expanded dish views now use an enlarged plate, photographic ingredient cutouts with dark captions (beside the plate on desktop and below on phones), five flavour meters, quantity controls, and an add action connected to the shared table ticket. Red oil wonton and truffle bao cutouts replace their earlier unrelated preview images. See [generated image paths and prompts](docs/generated-assets/ASSET-GENERATION.md). Remaining dish photography and flavour profiles still need restaurant review.

The hero keeps clear spacing between eight plates and highlights the active dish with a layered painted green ring. “View the dish” or a plate click opens dish-specific preparation notes, featured ingredients, and ingredient callouts around the plate. Close with the button or Escape. Ingredient text is concept content and requires restaurant confirmation before launch.

The homepage opens with a vector wok wordmark, flame and ember animation, a curved curtain reveal, eight dishes assembling around a centered table, and a transition into the interactive hero. Refreshing the homepage always replays it from the top, including after scrolling or following a section link. The intro can be skipped with its button or Escape. Reduced-motion preferences and new direct deep-link visits bypass it; image failures cannot leave it blocking the page.

The compact fixed header includes an active yellow navigation pill, a booking action, and a native mobile menu. A thin, seamless scrolling marquee stays at the viewport bottom across pages. Its duplicate text is hidden from assistive technology, it has a pause/play control, and it stays still for reduced motion. Announcements use concept copy without unconfirmed opening hours or discounts.

Homepage, draggable rotating signature-dish table, category-filtered menu, visual table builder with quantities and a paper ticket, planned-order transfer to the booking preview, expanding dining strips, a two-page menu book, a scrolling cocktail ribbon and eight-card reel, swipeable dining posters, expandable bar-night cards, and an accessible fire/steam comparison slider. Content lives in `src/content/site.ts`.

The menu book opens as a spread. A two-sided leaf pivots at the spine with perspective and shading while the base pages stay still. Click either page, use arrow keys or chapter controls, or drag horizontally on touch devices. A short drag snaps back; vertical gestures preserve page scrolling. Reduced-motion button and keyboard navigation changes chapters immediately. The cocktail reel follows vertical scrolling on desktop and mobile with eased motion, velocity tilt, changing headlines and eight distinct generated photographs. Its curved SVG ribbon moves text along a path and responds to pointer position. Reduced motion provides a native horizontal card rail. Dining posters rotate while visible and offer touch scrolling, snap points, previous/next and pause controls. Night cards loop seamlessly, pause on hover/focus/open, and show details on hover or tap. Fire/steam uses lazy muted reference-derived video crops, a self-sweeping divider that stops on user input, booking links and outlined moving type. Media provenance and remaining fidelity limits are recorded in the generated-assets notes.

The supplied [reference video](docs/reference/video/snapgram.io_d94h2r2ov6zj.mp4) was reviewed across its 60-second timeline. The implementation follows the restaurant shown inside the desktop/phone mockups, rather than reproducing the social video's outer presentation frame. See [DESIGN-REFERENCE.md](DESIGN-REFERENCE.md) for scene mapping and remaining differences.

## Before launch

The navigation bag opens a native modal cart with quantity controls, removal, subtotal and booking continuation. Menu cards and the homepage table share the same selection, retained in session storage across reloads in this tab. The booking preview reads the live selection. The footer uses the restaurant palette and links to menu, kitchen, cocktails and booking. Touch focus no longer holds the night conveyor paused; reduced-motion visitors can explicitly choose “Enable animations” in the cocktail section. Cart flows and final footer layout were checked at desktop and mobile widths. Touch pause/resume also works after explicitly enabling motion.

The cocktail headline uses an independent timed typing loop with a blinking caret. It types, holds, deletes and cycles the first line while “Delicious.” stays fixed. The component is shared across viewport sizes, pauses off screen or in a hidden tab, and reserves line height to avoid moving the cards. A fixed-scroll check captured partial words and deletion on desktop and mobile with zero heading-height or card-position changes. The card reel retains fixed angles and time-based scroll smoothing; headline text is no longer selected by card index.

Replace preview Unsplash images with the restaurant's licensed original dish cutouts, venue photos, and optimized kitchen clips. Screenshots and the video are visual references rather than separate source assets. Confirm menu prices, address, contact details, hours, and booking provider. The booking form explicitly reports that requests are not connected; it does not store or send personal information. Planned dish selections stay in session storage in the current browser tab. Implement a real provider before enabling submissions. The book uses a CSS 3D leaf rather than a physically curved paper mesh. Exact film imagery, live station videos, and venue-confirmed event content remain further fidelity work.

Set `NEXT_PUBLIC_SITE_URL` to the production domain, using `.env.example` as a template. Add verified restaurant JSON-LD, social preview images, analytics consent where applicable, and real-user Web Vitals monitoring. Do not publish invented opening hours or business details. Run mobile/desktop accessibility, browser, and Lighthouse checks before launch. See the [technical brief](docs/reference/README.md).

## Deploy

Use the repository root as the app directory. Install with `npm ci`, build with `npm run build`, and serve with `npm start`, or import the repository into Vercel with the Next.js preset. Configure `NEXT_PUBLIC_SITE_URL` before building. Node.js 24 LTS is recommended.
