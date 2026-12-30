// Distances are in millimetres. The length on the HUD includes the tail.
export const WIDTH = 3800, HEIGHT = 2100, STEP = 1 / 30;
export const COOLDOWN = 2.6, START = 120, MAX = 360;
export const SKINS = ['小丑魚', '藍倒吊', '金蝶魚', '桃花魚', '綠雀鯛', '紫羅蘭'];
export const SPECIES = [...SKINS, '三間雀', '刺河豚', '珊瑚鱸', '黑鰭鯊'];
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
export const level = length => 1 + Math.floor((length - START) / 40);
export const canEat = (a, b) => a > b * 1.08;
export const cleanName = s => typeof s === 'string'
  ? [...s.normalize('NFC').replace(/[\p{C}\p{Z}]+/gu, ' ').trim()].slice(0, 10).join('') : '';

function profile(player, data) {
  player.name = cleanName(data.name) || '小橘';
  if (Number.isInteger(data.skin) && SKINS[data.skin]) player.kind = data.skin;
}

function spawn(p) {
  Object.assign(p, {
    x: WIDTH/2, y: HEIGHT/2,
    vx: 0, vy: 0, dx: 0, dy: 0, face: 1, length: START,
    active: false, alive: true, guard: 5, dash: 0, cooldown: 0, inputTime: 0,
    eaten: 0, score: 0, killer: '', combo: 0, streak: 0,
  });
}

export function command(p, data) {
  if (!p || !data || typeof data !== 'object') return;
  if (data.type === 'profile') return profile(p, data);
  if (!p.alive) {
    if (data.type === 'respawn') spawn(p);
    return;
  }
  if (data.type !== 'move' || !Number.isFinite(data.x) || !Number.isFinite(data.y)) return;
  const norm = Math.max(1, Math.hypot(data.x, data.y));
  p.dx = data.x / norm;
  p.dy = data.y / norm;
  p.inputTime = .6;
  if (Math.abs(p.dx) > .03) p.face = Math.sign(p.dx);
  if (data.dash === true && p.cooldown <= 0) {
    p.cooldown = COOLDOWN;
    p.dash = .34;
    const speed = Math.hypot(p.dx, p.dy);
    p.burstX = speed ? p.dx / speed : p.face;
    p.burstY = speed ? p.dy / speed : 0;
  }
  if (p.dx || p.dy || p.dash) p.active = true;
}

function cruise(a, dx, dy, speed, ease) {
  a.vx += (dx * speed - a.vx) * ease;
  a.vy += (dy * speed - a.vy) * ease;
  const r = a.length * .49;
  a.x = clamp(a.x + a.vx * STEP, r, WIDTH - r);
  a.y = clamp(a.y + a.vy * STEP, r * .62, HEIGHT - r * .62);
}

function swim(p) {
  if (!p.active) return;
  for (const key of ['guard', 'dash', 'cooldown', 'inputTime', 'streak']) p[key] = Math.max(0, p[key] - STEP);
  if (!p.inputTime) p.dx = p.dy = 0;
  if (p.dash) cruise(p, p.burstX, p.burstY, 680, .5);
  else cruise(p, p.dx, p.dy, 295 - (p.length - START) * .24, .27);
}

const starters = [
  // x, y, species, length, direction
  [-458,-176,1,99,1], [-307,-102,2,60,1], [-245,-73,2,48,1], [-300,-47,2,42,1],
  [-125,-221,3,76,-1], [183,-174,4,68,1], [247,-202,4,50,1], [413,-102,9,211,-1],
  [151,2,3,55,-1], [216,63,3,44,-1], [278,16,3,47,-1],
  [-523,27,6,84,-1], [-361,122,7,151,1], [-143,147,5,66,1], [85,213,6,78,-1],
  [317,144,1,103,-1], [473,81,2,61,-1], [533,118,2,48,-1], [-51,326,4,42,1],
  [-179,33,4,48,1], [-612,-58,3,58,1], [-514,274,5,62,1], [572,-228,5,75,1],
  [-19,-452,9,191,1], [211,357,5,77,-1],
];

function makeFish(x, y, kind, length, direction, i) {
  return { x, y, kind, length, vx: direction * 28, vy: 0, turn: direction,
    homeX: x, homeY: y, phase: i * 7.31, rest: 0, hunt: 0, shift: 0 };
}

export function createWorld(random = Math.random, options = {}) {
  const player = { kind: 0 };
  profile(player, options);
  spawn(player);
  const fish = starters.map(([x,y,k,l,d], i) => makeFish(x + WIDTH/2, y + HEIGHT/2, k,l,d,i));
  const world = { random, fish, player, age: 0 };
  while (fish.length < 132) {
    const i = fish.length;
    const kind = i % 10 === 0 ? 9 : i % 8 === 0 ? 8 : i % 7 === 0 ? 7 : Math.floor(random() * 7);
    const length = Math.round(kind === 9 ? 205 + random()*95 : kind >= 7 ? 132 + random()*58 : 39 + random()*66);
    // Even if the periphery is packed, never place a random fish in the
    // opening shoals or on top of the player. Keep the best candidate.
    let x = 170, y = 160, best = -1;
    for (let j = 0; j < 40; j++) {
      const px = 150 + random() * (WIDTH - 300);
      const py = 100 + random() * (HEIGHT - 200);
      if (Math.abs(px - WIDTH/2) < 682 + length/2 && Math.abs(py - HEIGHT/2) < 425 + length/2) continue;
      let clearance = Infinity;
      for (const a of fish) clearance = Math.min(clearance, Math.hypot(a.x-px, a.y-py)/(a.length+length));
      if (clearance > best) { x = px; y = py; best = clearance; }
      if (best > .6) break;
    }
    fish.push(makeFish(x, y, kind, length, random() > .5 ? -1 : 1, i));
  }
  return world;
}

