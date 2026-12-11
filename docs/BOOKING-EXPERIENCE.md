# Guided booking and venue refinement

Local visual/interaction refinement with an on-demand Three.js venue; the database table identifiers and existing server-side availability, race protection, and booking actions are retained. No database migration is required.

## Flow

1. Your evening: choose date, guests and an available time. Time is disabled until availability loads; failures expose a retry action.
2. Your table: explore a bounded 3D scene or switch to 2D. Phones focus one area at a time. Select a free table using the scene or a labeled list, or choose the best available table automatically. Tables that cannot fit the group remain unavailable.
3. Your details: enter name, phone and an optional note. Phone validation uses the same normalized digit format as the server. Inputs are retained when navigating backwards.
4. Review: check table, date, time, party size, contact information and planned dishes. Only the final request button calls the existing booking action. A request still requires staff confirmation.

## Visual direction

Warm stone and timber instead of a high-contrast checkerboard; deeper furniture finishes, restrained lantern glow, ceramic place settings, table pedestals, soft floor shadows, smaller table labels with seat counts, and a quiet sea backdrop. Camera rotation is bounded to preserve orientation and does not select a table after a drag. Phone layouts hide table markers belonging to other areas; a list provides large targets independent of the 3D projection.

The 3D view uses actual geometry, rounded upholstered furniture, wood grain, metallic trim, ceramic settings, glass railings and directional shadows. It loads near the viewport and renders only on changes. CSS 3D remains the WebGL failure fallback, with an explicit 2D option. This is a procedural architectural illustration and placeholder layout, not a photorealistic survey of the restaurant. No external venue textures or invented availability were added.

The evening preview now accepts table selection immediately after live availability loads. Failed requests never count as fresh availability. Both the visible table furniture and its accessible label select the corresponding database table; dragging does not select. Other-area objects are excluded from picking when hidden on mobile.

## Verification

Checked the live local availability flow through review at 1440 px desktop and 390/320 px mobile. The 390 px touch check selected T2 directly on the scene, rotated the floor without changing the selection, switched 2D/3D, rejected an invalid phone, and reached review with valid input. Back navigation preserved contact information. An intentionally aborted availability request exposed the retry control; retry restored live times, automatic assignment reached details, and a 20-person group received a no-times message. No test reservation was submitted. Production compilation and type generation passed; local lint and TypeScript checks are run separately.

The WebGL refinement was additionally checked against live availability: selecting date/time then clicking T2 directly in the evening preview selected the table and advanced the flow; valid contact details reached review. Clicking the rendered T3 tabletop selected T3; rotating retained it; switching 2D/3D retained it; larger-group tables remained disabled. The focused mobile scene was inspected at 390 and 320 px. Existing horizontal overflow elsewhere on the full page at 320 px is outside this booking change. Production build, lint and TypeScript passed. No reservation was submitted.

Source: `src/components/booking.tsx`, `src/components/venue-scene.tsx`, `src/lib/venue-renderer.ts`, `src/app/booking-refinement.css`, imported by `src/app/layout.tsx`. Generated Next.js type files are managed by Next.js. No code has been pushed or committed.

Follow-up checks: whole-venue phone markers are kept inside the map and separated into non-overlapping tap targets (verified at 390 and 320 px). A blocked availability request shows an explicit failure instead of a persistent checking message; retry restored live table options. A simulated WebGL context loss exposed the simplified venue view with status feedback. The fallback floor is removed from layout while WebGL is ready. Production build, lint and TypeScript checks passed again.

## Premium materials and responsive selection

The procedural scene now uses deeper walnut tabletops, grain and surface bump maps, woven upholstery, layered chair cushions, stone veining, a stone bar top, ceramic chargers and plates, cutlery and stemmed glassware. Softer directional lighting and contact shadows ground the furniture. All texture canvases are generated locally; there are no external asset requests. The layout is still a placeholder architectural illustration rather than a surveyed or photographic reproduction of the restaurant.

Table markers connect to their furniture with projected leader lines. Free/selected/unavailable markers have distinct states; the selected tabletop keeps its wood finish. The gold selection ring sits above the deck, and decorative shadow planes are excluded from table picking. Area controls show live counts of suitable tables. A live status announces selection, and phone controls use separate rows for camera actions and the 2D/3D switch.

Responsive checks at 320, 390, 768, 1024, 1440 and 1920 CSS px found no marker overlaps or markers outside the map; markers have at least 44 px height. The 320 px map width overflow was fixed by explicitly constraining the scene width. A touch-enabled 390 px Chromium context selected T2, rotated and zoomed, switched 2D/3D without losing selection, and reached review with no page errors. These are browser emulation checks, not physical-device certification. No reservation was submitted. Renderer size changes are applied only when required, and entering contact details does not redraw an unchanged scene.

Keyboard selection of T3 and mouse dragging were also verified: Enter selected the table, the live region announced it, and rotating retained T3. Camera and area buttons have 44 px minimum height across layouts, including touch-capable desktops. Local screenshots: `booking-premium-desktop-preview.png` and `booking-premium-390-preview.png` (ignored by Git).

## Simplified phone booking

Phones now start with date, guests and time in a single column, with no disabled venue preview. The next step scrolls directly to table selection: large area filters, a choose-for-me action, and readable table cards with capacity and location descriptions. Tables are grouped in deck/terrace/lounge/bar order. The 3D venue is optional behind an expanded/collapsed control; card and scene selection share the same table ID. A persistent Continue control leads to contact details and review. The desktop and tablet venue view remains visible by default.

The phone heading and labels are larger, focused form fields scroll away from the floating header, and date/group controls wait until client hydration before accepting changes. The selection live region remains available with the venue collapsed. Checked 320/390 px phone layouts (85–96 px table cards, no map container overflow) and 768/1440 px layouts. Card T2 matched the marker when the venue opened and continued through review. Build, lint and TypeScript checks passed; no booking was submitted and no code was pushed.

## Default mobile 2D map with a visible 3D switch

The optional collapsed mobile map has been replaced by an always-visible 2D map at the table-selection step. `venue-plan.tsx` groups the live tables into the same four areas and shows capacity and availability. Free tables support pointer, touch, Enter and Space selection; unavailable tables remain disabled. The native SVG hit regions measure approximately 48 × 45 CSS px at the narrowest tested 320 px viewport. Area filters can enlarge one room, while the table cards remain available beneath the map.

A labeled 2D map / 3D venue switch sits above the scene. Mobile defaults to 2D and desktop defaults to 3D until the user explicitly chooses a view. Both views and the cards share the same selected database table ID. The 2D map requires no WebGL or external assets. The existing CSS venue remains a fallback for 3D rendering failures.

Verified mobile default at 320/390 px, desktop default at 1440 px, T2 touch selection, retained T2 across both view switches, and keyboard selection through review. Build, lint and TypeScript checks passed. No reservation was submitted; no code was committed or pushed.
