// Everything the eye sees: the arena, the two fighters in their poses, hit
// sparks, the HUD, and the title / select / banner screens. All art is drawn
// with canvas shapes — no image files, nothing fetched.

import { ARENAS, CANVAS_H, CANVAS_W, FIGHTERS, GAME_SHORT, GAME_TITLE, GROUND_Y } from './config.js';
import { Fighter } from './fighter.js';
import { PHASE_FIGHT, PHASE_INTRO, PHASE_MATCH_END, PHASE_ROUND_END } from './match.js';

const TAU = Math.PI * 2;

/** A vertical gradient helper. */
function vgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** A thick line with round caps: a limb. */
function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A filled circle. */
function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** The arena: sky, moon, skyline, props, ground. `t` is seconds, for sway. */
export function drawArena(ctx, arena, t) {
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, GROUND_Y, [[0, arena.sky[0]], [0.6, arena.sky[1]], [1, arena.sky[2]]]);
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);
  disc(ctx, 1060, 78, 42, arena.moon);
  disc(ctx, 1044, 66, 34, 'rgba(255,255,255,0.25)');
  // Far skyline.
  ctx.fillStyle = arena.far;
  for (let i = 0; i < 14; i += 1) {
    const w = 60 + ((i * 53) % 70);
    const h = 60 + ((i * 37) % 110);
    const x = i * 96 - 20;
    ctx.fillRect(x, GROUND_Y - 90 - h, w, 90 + h);
    ctx.fillRect(x + w / 2 - 4, GROUND_Y - 90 - h - 16, 8, 16);
  }
  // Props by arena.
  ctx.save();
  if (arena.prop === 'lanterns') {
    ctx.strokeStyle = 'rgba(20,8,20,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, 96);
    ctx.quadraticCurveTo(640, 150, 1220, 96);
    ctx.stroke();
    for (let i = 0; i < 9; i += 1) {
      const x = 110 + i * 125;
      const y = 108 + Math.sin(i * 1.7) * 14 + Math.sin(t * 1.3 + i) * 3;
      ctx.strokeStyle = 'rgba(20,8,20,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 100 + Math.sin(i * 1.7) * 10);
      ctx.lineTo(x, y - 8);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? '#ff5a3c' : '#ffb03a';
      ctx.beginPath();
      ctx.ellipse(x, y + 8, 13, 17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,240,180,0.85)';
      ctx.fillRect(x - 2, y - 6, 4, 28);
    }
  } else if (arena.prop === 'stalls') {
    for (let i = 0; i < 4; i += 1) {
      const x = 90 + i * 300;
      ctx.fillStyle = i % 2 ? '#7a2e22' : '#2e5a4a';
      ctx.beginPath();
      ctx.moveTo(x, 300);
      ctx.lineTo(x + 40, 268);
      ctx.lineTo(x + 200, 268);
      ctx.lineTo(x + 240, 300);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#241812';
      ctx.fillRect(x + 20, 300, 200, 100);
      ctx.fillStyle = '#ffd9a0';
      ctx.fillRect(x + 40, 316, 160, 8);
    }
  } else if (arena.prop === 'bamboo') {
    ctx.strokeStyle = '#2e6b34';
    for (let i = 0; i < 16; i += 1) {
      const x = 40 + i * 78 + Math.sin(i * 2.3) * 20;
      const lean = Math.sin(t * 0.8 + i) * 4;
      ctx.lineWidth = 7 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x + lean, 40 + (i % 4) * 20);
      ctx.stroke();
      ctx.strokeStyle = '#3f8f3f';
      ctx.lineWidth = 2;
      for (let s = 0; s < 3; s += 1) {
        const y = 120 + s * 70 + (i % 3) * 12;
        ctx.beginPath();
        ctx.moveTo(x + lean * 0.5, y);
        ctx.lineTo(x + lean * 0.5 + 34, y - 16);
        ctx.stroke();
      }
      ctx.strokeStyle = '#2e6b34';
    }
  } else if (arena.prop === 'cranes') {
    ctx.strokeStyle = '#0c1620';
    ctx.lineWidth = 10;
    for (let i = 0; i < 3; i += 1) {
      const x = 180 + i * 420;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 40);
      ctx.lineTo(x, 130);
      ctx.lineTo(x + 190, 150);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 150, 150);
      ctx.lineTo(x + 150, 220);
      ctx.stroke();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#c65a3c';
      ctx.fillStyle = '#c65a3c';
      ctx.fillRect(x + 128, 220, 44, 30);
      ctx.strokeStyle = '#0c1620';
    }
  } else if (arena.prop === 'torii') {
    for (let i = 0; i < 3; i += 1) {
      const x = 200 + i * 440;
      const s = 1 - i * 0.18;
      ctx.fillStyle = '#8a2f24';
      ctx.fillRect(x - 90 * s, 190, 180 * s, 14);
      ctx.fillRect(x - 70 * s, 210, 140 * s, 10);
      ctx.fillRect(x - 16 * s, 200, 12 * s, 190);
      ctx.fillRect(x + 4 * s, 200, 12 * s, 190);
      ctx.fillStyle = '#5a1e16';
      ctx.fillRect(x - 100 * s, 176, 200 * s, 12);
    }
    for (let i = 0; i < 6; i += 1) {
      const x = 120 + i * 200;
      disc(ctx, x, 330, 12, '#3a4a3a');
      ctx.fillStyle = '#ffd9a0';
      disc(ctx, x, 322, 5, '#ffd9a0');
    }
  } else if (arena.prop === 'snow') {
    ctx.fillStyle = '#1c2c40';
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(300, 170);
    ctx.lineTo(640, 250);
    ctx.lineTo(980, 170);
    ctx.lineTo(1280, 250);
    ctx.lineTo(1280, 300);
    ctx.lineTo(0, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(240,246,255,0.9)';
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 173 + t * 12) % 1300) - 10;
      const y = ((i * 97 + t * 30) % 420);
      disc(ctx, x, y, 1.6 + (i % 3) * 0.7, 'rgba(240,246,255,0.85)');
    }
  }
  ctx.restore();
  // Near rooftops / ground band.
  ctx.fillStyle = arena.near;
  ctx.fillRect(0, GROUND_Y - 26, CANVAS_W, 26);
  ctx.fillStyle = arena.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 24; i += 1) ctx.fillRect((i * 67) % CANVAS_W, GROUND_Y + 18 + (i % 3) * 16, 40, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 4);
}

