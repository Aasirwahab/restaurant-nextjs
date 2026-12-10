# Video reference implementation

Reference: [snapgram.io_d94h2r2ov6zj.mp4](docs/reference/video/snapgram.io_d94h2r2ov6zj.mp4) (60 seconds, 720 × 1280). Reviewed frame samples at 0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, and 55 seconds, along with the supplied prompts and screenshots.

| Video scene | App implementation |
| --- | --- |
| 0–4 seconds: preloader and opening reveal | Animated SVG wok wordmark, flame and embers; curved curtain contraction toward the header; staggered eight-dish table assembly; table expansion and hero copy reveal |
| Persistent header and announcement strip | Narrower navigation pill with active yellow tab, circular booking arrow, mobile menu disclosure, and a 30px desktop / 28px mobile seamless marquee fixed at the viewport bottom |
| 5–10 seconds: rotating dishes, desktop and phone | Eight-dish CSS orbit with pointer drag, previous/next buttons, direct selectors, details, and reduced-motion support |
| Hero dish spacing and details | Plates use 20% of the table diameter at a 34% orbit radius, leaving a clean gap. A layered green painted SVG marks the selected dish. The details button and plate taps show preparation notes and four ingredient callouts. The phone layout centers the active dish below the controls. |
| 15 seconds: build a table | Circular dish preview, category rows, quantities, remove/clear controls, live total, and planned order transferred to booking |
| 20 seconds: kitchen and feasts | Media panel and four horizontally scrollable mobile feast cards |
| 25–30 seconds: menu book | Closed cover, open spread, chapter controls, turn transition, and readable single-page phone layout |
| 35 seconds: reservation | Responsive booking preview with date, time, zone, guest count, contact fields, and planned order summary |
| 40 seconds: cocktails | Desktop and mobile scroll-driven reel, time-based smoothing and fixed card angles, eight distinct editorial images, orange numbers, independent timed type/hold/delete headline with caret, curved SVG ribbon with moving text and pointer deflection; native rail with reduced motion |
| 45–50 seconds: offers and bar nights | Automatically rotating landscape/portrait dining posters with dots, arrows and pause control; compact continuously looping night cards, day pills and white caption bars; hover/tap details pause the loop |
| 55 seconds: fire and steam | Two lazy, muted reference-derived video loops, self-sweeping divider that yields to pointer/keyboard input, station captions, central booking CTA, venue link, moving outline text above and below |

## Known differences

- The preloader wordmark is a lightweight SVG reconstruction; the original logo artwork was not supplied separately. The opening follows the video's timing and sequence, but is not a pixel-identical export of its artwork. It adds Skip/Escape controls and bypasses the intro for reduced motion and new direct deep-link visits. Hard homepage reloads replay from the top even with a URL fragment or restored scroll position. Its minimum 1.5-second brand animation plus the reveal sequence adds visual waiting time; measure production LCP with this intentional tradeoff in mind.

- Original transparent food plates, standalone venue photography, cocktail portraits, and three kitchen films were not included. Current photographs are temporary stand-ins and may depict different dishes. Exact visual matching needs those originals or newly commissioned/generated assets.
- Menu pages use a two-sided leaf around the spine, with pointer drag, snap-back, click, chapter and keyboard controls. A physical curved-paper mesh and 3D seating are not implemented. The bar scenes now include a curved reactive ribbon and a seamless event conveyor.
- Events and prices are concept content; no fabricated live hours, real-time seat availability, ratings, discounts, or confirmed event dates are shown.
- The booking provider is not connected. No reservation is sent, and no personal information is persisted by the preview.
- Core Web Vitals and Lighthouse scores are targets until measured against a production deployment with final assets.

## Verification

Compact mobile table builder: selected plates sit above the title and a horizontally scrollable category strip. Dish rows become compact thumbnail cards with quantity badges and add controls; the desktop paper ticket is replaced on phones by a single subtotal and yellow booking action. Remove-one controls on selected plates update the shared cart. Checks at 320 px, 390 px and 1440 px confirmed correct totals, zero page overflow and no remaining motion-setting or center-divider buttons, which were removed at the user's request.