function refill(world, a) {
  // Prefer an unobserved edge and swim back into play.
  for (let i = 0; i < 10; i++) {
    a.x = 150 + world.random() * (WIDTH - 300);
    a.y = 110 + world.random() * (HEIGHT - 220);
    if (Math.abs(a.x-world.player.x) > 790 || Math.abs(a.y-world.player.y) > 470) break;
  }
  // Keep the original home so the opening reef repopulates between lives.
  a.turn = a.x > WIDTH/2 ? -1 : 1;
  a.vx = a.turn * 32;
  a.vy = 0;
  a.rest = 2;
  a.hunt = 0;
}

function steer(world, a, active) {
  const t = world.age + a.phase;
  if (!active) {
    a.x = a.homeX + a.turn * Math.sin(t * .56) * 21;
    a.y = a.homeY + Math.sin(t * .88) * 10;
    a.vx = a.turn * 20;
    a.vy = 0;
    return;
  }
  a.rest = Math.max(0, a.rest - STEP);
  a.hunt = Math.max(0, a.hunt - STEP);
  const r = a.length * .6;
  if (a.x < r + 30) a.turn = 1;
  if (a.x > WIDTH - r - 30) a.turn = -1;
  if (a.shift < world.age) {
    if (world.random() < .27) a.turn *= -1;
    a.shift = world.age + 3 + world.random() * 6;
  }
  let x = a.turn, y = .46 * Math.sin(t * .86) + .3 * Math.cos(t * .41);
  let speed = 42 + 9 * (a.kind % 4) + 13 * Math.sin(t * .7);
  let reacting = false;
  const p = world.player;
  const dx = p.x - a.x, dy = p.y - a.y;
  const dist = Math.sqrt(dx*dx + dy*dy) || 1;
  if (canEat(p.length, a.length) && dist < p.length * .56 + 99) {
    x = -dx / dist; y = -dy / dist;
    speed = 88 + a.kind * 6;
    reacting = true;
  } else if (!p.guard && canEat(a.length, p.length) && dist < 170 + a.length * .8 && !a.rest) {
    if (!a.hunt) a.hunt = 2.2;
    x = dx / dist; y = dy / dist;
    speed = a.kind === 9 ? 206 : 138;
    reacting = true;
    if (a.hunt <= STEP) a.rest = 3;
  }
  // Local separation and alignment keep schools together without stacking.
  // Sharks also hunt passing shoals when no player is in pursuit range.
  let prey, range = 155*155;
  for (const b of world.fish) {
    if (a === b) continue;
    const dx = a.x - b.x, dy = a.y - b.y;
    if (Math.abs(dx) > 158 || Math.abs(dy) > 158) continue;
    const d2 = dx*dx + dy*dy;
    if (a.kind===9 && !a.rest && !reacting && b.kind<7 && d2<range && dx*a.turn<0) {
      prey=b;
      range=d2;
    }
    const gap = (a.length + b.length) * .48;
    if (d2 < gap*gap && d2 > 0) {
      const strength = (gap / Math.sqrt(d2) - 1) / gap;
      x += dx * strength; y += dy * strength * 2;
    } else if (a.kind === b.kind && d2 < 20000 && !reacting) {
      x += b.vx * .008 - dx * .002;
      y += b.vy * .008 - dy * .003;
    }
  }
  if (prey) {
    if (touches(a,prey)) {
      refill(world,prey);
      a.rest=4+world.random()*3;
    } else {
      x=(prey.x-a.x)/Math.sqrt(range);
      y=(prey.y-a.y)/Math.sqrt(range);
      speed=126;
    }
  }
  if (a.y < r + 50) y = .65;
  if (a.y > HEIGHT - r - 50) y = -.65;
  const norm = Math.max(.6, Math.hypot(x, y));
  cruise(a, x / norm, y / norm, speed, .081);
}

function touches(a, b) {
  // Elliptic hitbox centred just forward of the gills, excluding the tail.
  const facing = a.face || Math.sign(a.vx);
  const x = (a.x + facing * a.length * .15 - b.x) / (.33 * a.length + .32 * b.length);
  const y = (a.y - b.y) / (.21 * a.length + .18 * b.length);
  return x*x + y*y < 1;
}

function eat(p, victim) {
  p.combo = p.streak ? Math.min(5, p.combo + 1) : 1;
  p.streak = 3;
  p.eaten++;
  p.score += Math.round(victim.length / 5) * p.combo;
  p.length = Math.min(MAX, p.length + Math.max(4, Math.round(victim.length * .13)));
}

export function tick(world) {
  const p = world.player;
  if (!p.alive) return;
  world.age += STEP;
  swim(p);
  for (const a of world.fish) steer(world, a, p.active);
  if (!p.active) return;
  for (const a of world.fish) {
    if (canEat(p.length, a.length) && touches(p, a)) {
      eat(p, a);
      refill(world, a);
    } else if (!p.guard && canEat(a.length, p.length) && touches(a, p)) {
      p.alive = false;
      p.killer = SPECIES[a.kind];
      p.vx = p.vy = 0;
      break;
    }
  }
}

export function snapshot(world) {
  return {
    me: { ...world.player },
    fish: world.fish.map(a => [a.x, a.y, a.vx, a.vy, a.length, a.kind]),
  };
}