/** Headgear that makes each fighter's silhouette distinct at a glance. */
function drawHeadgear(ctx, def, hx, hy, s, facing) {
  ctx.fillStyle = def.dark;
  if (def.headgear === 'fox') {
    ctx.beginPath();
    ctx.moveTo(hx - 12 * s, hy - 8 * s);
    ctx.lineTo(hx - 18 * s, hy - 30 * s);
    ctx.lineTo(hx - 2 * s, hy - 16 * s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx + 12 * s, hy - 8 * s);
    ctx.lineTo(hx + 18 * s, hy - 30 * s);
    ctx.lineTo(hx + 2 * s, hy - 16 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.moveTo(hx - 12 * s, hy - 10 * s);
    ctx.lineTo(hx - 15 * s, hy - 22 * s);
    ctx.lineTo(hx - 5 * s, hy - 14 * s);
    ctx.closePath();
    ctx.fill();
  } else if (def.headgear === 'crest') {
    ctx.beginPath();
    ctx.moveTo(hx - 10 * s, hy - 10 * s);
    ctx.quadraticCurveTo(hx + facing * 8 * s, hy - 34 * s, hx + facing * 26 * s, hy - 20 * s);
    ctx.quadraticCurveTo(hx + facing * 10 * s, hy - 12 * s, hx + 8 * s, hy - 8 * s);
    ctx.closePath();
    ctx.fill();
  } else if (def.headgear === 'horns') {
    ctx.strokeStyle = def.accent;
    ctx.lineWidth = 5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hx - 10 * s, hy - 10 * s);
    ctx.quadraticCurveTo(hx - 26 * s, hy - 26 * s, hx - 14 * s, hy - 34 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx + 10 * s, hy - 10 * s);
    ctx.quadraticCurveTo(hx + 26 * s, hy - 26 * s, hx + 14 * s, hy - 34 * s);
    ctx.stroke();
  } else if (def.headgear === 'antennae') {
    ctx.strokeStyle = def.accent;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(hx - 6 * s, hy - 14 * s);
    ctx.quadraticCurveTo(hx - 16 * s, hy - 34 * s, hx - 26 * s, hy - 30 * s);
    ctx.moveTo(hx + 6 * s, hy - 14 * s);
    ctx.quadraticCurveTo(hx + 16 * s, hy - 34 * s, hx + 26 * s, hy - 30 * s);
    ctx.stroke();
    disc(ctx, hx - 26 * s, hy - 30 * s, 3 * s, def.accent);
    disc(ctx, hx + 26 * s, hy - 30 * s, 3 * s, def.accent);
  }
}

