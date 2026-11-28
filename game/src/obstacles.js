// Obstacles, corn and the golden feather for Gobble Dash.
// Obstacle kinds: fence (jump), hay bale (jump), oven (jump, glowing hot),
// knife stuck in the ground (jump) and knife sweeping down (duck).
// All drawn in code; spawn spacing scales with the run speed.
'use strict';

function Obstacles(groundY) {
  this.groundY = groundY;
  this.list = [];
  this.corn = [];
  this.feather = null;
  this.spawnIn = 90;
  this.featherIn = 1400;
}

Obstacles.prototype.reset = function () {
  this.list = [];
  this.corn = [];
  this.feather = null;
  this.spawnIn = 90;
  this.featherIn = 1400;
};

Obstacles.prototype.spawnOne = function (x, speed) {
  const kind = pick(['fence', 'fence', 'hay', 'hay', 'oven', 'knife', 'sweep']);
  const gy = this.groundY;
  if (kind === 'fence') this.list.push({ kind: 'fence', x: x, y: gy - 58, w: 26, h: 58, passed: false });
  else if (kind === 'hay') this.list.push({ kind: 'hay', x: x, y: gy - 44, w: 62, h: 44, passed: false });
  else if (kind === 'oven') this.list.push({ kind: 'oven', x: x, y: gy - 96, w: 92, h: 96, passed: false, glow: 0 });
  else if (kind === 'knife') this.list.push({ kind: 'knife', x: x, y: gy - 88, w: 22, h: 88, passed: false });
  else this.list.push({ kind: 'sweep', x: x, y: -140, w: 44, h: 200, passed: false, phase: 0 });
  // Corn arc over the obstacle, sometimes on the ground before it.
  const n = randInt(3, 5);
  for (let i = 0; i < n; i++) {
    this.corn.push({ x: x - 40 + i * 34, y: gy - 130 - Math.sin((i / (n - 1)) * Math.PI) * 55, taken: false });
  }
};

Obstacles.prototype.update = function (speed, dt, distanceM) {
  this.spawnIn -= speed * dt;
  if (this.spawnIn <= 0) {
    this.spawnOne(1320, speed);
    this.spawnIn = rand(95, 165) * (10 / speed) * 8;
  }
  this.featherIn -= speed * dt;
  if (this.featherIn <= 0 && !this.feather) {
    this.feather = { x: 1320, y: this.groundY - 150, taken: false };
    this.featherIn = rand(1500, 2200);
  }
  for (let i = this.list.length - 1; i >= 0; i--) {
    const o = this.list[i];
    o.x -= speed * dt;
    if (o.kind === 'oven') o.glow += 0.06 * dt;
    if (o.kind === 'sweep') {
      if (!o.frozen) {
        o.phase += 0.05 * dt;
        // The blade hangs, then sweeps down low, then lifts again.
        // Drop target is o.y = +40 so the full blade shows BELOW the HUD
        // bar instead of hiding behind it.
        const cyc = (o.phase % 2.4);
        o.y = cyc < 1.4 ? -150 + cyc * 8 : -150 + 190 - (cyc - 1.4) * 175;
      }
    }
    if (o.x < -160) this.list.splice(i, 1);
  }
  for (let i = this.corn.length - 1; i >= 0; i--) {
    const c = this.corn[i];
    c.x -= speed * dt;
    if (c.x < -40) this.corn.splice(i, 1);
  }
  if (this.feather) {
    this.feather.x -= speed * dt;
    this.feather.y += Math.sin(Date.now() / 300) * 0.4;
    if (this.feather.x < -40) this.feather = null;
  }
};

