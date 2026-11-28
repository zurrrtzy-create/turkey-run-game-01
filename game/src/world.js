// Parallax farm scenery + particles for Gobble Dash — FULL-MOON NIGHT.
// Layers (far to near): night sky + moon + stars, hills, tree line, barn &
// silo, fence posts with lanterns, ground. Fireflies, falling leaves and
// dust/feather particles on top. All drawn in code.
'use strict';

function World(width, height) {
  this.w = width;
  this.h = height;
  this.groundY = 620;
  this.t = 0;
  this.clouds = [];
  this.stars = [];
  this.fireflies = [];
  this.leaves = [];
  this.particles = [];
  this.hillSeed = [];
  this.treeSeed = [];
  for (let i = 0; i < 7; i++) this.clouds.push({ x: rand(0, width * 1.4), y: rand(40, 190), s: rand(0.7, 1.5), v: rand(0.15, 0.4) });
  for (let i = 0; i < 90; i++) this.stars.push({ x: rand(0, width), y: rand(8, 330), r: rand(0.8, 2.2), ph: rand(0, 6.28), sp: rand(0.5, 1.6) });
  for (let i = 0; i < 22; i++) this.fireflies.push({ x: rand(0, width), y: rand(380, 600), ph: rand(0, 6.28), sp: rand(0.02, 0.05), vx: rand(-0.3, 0.3) });
  this.birds = [];
  for (let i = 0; i < 6; i++) this.birds.push({ x: rand(0, width), y: rand(60, 230), v: rand(0.5, 1.1), ph: rand(0, 6.28) });
  this.windAngle = 0;
  for (let i = 0; i < 16; i++) this.leaves.push({ x: rand(0, width), y: rand(0, height), s: rand(3, 7), vy: rand(0.4, 1.1), sway: rand(0, 6.28), swayV: rand(0.01, 0.03), c: pick(['#5a3a22', '#4a2a2a', '#6b4423', '#3a2a1e']) });
  for (let i = 0; i < 24; i++) this.hillSeed.push({ x: i * 90, h: rand(50, 130) });
  for (let i = 0; i < 40; i++) this.treeSeed.push({ x: i * 70, h: rand(46, 92), c: pick(['#12251c', '#0f1f18', '#16291f']) });
}

World.prototype.burst = function (x, y, kind, n) {
  for (let i = 0; i < (n || 10); i++) {
    this.particles.push({
      x: x, y: y,
      vx: rand(-2.4, 2.4), vy: rand(-3.4, -0.4),
      life: 1, decay: rand(0.02, 0.05),
      size: rand(3, 8),
      kind: kind || 'dust',
      c: kind === 'feather' ? pick(['#6e5230', '#8a6a3e', '#c9b183']) : '#8a93b8'
    });
  }
};

World.prototype.update = function (speed, dt) {
  const w = this.w;
  this.t += dt;
  for (const c of this.clouds) { c.x -= c.v * dt; if (c.x < -140) { c.x = w + rand(0, 200); c.y = rand(40, 190); } }
  for (const b of this.birds) {
    b.x -= b.v * dt; b.ph += 0.07 * dt;
    if (b.x < -30) { b.x = w + 30; b.y = rand(60, 230); }
  }
  this.windAngle += (0.03 + speed * 0.0012) * dt;
  for (const f of this.fireflies) {
    f.ph += f.sp * dt;
    f.x += f.vx * dt + Math.sin(f.ph * 0.7) * 0.4;
    f.y += Math.cos(f.ph * 0.9) * 0.35;
    if (f.x < -10) f.x = w + 5;
    if (f.x > w + 10) f.x = -5;
  }
  for (const l of this.leaves) {
    l.y += l.vy * dt; l.sway += l.swayV * dt; l.x += Math.sin(l.sway) * 0.7 - speed * 0.25 * dt;
    if (l.y > this.h) { l.y = -10; l.x = rand(0, w); }
    if (l.x < -10) l.x = w + 5;
  }
  for (let i = this.particles.length - 1; i >= 0; i--) {
    const p = this.particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.08 * dt; p.life -= p.decay * dt;
    if (p.life <= 0 || p.y > this.groundY + 30) this.particles.splice(i, 1);
  }
};

