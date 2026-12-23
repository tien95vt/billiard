/**
 * draw.js
 * Pure canvas-drawing functions.
 * No React state – all take (ctx, …) and draw immediately.
 */

import {
  CANVAS_W   as CW,
  CANVAS_H   as CH,
  TABLE,
  TABLE_W    as TW,
  TABLE_H    as TH,
  BALL_RADIUS as R,
  MAX_POWER,
  BALL_CONFIGS,
} from '../constants.js';
import { cueExitDirection } from './shotGeometry.js';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y,   x + w, y + r,     r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x,   y + h, x, y + h - r,      r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x,   y,   x + r, y,            r);
  ctx.closePath();
}

/**
 * Draws a single rhombus-shaped diamond ("rom" / sight) inlaid in the rail.
 * Width is slightly narrower than height to match real billiard sights.
 */
function drawSightDiamond(ctx, cx, cy, halfH = 5, halfW = 3.5) {
  // Inset shadow (gives a sunken look)
  ctx.save();
  ctx.shadowColor   = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur    = 2;
  ctx.shadowOffsetY = 1;

  ctx.beginPath();
  ctx.moveTo(cx,         cy - halfH);
  ctx.lineTo(cx + halfW, cy);
  ctx.lineTo(cx,         cy + halfH);
  ctx.lineTo(cx - halfW, cy);
  ctx.closePath();

  // Ivory body with a subtle gradient for sheen
  const grd = ctx.createLinearGradient(cx, cy - halfH, cx, cy + halfH);
  grd.addColorStop(0,    '#fff4d0');
  grd.addColorStop(0.5,  '#e8c890');
  grd.addColorStop(1,    '#b08840');
  ctx.fillStyle = grd;
  ctx.fill();
  ctx.restore();

  // Dark outline (sight is inlaid into the rail)
  ctx.beginPath();
  ctx.moveTo(cx,         cy - halfH);
  ctx.lineTo(cx + halfW, cy);
  ctx.lineTo(cx,         cy + halfH);
  ctx.lineTo(cx - halfW, cy);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(40, 20, 5, 0.9)';
  ctx.lineWidth   = 1;
  ctx.stroke();
}

/**
 * Draw small number next to a diamond.
 */
function drawSightNumber(ctx, n, x, y, portraitTable) {
  ctx.save();
  ctx.fillStyle    = 'rgba(245, 224, 192, 0.55)';
  ctx.font         = 'bold 8px Segoe UI, sans-serif';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  if (portraitTable) {
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(String(n), 0, 0);
  } else {
    ctx.fillText(String(n), x, y);
  }
  ctx.restore();
}

// ─── Table ────────────────────────────────────────────────────────────────────