Mobile add-to-table transfer: the animation now uses the shared in-page motion setting rather than the OS preference directly. The flying plate and scroll position share one 1.3-second animation timeline, avoiding browser-specific smooth-scroll timing. Destination geometry is read each frame to follow table reflow, and the landing badge is revealed only after the plate arrives. Checks at 390 px touch/mobile and 1440 px desktop, both emulating reduced OS motion with the site's default full-motion mode, confirmed a visible in-flight plate, ×2 landing, ₹1,790 ticket and zero leftover clones or browser errors.

Hero touch navigation: horizontal gestures can start on a dish image, the linen table, or the hero copy. The orbit follows the pointer through a CSS variable, keeping plate orientation steady, then settles one dish forward/backward. Short drags snap back; gesture cancellation restores the table; swipe-generated clicks are suppressed so dragging does not open details. Vertical movement is left to page scrolling. Real touch input at 390×844 confirmed forward/reverse swipes, dish-image swiping, short-drag cancellation, detail taps and vertical scrolling with no browser errors.

Mobile/desktop motion parity: the bar scenes now default to full motion on both devices, as explicitly requested. This includes the timed headline and caret, sticky scroll-driven cocktail rail, curved ribbon, night conveyor, poster rotation, outlined station text and muted station video. “Reduce animations” is an explicit in-page choice, with “Enable animations” to restore them. The station divider remains manual-only. Tests with both 390 px touch and 1440 px desktop viewports and an emulated OS reduced-motion preference confirmed the night conveyor moves by default and pauses/resumes correctly. The global reduced-motion animation reset is overridden only for the explicitly enabled bar animations.

Manual divider update: the fire/steam split now starts at 50% and stays there until the user changes it. Automatic sweeping has been removed at the user's request. Range input supports manual pointer/touch and keyboard adjustment, and “Center divider” resets to 50%. Desktop and mobile checks confirmed the initial center stays still and a selected 75% position remains unchanged.

Cocktail shake regression: removed the scroll-driven ±2° wobble while retaining the designed card angles. The reel uses 50 ms time-based smoothing and updates active-card state only when its index changes. Forward/reverse scroll checks at 1440 px and 390 px measured no rotation changes and no residual drift between sampled frames 11 and 35 after stopping. Reduced motion retains the native horizontal rail.

Reload regression: an initial reproduction restored scroll and skipped to ready. The fixed version was checked after scrolling and after navigating to `#kitchen`: it starts at scroll 0 with a visible loading stage, completes the full entrance, and restores automatic scroll handling afterward. Header clearance was checked across all eight dishes at 1600×900, 1366×768, 390×844, and 320×700. The mobile menu links and Escape close behavior, marquee movement and pause, and absence of horizontal overflow were checked. On shorter screens, content remains scrollable.

The 7-second expanded-dish scene was re-reviewed for ingredient placement. The updated view uses photographic sprites, a red ring for red oil wontons, an enlarged matching dish, flavour bars, and shared order state. Browser checks confirmed five ingredient photos fit in a 390 × 844 viewport and two wonton portions add ₹950 to the table ticket. Generated asset provenance is recorded in `docs/generated-assets/ASSET-GENERATION.md`.

Production build, ESLint, and TypeScript checks. Browser checks cover hero navigation, planned order totals/transfer, chapter opening, event expansion, comparison position, and mobile horizontal overflow.

Bar fidelity pass: reviewed the late video scenes at 43, 48, 53 and 57 seconds, then compared desktop and mobile captures. Distinct sprite images replace the repeated cocktail placeholder. Night portraits retain their original aspect ratio inside landscape crops. Stable video crops avoid the demonstration's scrolling UI. The clips are intentionally reference-derived and low resolution; generated bar portraits approximate the composition rather than reproduce the original actors. Generated/source media paths and exact clip provenance are recorded in `docs/generated-assets/ASSET-GENERATION.md`.