Obstacles.prototype.draw = function (ctx) {
  const gy = this.groundY;
  // Corn kernels.
  for (const c of this.corn) {
    if (c.taken) continue;
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, c.x, c.y, 9, 11);
    ctx.fillStyle = '#d9a41f';
    ellipse(ctx, c.x - 3, c.y - 3, 3, 4);
    ctx.fillStyle = '#7ab648';
    ctx.fillRect(c.x - 9, c.y + 8, 18, 3);
  }
  // Golden feather.
  if (this.feather && !this.feather.taken) {
    const f = this.feather;
    const pulse = 1 + Math.sin(Date.now() / 200) * 0.12;
    ctx.save();
    ctx.translate(f.x, f.y); ctx.scale(pulse, pulse); ctx.rotate(0.5);
    ctx.fillStyle = '#ffd94d';
    ellipse(ctx, 0, 0, 16, 7);
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, -4, 0, 9, 4);
    ctx.restore();
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 13px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('★', f.x, f.y - 22);
  }
  for (const o of this.list) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#3a2a18';
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.fillRect(o.x + 18, o.y, 8, o.h);
      ctx.fillRect(o.x - 4, o.y + 10, 34, 7);
      ctx.fillRect(o.x - 4, o.y + 30, 34, 7);
      ctx.fillStyle = 'rgba(200, 210, 255, 0.4)';
      ctx.fillRect(o.x - 4, o.y + 10, 34, 2);
      ctx.fillRect(o.x, o.y, 8, 3);
      ctx.fillRect(o.x + 18, o.y, 8, 3);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#8a6a28';
      ellipse(ctx, o.x + 31, o.y + 24, 32, 22);
      ctx.fillStyle = 'rgba(220, 225, 255, 0.35)';
      ellipse(ctx, o.x + 31, o.y + 8, 26, 7);
      ctx.strokeStyle = '#5a451a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(o.x + 31, o.y + 24, 22, 14, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(o.x + 31, o.y + 24, 12, 7, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (o.kind === 'oven') {
      const glow = 0.5 + Math.sin(o.glow) * 0.3;
      // Heat glow behind the oven — much hotter and wider against the dark.
      const hg = ctx.createRadialGradient(o.x + 46, o.y + 50, 8, o.x + 46, o.y + 50, 140);
      hg.addColorStop(0, 'rgba(255, 120, 30, ' + (0.55 * glow + 0.3) + ')');
      hg.addColorStop(0.35, 'rgba(255, 100, 25, ' + (0.38 * glow + 0.2) + ')');
      hg.addColorStop(0.65, 'rgba(255, 90, 20, ' + (0.18 * glow + 0.08) + ')');
      hg.addColorStop(1, 'rgba(255, 120, 30, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(o.x - 100, o.y - 100, 290, 290);
      // Rising embers.
      ctx.fillStyle = 'rgba(255, 180, 80, 0.9)';
      for (let e = 0; e < 3; e++) {
        const ey = o.y - 30 - ((o.glow * 40 + e * 26) % 70);
        ellipse(ctx, o.x + 20 + e * 26, ey, 2.5, 2.5);
      }
      // Body.
      ctx.fillStyle = '#2e2e34';
      roundRect(ctx, o.x, o.y, o.w, o.h, 8); ctx.fill();
      ctx.fillStyle = '#454550';
      ctx.fillRect(o.x + 6, o.y + 6, o.w - 12, 12);
      // Glowing door.
      ctx.fillStyle = 'rgba(255, ' + Math.floor(110 + glow * 60) + ', 30, 0.95)';
      roundRect(ctx, o.x + 14, o.y + 34, o.w - 28, 42, 6); ctx.fill();
      ctx.fillStyle = '#ffd94d';
      ctx.fillRect(o.x + 20, o.y + 50, o.w - 40, 4);
      // Chimney + smoke.
      ctx.fillStyle = '#1d1d22';
      ctx.fillRect(o.x + 58, o.y - 26, 18, 28);
      ctx.fillStyle = 'rgba(220, 220, 220, 0.5)';
      ellipse(ctx, o.x + 67, o.y - 36 - Math.sin(o.glow * 2) * 4, 10, 7);
      ellipse(ctx, o.x + 74, o.y - 50, 8, 6);
      // Danger stripes on the front lip.
      ctx.fillStyle = '#f2c230';
      ctx.fillRect(o.x + 8, o.y + 82, 14, 8);
      ctx.fillRect(o.x + 32, o.y + 82, 14, 8);
      ctx.fillRect(o.x + 56, o.y + 82, 14, 8);
    } else if (o.kind === 'knife') {
      // Blade stuck in the ground, handle up, catching the moonlight.
      ctx.fillStyle = '#5a3410';
      roundRect(ctx, o.x + 2, o.y - 22, 18, 26, 6); ctx.fill();
      ctx.fillStyle = '#c9d2e0';
      ctx.beginPath();
      ctx.moveTo(o.x + 2, o.y + 4);
      ctx.lineTo(o.x + 20, o.y + 4);
      ctx.lineTo(o.x + 11, o.y + 84);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2f6ff';
      ctx.beginPath();
      ctx.moveTo(o.x + 5, o.y + 8);
      ctx.lineTo(o.x + 12, o.y + 8);
      ctx.lineTo(o.x + 9, o.y + 60);
      ctx.closePath(); ctx.fill();
      // Moonlight glint running the full blade.
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(o.x + 14, o.y + 20, 3, 18);
      ctx.fillRect(o.x + 13, o.y + 44, 2, 26);
    } else if (o.kind === 'sweep') {
      // A giant knife sweeping down from above: duck under it.
      // Long blade (200 px) that drops low enough to show fully BELOW
      // the HUD bar, and the warning sits below the HUD too so it stays
      // crisp instead of dimming under the scrim.
      const top = o.y;
      const cyc = (o.phase % 2.4);
      if (cyc < 1.4) {
        // Blade hangs overhead: pulsing red zone + big chevrons + DUCK!
        const pulse = 0.16 + 0.12 * Math.sin(o.phase * 6);
        ctx.fillStyle = 'rgba(217, 43, 31, ' + pulse + ')';
        ctx.fillRect(o.x - 16, 0, o.w + 32, gy);
        ctx.fillStyle = '#d92b1f';
        ctx.font = 'bold 34px Georgia';
        ctx.textAlign = 'center';
        ctx.fillText('▼', o.x + o.w / 2, 104);
        ctx.fillText('▼', o.x + o.w / 2, 140);
        ctx.font = 'bold 20px Georgia';
        ctx.fillText('DUCK!', o.x + o.w / 2, 174);
      } else {
        // Blade dropping: red chevron riding just under the tip.
        ctx.fillStyle = '#d92b1f';
        ctx.font = 'bold 28px Georgia';
        ctx.textAlign = 'center';
        ctx.fillText('▼', o.x + o.w / 2, top + 224);
      }
      // Handle.
      ctx.fillStyle = '#5a3410';
      roundRect(ctx, o.x + 8, top - 40, 28, 46, 6); ctx.fill();
      ctx.fillStyle = '#3a2210';
      ctx.fillRect(o.x + 8, top - 40, 28, 8);
      // Thick blade, cool silver-blue in the moonlight.
      ctx.fillStyle = '#d5dce8';
      ctx.beginPath();
      ctx.moveTo(o.x + 2, top + 6);
      ctx.lineTo(o.x + 42, top + 6);
      ctx.lineTo(o.x + 22, top + 200);
      ctx.closePath(); ctx.fill();
      // Blade centre ridge + bright moonlit edge.
      ctx.fillStyle = '#f2f6ff';
      ctx.beginPath();
      ctx.moveTo(o.x + 10, top + 12);
      ctx.lineTo(o.x + 22, top + 12);
      ctx.lineTo(o.x + 18, top + 162);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(120, 135, 165, 0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(o.x + 22, top + 6); ctx.lineTo(o.x + 22, top + 198); ctx.stroke();
      // Moonlight glint.
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(o.x + 32, top + 26, 4, 34);
      ctx.fillRect(o.x + 30, top + 76, 3, 44);
    }
  }
};
