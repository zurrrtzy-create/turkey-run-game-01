// The turkey: physics (run, jump, double-flap, duck) and all of its drawing.
// Drawn in code: fanned tail, flapping wing, wattle, beak, running legs.
'use strict';

function Turkey(x, groundY) {
  this.x = x;
  this.groundY = groundY;
  this.y = groundY;          // y of the feet
  this.vy = 0;
  this.w = 62;
  this.h = 78;
  this.onGround = true;
  this.flaps = 0;            // jumps left in the air (2 = double-flap)
  this.ducking = false;
  this.runPhase = 0;
  this.wingPhase = 0;
  this.stumble = 0;          // frames of stumble after a hit
  this.invuln = 0;           // frames of post-hit invulnerability
  this.squash = 0;           // landing squash (1 on touchdown, decays)
}

Turkey.prototype.reset = function () {
  this.y = this.groundY;
  this.vy = 0;
  this.onGround = true;
  this.flaps = 0;
  this.ducking = false;
  this.stumble = 0;
  this.invuln = 0;
  this.squash = 0;
};

Turkey.prototype.jump = function () {
  if (this.onGround) {
    this.vy = -16;
    this.onGround = false;
    this.flaps = 1;
    this.wingPhase = 0;
    return true;
  }
  if (this.flaps > 0) {
    this.vy = -13;
    this.flaps = 0;
    this.wingPhase = 0;
    return true;
  }
  return false;
};

Turkey.prototype.update = function (speed, ducking, dt) {
  this.ducking = ducking && this.onGround;
  this.runPhase += speed * 0.045 * dt;
  this.wingPhase += (this.onGround ? 0.10 : 0.35) * dt;
  if (this.stumble > 0) this.stumble -= dt;
  if (this.invuln > 0) this.invuln -= dt;
  if (this.squash > 0) this.squash = Math.max(0, this.squash - 0.09 * dt);
  if (!this.onGround) {
    // Eased arc: gentle lift, gravity that grows as the fall builds,
    // so the jump feels floaty-smooth instead of mechanical.
    this.vy += (0.66 + Math.max(0, this.vy) * 0.025) * dt;
    this.y += this.vy * dt;
    if (this.y >= this.groundY) {
      this.y = this.groundY;
      this.vy = 0;
      this.onGround = true;
      this.flaps = 0;
      this.squash = 1;   // soft landing squash, decays over ~11 frames
    }
  }
};

// Hit box, shrunk a little for fairness; ducking lowers the body.
Turkey.prototype.box = function () {
  if (this.ducking) return { x: this.x - 26, y: this.y - 40, w: 56, h: 40 };
  return { x: this.x - 24, y: this.y - 66, w: 52, h: 66 };
};

