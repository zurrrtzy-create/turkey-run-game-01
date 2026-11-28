// Small helpers shared by every Gobble Dash module. No dependencies.
'use strict';

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function rand(lo, hi) { return lo + Math.random() * (hi - lo); }
function randInt(lo, hi) { return Math.floor(rand(lo, hi + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// Axis-aligned box overlap with a forgiveness shrink (fairer hits).
function boxesHit(a, b, shrink) {
  const s = shrink || 0;
  return a.x + s < b.x + b.w - s && a.x + a.w - s > b.x + s &&
         a.y + s < b.y + b.h - s && a.y + a.h - s > b.y + s;
}

// Rounded rectangle path helper.
function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// Ellipse helper for older canvas paths (keeps the call sites short).
function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Soft contact shadow: a radial gradient ellipse, dark in the middle and
// fading to nothing at the rim. Drawn under a character's feet.
function softShadow(ctx, x, y, rx, ry, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
  g.addColorStop(0, 'rgba(0, 0, 0, ' + alpha + ')');
  g.addColorStop(0.7, 'rgba(0, 0, 0, ' + (alpha * 0.45) + ')');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
}
