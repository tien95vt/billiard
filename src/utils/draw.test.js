import assert from 'node:assert/strict';
import test from 'node:test';
import { CANVAS_H, CANVAS_W, TABLE, TABLE_H, TABLE_W } from '../constants.js';
import { drawCueExitArrow, drawCueSpinMarker, drawTable, drawThreeBallAngleGuide } from './draw.js';
import { createShot, predictCueExit } from './physics.js';
import { DRAW_PROFILES } from './cueTip.js';
import { getThreeBallAngleGeometry, measureThreeBallAngle } from './shotGeometry.js';

test('the 2:1 playing surface has equally spaced sights on all four rails', () => {
  const sightCenters = [];
  const labels = [];
  let vertices;
  let cushionBounds;
  const gradient = { addColorStop() {} };
  const context = {
    save() {},
    restore() {},
    createLinearGradient() { return gradient; },
    createRadialGradient() { return gradient; },
    beginPath() { vertices = []; },
    moveTo(x, y) { vertices.push({ x, y }); },
    lineTo(x, y) { vertices.push({ x, y }); },
    closePath() {},
    arcTo() {},
    arc() {},
    fill() {
      if (vertices.length === 4) {
        const [top, right, bottom] = vertices;
        sightCenters.push({ x: top.x, y: right.y, height: bottom.y - top.y });
      }
    },
    stroke() {},
    fillRect() {},
    strokeRect(...bounds) { cushionBounds = bounds; },
    setLineDash() {},
    fillText(label, x, y) { labels.push({ label, x, y }); },
  };

  drawTable(context);

  assert.deepEqual(cushionBounds, [TABLE.left, TABLE.top, TABLE_W, TABLE_H]);
  const [, , playingWidth, playingHeight] = cushionBounds;
  assert.equal(playingWidth, 2 * playingHeight);
  const sightSpacing = playingWidth / 8;

  const upperY = Math.min(...sightCenters.map(({ y }) => y));
  const expectedPositions = Array.from({ length: 9 }, (_, index) => TABLE.left + index * sightSpacing);
  const expectedLabels = expectedPositions.slice(1, -1).map((x, index) => [String(index + 1), x]);
  for (const y of [upperY, CANVAS_H - upperY]) {
    const railSights = sightCenters.filter(sight => sight.y === y).sort((a, b) => a.x - b.x);
    assert.deepEqual(railSights.map(sight => sight.x), expectedPositions);
    assert.ok(railSights.every(({ height }) => height === railSights[1].height));
    const railLabels = labels.filter(label => Math.abs(label.y - y) < TABLE.top / 2);
    assert.deepEqual(railLabels.map(({ label, x }) => [label, x]), expectedLabels);
  }
  const leftX = Math.min(...sightCenters.map(({ x }) => x));
  const expectedShortPositions = Array.from({ length: 5 }, (_, index) => TABLE.top + index * sightSpacing);
  const expectedShortLabels = expectedShortPositions.slice(1, -1).map((y, index) => [String(index + 1), y]);
  for (const x of [leftX, CANVAS_W - leftX]) {
    const railSights = sightCenters.filter(sight => sight.x === x).sort((a, b) => a.y - b.y);
    assert.deepEqual(railSights.map(sight => sight.y), expectedShortPositions);
    assert.ok(railSights.every(({ height }) => height === railSights[1].height));
    const railLabels = labels.filter(label => Math.abs(label.x - x) < TABLE.left / 2);
    assert.deepEqual(railLabels.map(({ label, y }) => [label, y]), expectedShortLabels);
  }
  assert.equal(sightCenters.length, 28);
  assert.equal(labels.length, 20);

  const portraitLabels = [];
  let translated;
  let angle;
  drawTable({
    ...context,
    translate(x, y) { translated = { x, y }; },
    rotate(radians) { angle = radians; },
    fillText(label, x, y) {
      assert.equal(x, 0);
      assert.equal(y, 0);
      assert.equal(angle, -Math.PI / 2);
      portraitLabels.push({ label, ...translated });
    },
  }, true);
  assert.deepEqual(portraitLabels, labels);
});

test('cue-tip marker follows the upright selector axes on the portrait table', () => {
  const centers = [];
  const context = {
    save() {},
    restore() {},
    beginPath() {},
    arc(x, y) { centers.push({ x, y }); },
    fill() {},
  };
  const cueBall = { x: 100, y: 200 };
  const offset = { x: 0.5, y: 0.25 };
  drawCueSpinMarker(context, cueBall, offset);
  drawCueSpinMarker(context, cueBall, offset, true);
  assert.deepEqual(centers, [
    { x: 105, y: 202.5 }, { x: 105, y: 202.5 },
    { x: 102.5, y: 195 }, { x: 102.5, y: 195 },
  ]);
});

function recordArrow(exit, targetCenter) {
  let points;
  let dashes;
  const paths = [];
  const context = {
    save() {},
    restore() {},
    setLineDash(pattern) { dashes = pattern; },
    beginPath() { points = []; },
    moveTo(x, y) { points.push({ x, y }); },
    lineTo(x, y) { points.push({ x, y }); },
    closePath() {},
    stroke() { paths.push({ kind: 'stroke', points, dashes }); },
    fill() { paths.push({ kind: 'fill', points }); },
  };

  drawCueExitArrow(context, exit, targetCenter);
  return paths;
}

test('an absent exit adds no strokes or arrowhead to the canvas', () => {
  assert.deepEqual(recordArrow(null), []);
  assert.deepEqual(recordArrow(null, { x: 100, y: 100 }), []);
});

