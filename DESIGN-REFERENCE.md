# Video reference implementation

Reference: [snapgram.io_d94h2r2ov6zj.mp4](docs/reference/video/snapgram.io_d94h2r2ov6zj.mp4) (60 seconds, 720 × 1280). Reviewed frame samples at 0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, and 55 seconds, along with the supplied prompts and screenshots.

| Video scene | App implementation |
| --- | --- |
| 5–10 seconds: rotating dishes, desktop and phone | Six-dish CSS orbit with pointer drag, previous/next buttons, direct selectors, details, and reduced-motion support |
| 15 seconds: build a table | Circular dish preview, category rows, quantities, remove/clear controls, live total, and planned order transferred to booking |
| 20 seconds: kitchen and feasts | Media panel and four horizontally scrollable mobile feast cards |
| 25–30 seconds: menu book | Closed cover, open spread, chapter controls, turn transition, and readable single-page phone layout |
| 35 seconds: reservation | Responsive booking preview with date, time, zone, guest count, contact fields, and planned order summary |
| 40 seconds: cocktails | Sticky horizontal desktop reel driven by scroll; native horizontal scrolling on phones and with reduced motion |
| 45–50 seconds: offers and bar nights | Offer section and expanding event cards with touch/keyboard controls |
| 55 seconds: fire and steam | Range-input image comparison with pointer and keyboard support |

## Known differences

- Original transparent food plates, standalone venue photography, cocktail portraits, and three kitchen films were not included. Current photographs are temporary stand-ins and may depict different dishes. Exact visual matching needs those originals or newly commissioned/generated assets.
- Menu pages turn through explicit controls; continuous scroll-driven sheets, paper bending, ingredient sprites, reactive ribbon motion, event auto-marquee, and 3D seating are not implemented.
- Events and prices are concept content; no fabricated live hours, real-time seat availability, ratings, discounts, or confirmed event dates are shown.
- The booking provider is not connected. No reservation is sent, and no personal information is persisted by the preview.
- Core Web Vitals and Lighthouse scores are targets until measured against a production deployment with final assets.

## Verification

Production build, ESLint, and TypeScript checks. Browser checks cover hero navigation, planned order totals/transfer, chapter opening, event expansion, comparison position, and mobile horizontal overflow.