/**
 * One fighter, drawn from the feet up. The pose follows the state machine:
 * idle bobs, walk cycles the legs, attacks extend the striking limb by the
 * move's progress, block crouches, hit leans back, down and ko lie flat.
 */
export function drawFighter(ctx, f, t) {
  const def = f.def;
  const s = def.bulk;
  const feetX = f.x;
  const feetY = GROUND_Y - f.y;
  ctx.save();
  ctx.translate(feetX, feetY);
  ctx.scale(f.facing, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 46 * s, 7, 0, 0, TAU);
  ctx.fill();

  if (f.state === 'down' || f.state === 'ko') {
    ctx.rotate(0.06);
    limb(ctx, -58 * s, -16, 58 * s, -10, 26 * s, def.dark);
    disc(ctx, 62 * s, -18, 15 * s, def.skin);
    drawHeadgear(ctx, def, 62 * s, -18, s, 1);
    limb(ctx, -20 * s, -26, 10 * s, -44, 11 * s, def.color);
    if (f.state === 'ko') {
      ctx.fillStyle = def.accent;
      for (let i = 0; i < 3; i += 1) {
        const a = t * 2 + (i * TAU) / 3;
        disc(ctx, 62 * s + Math.cos(a) * 26, -46 + Math.sin(a) * 10, 3.5, def.accent);
      }
    }
    ctx.restore();
    return;
  }

  const bob = f.state === 'idle' ? Math.sin(t * 3 + f.x) * 2 : 0;
  const crouch = f.state === 'block' ? 16 : f.move === 'sweep' && f.state === 'attack' ? 22 : 0;
  const hipY = -78 * s + crouch;
  const shoulderY = hipY - 52 * s + bob;
  const headY = shoulderY - 26 * s;
  const lean = f.state === 'hit' ? -0.22 : f.state === 'walk' ? 0.08 : 0.04;
  const flash = f.flash > 0;

  // Legs.
  const stepSwing = f.state === 'walk' ? Math.sin(f.walkCycle * 0.35) * 18 : 0;
  const backSwing = f.state === 'walk' ? -Math.sin(f.walkCycle * 0.35) * 18 : 0;
  limb(ctx, 0, hipY, -14 * s + stepSwing, 0, 13 * s, def.dark);
  limb(ctx, 0, hipY, 16 * s + backSwing, 0, 13 * s, def.dark);
  // Torso.
  ctx.save();
  ctx.translate(0, (hipY + shoulderY) / 2);
  ctx.rotate(lean);
  ctx.fillStyle = flash ? '#ffffff' : def.color;
  ctx.beginPath();
  ctx.roundRect(-20 * s, -30 * s, 40 * s, 60 * s, 14 * s);
  ctx.fill();
  ctx.fillStyle = def.accent;
  ctx.fillRect(-20 * s, 16 * s, 40 * s, 7 * s);
  ctx.restore();
  // Head.
  disc(ctx, 4 * s, headY, 16 * s, flash ? '#ffffff' : def.skin);
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.arc(4 * s, headY - 3 * s, 16 * s, Math.PI, TAU);
  ctx.fill();
  drawHeadgear(ctx, def, 4 * s, headY, s, 1);
  ctx.fillStyle = '#14100c';
  disc(ctx, 14 * s, headY - 2 * s, 2.5, '#14100c');

  // Arms: the striking limb extends with the move's progress.
  let frontArm = { x: 26 * s, y: shoulderY + 22 * s };
  let backArm = { x: -18 * s, y: shoulderY + 26 * s };
  if (f.state === 'attack' && f.move) {
    const move = f.moves[f.move];
    const p = Math.min(1, Math.max(0, (f.moveFrame - move.startup + 2) / (move.active + 2)));
    const ext = p * (move.range * 0.9);
    if (f.move === 'jab' || f.move === 'cross') {
      frontArm = { x: 20 * s + ext, y: shoulderY + 16 * s - (f.move === 'cross' ? 4 : 0) };
    } else if (f.move === 'uppercut') {
      frontArm = { x: 26 * s, y: shoulderY - 40 * s - p * 18 };
    } else if (f.move === 'spirit') {
      frontArm = { x: 24 * s + ext * 0.6, y: shoulderY + 14 * s };
      backArm = { x: 22 * s + ext * 0.6, y: shoulderY + 26 * s };
      ctx.fillStyle = 'rgba(255,210,63,0.9)';
      disc(ctx, 24 * s + ext * 0.6 + 12, shoulderY + 18 * s, 8 + p * 6, 'rgba(255,210,63,0.9)');
    }
  }
  if (f.state === 'block') {
    frontArm = { x: 30 * s, y: shoulderY + 20 * s };
    backArm = { x: 28 * s, y: shoulderY + 34 * s };
  }
  if (f.state === 'win') {
    frontArm = { x: 22 * s, y: shoulderY - 52 * s };
  }
  if (f.state === 'hit') {
    frontArm = { x: -6 * s, y: shoulderY + 6 * s };
    backArm = { x: -22 * s, y: shoulderY + 10 * s };
  }
  limb(ctx, -8 * s, shoulderY + 8 * s, backArm.x, backArm.y, 11 * s, flash ? '#ffffff' : def.color);
  limb(ctx, 8 * s, shoulderY + 8 * s, frontArm.x, frontArm.y, 11 * s, flash ? '#ffffff' : def.color);
  disc(ctx, frontArm.x, frontArm.y, 6 * s, def.skin);
  disc(ctx, backArm.x, backArm.y, 6 * s, def.skin);

  // Kick / sweep: the striking leg extends instead of the arm.
  if (f.state === 'attack' && f.move && (f.move === 'kick' || f.move === 'sweep')) {
    const move = f.moves[f.move];
    const p = Math.min(1, Math.max(0, (f.moveFrame - move.startup + 2) / (move.active + 2)));
    const ext = p * (move.range * 0.95);
    const legY = f.move === 'sweep' ? -6 : -34 * s;
    limb(ctx, 0, hipY, ext, legY, 13 * s, def.dark);
    disc(ctx, ext, legY, 6 * s, def.skin);
  }
  ctx.restore();
}

