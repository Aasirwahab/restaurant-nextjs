# The Wok app

Next.js App Router, React, TypeScript, Tailwind CSS 4, and a custom responsive design based on the supplied [screenshots and prompts](docs/reference/README.md).

## Run locally

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Validate with `npm run lint`, `npm run typecheck`, and `npm run build`.

## Current implementation

Homepage, draggable rotating signature-dish table, category-filtered menu, visual table builder with quantities and a paper ticket, planned-order transfer to the booking preview, expanding dining strips, opening menu book with chapter navigation, scroll-linked desktop cocktail reel, touch-scroll mobile cocktail cards, expandable bar-night cards, and an accessible fire/steam comparison slider. Content lives in `src/content/site.ts`.

The supplied [reference video](docs/reference/video/snapgram.io_d94h2r2ov6zj.mp4) was reviewed across its 60-second timeline. The implementation follows the restaurant shown inside the desktop/phone mockups, rather than reproducing the social video's outer presentation frame. See [DESIGN-REFERENCE.md](DESIGN-REFERENCE.md) for scene mapping and remaining differences.

## Before launch

Replace preview Unsplash images with the restaurant's licensed original dish cutouts, venue photos, and optimized kitchen clips. Screenshots and the video are visual references rather than separate source assets. Confirm menu prices, address, contact details, hours, and booking provider. The booking form explicitly reports that requests are not connected; it does not store or send personal information. Planned dish selections stay in session storage in the current browser tab. Implement a real provider before enabling submissions. The menu book currently uses explicit chapter controls and a turn transition; the film's scroll-driven paper bending, ingredient sprites, reactive ribbon, live station videos, and automatic event marquee are further fidelity work.

Set `NEXT_PUBLIC_SITE_URL` to the production domain, using `.env.example` as a template. Add verified restaurant JSON-LD, social preview images, analytics consent where applicable, and real-user Web Vitals monitoring. Do not publish invented opening hours or business details. Run mobile/desktop accessibility, browser, and Lighthouse checks before launch. See the [technical brief](docs/reference/README.md).

## Deploy

Use the repository root as the app directory. Install with `npm ci`, build with `npm run build`, and serve with `npm start`, or import the repository into Vercel with the Next.js preset. Configure `NEXT_PUBLIC_SITE_URL` before building. Node.js 24 LTS is recommended.