export function drawTable(ctx, portraitTable = false) {
  // Outer wood frame
  const woodGrad = ctx.createLinearGradient(0, 0, 0, CH);
  woodGrad.addColorStop(0,   '#7a4010');
  woodGrad.addColorStop(0.5, '#5a2c08');
  woodGrad.addColorStop(1,   '#3a1804');
  roundRect(ctx, 0, 0, CW, CH, 18);
  ctx.fillStyle = woodGrad;
  ctx.fill();

  // Subtle wood grain
  ctx.save();
  ctx.globalAlpha = 0.04;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth   = 1;
  for (let i = 0; i < CW; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 8, CH);
    ctx.stroke();
  }
  ctx.restore();

  // Cushion band (slightly lighter green)
  ctx.fillStyle = '#1a5c1a';
  ctx.fillRect(TABLE.left - 10, TABLE.top - 10, TW + 20, TH + 20);

  // Felt surface (radial gradient for depth)
  const feltGrad = ctx.createRadialGradient(CW / 2, CH / 2, 10, CW / 2, CH / 2, Math.max(TW, TH) * 0.7);
  feltGrad.addColorStop(0,   '#2a7a30');
  feltGrad.addColorStop(0.6, '#257028');
  feltGrad.addColorStop(1,   '#1d5c22');
  ctx.fillStyle = feltGrad;
  ctx.fillRect(TABLE.left, TABLE.top, TW, TH);

  // Micro-texture (checkerboard dots)
  ctx.save();
  ctx.globalAlpha = 0.025;
  ctx.fillStyle   = '#fff';
  for (let x = TABLE.left; x < TABLE.right; x += 6) {
    for (let y = TABLE.top; y < TABLE.bottom; y += 6) {
      if ((Math.floor(x / 6) + Math.floor(y / 6)) % 2 === 0) ctx.fillRect(x, y, 3, 3);
    }
  }
  ctx.restore();

  // Center spot
  ctx.beginPath();
  ctx.arc(CW / 2, CH / 2, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();

  // Baulk line + D semicircle
  const baulkX = TABLE.left + TW * 0.27;
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.moveTo(baulkX, TABLE.top);
  ctx.lineTo(baulkX, TABLE.bottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(baulkX, CH / 2, TH * 0.22, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);

  // Cushion edge highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth   = 2;
  ctx.strokeRect(TABLE.left, TABLE.top, TW, TH);

  // Rail sights (rom / diamonds)
  drawDiamonds(ctx, portraitTable);
}

/**
 * Draw numbered rail sights and unnumbered sights at both ends of each rail.
 */
function drawDiamonds(ctx, portraitTable) {
  // Centers of each wood-frame band (between cushion edge and canvas edge)
  const cushionPad = 10;                                  // matches the green cushion band width
  const railTopY    = (TABLE.top    - cushionPad) / 2;     // center of top wood band
  const railBottomY = CH - (CH - TABLE.bottom - cushionPad) / 2;
  const railLeftX   = (TABLE.left   - cushionPad) / 2;
  const railRightX  = CW - (CW - TABLE.right - cushionPad) / 2;

  drawSightDiamond(ctx, TABLE.left, railTopY);
  drawSightDiamond(ctx, TABLE.right, railTopY);
  drawSightDiamond(ctx, TABLE.left, railBottomY);
  drawSightDiamond(ctx, TABLE.right, railBottomY);

  // ── Long rails (top & bottom): 7 numbered sights at i/8, i = 1..7 ────────
  for (let i = 1; i <= 7; i++) {
    const x = TABLE.left + (i / 8) * TW;
    drawSightDiamond(ctx, x, railTopY);
    drawSightDiamond(ctx, x, railBottomY);
    drawSightNumber(ctx, i, x, railTopY    + 11, portraitTable);
    drawSightNumber(ctx, i, x, railBottomY - 11, portraitTable);
  }

  drawSightDiamond(ctx, railLeftX, TABLE.top);
  drawSightDiamond(ctx, railRightX, TABLE.top);
  drawSightDiamond(ctx, railLeftX, TABLE.bottom);
  drawSightDiamond(ctx, railRightX, TABLE.bottom);

  // ── Short rails (left & right): 3 numbered sights at i/4, i = 1..3 ────────
  for (let i = 1; i <= 3; i++) {
    const y = TABLE.top + (i / 4) * TH;
    drawSightDiamond(ctx, railLeftX,  y);
    drawSightDiamond(ctx, railRightX, y);
    drawSightNumber(ctx, i, railLeftX  + 11, y, portraitTable);
    drawSightNumber(ctx, i, railRightX - 11, y, portraitTable);
  }
}

// ─── Ball ─────────────────────────────────────────────────────────────────────

export function drawBall(ctx, ball) {
  const { x, y } = ball;
  const cfg = BALL_CONFIGS[ball.id];

  // Shadow
  ctx.save();
  ctx.shadowColor   = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur    = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 5;

  // Body gradient (off-center light source)
  const grd = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.08, x, y, R);
  grd.addColorStop(0,    cfg.hi);
  grd.addColorStop(0.45, cfg.main);
  grd.addColorStop(1,    cfg.shadow);

  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fillStyle = grd;
  ctx.fill();
  ctx.restore();

  // Rim line
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth   = 1;
  ctx.stroke();

  // Specular highlight
  const hl = ctx.createRadialGradient(
    x - R * 0.3,  y - R * 0.32,  R * 0.02,
    x - R * 0.2,  y - R * 0.2,   R * 0.38,
  );
  hl.addColorStop(0, 'rgba(255,255,255,0.75)');
  hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.fillStyle = hl;
  ctx.fill();
}

// ─── Aim guide ────────────────────────────────────────────────────────────────