World.prototype.drawSky = function (ctx, scroll) {
  // Deep indigo night, fading to a faint violet dusk band at the horizon.
  const g = ctx.createLinearGradient(0, 0, 0, this.h);
  g.addColorStop(0, '#070b24');
  g.addColorStop(0.35, '#10163c');
  g.addColorStop(0.6, '#1d2450');
  g.addColorStop(0.8, '#2a3168');
  g.addColorStop(1, '#4a3a6e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, this.w, this.h);
  // Twinkling stars (sin-squared so the pulse eases in and out smoothly).
  for (const s of this.stars) {
    const tw = Math.sin(this.t * 0.02 * s.sp + s.ph);
    const a = 0.35 + 0.65 * tw * tw;
    ctx.globalAlpha = a;
    ctx.fillStyle = '#e8ecff';
    ellipse(ctx, s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // (The moon is drawn after the clouds, below, so it is never covered.)
  // Moonlit clouds: dark slate bodies, pale lit tops.
  for (const c of this.clouds) {
    ctx.fillStyle = 'rgba(38, 48, 92, 0.85)';
    ellipse(ctx, c.x, c.y + 8, 52 * c.s, 14 * c.s);
    ellipse(ctx, c.x + 34 * c.s, c.y + 12, 38 * c.s, 12 * c.s);
    ellipse(ctx, c.x - 36 * c.s, c.y + 12, 34 * c.s, 11 * c.s);
    ctx.fillStyle = 'rgba(190, 200, 240, 0.5)';
    ellipse(ctx, c.x, c.y, 52 * c.s, 12 * c.s);
    ellipse(ctx, c.x + 34 * c.s, c.y + 4, 36 * c.s, 9 * c.s);
    ellipse(ctx, c.x - 36 * c.s, c.y + 5, 32 * c.s, 8 * c.s);
  }
  // The big full moon, drawn AFTER the clouds so it is never covered:
  // top-left, clear of the title plaque (plaque starts at x=190) and
  // clear of the HUD bar (bottom edge y=78), with a soft multi-stop
  // halo that breathes gently.
  const mx = 140, my = 128;
  const pulse = 0.5 + 0.05 * Math.sin(this.t * 0.02);
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 230);
  halo.addColorStop(0, 'rgba(235, 240, 255, ' + (pulse + 0.08) + ')');
  halo.addColorStop(0.25, 'rgba(215, 224, 255, 0.28)');
  halo.addColorStop(0.5, 'rgba(200, 210, 255, 0.12)');
  halo.addColorStop(0.75, 'rgba(200, 210, 255, 0.04)');
  halo.addColorStop(1, 'rgba(200, 210, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 230, my - 230, 460, 460);
  ctx.fillStyle = '#f4f6ff';
  ellipse(ctx, mx, my, 48, 48);
  ctx.fillStyle = '#dfe4f5';
  ellipse(ctx, mx - 15, my - 9, 8, 8);
  ellipse(ctx, mx + 13, my + 13, 7, 7);
  ellipse(ctx, mx + 19, my - 17, 5, 5);
  ellipse(ctx, mx - 4, my + 21, 4, 4);
  // Bats drifting across the moonlit sky (dark silhouettes).
  ctx.strokeStyle = 'rgba(10, 12, 30, 0.9)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (const b of this.birds) {
    const flap = Math.sin(b.ph) * 6;
    ctx.beginPath();
    ctx.moveTo(b.x - 10, b.y - flap);
    ctx.quadraticCurveTo(b.x - 4, b.y + 3, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y + 3, b.x + 10, b.y - flap);
    ctx.stroke();
  }
};

World.prototype.drawHills = function (ctx, scroll) {
  // Far hills: dark navy silhouettes.
  ctx.fillStyle = '#10142e';
  ctx.beginPath();
  ctx.moveTo(0, this.groundY);
  for (let i = 0; i < this.hillSeed.length; i++) {
    const x = ((this.hillSeed[i].x - scroll * 0.15) % (this.w + 180) + this.w + 180) % (this.w + 180) - 90;
    ctx.lineTo(x, this.groundY - this.hillSeed[i].h);
  }
  ctx.lineTo(this.w, this.groundY);
  ctx.closePath(); ctx.fill();
  // Tree line: near-black trunks, deep green-black foliage.
  for (let i = 0; i < this.treeSeed.length; i++) {
    const t = this.treeSeed[i];
    const x = ((t.x - scroll * 0.35) % (this.w + 140) + this.w + 140) % (this.w + 140) - 70;
    ctx.fillStyle = '#0a0f1e';
    ctx.fillRect(x - 3, this.groundY - t.h * 0.55, 6, t.h * 0.55);
    ctx.fillStyle = t.c;
    ellipse(ctx, x, this.groundY - t.h * 0.75, 26, t.h * 0.42);
    ellipse(ctx, x - 14, this.groundY - t.h * 0.6, 16, t.h * 0.28);
    ellipse(ctx, x + 14, this.groundY - t.h * 0.6, 16, t.h * 0.28);
  }
};

World.prototype.drawBarn = function (ctx, scroll) {
  const bx = ((1180 - scroll * 0.55) % (this.w + 700) + this.w + 700) % (this.w + 700) - 350;
  const by = this.groundY;
  // Silo: dark steel with a moonlit rim on the left edge.
  ctx.fillStyle = '#2e3242';
  roundRect(ctx, bx + 210, by - 190, 56, 190, 24); ctx.fill();
  ctx.fillStyle = '#1c1f2c';
  ctx.fillRect(bx + 210, by - 190, 56, 14);
  ellipse(ctx, bx + 238, by - 190, 28, 12);
  ctx.fillStyle = 'rgba(210, 220, 255, 0.55)';
  ctx.fillRect(bx + 210, by - 186, 4, 182);
  // Barn body: dark silhouette.
  ctx.fillStyle = '#241722';
  ctx.fillRect(bx, by - 150, 200, 150);
  ctx.fillStyle = '#1a1018';
  ctx.beginPath();
  ctx.moveTo(bx - 12, by - 148); ctx.lineTo(bx + 100, by - 215); ctx.lineTo(bx + 212, by - 148);
  ctx.closePath(); ctx.fill();
  // Moonlit roof edge.
  ctx.strokeStyle = 'rgba(200, 210, 255, 0.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 12, by - 148); ctx.lineTo(bx + 100, by - 215); ctx.lineTo(bx + 212, by - 148);
  ctx.stroke();
  // Roof shingle lines.
  ctx.strokeStyle = 'rgba(10, 8, 16, 0.7)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 8, by - 168); ctx.lineTo(bx + 192, by - 168);
  ctx.moveTo(bx + 28, by - 188); ctx.lineTo(bx + 172, by - 188);
  ctx.stroke();
  // Weathervane: pole, arrow, little flag.
  ctx.strokeStyle = '#0c0a14'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx + 100, by - 215); ctx.lineTo(bx + 100, by - 238); ctx.stroke();
  ctx.fillStyle = '#0c0a14';
  ctx.beginPath(); ctx.moveTo(bx + 84, by - 234); ctx.lineTo(bx + 116, by - 234); ctx.lineTo(bx + 108, by - 228); ctx.lineTo(bx + 92, by - 228); ctx.closePath(); ctx.fill();
  ctx.fillRect(bx + 100, by - 244, 14, 8);
  // Door, dark with a moonlit edge.
  ctx.fillStyle = '#33222e';
  ctx.fillRect(bx + 78, by - 92, 44, 92);
  ctx.strokeStyle = '#1a1018'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(bx + 78, by - 92); ctx.lineTo(bx + 122, by); ctx.moveTo(bx + 122, by - 92); ctx.lineTo(bx + 78, by); ctx.stroke();
  ctx.fillStyle = '#0c0a14';
  ellipse(ctx, bx + 116, by - 46, 3, 3);
  // Windows GLOWING warm from inside — the barn's light in the dark.
  for (const wx of [bx + 22, bx + 152]) {
    const wg = ctx.createRadialGradient(wx + 13, by - 115, 4, wx + 13, by - 115, 44);
    wg.addColorStop(0, 'rgba(255, 205, 90, 0.55)');
    wg.addColorStop(1, 'rgba(255, 205, 90, 0)');
    ctx.fillStyle = wg;
    ctx.fillRect(wx - 31, by - 159, 88, 88);
    ctx.fillStyle = '#ffcf5e';
    ctx.fillRect(wx, by - 128, 26, 26);
    ctx.strokeStyle = '#241722'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx + 13, by - 128); ctx.lineTo(wx + 13, by - 102);
    ctx.moveTo(wx, by - 115); ctx.lineTo(wx + 26, by - 115);
    ctx.stroke();
  }
  // Hay bales beside the barn, dim gold in the moonlight.
  ctx.fillStyle = '#8a6a28';
  ellipse(ctx, bx + 300, by - 18, 34, 22);
  ctx.strokeStyle = '#5a451a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx + 300, by - 18, 22, 0, Math.PI * 2); ctx.stroke();
};

