// The farmer: the chase. He runs behind the turkey with a net, and the gap
// between him and the turkey is the real danger meter. Drawn in code:
// straw hat, red shirt, overalls, net, angry eyes, running legs.
'use strict';

function Farmer(groundY) {
  this.groundY = groundY;
  this.gap = 260;            // pixels behind the turkey
  this.runPhase = 0;
  this.yell = 0;             // frames of shouting after a near catch
}

Farmer.prototype.reset = function () { this.gap = 260; this.yell = 0; };

// Called each frame: clean running widens the gap slowly, stumbles close it.
Farmer.prototype.update = function (speed, dt) {
  this.runPhase += speed * 0.05 * dt;
  this.gap = Math.min(330, this.gap + 0.35 * dt);
  if (this.yell > 0) this.yell -= dt;
};

Farmer.prototype.closeIn = function (px) { this.gap = Math.max(46, this.gap - px); this.yell = 40; };
Farmer.prototype.pushBack = function (px) { this.gap = Math.min(330, this.gap + px); };

// 0..1: how close the farmer is (1 = about to grab the turkey).
Farmer.prototype.danger = function () { return clamp(1 - (this.gap - 46) / (330 - 46), 0, 1); };

Farmer.prototype.draw = function (ctx, turkeyX) {
  const x = turkeyX - this.gap;
  const feetY = this.groundY;
  const swing = Math.sin(this.runPhase * 2) * 11;
  // Smooth bob: sin-squared eases in and out (abs(sin) has a hard cusp).
  const bob = Math.sin(this.runPhase * 2) * Math.sin(this.runPhase * 2) * 3;
  const bodyY = feetY - 62 - bob;
  ctx.save();
  softShadow(ctx, x, this.groundY + 4, 42, 8, 0.3);
  // Legs (overalls, dark in the moonlight).
  ctx.strokeStyle = '#1e2a4a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, bodyY + 34); ctx.lineTo(x - 8 + swing, feetY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, bodyY + 34); ctx.lineTo(x + 8 - swing, feetY); ctx.stroke();
  // Body: dark red plaid shirt + overall straps + belt.
  ctx.fillStyle = '#6e2a22';
  roundRect(ctx, x - 20, bodyY, 40, 44, 10); ctx.fill();
  // Plaid cross-hatch.
  ctx.strokeStyle = 'rgba(60, 14, 10, 0.7)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 18, bodyY + 12); ctx.lineTo(x + 18, bodyY + 12);
  ctx.moveTo(x - 18, bodyY + 26); ctx.lineTo(x + 18, bodyY + 26);
  ctx.moveTo(x - 8, bodyY + 2); ctx.lineTo(x - 8, bodyY + 42);
  ctx.moveTo(x + 8, bodyY + 2); ctx.lineTo(x + 8, bodyY + 42);
  ctx.stroke();
  ctx.fillStyle = '#1e2a4a';
  ctx.fillRect(x - 14, bodyY, 8, 44);
  ctx.fillRect(x + 6, bodyY, 8, 44);
  ctx.fillRect(x - 14, bodyY + 18, 28, 8);
  // Belt with brass buckle.
  ctx.fillStyle = '#2a1a0c';
  ctx.fillRect(x - 20, bodyY + 36, 40, 8);
  ctx.fillStyle = '#c9a13a';
  ctx.fillRect(x - 5, bodyY + 36, 10, 8);
  // Back arm pumping behind, carrying a swinging lantern.
  const handX = x - 34, handY = bodyY + 24 - swing * 0.5;
  ctx.strokeStyle = '#b98a5e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 16, bodyY + 12); ctx.lineTo(handX, handY); ctx.stroke();
  // Lantern: warm glow + light pool on the ground, swinging with the run.
  const lg = ctx.createRadialGradient(handX, handY + 16, 2, handX, handY + 16, 46);
  lg.addColorStop(0, 'rgba(255, 190, 80, 0.5)');
  lg.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(handX - 46, handY - 30, 92, 92);
  ctx.fillStyle = '#1a1220';
  ctx.fillRect(handX - 6, handY + 4, 12, 18);
  ctx.fillStyle = '#ffbe50';
  ctx.fillRect(handX - 4, handY + 7, 8, 12);
  ctx.fillStyle = '#1a1220';
  ctx.fillRect(handX - 6, handY + 2, 12, 3);
  ctx.fillRect(handX - 6, handY + 22, 12, 3);
  // Arm reaching forward with the net.
  ctx.strokeStyle = '#b98a5e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 16, bodyY + 12); ctx.lineTo(x + 42, bodyY - 6); ctx.stroke();
  // Net: bigger hoop + denser mesh, outlined in moonlight.
  ctx.strokeStyle = '#6e5a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x + 60, bodyY - 16, 24, 18, -0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 236, 245, 0.9)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 40, bodyY - 16); ctx.lineTo(x + 80, bodyY - 16);
  ctx.moveTo(x + 60, bodyY - 33); ctx.lineTo(x + 60, bodyY + 1);
  ctx.moveTo(x + 46, bodyY - 30); ctx.lineTo(x + 74, bodyY - 2);
  ctx.moveTo(x + 74, bodyY - 30); ctx.lineTo(x + 46, bodyY - 2);
  ctx.moveTo(x + 52, bodyY - 32); ctx.lineTo(x + 68, bodyY - 32);
  ctx.moveTo(x + 52, bodyY + 0); ctx.lineTo(x + 68, bodyY + 0);
  ctx.stroke();
  // Head, dimmer in the moonlight.
  ctx.fillStyle = '#c99a72';
  ellipse(ctx, x, bodyY - 14, 14, 13);
  // Angry brows + eyes.
  ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 2, bodyY - 22); ctx.lineTo(x + 10, bodyY - 19); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, bodyY - 19); ctx.lineTo(x + 20, bodyY - 22); ctx.stroke();
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, x + 7, bodyY - 15, 2, 2);
  ellipse(ctx, x + 16, bodyY - 15, 2, 2);
  // Shouting mouth when close.
  if (this.danger() > 0.55 || this.yell > 0) {
    ctx.fillStyle = '#5a1f16';
    ellipse(ctx, x + 11, bodyY - 5, 5, 4);
  } else {
    ctx.strokeStyle = '#5a1f16'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 7, bodyY - 5); ctx.lineTo(x + 15, bodyY - 5); ctx.stroke();
  }
  // Straw hat with a brown band, pale in the moonlight.
  ctx.fillStyle = '#c9a94e';
  ellipse(ctx, x, bodyY - 26, 24, 6);
  ctx.fillStyle = '#b89a44';
  ctx.beginPath(); ctx.ellipse(x, bodyY - 30, 13, 9, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#7a4a1e';
  ctx.fillRect(x - 13, bodyY - 33, 26, 4);
  ctx.restore();
};