export function drawAimGuide(ctx, cueBall, mouseX, mouseY, power) {
  const dx   = cueBall.x - mouseX;
  const dy   = cueBall.y - mouseY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 4) return;

  const nx   = dx / dist;
  const ny   = dy / dist;
  const frac = power / MAX_POWER;

  // Dotted trajectory line
  ctx.save();
  ctx.setLineDash([10, 7]);
  ctx.strokeStyle = `rgba(255, 240, 160, ${0.22 + frac * 0.48})`;
  ctx.lineWidth   = 1.5;
  ctx.shadowColor = 'rgba(255,240,0,0.3)';
  ctx.shadowBlur  = 6;
  ctx.beginPath();
  ctx.moveTo(cueBall.x + nx * R,                cueBall.y + ny * R);
  ctx.lineTo(cueBall.x + nx * (R + 90 + frac * 85), cueBall.y + ny * (R + 90 + frac * 85));
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);

  // Power arc ring
  const col = frac > 0.7 ? '#FF4444' : frac > 0.4 ? '#FFCC00' : '#44FF88';
  ctx.save();
  ctx.beginPath();
  ctx.arc(cueBall.x, cueBall.y, R + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  ctx.strokeStyle = col;
  ctx.lineWidth   = 3;
  ctx.shadowColor = col;
  ctx.shadowBlur  = 8;
  ctx.stroke();
  ctx.restore();

  // Cue stick (rotated, with pullback based on power)
  const angle    = Math.atan2(dy, dx) + Math.PI;
  const pullback = 12 + frac * 22;

  ctx.save();
  ctx.translate(cueBall.x, cueBall.y);
  ctx.rotate(angle);

  // Shaft
  const shaftGrad = ctx.createLinearGradient(0, -4, 0, 4);
  shaftGrad.addColorStop(0,   '#e8d090');
  shaftGrad.addColorStop(0.5, '#c8a040');
  shaftGrad.addColorStop(1,   '#a07020');
  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.moveTo(R + pullback,       -3.5);
  ctx.lineTo(R + pullback + 110, -1.5);
  ctx.lineTo(R + pullback + 110,  1.5);
  ctx.lineTo(R + pullback,        3.5);
  ctx.closePath();
  ctx.fill();

  // Cue tip (teal leather)
  ctx.fillStyle = '#20A0A0';
  ctx.beginPath();
  ctx.moveTo(R + pullback - 2, -3);
  ctx.lineTo(R + pullback,     -3.5);
  ctx.lineTo(R + pullback,      3.5);
  ctx.lineTo(R + pullback - 2,  3);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ─── Shot preview (power arc + cue stick behind cue ball) ────────────────────

/**
 * Draws the pending-shot indicator on the cue ball:
 *   • Colored power arc (green → yellow → red) around the ball
 *   • A cue stick behind the ball, pointing in the shot direction
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x,y}} cueBall
 * @param {number} dirX   – unit vector, shot direction
 * @param {number} dirY
 * @param {number} power  – 0..MAX_POWER
 */
export function drawShotPreview(ctx, cueBall, dirX, dirY, power) {
  const frac = Math.max(0, Math.min(1, power / MAX_POWER));

  // Power arc around cue ball (starts at 12 o'clock, sweeps clockwise)
  const col = frac > 0.7 ? '#FF4444' : frac > 0.4 ? '#FFCC00' : '#44FF88';
  ctx.save();
  ctx.beginPath();
  ctx.arc(cueBall.x, cueBall.y, R + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  ctx.strokeStyle = col;
  ctx.lineWidth   = 3;
  ctx.shadowColor = col;
  ctx.shadowBlur  = 8;
  ctx.stroke();
  ctx.restore();

  // Cue stick BEHIND the ball, pointing in the direction opposite to motion
  const angle    = Math.atan2(-dirY, -dirX);
  const pullback = 12 + frac * 22;

  ctx.save();
  ctx.translate(cueBall.x, cueBall.y);
  ctx.rotate(angle);

  // Shaft
  const shaftGrad = ctx.createLinearGradient(0, -4, 0, 4);
  shaftGrad.addColorStop(0,   '#e8d090');
  shaftGrad.addColorStop(0.5, '#c8a040');
  shaftGrad.addColorStop(1,   '#a07020');
  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.moveTo(R + pullback,       -3.5);
  ctx.lineTo(R + pullback + 110, -1.5);
  ctx.lineTo(R + pullback + 110,  1.5);
  ctx.lineTo(R + pullback,        3.5);
  ctx.closePath();
  ctx.fill();

  // Cue tip
  ctx.fillStyle = '#20A0A0';
  ctx.beginPath();
  ctx.moveTo(R + pullback - 2, -3);
  ctx.lineTo(R + pullback,     -3.5);
  ctx.lineTo(R + pullback,      3.5);
  ctx.lineTo(R + pullback - 2,  3);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ─── Aim helper: ghost-ball aiming ────────────────────────────────────────────

/**
 * Draws the "ghost ball" aiming aid:
 *   • Red contact point on the target ball
 *   • Translucent ghost cue ball at the position where the real cue would
 *     have to be at the moment of contact
 *   • Dashed line from current cue → ghost cue (the line you should aim along)
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x,y}} cueBall          – the cue ball
 * @param {{x,y}} ghost            – center of the ghost cue ball
 * @param {{x,y}} contactPoint     – ABSOLUTE coords on the target's surface
 */
export function drawAimHelper(ctx, cueBall, ghost, contactPoint) {
  const { x: ghostX, y: ghostY } = ghost;

  // ── Aim line: from current cue → ghost cue (along outer surfaces) ─────
  const aimDx = ghostX - cueBall.x;
  const aimDy = ghostY - cueBall.y;
  const aimDist = Math.hypot(aimDx, aimDy);
  if (aimDist > 2 * R) {
    const ax = aimDx / aimDist;
    const ay = aimDy / aimDist;
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(255, 220, 100, 0.65)';
    ctx.lineWidth   = 1.5;
    ctx.shadowColor = 'rgba(255, 220, 100, 0.3)';
    ctx.shadowBlur  = 4;
    ctx.beginPath();
    ctx.moveTo(cueBall.x + ax * R, cueBall.y + ay * R);
    ctx.lineTo(ghostX    - ax * R, ghostY    - ay * R);
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);
  }

  // ── Ghost cue ball (semi-transparent outline) ─────────────────────────
  ctx.save();
  ctx.beginPath();
  ctx.arc(ghostX, ghostY, R, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.fill();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth   = 1.4;
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);

  // Tiny + at ghost cue center
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth   = 1;
  ctx.beginPath();
  ctx.moveTo(ghostX - 4, ghostY);     ctx.lineTo(ghostX + 4, ghostY);
  ctx.moveTo(ghostX,     ghostY - 4); ctx.lineTo(ghostX,     ghostY + 4);
  ctx.stroke();
  ctx.restore();

  // ── Contact point dot on the target ball ──────────────────────────────
  ctx.save();
  ctx.beginPath();
  ctx.arc(contactPoint.x, contactPoint.y, 5, 0, Math.PI * 2);
  ctx.fillStyle   = 'rgba(255, 60, 60, 0.30)';
  ctx.shadowColor = '#ff4040';
  ctx.shadowBlur  = 8;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(contactPoint.x, contactPoint.y, 2.8, 0, Math.PI * 2);
  ctx.fillStyle  = '#d40000';
  ctx.shadowBlur = 0;
  ctx.fill();
  ctx.restore();
}

/** Draw the center-to-center layout rays and their smaller arc. */
export function drawThreeBallAngleGuide(ctx, geometry) {
  if (!geometry) return;
  const { vertex, cue, other, startAngle, sweep } = geometry;
  const cueDistance = Math.hypot(cue.x - vertex.x, cue.y - vertex.y);
  const otherDistance = Math.hypot(other.x - vertex.x, other.y - vertex.y);
  const radius = Math.min(R * 3, Math.min(cueDistance, otherDistance) * 0.8);

  ctx.save();
  ctx.strokeStyle = 'rgba(218, 204, 255, 0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cue.x, cue.y);
  ctx.lineTo(vertex.x, vertex.y);
  ctx.lineTo(other.x, other.y);
  ctx.stroke();

  if (sweep !== 0) {
    ctx.strokeStyle = '#daccff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(vertex.x, vertex.y, radius, startAngle, startAngle + sweep, sweep < 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw a simulated exit or a direction arrow anchored at the target center. */
export function drawCueExitArrow(ctx, exit, targetCenter) {
  const direction = cueExitDirection(exit);
  if (!direction) return;
  const { x, y } = targetCenter ?? exit;
  const path = targetCenter ? null : exit.path;
  const { x: dx, y: dy } = direction;
  const points = path ?? [{ x, y }, { x: x + dx * 90, y: y + dy * 90 }];
  const tip = points.at(-1);

  ctx.save();
  ctx.setLineDash([7, 4]);
  ctx.strokeStyle = 'rgba(100, 220, 140, 0.75)';
  ctx.lineWidth   = 1.6;
  ctx.shadowColor = 'rgba(80, 200, 120, 0.4)';
  ctx.shadowBlur  = 4;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.stroke();
  ctx.restore();

  const baseX = tip.x - dx * 9;
  const baseY = tip.y - dy * 9;
  ctx.save();
  ctx.fillStyle = 'rgba(100, 220, 140, 0.85)';
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.lineTo(baseX - dy * 5, baseY + dx * 5);
  ctx.lineTo(baseX + dy * 5, baseY - dx * 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ─── Edit-mode handle (drag indicator) ────────────────────────────────────────

/**
 * Pulsing dashed ring around a ball to signal "draggable" in edit mode.
 * Uses Date.now() for a soft pulse, no internal state required.
 */
export function drawEditHandle(ctx, ball) {
  const t      = (Date.now() % 1600) / 1600;          // 0..1, cycles every 1.6s
  const pulse  = 0.5 + 0.5 * Math.sin(t * Math.PI * 2); // 0..1 pulse
  const radius = R + 4 + pulse * 2;

  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.lineDashOffset = -t * 16;                       // marching ants
  ctx.strokeStyle    = `rgba(255, 215, 100, ${0.55 + pulse * 0.35})`;
  ctx.lineWidth      = 1.5;
  ctx.shadowColor    = 'rgba(255, 200, 0, 0.5)';
  ctx.shadowBlur     = 6;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);
}

// ─── Cue ball spin marker ─────────────────────────────────────────────────────

/**
 * Draws a small red dot on the cue ball at the selected contact point.
 * offset.x / offset.y are in [-1, 1] – normalized within the ball's radius.
 */
export function drawCueSpinMarker(ctx, cueBall, offset, portraitTable = false) {
  if (!offset || (offset.x === 0 && offset.y === 0)) return;

  const cx = cueBall.x + (portraitTable ? offset.y : offset.x) * (R - 3);
  const cy = cueBall.y + (portraitTable ? -offset.x : offset.y) * (R - 3);

  ctx.save();
  // Outer halo
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle   = 'rgba(255, 0, 0, 0.25)';
  ctx.shadowColor = '#ff4040';
  ctx.shadowBlur  = 6;
  ctx.fill();

  // Inner dot
  ctx.beginPath();
  ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = '#d40000';
  ctx.shadowBlur = 0;
  ctx.fill();
  ctx.restore();
}

// ─── Flash overlays ───────────────────────────────────────────────────────────

export function drawScoreFlash(ctx, alpha, portraitTable = false) {
  ctx.save();
  ctx.globalAlpha  = alpha;
  ctx.fillStyle    = '#FFD700';
  ctx.shadowColor  = '#FFA500';
  ctx.shadowBlur   = 30;
  ctx.font         = 'bold 56px Segoe UI, sans-serif';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  drawFlashText(ctx, '🎯 +1 CAROM!', portraitTable);
  ctx.restore();
}

export function drawFoulFlash(ctx, alpha, portraitTable = false) {
  ctx.save();
  ctx.globalAlpha  = alpha;
  ctx.fillStyle    = '#FF4444';
  ctx.shadowColor  = '#FF0000';
  ctx.shadowBlur   = 20;
  ctx.font         = `bold ${portraitTable ? 28 : 38}px Segoe UI, sans-serif`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  drawFlashText(ctx, '❌ Lỗi! Chưa chạm đủ 2 bi', portraitTable);
  ctx.restore();
}

function drawFlashText(ctx, message, portraitTable) {
  if (portraitTable) {
    ctx.translate(CW / 2, CH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(message, 0, -50, TH);
  } else {
    ctx.fillText(message, CW / 2, CH / 2 - 50);
  }
}
