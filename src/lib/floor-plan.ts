// Where each table sits on the booking map. A placeholder layout until the real floor plan is known.
// x and y are percent of the floor; w and h are in cqw (1/100 of the map width). The floor is 100 × 70 cqw.
export type Zone = { name: string; x: number; y: number; w: number; h: number; floor: 'deck' | 'tile'; tag: { x: number; y: number } };
export type Spot = { x: number; y: number; w: number; h: number; shape: 'round' | 'rect'; view: string; stools?: boolean; sofa?: boolean };

export const ZONES: Zone[] = [
  { name: 'Sunset deck', x: 0, y: 0, w: 38, h: 46, floor: 'deck', tag: { x: 8, y: 40 } },
  { name: 'Terrace', x: 38, y: 0, w: 62, h: 46, floor: 'deck', tag: { x: 92, y: 40 } },
  { name: 'Lounge', x: 0, y: 50, w: 44, h: 50, floor: 'tile', tag: { x: 8, y: 56 } },
  { name: 'Bar counter', x: 56, y: 50, w: 44, h: 50, floor: 'tile', tag: { x: 64, y: 95 } },
];

export const SPOTS: Record<string, Spot> = {
  S1: { x: 9, y: 14, w: 5.5, h: 5.5, shape: 'round', view: 'Corner seat for the sunset' },
  S2: { x: 24, y: 14, w: 7, h: 7, shape: 'round', view: 'By the rail, facing the sunset' },
  S3: { x: 19, y: 34, w: 16, h: 6, shape: 'rect', view: 'Long table on the deck' },
  T1: { x: 46, y: 13, w: 5.5, h: 5.5, shape: 'round', view: 'Sea-facing, quiet corner' },
  T2: { x: 61, y: 13, w: 7, h: 7, shape: 'round', view: 'Sea-facing, front row' },
  T3: { x: 77, y: 13, w: 7, h: 7, shape: 'round', view: 'Sea-facing, front row' },
  T4: { x: 68, y: 34, w: 12, h: 6, shape: 'rect', view: 'Terrace table for groups' },
  L1: { x: 15, y: 71, w: 7, h: 7, shape: 'round', sofa: true, view: 'Lantern-lit sofa' },
  L2: { x: 30, y: 88, w: 12, h: 6, shape: 'rect', view: 'Lounge table' },
  B1: { x: 71, y: 62, w: 4.6, h: 4.6, shape: 'round', stools: true, view: 'High table by the bar' },
  B2: { x: 71, y: 82, w: 4.6, h: 4.6, shape: 'round', stools: true, view: 'High table by the bar' },
};

export const PLANTS = [{ x: 2.5, y: 5 }, { x: 36, y: 5 }, { x: 53, y: 34 }, { x: 96, y: 6 }, { x: 96, y: 38 }, { x: 3, y: 95 }, { x: 41, y: 55 }, { x: 59, y: 55 }, { x: 44, y: 95 }];
export const LANTERNS = [{ x: 24, y: 26 }, { x: 61, y: 26 }, { x: 15, y: 60 }, { x: 71, y: 72 }, { x: 30, y: 78 }];
export const COUNTER = { x: 85, y: 54, w: 8, h: 28 };
export const STOOLS = [58, 65, 72, 79, 86].map(y => ({ x: 82.5, y }));

/** Chair positions around a table, in cqw from its centre, each turned to face it. */
export function chairsFor(spot: Spot, seats: number) {
  const gap = 1.3;
  const round = (n: number) => Math.round(n * 100) / 100;
  if (spot.shape === 'round') {
    const d = spot.w / 2 + gap;
    return Array.from({ length: seats }, (_, i) => {
      const a = (360 / seats) * i + (seats === 2 ? 90 : 180 / seats);
      const r = (a * Math.PI) / 180;
      return { dx: round(d * Math.sin(r)), dy: round(-d * Math.cos(r)), a: round(a) };
    });
  }
  const top = Math.ceil(seats / 2), bottom = seats - top;
  const row = (n: number, dy: number, a: number) => Array.from({ length: n }, (_, i) => ({ dx: round(-spot.w / 2 + (spot.w * (i + 0.5)) / n), dy, a }));
  return [...row(top, -(spot.h / 2 + gap), 0), ...row(bottom, spot.h / 2 + gap, 180)];
}