test('the green arrow traces each simulated point and follows the final path segment', () => {
  const path = [{ x: 20, y: 30 }, { x: 23, y: 41 }, { x: 23, y: 62 }];
  const paths = recordArrow({ x: 21, y: 36, vx: -5, vy: 0, path });

  assert.deepEqual(paths, [
    { kind: 'stroke', points: path, dashes: [7, 4] },
    { kind: 'fill', points: [{ x: 23, y: 62 }, { x: 18, y: 53 }, { x: 28, y: 53 }] },
  ]);
});

test('a straight green arrow starts at the cue center and normalizes velocity', () => {
  const paths = recordArrow({ x: 100, y: 120, vx: -6, vy: 0 });

  assert.deepEqual(paths, [
    { kind: 'stroke', points: [{ x: 100, y: 120 }, { x: 10, y: 120 }], dashes: [7, 4] },
    { kind: 'fill', points: [{ x: 10, y: 120 }, { x: 19, y: 115 }, { x: 19, y: 125 }] },
  ]);
});

test('a target-centered arrow uses the final simulated heading at either target', () => {
  const cue = { id: 'cue', x: 355.5, y: 250, vx: 0, vy: 0, spinX: 0, spinY: 0 };
  for (const id of ['red', 'yellow']) {
    const target = { ...cue, id, x: 603.5 };
    const cut = { mode: 'cut', offset: id === 'red' ? 0.5 : -0.5 };
    const shot = createShot(cue, target, cut, 70, { x: 0, y: -0.75 }, DRAW_PROFILES.SOFT);
    const exit = predictCueExit([cue, target], shot, target.id);
    const [stroke] = recordArrow(exit, target);
    const [start, end] = stroke.points;
    const previous = exit.path.at(-2);
    const last = exit.path.at(-1);
    const vx = last.x - previous.x;
    const vy = last.y - previous.y;

    assert.equal(stroke.points.length, 2);
    assert.deepEqual(start, { x: target.x, y: target.y });
    const cross = (end.x - start.x) * vy - (end.y - start.y) * vx;
    const dot = (end.x - start.x) * vx + (end.y - start.y) * vy;
    assert.ok(Math.abs(cross) < 1e-9 && dot > 0);
    assert.deepEqual(recordArrow(exit)[0].points, exit.path);
  }
});

test('a target-centered straight exit ignores the cue position in the collision frame', () => {
  const paths = recordArrow({ x: 100, y: 120, vx: 0, vy: 6 }, { x: 126, y: 120 });
  assert.deepEqual(paths, [
    { kind: 'stroke', points: [{ x: 126, y: 120 }, { x: 126, y: 210 }], dashes: [7, 4] },
    { kind: 'fill', points: [{ x: 126, y: 210 }, { x: 121, y: 201 }, { x: 131, y: 201 }] },
  ]);
});

function recordAngleGuide(balls, targetId) {
  const strokes = [];
  let commands;
  const context = {
    save() {},
    restore() {},
    beginPath() { commands = []; },
    moveTo(x, y) { commands.push(['move', x, y]); },
    lineTo(x, y) { commands.push(['line', x, y]); },
    arc(...args) { commands.push(['arc', ...args]); },
    stroke() { strokes.push(commands); },
  };

  drawThreeBallAngleGuide(context, getThreeBallAngleGeometry(balls, targetId));
  return strokes;
}

test('the layout guide marks the measured angle at either selected target', () => {
  const cue = { id: 'cue', x: 100, y: 100 };
  const red = { id: 'red', x: 200, y: 100 };
  const yellow = { id: 'yellow', x: 230, y: 160 };
  const balls = [cue, yellow, red];

  for (const [vertex, other] of [[red, yellow], [yellow, red]]) {
    const [segments, arcPath] = recordAngleGuide(balls, vertex.id);
    assert.deepEqual(segments, [
      ['move', cue.x, cue.y], ['line', vertex.x, vertex.y], ['line', other.x, other.y],
    ]);
    const [[command, x, y, radius, start, end, anticlockwise]] = arcPath;
    assert.equal(command, 'arc');
    assert.deepEqual({ x, y }, { x: vertex.x, y: vertex.y });
    assert.ok(radius > 0 && radius < Math.hypot(other.x - x, other.y - y));
    const angle = Math.abs(end - start) * 180 / Math.PI;
    assert.ok(Math.abs(angle - measureThreeBallAngle(balls, vertex.id)) < 1e-9);
    assert.equal(anticlockwise, end < start);
    assert.ok(Math.abs(Math.cos(start - Math.atan2(cue.y - y, cue.x - x)) - 1) < 1e-9);
    assert.ok(Math.abs(Math.cos(end - Math.atan2(other.y - y, other.x - x)) - 1) < 1e-9);
  }

  const mirrored = balls.map(ball => ({ ...ball, y: -ball.y }));
  const [, [arc]] = recordAngleGuide(balls, red.id);
  const [, [mirroredArc]] = recordAngleGuide(mirrored, red.id);
  assert.notEqual(arc[6], mirroredArc[6]);
});

test('the layout guide handles coincident and collinear centers', () => {
  const cue = { id: 'cue', x: 100, y: 100 };
  const red = { id: 'red', x: 200, y: 100 };
  const yellow = { id: 'yellow', x: 300, y: 100 };

  assert.deepEqual(recordAngleGuide([cue, red, yellow], null), []);
  assert.deepEqual(recordAngleGuide([cue, red, { ...yellow, x: red.x }], red.id), []);
  assert.equal(recordAngleGuide([cue, red, { ...yellow, x: 150 }], red.id).length, 1);
  const [, [semicircle]] = recordAngleGuide([cue, red, yellow], red.id);
  const [, , , , startAngle, endAngle] = semicircle;
  assert.equal(Math.abs(endAngle - startAngle), Math.PI);
});
