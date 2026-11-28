// Gobble Dash — The Great Turkey Escape. Game loop, states, HUD, scoring.
// States: title, playing, paused, caught, escaped. The turkey auto-runs;
// the player jumps (double-flap), ducks, and nudges speed while the farmer
// closes in from behind and the oven and carving knife wait ahead.
'use strict';

(function () {
  const W = 1280, H = 720, GROUND_Y = 620;
  const GOAL_M = 1500;
  const PX_PER_M = 12;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo') || '';
  const testMode = params.get('test') === '1';

  const input = new Input(canvas);
  const sfx = new SoundFX();
  const world = new World(W, H);
  const turkey = new Turkey(220, GROUND_Y);
  const farmer = new Farmer(GROUND_Y);
  const obstacles = new Obstacles(GROUND_Y);

  const game = {
    state: 'title',
    score: 0,
    distanceM: 0,
    corn: 0,
    feathers: 0,
    hearts: 3,
    speed: 5.5,
    scroll: 0,
    frame: 0,
    nearMissMsg: 0,
    best: 0,
    alarmCool: 0,
    ovenHint: 0,          // frames left of the first-oven "JUMP!" hint
    ovenHintShown: false,
    finalStats: null,
  };
  try { game.best = parseInt(localStorage.getItem('gobble-dash-best') || '0', 10) || 0; } catch (e) { game.best = 0; }

  window.__errors = [];
  window.addEventListener('error', function (e) { window.__errors.push(String(e.message)); });
  window.__game = game;

  function saveBest() {
    if (game.score > game.best) {
      game.best = game.score;
      try { localStorage.setItem('gobble-dash-best', String(game.best)); } catch (e) {}
    }
  }

  function startRun() {
    game.state = 'playing';
    game.score = 0;
    game.distanceM = 0;
    game.corn = 0;
    game.feathers = 0;
    game.hearts = 3;
    game.speed = 5.5;
    game.scroll = 0;
    game.frame = 0;
    game.nearMissMsg = 0;
    game.ovenHint = 0;
    game.ovenHintShown = false;
    turkey.reset();
    farmer.reset();
    obstacles.reset();
    sfx.ensure();
    sfx.gobble();
  }

  function endRun(escaped) {
    game.state = escaped ? 'escaped' : 'caught';
    game.finalStats = { score: game.score, distance: Math.floor(game.distanceM), corn: game.corn, feathers: game.feathers };
    saveBest();
    if (escaped) sfx.escape(); else sfx.caught();
  }

  function hitObstacle(o) {
    if (turkey.invuln > 0) return;
    game.hearts -= 1;
    turkey.invuln = 100;
    turkey.stumble = 26;
    farmer.closeIn(95);
    world.burst(turkey.x, turkey.y - 40, 'feather', 14);
    sfx.hit();
    if (game.hearts <= 0) endRun(false);
  }

  // Demo states for screenshots: real renders of the game code, starting
  // mid-scene so the shot shows the moment without playing to it.
  function applyDemo() {
    if (demo === 'play') {
      startRun();
      game.scroll = 420 * PX_PER_M;
      game.distanceM = 420; game.score = 420; game.speed = 7.2;
      game.corn = 6;
      farmer.gap = 130;
      obstacles.list.push({ kind: 'fence', x: 760, y: GROUND_Y - 58, w: 26, h: 58, passed: false });
      obstacles.list.push({ kind: 'oven', x: 1020, y: GROUND_Y - 96, w: 92, h: 96, passed: false, glow: 1 });
      obstacles.corn.push({ x: 620, y: GROUND_Y - 140, taken: false });
      obstacles.corn.push({ x: 654, y: GROUND_Y - 165, taken: false });
      obstacles.corn.push({ x: 688, y: GROUND_Y - 140, taken: false });
    } else if (demo === 'dodge') {
      startRun();
      game.scroll = 873 * PX_PER_M;
      game.distanceM = 873; game.score = 940; game.speed = 8.4;
      game.corn = 11;
      farmer.gap = 160;
      turkey.y = GROUND_Y - 130; turkey.vy = -6; turkey.onGround = false; turkey.flaps = 1;
      obstacles.list.push({ kind: 'oven', x: 700, y: GROUND_Y - 96, w: 92, h: 96, passed: false, glow: 2 });
      // Sweep frozen at its lowest drop (phase 1.45 -> o.y = 31) so the
      // full blade shows below the HUD in the shot, deterministically.
      obstacles.list.push({ kind: 'sweep', x: 950, y: 31, w: 44, h: 200, passed: false, phase: 1.45, frozen: true });
      obstacles.list.push({ kind: 'knife', x: 1150, y: GROUND_Y - 88, w: 22, h: 88, passed: false });
      // Keep the dodge hint on for the screenshot.
      game.ovenHint = 600;
      game.ovenHintShown = true;
    } else if (demo === 'escaped') {
      startRun();
      game.distanceM = 1500; game.score = 2140; game.corn = 23; game.feathers = 2;
      endRun(true);
    } else if (demo === 'caught') {
      startRun();
      game.distanceM = 640; game.score = 705; game.corn = 9;
      farmer.gap = 48;
      endRun(false);
    }
  }

  function update(dt) {
    game.frame += dt;
    world.update(game.speed, dt);
    if (game.state === 'title') {
      turkey.runPhase += 0.08 * dt;
      return;
    }
    if (game.state !== 'playing') return;

    // Speed grows with distance; Left/Right nudge it a little.
    const target = Math.min(10.5, 5.5 + game.distanceM * 0.0022);
    game.speed = lerp(game.speed, target, 0.01 * dt);
    if (input.isDown('ArrowLeft') || input.isDown('a')) game.speed = Math.max(4.2, game.speed - 0.06 * dt);
    if (input.isDown('ArrowRight') || input.isDown('d')) game.speed = Math.min(11.5, game.speed + 0.06 * dt);

    if (input.jumpPressed()) { if (turkey.jump()) sfx.flap(); }
    turkey.update(game.speed, input.duckHeld(), dt);
    farmer.update(game.speed, dt);
    obstacles.update(game.speed, dt, game.distanceM);

    // First-oven dodge hint: flash "JUMP!" the first time an oven appears.
    if (!game.ovenHintShown) {
      for (const o of obstacles.list) {
        if (o.kind === 'oven' && o.x < W && o.x > turkey.x - 60) {
          game.ovenHintShown = true;
          game.ovenHint = 210;
          break;
        }
      }
    }
    if (game.ovenHint > 0) game.ovenHint -= dt;

    game.scroll += game.speed * dt;
    game.distanceM = game.scroll / PX_PER_M;
    game.score = Math.floor(game.distanceM) + game.corn * 25 + game.feathers * 100;

    // Dust puffs while running on the ground.
    if (turkey.onGround && game.frame % 14 < dt) world.burst(turkey.x - 18, GROUND_Y - 2, 'dust', 2);

    // Corn + feather pickups.
    const tb = turkey.box();
    for (const c of obstacles.corn) {
      if (!c.taken && boxesHit(tb, { x: c.x - 12, y: c.y - 14, w: 24, h: 28 }, 0)) {
        c.taken = true; game.corn += 1; sfx.pickup();
        world.burst(c.x, c.y, 'dust', 4);
      }
    }
    const f = obstacles.feather;
    if (f && !f.taken && boxesHit(tb, { x: f.x - 18, y: f.y - 16, w: 36, h: 32 }, 0)) {
      f.taken = true; game.feathers += 1; farmer.pushBack(85); sfx.feather();
      world.burst(f.x, f.y, 'feather', 10);
    }

    // Obstacle collisions and near misses.
    for (const o of obstacles.list) {
      const ob = o.kind === 'sweep'
        ? { x: o.x - 6, y: o.y + 40, w: o.w + 12, h: 110 }
        : { x: o.x + 2, y: o.y, w: o.w - 4, h: o.h };
      if (!o.passed && o.x + o.w < turkey.x - 30) {
        o.passed = true;
        if (turkey.invuln <= 0) {
          game.score += 15;
          game.nearMissMsg = 50;
          sfx.nearMiss();
          world.burst(turkey.x + 30, turkey.y - 30, 'feather', 5);
        }
      }
      if (boxesHit(tb, ob, 7)) hitObstacle(o);
    }
    if (game.nearMissMsg > 0) game.nearMissMsg -= dt;

    // Farmer alarm when he gets close.
    if (farmer.danger() > 0.7) {
      game.alarmCool -= dt;
      if (game.alarmCool <= 0) { sfx.alarm(); game.alarmCool = 55; }
    }
    if (farmer.gap <= 48) { endRun(false); return; }
    if (game.distanceM >= GOAL_M) { endRun(true); return; }
  }

  // ---- drawing ----

  function drawHUD() {
    ctx.save();
    // Top bar — deeper night scrim so the HUD stays crisp in the dark.
    ctx.fillStyle = 'rgba(8, 10, 26, 0.8)';
    roundRect(ctx, 16, 14, 1248, 64, 12); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 26px Georgia';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + game.score, 34, 54);
    // Distance progress to the forest gate.
    const px = 330, pw = 420;
    ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
    roundRect(ctx, px, 30, pw, 22, 11); ctx.fill();
    ctx.fillStyle = '#7ab648';
    roundRect(ctx, px, 30, pw * clamp(game.distanceM / GOAL_M, 0, 1), 22, 11); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(Math.floor(game.distanceM) + ' m / ' + GOAL_M + ' m  →  FOREST', px + pw / 2, 46);
    // Corn + hearts.
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px Georgia';
    ctx.fillText('🌽 ' + game.corn, 790, 54);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < game.hearts ? '#e0483e' : 'rgba(255, 243, 214, 0.3)';
      ctx.font = '26px Georgia';
      ctx.fillText('♥', 900 + i * 34, 56);
    }
    // Farmer danger meter.
    const d = farmer.danger();
    ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
    roundRect(ctx, 1030, 30, 150, 22, 11); ctx.fill();
    ctx.fillStyle = d > 0.7 ? '#e0483e' : d > 0.4 ? '#f2a93b' : '#7ab648';
    roundRect(ctx, 1030, 30, 150 * d, 22, 11); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 13px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('FARMER', 1105, 68);
    // Near-miss flash.
    if (game.nearMissMsg > 0) {
      ctx.globalAlpha = clamp(game.nearMissMsg / 50, 0, 1);
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 30px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText('CLOSE! +15', W / 2, 150);
      ctx.globalAlpha = 1;
    }
    // Controls hint.
    ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
    ctx.font = '14px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('↑ / SPACE jump (twice = flap)    ↓ duck    ← → speed    P pause    M sound', W / 2, H - 14);
    ctx.restore();
  }

  function drawTitle() {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 10, 26, 0.5)';
    ctx.fillRect(0, 0, W, H);
    // Title plaque.
    ctx.fillStyle = 'rgba(10, 12, 30, 0.82)';
    roundRect(ctx, 190, 92, 900, 300, 18); ctx.fill();
    ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 3;
    roundRect(ctx, 190, 92, 900, 300, 18); ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 84px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE DASH', W / 2, 190);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'italic 30px Georgia';
    ctx.fillText('The Great Turkey Escape', W / 2, 238);
    ctx.font = '19px Georgia';
    ctx.fillText('Thanksgiving is coming — and you are the main course.', W / 2, 282);
    ctx.fillText('Outrun the farmer, leap the oven, dodge the carving knife,', W / 2, 314);
    ctx.fillText('and reach the forest 1,500 m away.', W / 2, 344);
    // Start prompt (blinking).
    if (Math.floor(game.frame / 30) % 2 === 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 28px Georgia';
      ctx.fillText('▶  Press ENTER or CLICK to run  ◀', W / 2, 452);
    }
    ctx.fillStyle = '#fff3d6';
    ctx.font = '18px Georgia';
    // Scrim band so the controls stay readable over the scrolling farm.
    ctx.fillStyle = 'rgba(8, 10, 26, 0.6)';
    roundRect(ctx, 300, 486, 680, 146, 14); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillText('↑ / W / SPACE — jump (press twice to flap)      ↓ / S — duck under the knife', W / 2, 510);
    ctx.fillText('← / → — slow down / speed up      P — pause      M — sound on/off', W / 2, 540);
    ctx.fillText('Corn +25   •   Golden feather +100 and pushes the farmer back   •   3 hearts', W / 2, 570);
    if (game.best > 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 20px Georgia';
      ctx.fillText('Best score: ' + game.best, W / 2, 616);
    }
    ctx.restore();
  }

  function drawEnd(escaped) {
    ctx.save();
    ctx.fillStyle = escaped ? 'rgba(20, 60, 30, 0.55)' : 'rgba(60, 16, 10, 0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(10, 12, 30, 0.85)';
    roundRect(ctx, 290, 130, 700, 360, 18); ctx.fill();
    ctx.strokeStyle = escaped ? '#7ab648' : '#e0483e'; ctx.lineWidth = 3;
    roundRect(ctx, 290, 130, 700, 360, 18); ctx.stroke();
    ctx.textAlign = 'center';
    if (escaped) {
      ctx.fillStyle = '#8ee06a';
      ctx.font = 'bold 72px Georgia';
      ctx.fillText('ESCAPED!', W / 2, 230);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'italic 24px Georgia';
      ctx.fillText('You made it to the forest. No Thanksgiving dinner today!', W / 2, 276);
    } else {
      ctx.fillStyle = '#ff7a6e';
      ctx.font = 'bold 72px Georgia';
      ctx.fillText('CAUGHT!', W / 2, 230);
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'italic 24px Georgia';
      ctx.fillText('The farmer got you… Thanksgiving dinner is served.', W / 2, 276);
    }
    const s = game.finalStats || { score: game.score, distance: 0, corn: 0, feathers: 0 };
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 26px Georgia';
    ctx.fillText('Score  ' + s.score + '      Distance  ' + s.distance + ' m', W / 2, 336);
    ctx.font = '22px Georgia';
    ctx.fillText('Corn  ' + s.corn + '      Golden feathers  ' + s.feathers + '      Best  ' + game.best, W / 2, 378);
    if (Math.floor(game.frame / 30) % 2 === 0) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 26px Georgia';
      ctx.fillText('Press R or ENTER to run again', W / 2, 448);
    }
    ctx.restore();
  }

  function drawPause() {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 10, 26, 0.65)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 56px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2 - 10);
    ctx.font = '22px Georgia';
    ctx.fillText('Press P to keep running', W / 2, H / 2 + 34);
    ctx.restore();
  }

  function draw() {
    const scroll = game.scroll;
    world.drawSky(ctx, scroll);
    world.drawHills(ctx, scroll);
    world.drawBarn(ctx, scroll);
    world.drawWindmill(ctx, scroll);
    world.drawPumpkins(ctx, scroll);
    world.drawGround(ctx, scroll);
    // No falling leaves over the title screen: a leaf once landed on the
    // controls text and read as a glitch over the word "the".
    if (game.state !== 'title') world.drawLeaves(ctx);
    // Fireflies drift in every state — tiny glowing dots, they never
    // obscure text, and they sell the night on the title screen too.
    world.drawFireflies(ctx);
    obstacles.draw(ctx);
    // Dodge hint above the first oven.
    if (game.state === 'playing' && game.ovenHint > 0) {
      for (const o of obstacles.list) {
        if (o.kind === 'oven' && o.x > -100 && o.x < W) {
          if (Math.floor(game.frame / 18) % 2 === 0) {
            ctx.save();
            ctx.font = 'bold 24px Georgia'; ctx.textAlign = 'center';
            ctx.fillStyle = 'rgba(8, 10, 26, 0.8)';
            roundRect(ctx, o.x - 6, o.y - 78, 104, 36, 10); ctx.fill();
            ctx.fillStyle = '#ffd94d';
            ctx.fillText('↑ JUMP!', o.x + 46, o.y - 52);
            ctx.restore();
          }
          break;
        }
      }
    }
    // Farmer behind the turkey, turkey in front.
    farmer.draw(ctx, turkey.x);
    turkey.draw(ctx);
    world.drawParticles(ctx);
    // Soft vignette ties the frame together; HUD and screens draw after it.
    world.drawVignette(ctx);
    if (game.state === 'title') drawTitle();
    else if (game.state === 'playing' || game.state === 'paused') drawHUD();
    if (game.state === 'paused') drawPause();
    else if (game.state === 'caught') drawEnd(false);
    else if (game.state === 'escaped') drawEnd(true);
  }

  // ---- main loop ----

  let last = performance.now();
  function frame(now) {
    const dt = clamp((now - last) / 16.667, 0.2, 2);
    last = now;
    // Global keys.
    if (input.wasPressed(['m', 'M'])) { sfx.muted = !sfx.muted; }
    if (game.state === 'title') {
      if (input.confirmPressed()) { sfx.ensure(); startRun(); }
    } else if (game.state === 'playing') {
      if (input.wasPressed(['p', 'P', 'Escape'])) game.state = 'paused';
    } else if (game.state === 'paused') {
      if (input.wasPressed(['p', 'P', 'Escape', 'Enter'])) game.state = 'playing';
    } else if (game.state === 'caught' || game.state === 'escaped') {
      if (input.wasPressed(['r', 'R', 'Enter', ' '])) startRun();
    }
    update(dt);
    draw();
    input.consume();
    requestAnimationFrame(frame);
  }

  // Autoplay bot for headless verification (?test=1): jumps at obstacles,
  // ducks under sweeps, and reports the outcome in the document title.
  if (testMode) {
    const bot = setInterval(function () {
      if (game.state === 'title') { startRun(); return; }
      if (game.state !== 'playing') return;
      const ahead = obstacles.list.filter(function (o) { return o.x > turkey.x - 40 && o.x < turkey.x + 320; });
      for (const o of ahead) {
        if (o.kind === 'sweep') {
          if (o.y > -60 && turkey.onGround) { /* duck: hold ArrowDown via keys */ input.keys['ArrowDown'] = true; }
        } else if (o.x - turkey.x < 170 && turkey.onGround) {
          turkey.jump();
        }
      }
      if (!ahead.some(function (o) { return o.kind === 'sweep'; })) input.keys['ArrowDown'] = false;
    }, 50);
    const started = Date.now();
    const reporter = setInterval(function () {
      const done = game.state === 'caught' || game.state === 'escaped' || Date.now() - started > 45000;
      if (done) {
        clearInterval(bot); clearInterval(reporter);
        document.title = 'TEST ' + game.state.toUpperCase() + ' score=' + game.score +
          ' dist=' + Math.floor(game.distanceM) + ' corn=' + game.corn +
          ' hearts=' + game.hearts + ' errors=' + window.__errors.length;
      }
    }, 500);
  }

  applyDemo();
  requestAnimationFrame(frame);
})();