Turkey.prototype.draw = function (ctx) {
  if (this.invuln > 0 && Math.floor(this.invuln / 4) % 2 === 0) return; // blink while invulnerable
  const x = this.x, feetY = this.y;
  const duck = this.ducking ? 1 : 0;
  const bodyY = feetY - (duck ? 26 : 44);
  const flap = Math.sin(this.wingPhase * 6) * (this.onGround ? 0.25 : 0.9);
  const legSwing = Math.sin(this.runPhase * 2) * (this.onGround ? 10 : 3);
  ctx.save();
  // Soft contact shadow grounds the turkey (fades as it rises).
  const airH = clamp((this.groundY - feetY) / 200, 0, 1);
  softShadow(ctx, x, this.groundY + 4, 36 - airH * 10, 8 - airH * 2, 0.35 * (1 - airH * 0.7));
  // Smooth run bob + landing squash, scaled around the feet.
  const bob = this.onGround ? Math.sin(this.runPhase * 2) * 1.6 : 0;
  const sq = this.squash;
  ctx.translate(0, -bob);
  ctx.translate(x, feetY);
  ctx.scale(1 + 0.07 * sq, 1 - 0.11 * sq);
  ctx.translate(-x, -feetY);
  if (this.stumble > 0) ctx.translate(rand(-2, 2), 0);

  // Tail fan: five feathers fanning up behind the body.
  const tailCols = ['#7a4a1e', '#a06a32', '#c98a3e', '#8a5a2b', '#b5772f'];
  for (let i = -2; i <= 2; i++) {
    const ang = -Math.PI / 2 + i * 0.42;
    const tx = x - 26 + Math.cos(ang) * 30;
    const ty = bodyY - 6 + Math.sin(ang) * 30;
    ctx.strokeStyle = tailCols[i + 2];
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 24, bodyY - 4); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.fillStyle = '#e8d9b0';
    ellipse(ctx, tx, ty, 4, 4);
    ctx.fillStyle = '#5a3410';
    ellipse(ctx, tx, ty, 2.2, 2.2);
  }
  // Legs.
  ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, feetY - 16); ctx.lineTo(x - 6 + legSwing, feetY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, feetY - 16); ctx.lineTo(x + 8 - legSwing, feetY); ctx.stroke();
  // Body with layered feather scallops; paler belly so it reads at night.
  ctx.fillStyle = '#9a6a35';
  ellipse(ctx, x, bodyY, 30, 26 - duck * 6);
  ctx.fillStyle = '#c89a5a';
  ellipse(ctx, x + 6, bodyY + 4, 20, 17 - duck * 4);
  // Feather scallops on the belly.
  ctx.strokeStyle = 'rgba(90, 55, 20, 0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x - 8 + i * 10, bodyY + 8, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  // Wing, flapping, with feather lines.
  ctx.save();
  ctx.translate(x - 2, bodyY - 2);
  ctx.rotate(-0.5 - flap);
  ctx.fillStyle = '#6e451f';
  ellipse(ctx, -12, 0, 20, 10);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, -10, 2, 14, 7);
  ctx.strokeStyle = 'rgba(60, 36, 12, 0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(-6, 2); ctx.moveTo(-20, 2); ctx.lineTo(-4, 6); ctx.stroke();
  ctx.restore();
  // Neck + head.
  ctx.strokeStyle = '#c98a5a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 20, bodyY - 12); ctx.lineTo(x + 30, bodyY - 34); ctx.stroke();
  // Neck feather ticks.
  ctx.strokeStyle = 'rgba(120, 70, 30, 0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 22, bodyY - 18); ctx.lineTo(x + 26, bodyY - 20); ctx.moveTo(x + 24, bodyY - 26); ctx.lineTo(x + 28, bodyY - 28); ctx.stroke();
  ctx.fillStyle = '#d9a06a';
  ellipse(ctx, x + 31, bodyY - 40, 12, 11);
  // Beak.
  ctx.fillStyle = '#e0a33c';
  ctx.beginPath(); ctx.moveTo(x + 40, bodyY - 42); ctx.lineTo(x + 54, bodyY - 38); ctx.lineTo(x + 40, bodyY - 34); ctx.closePath(); ctx.fill();
  // Wattle, bigger with a shine.
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, x + 36, bodyY - 29, 5, 8);
  ctx.fillStyle = 'rgba(255, 120, 100, 0.7)';
  ellipse(ctx, x + 34, bodyY - 31, 2, 3);
  // Expressive eye: white, dark pupil, glint.
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, x + 34, bodyY - 43, 4.4, 4.4);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, x + 35, bodyY - 43, 2.6, 2.6);
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, x + 36, bodyY - 44.5, 1.2, 1.2);
  // Little red head tuft.
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 28, bodyY - 50); ctx.lineTo(x + 26, bodyY - 56); ctx.stroke();
  // Warm moon rim light on the moon-facing (left) side: body, head, wing.
  ctx.strokeStyle = 'rgba(255, 214, 106, 0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 4, bodyY, 25, Math.PI * 0.55, Math.PI * 1.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 31, bodyY - 40, 11, Math.PI * 0.65, Math.PI * 1.45); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 26, bodyY - 12); ctx.lineTo(x - 14, bodyY - 10); ctx.stroke();
  ctx.restore();
};
