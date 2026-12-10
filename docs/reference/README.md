# The Wok — Premium Restaurant Website

> A fast, search-friendly, editorial restaurant website for **The Wok — Chinese Kitchen by the Sea**.

This project turns the current static concept into a production-grade website built for discoverability, bookings, menu browsing, and a premium visual experience. The motion and interaction should support the story of the restaurant without becoming a barrier to content, accessibility, or page speed.

## Product goals

- Make the restaurant easy to discover through local, branded, menu, and occasion-based searches.
- Turn visitors into reservations, pre-orders, and direct enquiries.
- Preserve the immersive visual direction: rotating table, menu book, cocktail reel, food imagery, and kitchen video.
- Serve meaningful content as HTML on the first response so search engines, social previews, and assistive technologies can understand it.
- Meet a high performance bar on mobile networks, not only on a fast development machine.

## Recommended stack

The implementation uses **Next.js 16.5.1**, verified against the npm registry when development began. Recheck the stable release and security updates before deployment.

| Layer | Choice | Purpose |
|---|---|---|
| Framework | Next.js 16.x, App Router | Server-rendered pages, metadata, routing, image optimization, and static generation |
| UI | React 19.2+ and TypeScript | Typed, maintainable component architecture |
| Styling | Tailwind CSS 4 + CSS custom properties | Fast responsive styling with a small runtime footprint |
| Components | shadcn/ui + Radix primitives | Accessible foundations for dialogs, tabs, forms, and menus |
| Motion | Motion for React, with GSAP only for scroll-pinned scenes | Progressive enhancement for premium interactions |
| Content | Sanity or typed local content modules | Structured menus, offers, events, FAQs, and SEO landing content |
| Forms | React Hook Form + Zod | Accessible client validation with shared schemas |
| Booking | Direct booking-provider integration behind a server-side route | Keeps provider credentials private and gives analytics a stable entry point |
| Data | PostgreSQL through Drizzle ORM, only if custom reservations are needed | Reliable typed persistence without adding it unnecessarily |
| Fonts | `next/font` with a restrained font pairing | No render-blocking font requests and consistent typography |
| Images | `next/image` with AVIF/WebP, responsive sizes, and remote image allowlists | Efficient food, venue, and editorial imagery |
| Video | Self-hosted optimized MP4/WebM or a privacy-conscious video CDN | Muted, lazy, poster-first kitchen storytelling |
| Testing | Vitest, React Testing Library, Playwright, axe-core | Unit, interaction, end-to-end, and accessibility coverage |
| Quality | ESLint, Prettier, TypeScript strict mode, Lighthouse CI | Consistent code and measurable regressions |
| Deployment | Vercel or another Next.js-compatible edge/CDN platform | Global caching, previews, and production observability |

## Information architecture

The first release should include these crawlable routes:

- `/` — brand story, signature dishes, booking CTA, location, opening hours, and concise menu highlights.
- `/menu` — complete menu with server-rendered categories, dietary labels, prices, and last-updated information.
- `/menu/[category]` — focused category pages such as dim sum, from the wok, roast, noodles & rice, and bar & tea.
- `/offers` — current offers, brunches, happy hour, and seasonal experiences.
- `/private-dining` — group dining and celebration information.
- `/contact` — address, phone, opening hours, map link, accessibility information, and booking CTA.
- `/journal/[slug]` — optional editorial content for seasonal menus, ingredients, events, and local search intent.

Interactive sections may remain on the homepage, but every important dish, offer, and booking action must also have a direct, keyboard-accessible, crawlable path.

## SEO requirements