/** A hit spark: a star burst that grows and fades over its life. */
function drawSpark(ctx, spark) {
  const p = 1 - spark.life / spark.max;
  const r = 10 + p * (spark.kind === 'ko' ? 64 : 34);
  const color = spark.kind === 'block' ? '#7fd4ff' : spark.kind === 'ko' ? '#ff5a2a' : '#ffd23f';
  ctx.save();
  ctx.translate(spark.x, spark.y);
  ctx.rotate(p * 0.6);
  ctx.globalAlpha = 1 - p * 0.7;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * TAU) / 8;
    const rr = i % 2 === 0 ? r : r * 0.35;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** A spirit projectile: a glowing orb with a tail. */
function drawProjectile(ctx, p) {
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#ffd23f';
  disc(ctx, p.x, p.y, 13, '#ffd23f');
  ctx.fillStyle = '#fff6c8';
  disc(ctx, p.x, p.y, 6, '#fff6c8');
  ctx.strokeStyle = 'rgba(255,210,63,0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(p.x - Math.sign(p.vx) * 44, p.y);
  ctx.lineTo(p.x - Math.sign(p.vx) * 12, p.y);
  ctx.stroke();
  ctx.restore();
}

/** The fight HUD: names, health bars, round pips, timer, spirit meters. */
export function drawHUD(ctx, match) {
  const barW = 520;
  const barH = 22;
  const y = 26;
  const hpColor = (hp) => (hp > 50 ? '#7ddb4a' : hp > 25 ? '#ffd23f' : '#ff5a3c');
  const bar = (x, hp, flip) => {
    ctx.fillStyle = 'rgba(10,8,16,0.8)';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 6);
    ctx.fill();
    const w = (barW - 4) * (hp / 100);
    ctx.fillStyle = hpColor(hp);
    ctx.beginPath();
    if (flip) ctx.roundRect(x + barW - 2 - w, y + 2, w, barH - 4, 4);
    else ctx.roundRect(x + 2, y + 2, w, barH - 4, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 6);
    ctx.stroke();
  };
  bar(36, match.a.hp, false);
  bar(CANVAS_W - 36 - barW, match.b.hp, true);
  // Names and round pips.
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(match.a.def.name, 40, 72);
  ctx.textAlign = 'right';
  ctx.fillText(match.b.def.name, CANVAS_W - 40, 72);
  for (let i = 0; i < 2; i += 1) {
    disc(ctx, 52 + i * 20, 88, 6, i < match.a.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)');
    disc(ctx, CANVAS_W - 52 - i * 20, 88, 6, i < match.b.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)');
  }
  // Timer.
  disc(ctx, CANVAS_W / 2, 40, 30, 'rgba(10,8,16,0.85)');
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(CANVAS_W / 2, 40, 30, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(match.timerSeconds), CANVAS_W / 2, 49);
  // Spirit meters.
  const meter = (x, value, flip) => {
    ctx.fillStyle = 'rgba(10,8,16,0.8)';
    ctx.fillRect(x, CANVAS_H - 26, 220, 10);
    ctx.fillStyle = value >= 50 ? '#ffd23f' : '#7a6a2a';
    const w = 220 * (value / 100);
    ctx.fillRect(flip ? x + 220 - w : x, CANVAS_H - 26, w, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText(value >= 50 ? 'SPIRIT READY — press L / Numpad +' : 'SPIRIT', flip ? x + 220 : x, CANVAS_H - 32);
  };
  meter(36, match.a.meter, false);
  meter(CANVAS_W - 256, match.b.meter, true);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('P1: A/D move · W jump · S block · F/G/H/J/K strikes · L spirit   |   P2: arrows · Numpad 1/2/3/0/Enter/+', CANVAS_W / 2, CANVAS_H - 34);
}

