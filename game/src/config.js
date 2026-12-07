// Pulau Karang: Surat dalam Botol — every tuning number, colour and layout in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window, so no
// rule below depends on the screen size. The scene is a small tropical island: sky, sea, sand,
// a palm tree, a rusted chest, a bottle, a fire pit, the castaway and a talking parrot. The
// bottom strip of the field holds the dialogue box and the inventory.

export const FIELD = { width: 1280, height: 720 };

/** Where the sea meets the sky, and where the sand begins. */
export const HORIZON_Y = 360;
export const SHORE_Y = 440;

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds of daylight before the sun sets and the passing ship is gone. */
export const SUN_SECONDS = 300;

/** The castaway, drawn as a dark silhouette so he reads by shape. */
export const CASTAWAY = { x: 780, y: 430, height: 96 };

/** The parrot perched on the palm branch; it talks when clicked. */
export const PARROT = { x: 948, y: 268 };

/** The palm tree: trunk base and crown. */
export const PALM = { baseX: 1020, baseY: 528, crownX: 992, crownY: 232 };

/** The rusted chest, half-buried in the sand. */
export const CHEST = { x: 140, y: 482, width: 150, height: 78 };

/** The bottle on the sand, holding the letter. */
export const BOTTLE = { x: 412, y: 508, width: 62, height: 48 };

/** The fire pit: a ring of stones and logs in the middle of the beach. */
export const FIREPIT = { x: 618, y: 486, width: 140, height: 76 };

/** The ship that appears on the horizon once the signal fire is lit. */
export const SHIP = { x: 280, y: 392 };

/** The two inventory objects: the letter and the flint. */
export const ITEM_LETTER = 'letter';
export const ITEM_FLINT = 'flint';
export const ITEMS = [
  { id: ITEM_LETTER, label: 'Surat' },
  { id: ITEM_FLINT, label: 'Batu api' },
];

/** The hotspots the player can click, in the order Tab cycles them. */
export const HOTSPOTS = [
  { id: 'bottle', label: 'Botol', x: 396, y: 492, width: 96, height: 84 },
  { id: 'palm', label: 'Pohon palem', x: 936, y: 210, width: 220, height: 330 },
  { id: 'chest', label: 'Peti berkarat', x: 128, y: 466, width: 176, height: 108 },
  { id: 'parrot', label: 'Nuri', x: 912, y: 236, width: 96, height: 88 },
  { id: 'firepit', label: 'Tungku api', x: 586, y: 458, width: 168, height: 112 },
];

/** The letter's words, read when the bottle is opened or the letter is clicked. */
export const LETTER_TEXT =
  '“Jika kau membaca ini, kau terdampar seperti aku dulu. Nyalakan api sinyal sebelum ' +
  'malam tiba — kapal lewat saat senja. Daun kering ada di bawah palem, batu api di peti berkarat.”';

/** What the parrot says, depending on how far the player has got. */
export const PARROT_LINES = {
  start: 'Kraa! Ada botol di pasir! Buka! Buka!',
  letter: 'Kraa! Batu api di peti berkarat! Peti! Peti!',
  flint: 'Kraa! Goyang palemnya! Daun kering! Api! Api!',
  ready: 'Kraa! Nyalakan apinya! Kapal sebentar lagi lewat!',
  lit: 'Kraa! Kapal! Kapal! Kau diselamatkan!',
};

export const PALETTE = {
  backdrop: '#0d1b26',
  skyMorningTop: '#6ec3e8',
  skyMorningBottom: '#cfeef7',
  skyDuskTop: '#5a4a8a',
  skyDuskBottom: '#ff9e5e',
  sea: '#2a9d8f',
  seaDeep: '#1d7a70',
  seaFoam: '#d8f3ee',
  sand: '#e8c98a',
  sandDark: '#d9b26e',
  sandLight: '#f4ddab',
  palmTrunk: '#7a5230',
  palmLeaf: '#2f9e44',
  palmLeafDark: '#237a33',
  chestWood: '#6b4a2f',
  chestWoodDark: '#4e3421',
  chestMetal: '#8d9ba5',
  bottleGlass: '#3f9e58',
  bottleGlassDark: '#2b7a41',
  fireStone: '#8a8f98',
  fireLog: '#6b4423',
  fireLeaf: '#c9a227',
  flameOuter: '#ff7b00',
  flameInner: '#ffd23f',
  smoke: '#b8bec6',
  silhouette: '#22201c',
  silhouetteRim: '#f4d58d',
  parrotBody: '#e63946',
  parrotWing: '#2a9d8f',
  parrotBeak: '#ffb703',
  parrotTail: '#4361ee',
  shipHull: '#3a2e26',
  shipSail: '#f8f3e3',
  panel: '#1c2733',
  panelEdge: '#f4d58d',
  text: '#f7f3e8',
  muted: '#c9c2ae',
  gold: '#f4d58d',
  danger: '#ff6b5e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The goal line the HUD shows, and the hint the empty dialogue box shows. */
export const GOAL_TEXT = 'Tujuan: nyalakan api sinyal sebelum malam tiba';
export const DIALOGUE_HINT = 'Klik botol, palem, peti, nuri, atau tungku api — atau tekan Tab lalu Enter.';

/** Where the best (fastest rescue) is kept between visits (this browser only). */
export const BEST_KEY = 'pulau-karang.best-seconds';
