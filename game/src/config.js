// Every tuning number and colour for Gobble's Great Escape, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Metres the turkey must cover to reach the woods and be free. */
export const ESCAPE_DISTANCE = 1000;

export const PLAYER = {
  x: 280,
  width: 64,
  height: 62,
  runSpeed: 340,
  dashSpeed: 560,
  jumpVelocity: -1000,
  gravity: 2100,
  slideTime: 0.7,
  dashTime: 0.45,
  dashCooldown: 1.6,
  invulnerable: 1.6,
};

/** The farmer, Bram: how far behind the turkey he runs, in metres of threat. */
export const FARMER = {
  /** Threat 0..1; at 1 he grabs the turkey. */
  catchAt: 1,
  /** Threat gained when the turkey stumbles on an obstacle. */
  stumbleGain: 0.34,
  /** Threat lost per second while the turkey runs clean. */
  calmLoss: 0.045,
  /** Threat where he starts each run. */
  startThreat: 0.25,
  /** Seconds between knife throws; shrinks as the run goes on. */
  throwInterval: 4.6,
  throwIntervalMin: 2.6,
};

export const LIVES = 3;

/** Distance bands, in metres, for the three legs of the escape. */
export const STAGES = [
  { name: 'THE FARMYARD', until: 350, sky: '#f7c873', skyTop: '#f2a950', ground: '#7fae4c', groundDark: '#5d8a37' },
  { name: 'THE BARN', until: 700, sky: '#8a5a34', skyTop: '#6b4226', ground: '#a9804f', groundDark: '#7d5a34' },
  { name: 'THE KITCHEN', until: 1000, sky: '#e8d9b0', skyTop: '#d9c08a', ground: '#b08954', groundDark: '#8a6a3e' },
];

export const OBSTACLE = {
  fence: { width: 46, height: 74 },
  hay: { width: 84, height: 64 },
  puddle: { width: 100, height: 16 },
  pumpkin: { width: 66, height: 58 },
  crate: { width: 72, height: 72 },
  oven: { width: 110, height: 150 },
  cleaver: { width: 40, height: 96 },
};

export const CORN = { size: 26, points: 10, goldenPoints: 50 };
export const HAYSTACK = { width: 96, height: 78 };
export const SAUCE = { size: 30 };

export const PALETTE = {
  ink: '#2b1d12',
  cream: '#fff3d6',
  paper: '#fff8e6',
  turkey: '#8a5230',
  turkeyDark: '#6b3d22',
  feather: ['#a0522d', '#c97b2e', '#e8a33c', '#7d4a24'],
  head: '#e8b48a',
  wattle: '#d9382b',
  beak: '#f2a93b',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3b5b8c',
  farmerSkin: '#e8b48a',
  farmerHat: '#d9b23c',
  knifeBlade: '#dfe5ec',
  knifeHandle: '#5a3a22',
  oven: '#4a4a52',
  ovenFire: ['#ffdd55', '#ff9933', '#ff5522'],
  corn: '#f2c94c',
  cornHusk: '#7fae4c',
  gold: '#ffd94a',
  hudBg: 'rgba(43, 29, 18, 0.82)',
  hudText: '#fff3d6',
  danger: '#d9382b',
  good: '#7fae4c',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best escape is kept between visits (this browser only). */
export const BEST_KEY = 'gobbles-escape.best';