// Windmill landmark in the mid-ground: dark tapered tower, moonlit blades.
World.prototype.drawWindmill = function (ctx, scroll) {
  const span = this.w + 2600;
  const wx = (((420 - scroll * 0.45) % span) + span) % span - 1300;
  const gy = this.groundY;
  const top = gy - 210;
  // Tower, dark with a moonlit left edge.
  ctx.fillStyle = '#2c2138';
  ctx.beginPath();
  ctx.moveTo(wx - 26, gy); ctx.lineTo(wx - 14, top + 40); ctx.lineTo(wx + 14, top + 40); ctx.lineTo(wx + 26, gy);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(210, 220, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(wx - 26, gy); ctx.lineTo(wx - 14, top + 40); ctx.lineTo(wx - 10, top + 40); ctx.lineTo(wx - 21, gy);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(12, 10, 20, 0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(wx - 20, gy - 60); ctx.lineTo(wx + 20, gy - 60); ctx.moveTo(wx - 17, gy - 120); ctx.lineTo(wx + 17, gy - 120); ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#1a1018';
  ctx.beginPath(); ctx.moveTo(wx - 18, top + 42); ctx.lineTo(wx, top + 12); ctx.lineTo(wx + 18, top + 42); ctx.closePath(); ctx.fill();
  // Door + glowing window.
  ctx.fillStyle = '#1a1220';
  roundRect(ctx, wx - 8, gy - 34, 16, 34, 6); ctx.fill();
  const wg = ctx.createRadialGradient(wx, top + 68, 2, wx, top + 68, 26);
  wg.addColorStop(0, 'rgba(255, 205, 90, 0.6)');
  wg.addColorStop(1, 'rgba(255, 205, 90, 0)');
  ctx.fillStyle = wg;
  ctx.fillRect(wx - 26, top + 42, 52, 52);
  ctx.fillStyle = '#ffcf5e';
  ctx.fillRect(wx - 6, top + 62, 12, 12);
  // Spinning blades, pale in the moonlight.
  const hx = wx, hy = top + 26;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(this.windAngle);
  ctx.fillStyle = '#cfd6e8';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 2);
    roundRect(ctx, -5, -78, 10, 66, 5); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = '#1a1220';
  ellipse(ctx, hx, hy, 7, 7);
};

// Pumpkin patch in the mid-ground: dirt mound, pumpkins, vines — two of
// them jack-o'-lanterns with glowing faces.
World.prototype.drawPumpkins = function (ctx, scroll) {
  const span = this.w + 1800;
  const px = (((1500 - scroll * 0.5) % span) + span) % span - 900;
  const gy = this.groundY;
  // Dirt mound.
  ctx.fillStyle = '#241a2e';
  ellipse(ctx, px, gy - 6, 120, 14);
  // Vines, dark green.
  ctx.strokeStyle = '#1e3a26'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(px - 90, gy - 10); ctx.quadraticCurveTo(px - 40, gy - 26, px + 10, gy - 10);
  ctx.moveTo(px - 10, gy - 10); ctx.quadraticCurveTo(px + 50, gy - 28, px + 100, gy - 12);
  ctx.stroke();
  // Pumpkins of three sizes; the 2nd and 4th glow as jack-o'-lanterns.
  const pumpkins = [[-70, 20, false], [-18, 26, true], [38, 21, false], [82, 15, true]];
  for (const p of pumpkins) {
    const x = px + p[0], r = p[1], y = gy - r - 4, lit = p[2];
    if (lit) {
      const gg = ctx.createRadialGradient(x, y, 4, x, y, r + 26);
      gg.addColorStop(0, 'rgba(255, 160, 40, 0.5)');
      gg.addColorStop(1, 'rgba(255, 160, 40, 0)');
      ctx.fillStyle = gg;
      ctx.fillRect(x - r - 26, y - r - 26, (r + 26) * 2, (r + 26) * 2);
    }
    ctx.fillStyle = lit ? '#d96f16' : '#8a4a12';
    ellipse(ctx, x, y, r, r * 0.85);
    ctx.strokeStyle = lit ? '#a84e08' : '#5a3008'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.45, y - r * 0.7); ctx.quadraticCurveTo(x - r * 0.55, y, x - r * 0.45, y + r * 0.7);
    ctx.moveTo(x + r * 0.45, y - r * 0.7); ctx.quadraticCurveTo(x + r * 0.55, y, x + r * 0.45, y + r * 0.7);
    ctx.stroke();
    ctx.strokeStyle = '#1e3a26'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.lineTo(x + 2, y - r * 0.8 - 7); ctx.stroke();
    if (lit) {
      // Glowing carved face: triangle eyes + jagged grin.
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.25); ctx.lineTo(x - r * 0.2, y - r * 0.25); ctx.lineTo(x - r * 0.35, y + r * 0.05); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + r * 0.2, y - r * 0.25); ctx.lineTo(x + r * 0.5, y - r * 0.25); ctx.lineTo(x + r * 0.35, y + r * 0.05); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - r * 0.55, y + r * 0.25);
      ctx.lineTo(x - r * 0.3, y + r * 0.42); ctx.lineTo(x - r * 0.1, y + r * 0.25);
      ctx.lineTo(x + r * 0.1, y + r * 0.42); ctx.lineTo(x + r * 0.3, y + r * 0.25);
      ctx.lineTo(x + r * 0.55, y + r * 0.42); ctx.lineTo(x + r * 0.55, y + r * 0.25);
      ctx.lineTo(x - r * 0.55, y + r * 0.25);
      ctx.closePath(); ctx.fill();
    }
  }
};

