// ─── Canvas dimensions ────────────────────────────────────────────────────────
export const CANVAS_W = 860;
export const CANVAS_H = 500;

// ─── Table layout ─────────────────────────────────────────────────────────────
export const PAD = 48;                                  // frame thickness
export const TABLE = {
  left:   PAD,
  right:  CANVAS_W - PAD,
  top:    PAD,
  bottom: CANVAS_H - PAD,
};
export const TABLE_W = TABLE.right  - TABLE.left;
export const TABLE_H = TABLE.bottom - TABLE.top;

// ─── Ball ─────────────────────────────────────────────────────────────────────
export const BALL_RADIUS = 13;

// ─── Physics ──────────────────────────────────────────────────────────────────
// BALL_RESTITUTION = 1.0 makes the 90° rule EXACT for stun shots:
//   With no top/back spin, cue ball exits at exactly 90° from object ball's
//   direction after collision. Real phenolic balls have restitution ≈ 0.96,
//   which gives ≈ 88°; we idealize to 1.0 for consistent gameplay physics.
export const FRICTION         = 0.9875;   // velocity multiplier per frame
export const WALL_RESTITUTION = 0.85;     // energy kept on wall bounce
export const BALL_RESTITUTION = 1.00;     // 1.0 → exact 90° rule for stun shots
export const MIN_VELOCITY     = 0.08;     // below this → ball stops

// ─── Spin (effe / English) ────────────────────────────────────────────────────
// Spin offset is a 2D vector in [-1, 1]:
//   spinX: side English  (-1 = full left, +1 = full right)
//   spinY: vertical spin (-1 = top spin/follow, +1 = back spin/draw)
//
// Real-billiards effects modeled here:
//   1. Side spin curves the ball's path after cushion bounces.
//   2. Top spin makes cue follow through after object-ball collision.
//   3. Back spin makes cue retreat after object-ball collision.
//   4. Side spin throws the object ball slightly off the natural angle.
//   5. Off-center hits transfer less forward energy (miscue penalty).
//
export const SPIN_FRICTION         = 0.996;  // slower spin decay (real spin lasts seconds)
export const SPIN_BOUNCE_FACTOR    = 0.40;   // side spin → tangential kick on cushion
export const SPIN_VERTICAL_BOUNCE  = 0.08;   // top/back spin → bounce energy modifier
export const SPIN_COLLISION_FOLLOW = 0.50;   // full follow ≈ 50% retention; full draw ≈ -50%
export const SPIN_THROW            = 0.06;   // subtle throw on object ball (~1-3° in real carom)
export const SPIN_ENERGY_LOSS_MAX  = 0.12;   // max forward power loss at full offset
export const MAX_SPIN_OFFSET       = 0.85;   // clamp offset radius (prevent miscue)

// ─── Aiming ───────────────────────────────────────────────────────────────────
export const MAX_POWER       = 20;       // max shoot speed (px/frame)
export const POWER_SCALE     = 4.5;      // drag distance → power divisor

// ─── Ball visual configs ──────────────────────────────────────────────────────
export const BALL_CONFIGS = {
  cue: {
    main:   '#F2F2F2',
    hi:     '#FFFFFF',
    shadow: '#BCBCBC',
    label:  'Bi Trắng',
    dotStyle: 'radial-gradient(circle at 35% 35%, #fff, #ccc)',
  },
  red: {
    main:   '#D42020',
    hi:     '#FF6060',
    shadow: '#8B0000',
    label:  'Bi Đỏ',
    dotStyle: 'radial-gradient(circle at 35% 35%, #ff6060, #8b0000)',
  },
  yellow: {
    main:   '#D4850A',
    hi:     '#FFCC40',
    shadow: '#8B5200',
    label:  'Bi Vàng',
    dotStyle: 'radial-gradient(circle at 35% 35%, #ffd060, #8b5000)',
  },
};

// ─── Initial ball positions ────────────────────────────────────────────────────
export function getInitialBalls() {
  return [
    {
      id: 'cue',
      x:  TABLE.left + TABLE_W * 0.25,
      y:  CANVAS_H * 0.5,
      vx: 0,
      vy: 0,
      spinX: 0,
      spinY: 0,
    },
    {
      id: 'red',
      x:  TABLE.left + TABLE_W * 0.73,
      y:  CANVAS_H * 0.5,
      vx: 0,
      vy: 0,
      spinX: 0,
      spinY: 0,
    },
    {
      id: 'yellow',
      x:  TABLE.left + TABLE_W * 0.73,
      y:  CANVAS_H * 0.5 - BALL_RADIUS * 3.2,
      vx: 0,
      vy: 0,
      spinX: 0,
      spinY: 0,
    },
  ];
}