/** Big centre text with a dark outline, for banners. */
function bannerText(ctx, text, y, size, color) {
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(10,8,16,0.9)';
  ctx.strokeText(text, CANVAS_W / 2, y);
  ctx.fillStyle = color;
  ctx.fillText(text, CANVAS_W / 2, y);
}

/** The round / match banners over the fight. */
export function drawBanners(ctx, match) {
  if (match.phase === PHASE_INTRO) {
    bannerText(ctx, `ROUND ${match.round}`, 190, 54, '#ffffff');
    if (match.phaseFrames > 55) bannerText(ctx, 'FIGHT!', 260, 72, '#ffd23f');
  } else if (match.phase === PHASE_ROUND_END) {
    const by = match.rounds[match.rounds.length - 1]?.by;
    bannerText(ctx, by === 'KO' ? 'K.O.!' : by === 'time' ? 'TIME!' : 'DRAW', 190, 72, '#ff5a3c');
    if (match.roundWinner) bannerText(ctx, `${match.roundWinner.def.name} TAKES ROUND ${match.round}`, 250, 30, '#ffffff');
  } else if (match.phase === PHASE_MATCH_END) {
    const by = match.rounds[match.rounds.length - 1]?.by;
    bannerText(ctx, by === 'time' ? 'TIME!' : 'K.O.!', 150, 64, '#ff5a3c');
    bannerText(ctx, `${match.winner.def.name} WINS THE BOUT`, 220, 44, '#ffd23f');
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('Press Enter or click for a rematch', CANVAS_W / 2, 268);
  }
}