- Use semantic landmarks and one clear `<h1>` per page.
- Define unique title tags, meta descriptions, canonical URLs, Open Graph images, and Twitter/X card metadata per route.
- Generate `sitemap.xml`, `robots.txt`, and a stable `manifest.webmanifest`.
- Add JSON-LD for `Restaurant`, `FoodEstablishment`, `Menu`, `MenuItem`, `Offer`, `BreadcrumbList`, `FAQPage`, and `Event` where the content genuinely exists.
- Include consistent NAP data: name, address, phone, opening hours, geo coordinates, booking URL, cuisine, price range, and social profiles.
- Keep menu prices, availability, dates, and offers in structured content rather than hiding them in images or client-only state.
- Use descriptive, human-readable URLs and internal links between menu, offers, dining, contact, and journal pages.
- Provide meaningful alt text for food and venue photography. Decorative images use empty alt text.
- Use `hreflang` only if translated pages are actually maintained.
- Never generate thin, duplicated, or keyword-stuffed pages.

## Performance budget

The target is a Lighthouse score of 90+ on mobile, with real-user monitoring used as the final measure.

- LCP: ≤ 2.5s on a representative mobile connection.
- INP: ≤ 200ms.
- CLS: ≤ 0.1.
- Keep the initial JavaScript payload as small as practical; default to Server Components.
- Load interactive scenes with dynamic imports only when they enter the viewport or are explicitly activated.
- Do not autoplay video on reduced-data or reduced-motion connections; always provide a poster and a text alternative.
- Reserve image and video dimensions to prevent layout shift.
- Preload only the actual LCP image and critical font assets.
- Use cacheable static output for content that does not need per-request personalization.
- Track bundle size, third-party scripts, Web Vitals, and image weight in CI.

## Accessibility and resilient interaction

- Target WCAG 2.2 AA.
- All controls must work with keyboard, visible focus, screen readers, and touch.
- Respect `prefers-reduced-motion`, `prefers-contrast`, and `prefers-reduced-data`.
- The full menu and booking flow must remain usable if JavaScript, video, or animation fails.
- Do not communicate essential information through hover, color, motion, or imagery alone.
- Use native buttons and links before custom gesture handlers.
- Ensure contrast, tap target size, form labels, error messages, and focus restoration are tested.

## Visual and interaction direction

The experience should feel warm, cinematic, tactile, and editorial: dark lacquer, fire, steam, glass, citrus, and coastal evening light. Motion should be intentional and short-lived. The rotating table, page-turning menu, cocktail rail, dining strips, and fire/steam comparison are enhancements around real content—not replacements for it.

The original visual references are in [`screenshots/`](screenshots/). The planning material remains available in [`PROMPTS.md`](PROMPTS.md), [`HOW-WE-MADE.md`](HOW-WE-MADE.md), and [`PSEUDOCODE.md`](PSEUDOCODE.md).

## Suggested project structure

```text
app/
  (marketing)/
    page.tsx
    menu/page.tsx
    menu/[category]/page.tsx
    offers/page.tsx
    private-dining/page.tsx
    contact/page.tsx
    journal/[slug]/page.tsx
  api/
    booking/route.ts
  layout.tsx
  sitemap.ts
  robots.ts
components/
  sections/
  ui/
content/
  menu.ts
  offers.ts
  site.ts
lib/
  seo.ts
  validation.ts
public/
  images/
  video/
tests/
```

## Delivery phases

1. Establish the Next.js foundation, design tokens, content model, responsive layout, metadata, and core routes.
2. Build the semantic homepage and menu experience with motion disabled by default until the content path is complete.
3. Add booking, offers, private dining, contact, structured data, analytics, and conversion tracking.
4. Add the premium interactions as progressive enhancements and optimize media for mobile.
5. Validate SEO, accessibility, performance, browser support, forms, and booking failure states before launch.

## Definition of done

- Every primary route renders useful HTML without client-side JavaScript.
- Search metadata, structured data, sitemap, robots rules, and social cards are validated.
- Menu, booking, contact, and offer content is current, editable, and mobile-friendly.
- Lighthouse CI and automated accessibility checks pass on representative pages.
- Core Web Vitals meet the performance budget on mobile.
- Keyboard, screen-reader, reduced-motion, offline/error, and no-video paths are usable.
- Production errors, booking failures, and Web Vitals are observable without exposing private user data.

## Source notes

The stack recommendation intentionally targets Next.js 16.x Active LTS and its App Router. Confirm the exact latest patch release, React compatibility, and dependency security advisories immediately before bootstrapping the application.