World.prototype.drawGround = function (ctx, scroll) {
  const gy = this.groundY;
  // Frosty dark ground under the moon — soft vertical gradient.
  const gg = ctx.createLinearGradient(0, gy, 0, this.h);
  gg.addColorStop(0, '#262c49');
  gg.addColorStop(0.5, '#1c2138');
  gg.addColorStop(1, '#12162a');
  ctx.fillStyle = gg;
  ctx.fillRect(0, gy, this.w, this.h - gy);
  ctx.fillStyle = '#2a3050';
  ctx.fillRect(0, gy, this.w, 10);
  // Moonlight pool on the ground under the moon (fixed, top-left).
  const pool = ctx.createRadialGradient(150, gy + 30, 10, 150, gy + 30, 260);
  pool.addColorStop(0, 'rgba(190, 200, 240, 0.20)');
  pool.addColorStop(1, 'rgba(190, 200, 240, 0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, gy, 420, this.h - gy);
  // Darker dirt strip at the very bottom.
  ctx.fillStyle = '#141828';
  ctx.fillRect(0, gy + 84, this.w, 16);
  // Moonlit dirt patches scrolling with the world.
  const off = scroll % 90;
  for (let x = -off; x < this.w; x += 90) {
    ctx.fillStyle = '#2e3554';
    ellipse(ctx, x + 60, gy + 40, 22, 6);
    ellipse(ctx, x + 15, gy + 66, 16, 5);
  }
  // Frost sparkles.
  ctx.fillStyle = 'rgba(220, 228, 255, 0.7)';
  for (let x = -((scroll + 47) % 160); x < this.w; x += 160) {
    ellipse(ctx, x + 20, gy + 30, 2, 1.5);
    ellipse(ctx, x + 110, gy + 62, 1.5, 1.5);
  }
  // Dirt texture dashes scrolling with the world.
  ctx.fillStyle = '#2e3554';
  for (let x = -off; x < this.w; x += 90) {
    ctx.fillRect(x, gy + 26, 46, 5);
    ctx.fillRect(x + 30, gy + 52, 30, 4);
  }
  // Pebbles and dark clover tufts.
  const poff = scroll % 130;
  for (let x = -poff; x < this.w; x += 130) {
    ctx.fillStyle = '#4a5178';
    ellipse(ctx, x + 84, gy + 58, 5, 3);
    ctx.fillStyle = '#1e3a26';
    ellipse(ctx, x + 40, gy + 74, 4, 3);
    ellipse(ctx, x + 46, gy + 72, 4, 3);
    ellipse(ctx, x + 43, gy + 76, 4, 3);
  }
  // Grass tufts, dark green, moonlit tips.
  ctx.strokeStyle = '#24402c'; ctx.lineWidth = 2;
  for (let x = -off; x < this.w; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, gy + 2); ctx.lineTo(x - 4, gy - 9);
    ctx.moveTo(x + 6, gy + 2); ctx.lineTo(x + 6, gy - 11);
    ctx.moveTo(x + 12, gy + 2); ctx.lineTo(x + 16, gy - 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3a5a40'; ctx.lineWidth = 2;
  for (let x = -((scroll + 35) % 70); x < this.w; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, gy + 2); ctx.lineTo(x - 3, gy - 7);
    ctx.moveTo(x + 5, gy + 2); ctx.lineTo(x + 8, gy - 6);
    ctx.stroke();
  }
  // Fence posts scrolling past; every other post (by world index, so the
  // lantern never jumps posts) carries a lit lantern.
  ctx.fillStyle = '#241a12';
  const foff = scroll % 240;
  for (let x = -foff; x < this.w + 60; x += 240) {
    ctx.fillRect(x, gy - 52, 10, 52);
    ctx.fillRect(x + 4, gy - 58, 2, 6);
    if (Math.round((x + scroll) / 240) % 2 === 0) {
      // Hanging lantern with a warm glow.
      const lg = ctx.createRadialGradient(x + 5, gy - 66, 2, x + 5, gy - 66, 34);
      lg.addColorStop(0, 'rgba(255, 190, 80, 0.55)');
      lg.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(x - 29, gy - 100, 68, 68);
      ctx.fillStyle = '#1a1220';
      ctx.fillRect(x - 1, gy - 78, 12, 16);
      ctx.fillStyle = '#ffbe50';
      ctx.fillRect(x + 1, gy - 76, 8, 12);
      ctx.fillStyle = '#1a1220';
      ctx.fillRect(x - 1, gy - 80, 12, 3);
      ctx.fillRect(x - 1, gy - 62, 12, 3);
    }
  }
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(0, gy - 46, this.w, 6);
  ctx.fillRect(0, gy - 28, this.w, 6);
  // Moonlit top edge on the rails.
  ctx.fillStyle = 'rgba(200, 210, 255, 0.35)';
  ctx.fillRect(0, gy - 46, this.w, 2);
  ctx.fillRect(0, gy - 28, this.w, 2);
};

World.prototype.drawLeaves = function (ctx) {
  for (const l of this.leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(Math.sin(l.sway) * 0.9);
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = l.c;
    ellipse(ctx, 0, 0, l.s, l.s * 0.55);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

World.prototype.drawFireflies = function (ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const f of this.fireflies) {
    const fs = Math.sin(f.ph);
    const a = 0.25 + 0.75 * fs * fs;
    const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 12);
    glow.addColorStop(0, 'rgba(216, 247, 154, ' + (0.85 * a) + ')');
    glow.addColorStop(1, 'rgba(216, 247, 154, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(f.x - 12, f.y - 12, 24, 24);
    ctx.fillStyle = 'rgba(240, 255, 200, ' + a + ')';
    ellipse(ctx, f.x, f.y, 2.2, 2.2);
  }
  ctx.restore();
};

World.prototype.drawParticles = function (ctx) {
  for (const p of this.particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.c;
    if (p.kind === 'feather') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.vx);
      ellipse(ctx, 0, 0, p.size, p.size * 0.45);
      ctx.restore();
    } else {
      ellipse(ctx, p.x, p.y, p.size * p.life, p.size * p.life * 0.7);
    }
  }
  ctx.globalAlpha = 1;
};

// Soft vignette: darkens the frame edges a touch so the scene feels
// finished. Drawn after the world, before the HUD and screens.
World.prototype.drawVignette = function (ctx) {
  const cx = this.w / 2, cy = this.h / 2;
  const g = ctx.createRadialGradient(cx, cy, this.h * 0.40, cx, cy, this.w * 0.62);
  g.addColorStop(0, 'rgba(4, 6, 18, 0)');
  g.addColorStop(0.7, 'rgba(4, 6, 18, 0.08)');
  g.addColorStop(1, 'rgba(4, 6, 18, 0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, this.w, this.h);
};