/** One full frame of the fight: arena, projectiles, fighters, sparks, HUD, banners. */
export function drawMatch(ctx, match, t) {
  drawArena(ctx, match.arena, t);
  for (const p of match.projectiles) drawProjectile(ctx, p);
  const order = match.a.x < match.b.x ? [match.a, match.b] : [match.b, match.a];
  for (const f of order) drawFighter(ctx, f, t);
  for (const s of match.sparks) drawSpark(ctx, s);
  drawHUD(ctx, match);
  drawBanners(ctx, match);
}

/** The title screen: the spec-sheet title, the four fighters, the controls. */
export function drawTitle(ctx, t) {
  const arena = ARENAS[0];
  drawArena(ctx, arena, t);
  ctx.fillStyle = 'rgba(8,6,16,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f';
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText(GAME_SHORT, CANVAS_W / 2, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(GAME_TITLE, CANVAS_W / 2, 124);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('Two players, one keyboard — first to win 2 rounds takes the bout.', CANVAS_W / 2, 152);
  // The four fighters, standing in a row.
  const display = FIGHTERS.map((def, i) => {
    const f = new Fighter(def, 300 + i * 230, 1);
    f.state = 'idle';
    return f;
  });
  for (const f of display) drawFighter(ctx, f, t);
  ctx.font = '700 16px system-ui, sans-serif';
  for (let i = 0; i < FIGHTERS.length; i += 1) {
    ctx.fillStyle = FIGHTERS[i].color;
    ctx.fillText(FIGHTERS[i].name, 300 + i * 230, 440);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText(FIGHTERS[i].trait, 300 + i * 230, 462);
    ctx.font = '700 16px system-ui, sans-serif';
  }
  ctx.fillStyle = '#ffd23f';
  ctx.font = '800 22px system-ui, sans-serif';
  const pulse = 0.7 + Math.sin(t * 4) * 0.3;
  ctx.globalAlpha = pulse;
  ctx.fillText('PRESS ENTER OR CLICK TO START', CANVAS_W / 2, 192);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G cross · H kick · J sweep · K uppercut · L spirit', CANVAS_W / 2, 220);
  ctx.fillText('P2: arrows move/jump/block · Numpad 1/2/3/0 strikes · Enter uppercut · + spirit', CANVAS_W / 2, 240);
}

/** The fighter + arena select screen. `sel` is { a, b, arena }. */
export function drawSelect(ctx, sel, t) {
  drawArena(ctx, ARENAS[sel.arena], t);
  ctx.fillStyle = 'rgba(8,6,16,0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText('CHOOSE YOUR FIGHTER', CANVAS_W / 2, 70);
  for (let side = 0; side < 2; side += 1) {
    const cx = side === 0 ? 320 : 960;
    ctx.fillStyle = side === 0 ? '#ff7a2f' : '#3fa7ff';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(side === 0 ? 'PLAYER 1' : 'PLAYER 2', cx, 110);
    for (let i = 0; i < FIGHTERS.length; i += 1) {
      const y = 140 + i * 62;
      const picked = sel[side === 0 ? 'a' : 'b'] === i;
      ctx.fillStyle = picked ? 'rgba(255,210,63,0.25)' : 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.roundRect(cx - 170, y, 340, 52, 8);
      ctx.fill();
      if (picked) {
        ctx.strokeStyle = '#ffd23f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(cx - 170, y, 340, 52, 8);
        ctx.stroke();
      }
      ctx.fillStyle = FIGHTERS[i].color;
      ctx.beginPath();
      ctx.arc(cx - 140, y + 26, 14, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(FIGHTERS[i].name, cx - 116, y + 24);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(FIGHTERS[i].trait, cx - 116, y + 42);
      ctx.textAlign = 'center';
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(`ARENA: ${ARENAS[sel.arena].name} — ${ARENAS[sel.arena].blurb}`, CANVAS_W / 2, 408);
  ctx.fillStyle = '#ffd23f';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('A/D or ←/→ choose · W/S or ↑/↓ change arena · ENTER to fight · C: P2 is CPU', CANVAS_W / 2, 446);
}
