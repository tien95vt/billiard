// ─── Table layout ─────────────────────────────────────────────────────────────
export const PAD = 48;                                  // frame thickness
export const TABLE_W = 764;
export const TABLE_H = TABLE_W / 2;
export const CANVAS_W = TABLE_W + 2 * PAD;
export const CANVAS_H = TABLE_H + 2 * PAD;

export const TABLE = {
  left:   PAD,
  right:  PAD + TABLE_W,
  top:    PAD,
  bottom: PAD + TABLE_H,
};

// ─── Ball ─────────────────────────────────────────────────────────────────────
export const BALL_RADIUS = 13;

// ─── Physics ──────────────────────────────────────────────────────────────────
export const WALL_RESTITUTION = 0.85;     // speed retained on a zero-spin cushion rebound
export const BALL_RESTITUTION = 0.98;     // normal restitution measured in carom by Han

// ─── Spin (effe / English) ────────────────────────────────────────────────────
// Spin offset is a 2D vector in [-1, 1]:
//   spinX: side English  (-1 = full left, +1 = full right)
//   spinY: vertical spin (-1 = top spin/follow, +1 = back spin/draw)
//
// Real-billiards effects modeled here:
//   1. Side spin changes the rebound direction at a cushion.
//   2. Top spin makes cue follow through after object-ball collision.
//   3. Back spin makes cue retreat after object-ball collision.
//   4. Side spin throws the object ball slightly off the natural angle.
//   5. Off-center hits transfer less forward energy (miscue penalty).
//
export const SPIN_FRICTION         = 0.996;  // slower spin decay (real spin lasts seconds)
export const SPIN_VERTICAL_BOUNCE  = 0.08;   // follow/draw modifier for cushion speed and slope
export const SPIN_COLLISION_FOLLOW = 0.50;   // full follow ≈ 50% retention; full draw ≈ -50%
export const SPIN_THROW            = 0.06;   // fraction of the normal impulse available for spin throw
export const SPIN_ENERGY_LOSS_MAX  = 0.12;   // max launch-speed loss at full offset
export const MAX_SPIN_OFFSET       = 0.85;   // clamp offset radius (prevent miscue)

// ─── Aiming ───────────────────────────────────────────────────────────────────
export const MAX_POWER       = 20;       // maximum launch speed in canvas units per physics tick
export const PHYSICS_TICK_MS = 1000 / 60;
// A centered maximum-power stroke has five table lengths of nominal free runout.
export const CLOTH_DECELERATION = MAX_POWER ** 2 / (10 * TABLE_W);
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
