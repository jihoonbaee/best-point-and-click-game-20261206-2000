// Fixed geometry, palette and UI layout for Tideheart. The whole game is drawn on one
// 1280x720 canvas and scaled to the browser window, so every coordinate here is stable
// and the screenshots staged from the same numbers read the same at any size.

export const VIEW = {
  width: 1280,
  height: 720,
  horizonY: 420,
  shorelineY: 500,
};

export const PALETTE = {
  skyTop: '#06131d',
  skyMid: '#0b2731',
  skyLow: '#20515a',
  moon: '#eef0d8',
  moonShade: '#c7cdb4',
  star: '#cfdcc8',
  seaFar: '#123b43',
  seaNear: '#071f27',
  foam: '#88b6ad',
  sandHigh: '#3c443b',
  sandLow: '#121a19',
  whaleInk: '#071a1f',
  whaleBody: '#0f3036',
  whaleRim: '#4f8b80',
  whaleBelly: '#1b4448',
  brass: '#c8a04a',
  brassLight: '#f2d989',
  brassDark: '#6f5320',
  amber: '#ffb44d',
  ember: '#ffd27a',
  coat: '#071113',
  coatRim: '#d59a4d',
  panel: 'rgba(5, 17, 19, 0.93)',
  panelSoft: 'rgba(8, 25, 27, 0.82)',
  panelEdge: '#7b6231',
  ink: '#f4ead2',
  gold: '#e7c66f',
  muted: '#a3b3a4',
  danger: '#c6634b',
  dawnTop: '#2b2338',
  dawnMid: '#8c4d55',
  dawnLow: '#e0995e',
  dawnSea: '#5d5c55',
  dawnSand: '#5d5340',
  pearl: '#fff3c9',
};

export const HOTSPOTS = [
  {
    id: 'eye',
    label: 'The Glass Eye',
    hint: 'A vast clouded lens, watching nothing.',
    shape: { type: 'circle', x: 742, y: 372, r: 72 },
    cursor: { x: 774, y: 399 },
  },
  {
    id: 'socket',
    label: 'Wind-up Socket',
    hint: 'A brass socket on the whale’s flank.',
    shape: { type: 'circle', x: 872, y: 452, r: 52 },
    cursor: { x: 906, y: 474 },
  },
  {
    id: 'locker',
    label: 'Driftwood Locker',
    hint: 'A sea-warped locker half-buried in sand.',
    shape: { type: 'rect', x: 424, y: 468, w: 132, h: 96 },
    cursor: { x: 498, y: 520 },
  },
  {
    id: 'vent',
    label: 'Dream Vent',
    hint: 'The whale’s blowhole, cold and dark.',
    shape: { type: 'circle', x: 958, y: 278, r: 48 },
    cursor: { x: 982, y: 298 },
  },
];

export const UI = {
  dialogue: { x: 26, y: 566, w: 1228, h: 70 },
  inventory: { x: 0, y: 638, w: 1280, h: 82 },
  card: { x: 238, y: 646, w: 150, h: 64, gap: 12 },
  maxCards: 4,
};

export const FONT = {
  display: 'Georgia, "Times New Roman", serif',
  body: '"Trebuchet MS", "Segoe UI", sans-serif',
};

export function hotspotAt(x, y, padding = 10) {
  for (const spot of HOTSPOTS) {
    const shape = spot.shape;
    if (shape.type === 'circle') {
      const dx = x - shape.x;
      const dy = y - shape.y;
      if (dx * dx + dy * dy <= (shape.r + padding) * (shape.r + padding)) return spot;
    } else if (x >= shape.x - padding && x <= shape.x + shape.w + padding && y >= shape.y - padding && y <= shape.y + shape.h + padding) {
      return spot;
    }
  }
  return null;
}

export function inventoryCardAt(x, y, count) {
  const card = UI.card;
  for (let index = 0; index < Math.min(count, UI.maxCards); index += 1) {
    const left = card.x + index * (card.w + card.gap);
    if (x >= left && x <= left + card.w && y >= card.y && y <= card.y + card.h) return index;
  }
  return -1;
}
