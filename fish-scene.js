const TAU = Math.PI * 2;

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const mix = (first, next, weight) => first + (next - first) * weight;

function linear(ctx, x0, y0, x1, y1, ...stops) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([position, color]) => gradient.addColorStop(position, color));
  return gradient;
}

function glow(ctx, x, y, size, color, edge = 'transparent') {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, edge);
  disk(ctx, x, y, size, size, gradient);
}

function shape(ctx, outline, fill, stroke, width = 1) {
  const path = new Path2D(outline);
  ctx.fillStyle = fill;
  ctx.fill(path);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
  return path;
}

function line(ctx, outline, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(outline));
}

function disk(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function eye(ctx, x, y, size, iris, openness = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (openness < .18) {
    line(ctx, `M${-size * .68} 1Q0 ${-size * .81} ${size * .68} 1`, '#26304a', size * .17);
    ctx.restore();
    return;
  }
  ctx.scale(1, openness);
  disk(ctx, 0, 0, size * 1.03, size * 1.13, '#25253e', -.13);
  disk(ctx, -.55, -1.2, size * .91, size, '#fff9ea', -.13);
  disk(ctx, size * .10, size * .06, size * .76, size * .92, linear(ctx, 0, -size, 0, size,
    [0, '#222641'], [.33, '#22314e'], [.7, '#3b4a70'], [1, iris]), -.13);
  disk(ctx, size * .13, -size * .02, size * .54, size * .67, '#182038', -.13);
  disk(ctx, -size * .16, -size * .37, size * .30, size * .25, '#fffefd', -.36);
  disk(ctx, size * .43, size * .33, size * .137, size * .15, '#edfaff', -.25);
  disk(ctx, size * .29, size * .55, size * .066, size * .069, '#bedcf3');
  ctx.restore();
}

function cheek(ctx, x, y, size, color = 'rgba(247,122,148,.73)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, .66);
  glow(ctx, 0, 0, size, color);
  disk(ctx, -size * .23, -size * .13, size * .105, size * .09, 'rgba(255,236,215,.61)', -.28);
  disk(ctx, size * .06, -size * .24, size * .07, size * .07, 'rgba(255,236,215,.61)');
  ctx.restore();
}

function smile(ctx, x, y, size, happy, color = '#603544') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.lineCap = 'round';
  if (happy) {
    shape(ctx, 'M-5-1Q0 2 5-1Q5.4 5 1 5.4Q-3.8 5.3-5-1Z', color, color, 1.25);
    disk(ctx, 1, 3.5, 2.3, 1.2, '#f996a1');
  } else {
    line(ctx, 'M-5-1Q.4 5 5-1', color, 2.2);
  }
  ctx.restore();
}

function flecks(ctx, x, y, size, color, count) {
  for (let index = 0; index < count; index += 1) {
    const col = index % 5;
    const row = Math.floor(index / 5);
    disk(ctx, x + col * 5 + (row % 2) * 2, y + row * 4 + col * 1.3,
      size * (1 - col * .09), size * .64, color, -.2);
  }
}

function clown(ctx, phase, openness, happy) {
  const body = 'M-60-2C-45-17-37-39-9-46C14-53 46-46 61-28C72-15 74 8 65 24C53 47 27 52 6 48C-26 46-45 25-60 9Z';
  const tail = 'M-55 2C-70-6-79-25-94-25C-107-26-105-10-99-1C-94 6-109 21-98 28C-88 36-68 18-55 8Z';
  ctx.save();
  ctx.translate(-61, 3);
  ctx.scale(.85 + Math.sin(phase) * .15, 1);
  ctx.translate(61, -3);
  shape(ctx, tail, linear(ctx, -100, -21, -70, 24, [0, '#efb84f'], [.25, '#ffe384'],
    [.66, '#f2ba48'], [1, '#b87434']), '#996031', 2);
  line(ctx, 'M-99-20Q-94-4-99 23M-92-17Q-85-1-92 20M-84-12Q-77 1-84 15', 'rgba(255,237,161,.7)', 1.3);
  ctx.restore();
  shape(ctx, 'M-37-27C-33-41-23-55-5-56C10-60 28-53 26-38L1-29Z',
    linear(ctx, 5, -56, 1, -27, [0, '#ffbe6a'], [.27, '#9c5145'], [1, '#432838']), '#5b3440', 2);
  shape(ctx, 'M-14 32Q-3 58 20 56Q37 49 38 35Z',
    linear(ctx, 9, 34, 9, 57, [0, '#dd8648'], [1, '#894745']), '#603b42', 1.6);
  const bodyPath = shape(ctx, body, linear(ctx, -19, -51, 14, 52, [0, '#efaa63'], [.24, '#98543f'],
    [.5, '#59313f'], [.75, '#a45044'], [1, '#e39050']), '#4d323b', 2.6);
  ctx.save();
  ctx.clip(bodyPath);
  glow(ctx, 60, 8, 52, 'rgba(255,173,87,.91)');
  const band = linear(ctx, 0, -48, 0, 49, [0, '#ffffee'], [.49, '#fff7ea'], [1, '#d2b6c9']);
  shape(ctx, 'M-64-29Q-54-11-54 1Q-54 17-45 24L-61 32Q-67 9-66-12Z', band, '#4b333b', 2.2);
  shape(ctx, 'M-29-54Q-19-37-13-16Q-9-7-3 1Q1 11 1 21Q2 38 13 52L-8 55Q-24 40-26 24Q-25 13-34 2Q-43-18-49-45Z',
    band, '#4b333b', 2.6);
  shape(ctx, 'M30-57Q36-37 32-17Q29-4 24 5Q19 13 27 29Q31 41 42 52L18 53Q9 43 5 25Q3 14 9 6Q21-20 9-49Z',
    band, '#4b333b', 2.6);
  line(ctx, 'M-35-24Q-14-48 22-42Q37-41 48-35', 'rgba(255,226,174,.67)', 2.5);
  flecks(ctx, 35, 23, 1.4, 'rgba(255,226,175,.62)', 7);
  ctx.restore();
  ctx.save();
  ctx.translate(12, 10);
  ctx.rotate(Math.sin(phase + .8) * .18);
  shape(ctx, 'M2-5Q-12-8-25 8Q-34 25-18 25Q-1 24 7 10Q9-1 2-5Z',
    linear(ctx, 4, -10, -30, 23, [0, '#ffcb70'], [.55, '#d98843'], [1, '#a85837']), '#7e493a', 1.4);
  line(ctx, 'M-2 4Q-12 5-22 18M2 6Q-7 13-19 20', 'rgba(255,218,161,.59)');
  ctx.restore();
  cheek(ctx, 41, 19, 15);
  eye(ctx, 44, -10, 16.3, '#f2ab6c', openness);
  smile(ctx, 61, 13, 1, happy);
}

function tang(ctx, phase, openness, happy) {
  const tail = 'M-62 0Q-80-11-101-23Q-112-31-111-20Q-107 1-112 23Q-115 33-104 29Q-82 16-62 6Z';
  const body = 'M-65 0C-54-12-45-32-22-45C7-59 42-46 59-28C72-14 78-2 77 9Q76 22 64 28C47 42 23 51 0 49C-30 46-46 29-57 17Q-64 10-65 4Z';
  ctx.save();
  ctx.translate(-75, 3);
  ctx.scale(.86 + Math.sin(phase) * .14, 1);
  ctx.translate(75, -3);
  shape(ctx, tail, linear(ctx, -114, -30, -83, 26, [0, '#fff2a0'], [.27, '#ffe167'],
    [.65, '#f6bb3f'], [1, '#d57a35']), '#292d45', 2);
  line(ctx, 'M-111-24Q-93-3-75 4M-113-14Q-97-1-75 4M-114 11Q-95 6-75 4M-113 24Q-93 10-75 4',
    'rgba(185,127,56,.47)');
  ctx.restore();
  shape(ctx, 'M-62 0Q-54-24-30-46Q7-72 42-43Q55-36 49-26Q36-35 25-20Z',
    linear(ctx, -14, -56, -14, -12, [0, '#6edbff'], [.26, '#6795ff'], [1, '#3152a0']), '#303c8a', 2.3);
  shape(ctx, 'M-55 18Q-44 51-10 58Q18 61 43 41L5 30Z',
    linear(ctx, 2, 22, 1, 57, [0, '#58b8ff'], [.65, '#7f7de5'], [1, '#4544a0']), '#3c469f', 1.8);
  const bodyPath = shape(ctx, body, linear(ctx, 0, -50, 11, 49, [0, '#b1f9ff'], [.21, '#65d9fd'], [.50, '#428cf0'],
    [.75, '#5266e2'], [1, '#5654bd']), '#303e90', 2.5);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-78 4Q-55 1-38-16Q-16-38 12-31Q37-29 41-16Q43-9 29-12Q-9-21-22-1Q-37 16-50 19Z',
    linear(ctx, -23, -35, -28, 22, [0, '#2b377a'], [1, '#20244c']));
  shape(ctx, 'M-28 24Q-12 24 4 15Q27 3 42 13Q57 23 61 19L48 35Q28 36 15 29Q2 29-13 38Z',
    linear(ctx, -4, 18, 35, 40, [0, '#293f96'], [1, '#523aa6']));
  line(ctx, 'M-35-30Q2-55 33-35', 'rgba(224,255,255,.75)', 2.8);
  glow(ctx, 51, 11, 31, 'rgba(100,229,255,.63)');
  flecks(ctx, 35, 20, 1.2, 'rgba(191,247,255,.56)', 8);
  ctx.restore();
  ctx.save();
  ctx.translate(24, 1);
  ctx.rotate(Math.sin(phase + 1) * .21);
  shape(ctx, 'M6-6Q-5-10-23 7Q-27 14-19 17Q-6 18 5 8Q9 2 6-6Z',
    linear(ctx, 4, -11, -21, 17, [0, '#91efff'], [.48, '#54a9e6'], [1, '#475cd4']), 'rgba(38,73,151,.56)', 1.3);
  line(ctx, 'M2-1Q-9 2-19 11M4 2Q-6 9-17 14', 'rgba(142,222,255,.70)', 1);
  ctx.restore();
  cheek(ctx, 48, 16, 15, 'rgba(250,160,216,.69)');
  eye(ctx, 49, -11, 16, '#63d4ef', openness);
  smile(ctx, 68, 14, .94, happy, '#334080');
}

function damselfish(ctx, phase, openness, happy) {
  const white = linear(ctx, -20, -52, 21, 53, [0, '#fffef2'], [.33, '#f0f6e9'], [.68, '#becfda'], [1, '#95a8bf']);
  const black = linear(ctx, -23, -48, 14, 52, [0, '#4b5b6f'], [.31, '#222d42'], [.63, '#171e2f'], [1, '#314158']);
  ctx.save();
  ctx.translate(-49, 2);
  ctx.scale(.86 + Math.sin(phase) * .14, 1);
  ctx.translate(49, -2);
  shape(ctx, 'M-41-3Q-63-15-78-24Q-92-31-89-18Q-86-10-75 0Q-72 4-79 10Q-95 29-86 33Q-76 37-58 20L-42 8Z',
    white, '#97b5c8', 1.65);
  line(ctx, 'M-87-22Q-72-5-51 2M-89 26Q-69 12-52 6', '#c1dce4', 1.3);
  ctx.restore();
  shape(ctx, 'M-43-14Q-42-35-26-45Q-18-56-9-53Q2-60 12-55Q27-56 33-42Q40-34 31-27L21-19Z',
    black, '#5e7288', 1.55);
  shape(ctx, 'M-40 14Q-40 40-20 50Q-2 59 12 42L18 29Z', black, '#536578', 1.4);
  const bodyPath = shape(ctx, 'M-50 3Q-49-10-39-27C-28-48-7-51 17-49Q42-48 56-29Q67-16 68 3C69 21 55 37 31 45C10 54-17 49-34 34Q-47 21-50 4Z',
    white, '#536c80', 2.5);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-48-52Q-38-34-35-13Q-31 3-34 14Q-34 32-16 54L-42 54L-65 13Z', black);
  shape(ctx, 'M-21-58Q3-50 8-26Q10-13 7 2Q3 23 19 54L-6 57Q-18 43-22 21Q-25 4-21-11Q-18-29-36-51Z', black);
  shape(ctx, 'M43-55Q33-39 36-24Q34-12 28 3Q24 16 28 30Q32 45 42 53L61 46Q49 31 53 17Q60 2 57-12L65-42Z', black);
  line(ctx, 'M-37-27Q-10-51 24-43', 'rgba(250,255,254,.72)', 2.4);
  flecks(ctx, 7, -2, 1.1, 'rgba(253,255,254,.5)', 11);
  ctx.restore();
  ctx.save();
  ctx.translate(12, 10);
  ctx.rotate(Math.sin(phase + .8) * .15);
  shape(ctx, 'M5-5Q-9-7-21 4Q-29 18-17 20Q-3 18 6 7Q10-1 5-5Z',
    linear(ctx, 3, -11, -19, 20, [0, 'rgba(238,247,244,.9)'], [1, 'rgba(117,147,173,.84)']), 'rgba(118,146,170,.78)', 1.1);
  line(ctx, 'M2-1Q-11 4-20 13', 'rgba(232,248,252,.62)', 1.1);
  ctx.restore();
  cheek(ctx, 41, 17, 14, 'rgba(255,154,183,.83)');
  eye(ctx, 44, -10, 15.7, '#8acacf', openness);
  smile(ctx, 58, 16, .94, happy, '#465968');
}

function flyingFish(ctx, phase, openness, happy) {
  ctx.save();
  ctx.translate(-68, 4);
  ctx.scale(.88 + Math.sin(phase) * .13, 1);
  ctx.translate(68, -4);
  shape(ctx, 'M-63 0Q-83-11-101-23Q-112-30-107-17L-91 4Q-98 16-114 40Q-121 53-113 50Q-89 36-63 9Z',
    linear(ctx, -104, -26, -91, 49, [0, '#617999'], [.31, '#91c1d2'], [.55, '#42648b'], [1, '#6aa4b5']),
    '#6291a9', 1.45);
  line(ctx, 'M-103-20Q-90-4-72 4M-110 38Q-91 18-72 6', 'rgba(187,234,227,.54)', 1.3);
  ctx.restore();

  shape(ctx, 'M-42-5Q-54-23-49-32Q-31-28-18-11Z',
    linear(ctx, -52, -32, -31, -9, [0, '#8ea4ae'], [1, '#3d6390']), '#8ab4c9', 1.1);
  shape(ctx, 'M1 4Q-32 14-46 38Q-31 44-12 35Q1 30 16 15Z',
    linear(ctx, -35, 37, 10, 8, [0, '#dee8c5'], [.57, '#a5cba8'], [1, '#536f7c']), '#c1d5ac', 1.25);

  const body = 'M-72 1Q-53-7-29-13Q-2-31 30-34Q58-37 71-18Q83-5 77 11Q72 26 51 32Q29 37-2 29Q-29 25-52 16Q-66 10-72 8Z';
  const bodyPath = shape(ctx, body, linear(ctx, 2, -34, 3, 34, [0, '#3a6090'], [.29, '#608eb9'], [.49, '#a6d7e0'],
    [.68, '#d4efea'], [1, '#edf2cd']), '#557997', 2.2);
  ctx.save();
  ctx.clip(bodyPath);
  line(ctx, 'M-54-1Q-9-30 29-27Q44-27 53-23', 'rgba(243,255,248,.77)', 2.35);
  for (let index = 0; index < 5; index += 1) {
    flecks(ctx, -39 + index * 15, -3 + (index % 2 === 0 ? 2 : 0), .91, 'rgba(241,253,235,.58)', 8);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(27, 6);
  ctx.rotate(Math.sin(phase + .9) * .11);
  const wing = 'M2-4Q-26-25-56-32Q-77-39-93-28Q-103-22-93-15Q-80-8-86 0Q-88 8-77 17Q-72 22-76 25Q-79 36-61 36Q-44 33-30 23Q-18 14 0 10Q11 5 2-4Z';
  const wingPath = shape(ctx, wing, linear(ctx, -83, -33, -15, 26, [0, '#dfebaa'], [.34, '#b9d391'],
    [.62, '#8caa80'], [1, '#476a69']), '#b6cea0', 1.4);
  ctx.save();
  ctx.clip(wingPath);
  for (let index = 0; index < 7; index += 1) {
    const y = 9 * index - 26;
    line(ctx, `M2 3Q-44 ${y * .47 - 3} -94 ${y}`, 'rgba(241,242,181,.51)', .98);
    for (let col = 0; col < 7; col += 1) {
      const x = -90 + col * 11.2;
      const dotY = y * (1 - col * .12) + (col % 2) * 2;
      disk(ctx, x, dotY, 2.55 - col * .19, 1.55, 'rgba(103,65,64,.73)', .24);
      disk(ctx, x + .65, dotY + .7, 1, .52, 'rgba(167,107,71,.58)', .24);
    }
  }
  ctx.restore();
  line(ctx, 'M0-1Q-35-24-68-30', '#e2eea9', 1.4);
  ctx.restore();

  cheek(ctx, 50, 18, 13, 'rgba(252,149,182,.68)');
  eye(ctx, 56, -9, 14.6, '#8be5d1', openness);
  smile(ctx, 70, 12, .92, happy, '#42676d');
}

function emperor(ctx, phase, openness, happy) {
  ctx.save();
  ctx.translate(-56, 2);
  ctx.scale(.9 + Math.sin(phase) * .12, 1);
  ctx.translate(56, -2);
  shape(ctx, 'M-46-7Q-64-22-81-24Q-93-26-90-14Q-86 1-91 12Q-96 25-82 27Q-65 24-46 8Z',
    linear(ctx, -86, -23, -57, 22, [0, '#fff09a'], [.29, '#ffd365'], [.65, '#ebb148'], [1, '#bc793c']),
    '#d9ab53', 1.5);
  line(ctx, 'M-86-17Q-64-10-50-3M-89-5Q-63-4-49 1M-86 15Q-66 8-50 5', 'rgba(255,245,172,.63)', 1.3);
  ctx.restore();
  shape(ctx, 'M-63-8Q-71-32-51-42Q-26-55 12-51Q37-46 44-32L23-21Z',
    linear(ctx, -22, -52, 17, -25, [0, '#f8e489'], [.19, '#7ac3ef'], [.58, '#3f73b1'], [1, '#345694']),
    '#78b7df', 1.45);
  shape(ctx, 'M-62 11Q-61 38-41 46Q-9 57 22 41L41 23Z',
    linear(ctx, -12, 20, -8, 51, [0, '#294170'], [.54, '#537bba'], [1, '#76d2ee']), '#668fbd', 1.4);
  const bodyPath = shape(ctx, 'M-60 0Q-60-19-46-34Q-28-48-4-47Q26-49 47-34Q67-20 72-3Q80 9 70 24Q60 38 29 46Q-3 56-26 44Q-52 35-60 8Z',
    linear(ctx, -10, -47, 8, 51, [0, '#97d7ff'], [.34, '#5fa6dc'], [.58, '#4a86c5'], [1, '#3d54a1']),
    '#2e5b92', 2.35);
  ctx.save();
  ctx.clip(bodyPath);
  for (let index = 0; index < 9; index += 1) {
    const y = index * 9.1 - 39;
    line(ctx, `M-68 ${y + 5}Q-24 ${y - 5} 17 ${y}Q32 ${y + 1} 47 ${y + 4}`,
      index < 5 ? '#ffe38a' : '#edc56e', 2.55);
  }
  shape(ctx, 'M47-39Q52-32 61-26L81-9L77 27Q63 32 47 38Q44 28 46 15Q53-2 45-22Z',
    linear(ctx, 67, -30, 46, 32, [0, '#d1f0e8'], [.49, '#b8e9e6'], [.78, '#70bad7'], [1, '#6091b9']));
  shape(ctx, 'M34-49Q43-39 46-25Q47-14 46-6Q44 3 48 12Q51 20 43 38L26 43Q35 26 29 16Q24 7 28-3Q31-13 30-20Q27-34 19-47Z',
    linear(ctx, 34, -33, 40, 32, [0, '#334775'], [.38, '#172638'], [.79, '#1d2e4c'], [1, '#304a62']),
    '#70c0e6', 1.25);
  line(ctx, 'M-47-31Q-16-51 17-40M58-25Q65-20 67-14', 'rgba(215,255,255,.74)', 2.3);
  ctx.restore();
  ctx.save();
  ctx.translate(24, 13);
  ctx.rotate(Math.sin(phase + 1) * .13);
  shape(ctx, 'M5-5Q-5-10-19 3Q-29 16-15 17Q-4 16 6 6Q10-1 5-5Z',
    linear(ctx, 6, -8, -20, 16, [0, '#8dd4e8'], [.38, '#4789ae'], [1, '#385b92']), '#7fb1cd', 1.1);
  line(ctx, 'M2 1Q-11 4-18 12', 'rgba(176,230,237,.55)', 1);
  ctx.restore();
  cheek(ctx, 51, 18, 13.5, 'rgba(255,159,180,.81)');
  eye(ctx, 44, -11, 15.8, '#80cde3', openness);
  smile(ctx, 66, 14, .94, happy, '#485d86');
}

function seahorse(ctx, phase, openness, happy) {
  const tail = `M-9 22Q4 48-11 62Q-28 76-42 61Q-53 47-41 39Q-30 33-24 ${43 + Math.sin(phase) * 3}Q-33 40-36 46Q-41 55-29 56Q-18 55-17 42Q-14 33-22 23Z`;
  const gold = linear(ctx, -40, 6, 33, 40, [0, '#fce495'], [.35, '#f4af54'],
    [.66, '#ca794b'], [1, '#a5505b']);
  shape(ctx, tail, gold, '#c88458', 1.45);
  line(ctx, 'M-14 36Q-8 36-5 31M-15 43Q-9 44-5 39M-19 50Q-13 53-9 47M-26 54Q-22 61-18 61M-35 51Q-35 58-32 62',
    'rgba(255,233,168,.69)', 1.2);
  ctx.save();
  ctx.translate(-20, 8);
  ctx.rotate(Math.sin(phase * 1.3) * .18);
  shape(ctx, 'M0-14Q-23-18-26-5Q-32 6-10 11L2 6Z',
    linear(ctx, -25, -15, 1, 11, [0, '#fff2b3'], [.43, '#edb180'], [1, '#bf715c']), '#f9d99c', 1.2);
  line(ctx, 'M-25-6L-5-5M-26-2L-5 0M-24 3L-6 4', '#ffdf9d', 1);
  ctx.restore();
  shape(ctx, 'M-28 8Q-28-6-19-16Q-10-26-12-37Q-14-52 4-59Q26-66 39-48Q45-38 53-37Q64-34 59-25Q53-17 44-21Q34-27 31-26Q23-22 26-1Q31 15 22 26Q10 40-5 35Q-24 32-28 8Z',
    linear(ctx, -21, -45, 28, 37, [0, '#fff0ac'], [.44, '#ffcb7e'], [.73, '#eb9673'], [1, '#cc6f72']),
    '#b97a5b', 2.15);
  shape(ctx, 'M-20 0Q-13-16-5-19Q-16-41 0-53Q6-57 11-51Q3-42 7-29Q9-16 13-7Q20 7 14 20Q6 34-5 31Q-18 24-20 0Z',
    linear(ctx, -5, -18, 2, 29, [0, '#ffd07b'], [.43, '#ffe4a4'], [1, '#de956f']), 'rgba(172,112,79,.36)', 1);
  shape(ctx, 'M-7-51Q-15-61-8-63Q-1-65 4-58Q6-70 12-68Q17-69 20-62Q24-67 29-63Q34-59 32-53Z',
    linear(ctx, 1, -64, 20, -48, [0, '#ffe3a8'], [1, '#df876a']), '#d09070', 1.1);
  line(ctx, 'M-17-3Q-5 4 13-2M-18 4Q-5 11 14 6M-16 11Q-4 18 14 14M-14 18Q-3 25 10 22M-10 24Q-3 28 3 27',
    'rgba(164,101,70,.48)', 1.2);
  for (const [x, y, size] of [[-9, -17, 3.55], [-18, -4, 3.3], [-18, 11, 3.15]]) {
    disk(ctx, x, y, size + .9, size * .72 + .7, 'rgba(255,205,137,.53)', .27);
    disk(ctx, x, y, size, size * .7, '#52343c', .27);
  }
  line(ctx, 'M1-53Q12-59 24-54', 'rgba(255,249,203,.79)', 2.15);
  flecks(ctx, -11, -36, 1.06, 'rgba(255,245,195,.63)', 8);
  cheek(ctx, 24, -20, 13.2, 'rgba(248,120,157,.78)');
  eye(ctx, 22, -39, 13.8, '#ffc06d', openness);
  smile(ctx, 50, -26, .73, happy, '#8e4f55');
}

function ray(ctx, phase, openness, happy) {
  const swim = Math.sin(phase * .77);
  const tail = `M-28 8Q-49 26-72 ${31 + swim * 6}Q-99 39-126 25Q-146 13-159 ${19 + swim * 5}`;
  line(ctx, tail, '#172c47', 3.9);
  line(ctx, tail, '#779fae', 1.6);
  const outline = `M-54 6Q-31-10-21-18Q-9-27 5 ${-42 - swim * 5}Q17-62 26 ${-65 - swim * 8}Q33-66 39-50Q46-35 58-29Q73-22 85-11Q99 3 85 17Q77 28 64 26Q55 30 51 38Q42 52 30 ${57 + swim * 6}Q20 69 13 66Q7 63 2 46Q-11 29-24 21Q-43 17-54 10Z`;
  const top = linear(ctx, 39, -64, 8, 64, [0, '#7793ac'], [.21, '#517c90'], [.44, '#304660'],
    [.75, '#396e7e'], [1, '#76a0ab']);
  const rayPath = shape(ctx, outline, top, '#91bec0', 2.1);
  ctx.save();
  ctx.clip(rayPath);
  glow(ctx, 18, -24, 43, 'rgba(127,212,221,.32)');
  shape(ctx, 'M-45 4Q-2-18 30-24Q54-29 69-19Q83-13 88 2Q91 13 77 21Q62 27 49 19Q24 22 1 19Q-27 15-45 9Z',
    linear(ctx, 14, -28, 65, 27, [0, '#668aa3'], [.57, '#416582'], [1, '#8bb4ba']));
  line(ctx, 'M-30 2Q-1-4 23-11Q43-18 62-16', 'rgba(184,233,241,.51)', 1.9);
  for (let index = 0; index < 41; index += 1) {
    const angle = index * 2.4;
    const radius = 9 + (index * 5 % 51);
    const x = 16 + Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius * 1.25;
    const size = 1.55 + index % 4 * .32;
    disk(ctx, x, y, size, size * .75, index % 4 ? '#bedadc' : '#eeede0', -.21);
    if (index % 3 === 0) disk(ctx, x, y, size * .46, size * .32, '#42657b', -.21);
  }
  ctx.restore();
  cheek(ctx, 48, 17, 12.5, 'rgba(255,150,189,.7)');
  cheek(ctx, 73, -10, 9, 'rgba(255,150,189,.62)');
  eye(ctx, 53, -16, 8.4, '#92e6e4', openness);
  eye(ctx, 65, 8, 12.8, '#92e6e4', openness);
  ctx.save();
  ctx.translate(83, 6);
  ctx.rotate(1.02);
  smile(ctx, 0, 0, .83, happy, '#334465');
  ctx.restore();
}

function lionfish(ctx, phase, openness, happy) {
  const sway = Math.sin(phase) * .1;
  const finFill = linear(ctx, -32, -58, 15, 52, [0, '#ffe2b0'], [.37, '#d1907c'], [.6, '#ad624f'], [1, '#854a48']);
  ctx.save();
  ctx.translate(-31, 0);
  ctx.rotate(sway);
  ctx.translate(31, 0);
  shape(ctx, 'M-27-4Q-57-31-98-23Q-111-12-99 0Q-105 13-97 24Q-55 23-27 6Z',
    finFill, '#e5ab97', 1.25);
  line(ctx, 'M-100-22Q-79-6-40 1M-105-13Q-79 0-40 2M-104 6Q-74 10-41 4M-99 20Q-69 18-46 7',
    '#f0c2a3', 1.4);
  const tailSpots = [
    [-97, -14, 2], [-93, 1, 2.6], [-94, 15, 1.95], [-84, -17, 2.25], [-83, -4, 2.4], [-82, 9, 2.2],
    [-82, 17, 2], [-74, -12, 1.9], [-73, 1, 2.2], [-70, 12, 1.9], [-62, -8, 1.6], [-61, 5, 1.8],
  ];
  for (const [x, y, size] of tailSpots) {
    disk(ctx, x, y, size, size * .72, '#805057', -.31);
  }
  ctx.restore();
  shape(ctx, 'M-44-7L-65-29Q-69-34-64-32L-44-24L-58-51Q-62-58-55-54L-34-38L-38-64Q-41-72-34-66L-19-50L-18-69Q-18-77-12-70L-7-56L2-68Q7-75 9-66L13-52L21-57Q25-64 27-56L28-34L41-42Q47-46 46-39L42-15Z',
    finFill, '#e1a2a2', 1.55);
  line(ctx, 'M-59-55L-31-18M-39-68L-19-22M-17-73L-8-21M5-70L7-23M24-60L23-22M45-43L34-18',
    'rgba(255,230,184,.75)', 1.64);
  const bodyPath = shape(ctx, 'M-46 3Q-42-15-15-26Q10-42 33-36Q57-34 68-17Q79-7 77 8Q76 24 58 33Q34 47 10 37Q-18 31-46 10Z',
    linear(ctx, 13, -36, 13, 41, [0, '#fff5d6'], [.37, '#f2c8a9'], [.7, '#d49b8a'], [1, '#b57378']),
    '#8d4c55', 2.3);
  ctx.save();
  ctx.clip(bodyPath);
  for (let index = 0; index < 10; index += 1) {
    const x = index * 12 - 48;
    line(ctx, `M${x + 13}-47Q${x + 19}-26 ${x + 5}-9Q${x}-1 ${x + 5} 11Q${x + 13} 25 ${x + 7} 46`, '#a85049', 5.8);
    line(ctx, `M${x + 9}-45Q${x + 15}-24 ${x + 1}-8Q${x - 4}-1 ${x + 1} 11Q${x + 8} 25 ${x + 4} 46`, 'rgba(255,217,171,.64)', 1.25);
  }
  ctx.restore();
  ctx.save();
  ctx.translate(20, 4);
  ctx.rotate(sway * 2);
  shape(ctx, 'M5-6Q-19-5-37 13L-56 19L-44 24L-61 36L-43 35L-52 50L-35 46L-42 60L-22 50L-18 64L-8 53L0 60Q17 40 11 10Z',
    linear(ctx, -55, 20, 10, 16, [0, '#f2cfb0'], [.31, '#cc937d'], [.62, '#a55e53'], [1, '#764055']),
    '#e2a998', 1.3);
  line(ctx, 'M7-2L-53 20M8 1L-59 36M9 4L-51 50M10 8L-41 59M10 12L-18 62M10 17L0 58',
    'rgba(255,207,185,.73)', 1.25);
  line(ctx, 'M-41 22Q-26 38-24 51M-29 16Q-16 34-10 51M-16 11Q-8 26 1 51', 'rgba(117,53,96,.68)', 3.1);
  ctx.restore();
  cheek(ctx, 47, 19, 14);
  eye(ctx, 48, -11, 15, '#f5ad79', openness);
  smile(ctx, 68, 13, .94, happy, '#713e4b');
  line(ctx, 'M61-24Q63-30 66-34M55-28Q54-34 57-38', '#c58d81', 1.8);
}

const artwork = {
  clown: { paint: clown, width: 180, height: 121, x: 16, y: 1, tint: '#ffa477', size: 1.12 },
  jelly: { paint: damselfish, width: 159, height: 115, x: 13, y: 1, tint: '#d8f4ee', size: 1.03, finSpeed: 5.3 },
  tang: { paint: tang, width: 192, height: 124, x: 17, y: -1, tint: '#5ba7ff', size: 1.03 },
  betta: { paint: flyingFish, width: 203, height: 111, x: 19, y: -7, tint: '#d7eaa9', size: .98, finSpeed: 5.6 },
  angel: { paint: emperor, width: 175, height: 114, x: 9, y: 0, tint: '#ffe29b', size: 1 },
  seahorse: { paint: seahorse, width: 112, height: 143, x: -5, y: 0, tint: '#ffd896', size: 1.02, finSpeed: 5.8 },
  ray: { paint: ray, width: 257, height: 151, x: 32, y: 0, tint: '#c6eeed', size: .96, finSpeed: 2.35 },
  lionfish: { paint: lionfish, width: 189, height: 148, x: 15, y: 3, tint: '#e9a3a8', size: 1.02 },
};

export function drawPortrait(canvas, speciesId) {
  const ctx = canvas.getContext('2d');
  const art = artwork[speciesId];
  if (!ctx || !art) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  const scale = Math.min(canvas.width / (art.width + 24), canvas.height / (art.height + 30));
  ctx.scale(scale, scale);
  ctx.translate(art.x, art.y);
  art.paint(ctx, 1, 1, false);
  ctx.restore();
}

const decorations = {
  driftwood(ctx, phase) {
    shape(ctx, 'M-54-1Q-48-10-39-12Q-24-18-15-30L-8-53Q-4-61 1-52L-1-27Q11-22 27-26Q37-29 46-43Q52-48 57-42Q57-30 48-23Q41-14 25-8Q15-4 5 2Z',
      linear(ctx, -32, -46, 17, 3, [0, '#a47771'], [.36, '#815961'], [.72, '#5f4659'], [1, '#4c384b']), '#967079', 1.3);
    line(ctx, 'M-45-4Q-19-10-10-29L-3-48M-30-4Q-15-10-9-19Q14-14 28-20Q43-25 49-41M8-5Q24-6 41-19',
      'rgba(222,171,141,.53)', 1.7);
    for (const [x, y, spread] of [[-36, -9, 1], [9, -16, .82], [41, -13, .67]]) {
      const tip = -y * .65 + 12 + Math.sin(phase + x) * 2;
      line(ctx, `M${x} ${y}Q${x - 3} ${y - 8} ${x - 8 * spread} ${y - tip}M${x - 1} ${y - 4}Q${x + 5} ${y - 7} ${x + 6 * spread} ${y - tip * .77}`,
        '#b76792', 3.6);
      disk(ctx, x - 8 * spread, y - tip, 3.2, 3.2, '#e6a4bf');
      disk(ctx, x + 6 * spread, y - tip * .77, 2.9, 2.9, '#dc87ac');
    }
  },
  lantern(ctx, phase) {
    glow(ctx, 0, -30, 78, 'rgba(255,185,98,.22)');
    shape(ctx, 'M-29-3Q-30-11-20-15L-17-52Q-26-54-20-61L-5-68L5-68L19-61Q26-54 17-52L20-15Q30-12 29-3Z',
      linear(ctx, -28, -67, 26, -1, [0, '#a26750'], [.4, '#e5ac6f'], [.75, '#6f4952'], [1, '#3b3a56']),
      '#e4b483', 1.3);
    shape(ctx, 'M-13-51L12-51L15-16L-16-16Z',
      linear(ctx, -14, -50, 13, -16, [0, '#ffc56f'], [.5, '#ffecad'], [1, '#eda15f']));
    line(ctx, 'M-9-50L-11-16M9-50L11-16M0-51L0-15M-27-8L27-8M-19-57L19-57', '#a56952', 2);
    disk(ctx, 0, -32, 5 + Math.sin(phase) * 1.1, 7, 'rgba(255,251,194,.77)');
    line(ctx, 'M-6-67Q-9-79 0-80Q10-80 6-67', '#e3a871', 3);
  },
  geode(ctx, phase) {
    glow(ctx, 0, -33, 74, `rgba(166,126,247,${.22 + Math.sin(phase) * .02})`);
    shape(ctx, 'M-48-2Q-55-12-39-22L-25-24L-10-34L15-27L33-26L49-5Z',
      linear(ctx, -28, -31, 14, 1, [0, '#8172a3'], [1, '#433b68']), '#9180b1', 1);
    for (const [x, y, size, tilt] of [[-25, -12, .58, -.28], [-9, -12, 1.16, -.13], [8, -9, .84, .12], [26, -8, .64, .31]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.scale(size, size);
      shape(ctx, 'M-11 0L-10-34L-1-48L7-42L10-11L3 3Z',
        linear(ctx, -9, -44, 8, 2, [0, '#e5cdff'], [.43, '#a783ef'], [1, '#7454ac']), '#ceadfb', 1);
      shape(ctx, 'M-1-45L2-26L3 3L10-11L7-42Z', 'rgba(83,54,151,.49)');
      line(ctx, 'M-9-34L2-26L8-34', 'rgba(238,205,255,.73)', 1);
      ctx.restore();
    }
  },
  garden(ctx, phase) {
    glow(ctx, 1, -20, 58, 'rgba(244,157,211,.18)');
    for (let i = 0; i < 10; i += 1) {
      const x = i * 9 - 38;
      const h = 16 + (i * 17 % 37);
      const bend = Math.sin(phase + i) * 6 + x * .4;
      line(ctx, `M${x * .63} 0Q${x * .92} ${-h * .4} ${x + bend} ${-h}`, i % 3 ? '#b24c91' : '#ad74c3', 4.1);
      line(ctx, `M${x} ${-h * .45}Q${x + bend + 6} ${-h * .57} ${x + bend + 8} ${-h * .76}`,
        i % 3 ? '#dd7ca5' : '#c998da', 2.3);
      disk(ctx, x + bend, -h, 4.5, 4.5, i % 3 ? '#ed93b9' : '#c788d9');
      disk(ctx, x + bend + 8, -h * .76, 3, 3, '#ec9abc');
    }
    shape(ctx, 'M-40 2Q-38-10-26-10Q-12-13 0-9Q25-17 30-8L41 2Z', '#715774', '#ab798c');
  },
  gate(ctx, phase) {
    glow(ctx, -1, -28, 85, 'rgba(143,216,246,.23)');
    shape(ctx, 'M-47 0L-41-18L-40-46Q-40-72 0-92Q41-73 40-46L41-18L47 0L23 0L23-44Q23-61 0-74Q-22-61-23-44L-23 0Z',
      linear(ctx, -35, -80, 41, 0, [0, '#f0d5a0'], [.38, '#b3bfd1'], [.66, '#7486a0'], [1, '#635b79']), '#b9bbcf', 1.4);
    line(ctx, 'M-36 0L-32-48Q-30-70 0-84Q32-70 32-48L36 0M-42-15L-23-15M23-15L42-15M-40-32L-23-32M23-32L40-32',
      'rgba(240,230,188,.62)', 1.2);
    const light = 6 + Math.sin(phase * 2) * 2;
    glow(ctx, 0, -52, 25, 'rgba(138,227,254,.53)');
    shape(ctx, `M0 ${-52 - light}L4-52L0 ${-52 + light}L-4-52Z`, '#d2fbff');
  },
};

export function drawDecorationPortrait(canvas, id) {
  const ctx = canvas.getContext('2d');
  const paint = decorations[id];
  if (!ctx || !paint) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const height = { driftwood: 57, lantern: 82, geode: 67, garden: 55, gate: 94 }[id];
  const scale = Math.min(canvas.width / 158, canvas.height / (Math.max(height, 70) + 34));
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2 + (height - 6) * scale / 2);
  ctx.scale(scale, scale);
  disk(ctx, 0, 1, 54, 7, 'rgba(15,19,43,.30)');
  paint(ctx, 1);
  ctx.restore();
}

const anchors = [
  [.31, .48], [.53, .31], [.70, .59], [.39, .69],
  [.72, .38], [.21, .34], [.54, .57], [.79, .49],
];

const palettes = {
  reef: { particle: '#b9f4ea', light: '#c4ffeb', bubble: 'rgba(183,247,251,.49)' },
  grotto: { particle: '#bdb9ff', light: '#ded2ff', bubble: 'rgba(181,177,250,.53)' },
  moon: { particle: '#e4d6fb', light: '#f3e1ff', bubble: 'rgba(196,215,253,.57)' },
};

const effects = {
  collect: ['#ffecaf', '#fdbb72'],
  clean: ['#e1fffb', '#65e8de'],
  reward: ['#fff3bc', '#ffc97d'],
  unlock: ['#f5e6ff', '#a2c9ff'],
  fish: ['#ffe8c5', '#ff9aab'],
  fry: ['#ffe3a8', '#ffa5be', '#cafff1'],
};

function star(ctx, x, y, radius, color, ray = 1) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius * ray);
  ctx.quadraticCurveTo(x + radius * .15, y - radius * .15, x + radius, y);
  ctx.quadraticCurveTo(x + radius * .15, y + radius * .22, x, y + radius * ray);
  ctx.quadraticCurveTo(x - radius * .15, y + radius * .22, x - radius, y);
  ctx.quadraticCurveTo(x - radius * .15, y - radius * .15, x, y - radius * ray);
  ctx.fillStyle = color;
  ctx.fill();
}

function backdropParticles() {
  return Array.from({ length: 38 }, (_, index) => ({
    x: (index * 37 % 101) / 101,
    y: (index * 43 % 113) / 113,
    size: .45 + (index * 7 % 12) / 8,
    phase: index * 2.39996,
    speed: .004 + (index % 6) * .003,
    bubble: index % 4 === 2,
  }));
}

export function createScene(canvas, { onFishClick } = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Aquarium scene requires a 2D canvas.');

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motes = backdropParticles();
  let swimmers = [];
  let palette = palettes.reef;
  let decorationId = null;
  let particles = [];
  let pellets = [];
  let meal = null;
  let hoverId = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let elapsed = 0;
  let lastTime = 0;
  let frame = 0;
  let staticTimer = 0;
  let destroyed = false;

  function updatePositions(dt) {
    const motionBlend = motion.matches ? 0 : 1 - Math.exp(-elapsed * 1.15);
    swimmers.forEach((fish, index) => {
      const swimTime = elapsed * fish.speed;
      const range = width < 600 ? .095 : .128;
      const rangeX = Math.min(range, fish.goalX - .15, .85 - fish.goalX);
      const rangeY = Math.min(.11, fish.goalY - .20, .80 - fish.goalY);
      const pathX = fish.goalX + Math.sin(swimTime + fish.phase) * rangeX * motionBlend;
      const pathY = fish.goalY + Math.sin(swimTime * .73 + fish.phase) * rangeY * motionBlend;
      const angle = index * 2.34;
      const targetX = meal ? clamp(meal.x + Math.cos(angle) * (.08 + index * .008), .15, .85) : pathX;
      const targetY = meal ? clamp(meal.y + Math.sin(angle) * .11 + .04, .19, .78) : pathY;
      const steering = motion.matches ? 1 : 1 - Math.exp(-dt * (meal ? 2.06 : .9));
      fish.x = mix(fish.x, targetX, steering);
      fish.y = mix(fish.y, targetY, steering);
      if (motion.matches) return;
      let direction = fish.direction;
      if (meal && Math.abs(meal.x - fish.x) > .025) {
        direction = Math.sign(meal.x - fish.x);
      } else if (!meal && Math.abs(targetX - fish.x) > .014) {
        direction = Math.sign(targetX - fish.x);
      }
      fish.direction = direction;
      fish.facing = mix(fish.facing, direction, 1 - Math.exp(-dt * 8));
    });
  }

  function paintAtmosphere() {
    for (const mote of motes) {
      const y = (mote.y + 10 - elapsed * mote.speed % 1) % 1 * height;
      const x = mote.x * width + Math.sin(elapsed * .31 + mote.phase) * (mote.bubble ? 8 : 18);
      const pulse = .66 + Math.sin(elapsed * .73 + mote.phase) * .30;
      if (mote.bubble) {
        const radius = mote.size * 2.65;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.strokeStyle = palette.bubble;
        ctx.lineWidth = .7;
        ctx.globalAlpha = pulse * .75;
        ctx.stroke();
        disk(ctx, x - radius * .36, y - radius * .46, radius * .25, radius * .13, palette.light, -.46);
      } else {
        ctx.globalAlpha = pulse * .49;
        disk(ctx, x, y, mote.size, mote.size, palette.particle);
      }
    }
    ctx.globalAlpha = 1;
  }

  function fishScale(fish) {
    const size = Math.pow(clamp(Math.min(width / 920, height / 580), .4, 1.36), .62);
    const ageScale = fish.item.juvenile ? .61 : 1;
    return ageScale * size * fish.art.size * (.84 + fish.y * .26) * (swimmers.length > 7 ? .87 : 1);
  }

  function paintSwimmers() {
    for (const fish of [...swimmers].sort((one, two) => one.y - two.y)) {
      const happy = Boolean(meal && Math.hypot(fish.x - meal.x, fish.y - meal.y) < .16);
      const swimBeat = elapsed * (happy ? 3.8 : 2.1) + fish.phase;
      const bounce = motion.matches ? 0 : Math.sin(swimBeat) * (happy ? .051 : .031);
      const blinkTime = (elapsed + fish.phase * 1.57) % fish.blinkPeriod;
      const blink = motion.matches || blinkTime > .20 ? 1 : 1 - Math.sin(Math.PI * blinkTime / .20);
      const openness = happy ? Math.min(blink, .61 + Math.cos(swimBeat * 1.6) * .22) : blink;
      const x = fish.x * width;
      const y = fish.y * height + bounce * 99;
      const scale = fishScale(fish);
      const facing = fish.facing;
      const phase = elapsed * (fish.art.finSpeed ?? 4.2) + fish.phase;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      if (hoverId === fish.id) {
        glow(ctx, 0, 1, fish.art.width * .64, fish.art.tint + '34');
        star(ctx, fish.art.width * .37, -fish.art.height * .38, 4.2, '#fff2cd', 1.45);
      }
      ctx.rotate(motion.matches ? 0 : Math.sin(swimBeat) * (happy ? .09 : .058));
      const squeeze = Math.max(Math.abs(facing), .16) * Math.sign(facing || 1);
      ctx.scale(squeeze * (1 + bounce), 1 - bounce);
      ctx.translate(fish.art.x, fish.art.y);
      fish.art.paint(ctx, phase, openness, happy);
      ctx.restore();
    }
  }

  function paintDecoration() {
    const paint = decorations[decorationId];
    if (!paint) return;
    ctx.save();
    const scale = clamp(width / 850, .7, 1.2);
    ctx.translate(width * .52, height * .87);
    ctx.scale(scale, scale);
    disk(ctx, 0, 1, 51, 8, 'rgba(15,19,43,.24)');
    paint(ctx, elapsed);
    ctx.restore();
  }

  function paintPellets() {
    for (const pellet of pellets) {
      const x = pellet.x * width + Math.sin(pellet.phase + elapsed) * 4;
      const y = pellet.y * height;
      ctx.globalAlpha = Math.min(pellet.life, 1);
      glow(ctx, x, y, 8, '#f9da7977');
      disk(ctx, x, y, pellet.size, pellet.size, '#d9a756');
      disk(ctx, x - pellet.size * .2, y - pellet.size * .32, pellet.size * .4, pellet.size * .34, '#fff0b1');
    }
    ctx.globalAlpha = 1;
  }

  function paintEffects() {
    for (const particle of particles) {
      ctx.globalAlpha = Math.min(particle.life, 1);
      if (particle.star) {
        star(ctx, particle.x, particle.y, particle.size, particle.color, 1.48);
      } else {
        disk(ctx, particle.x, particle.y, particle.size, particle.size, particle.color);
      }
    }
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    paintAtmosphere();
    paintDecoration();
    paintSwimmers();
    paintPellets();
    paintEffects();
  }

  function step(dt) {
    elapsed += dt;
    if (meal) {
      meal.life -= dt;
      if (meal.life <= 0) meal = null;
    }
    updatePositions(dt);
    for (const particle of particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt * 1.23;
    }
    particles = particles.filter((particle) => particle.life > 0);
    for (const pellet of pellets) {
      pellet.y += pellet.speed * dt;
      const fishReached = pellet.life < 2.55 && swimmers.some((fish) =>
        Math.hypot(fish.x - pellet.x, fish.y - pellet.y) < .044);
      pellet.life -= dt * (fishReached ? 6 : 1);
    }
    pellets = pellets.filter((pellet) => pellet.life > 0);
  }

  function loop(now) {
    frame = 0;
    if (destroyed || motion.matches) return;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, .05) : 0;
    lastTime = now;
    step(dt);
    draw();
    frame = window.requestAnimationFrame(loop);
  }

  function syncMotion() {
    window.clearTimeout(staticTimer);
    if (motion.matches) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      elapsed = 0;
      meal = null;
      pellets = [];
      particles = [];
      updatePositions(0);
      draw();
    } else if (!frame) {
      lastTime = 0;
      frame = window.requestAnimationFrame(loop);
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function floaters(kind, point, count = 24) {
    const colors = effects[kind] || effects.reward;
    for (let index = 0; index < count; index += 1) {
      const angle = Math.random() * TAU;
      const speed = 19 + Math.random() * 108;
      const spread = motion.matches ? 24 : 11;
      particles.push({
        x: point.x * width + Math.cos(angle) * Math.random() * spread,
        y: point.y * height + Math.sin(angle) * Math.random() * spread,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 27,
        size: .8 + Math.random() * (index % 4 === 1 ? 4.7 : 2.4),
        life: .5 + Math.random() * .73,
        color: colors[index % colors.length],
        star: index % 4 === 1,
      });
    }
    particles = particles.slice(-160);
    if (motion.matches) {
      draw();
      window.clearTimeout(staticTimer);
      staticTimer = window.setTimeout(() => {
        particles = [];
        pellets = [];
        meal = null;
        draw();
      }, 650);
    }
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
    };
  }

  function pick(point) {
    return [...swimmers].sort((one, two) => two.y - one.y).find((fish) => {
      const radius = fishScale(fish);
      const x = (point.x - fish.x) * width / Math.max(fish.art.width * radius * .48, 23);
      const y = (point.y - fish.y) * height / Math.max(fish.art.height * radius * .46, 21);
      return x * x + y * y < 1;
    });
  }

  function onMove(event) {
    if (event.pointerType === 'touch') return;
    hoverId = pick(pointerPosition(event))?.id ?? null;
    canvas.classList.toggle('fish-hover', hoverId !== null);
    if (motion.matches) draw();
  }

  function onLeave() {
    hoverId = null;
    canvas.classList.remove('fish-hover');
    if (motion.matches) draw();
  }

  function onClick(event) {
    const point = pointerPosition(event);
    const fish = pick(point);
    if (!fish) return;
    if (onFishClick?.(fish.item, point) !== false) floaters('fish', point, 9);
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  const observeSize = new ResizeObserver(resize);
  observeSize.observe(canvas);
  motion.addEventListener('change', syncMotion);
  resize();
  syncMotion();

  return {
    setFish(items) {
      const previous = new Map(swimmers.map((fish) => [fish.id, fish]));
      swimmers = items.flatMap((item, index) => {
        const art = artwork[item.speciesId];
        if (!art) return [];
        const id = item.uid ?? item.id ?? index;
        const existing = previous.get(id);
        const [x, y] = anchors[index % anchors.length];
        const goalX = index >= anchors.length ? 1 - x : x;
        const goalY = index >= anchors.length ? 1 - y : y;
        const direction = index % 2 === 0 ? 1 : -1;
        return [{
          item, id, art,
          x: existing?.x ?? goalX,
          y: existing?.y ?? goalY,
          goalX, goalY,
          direction: existing?.direction ?? direction,
          facing: existing?.facing ?? direction,
          phase: index * 1.79 + 1,
          speed: .44 + (index % 5) * .092,
          blinkPeriod: 3.8 + (index % 5) * .62,
        }];
      });
      if (motion.matches) updatePositions(0);
      draw();
    },
    setHabitat(id) {
      palette = palettes[id] ?? palettes.reef;
      meal = null;
      pellets = [];
      particles = [];
      draw();
    },
    setDecoration(id) {
      decorationId = id;
      draw();
    },
    feed(point = { x: .51, y: .47 }) {
      const x = clamp(point.x, .15, .85);
      const y = clamp(point.y, .20, .75);
      meal = motion.matches ? null : { x, y, life: 3.4 };
      pellets = Array.from({ length: 12 }, (_, index) => ({
        x: x + .098 * (Math.random() - .5),
        y: y - index * .008 - (motion.matches ? 0 : .13),
        speed: .041 + Math.random() * .049,
        life: 3.4 + Math.random() * .58,
        phase: index * 2.36,
        size: 1.3 + Math.random() * 1.9,
      }));
      floaters('reward', { x, y: y - .095 }, 8);
    },
    celebrate(kind) {
      floaters(kind, { x: .51, y: .53 });
    },
    destroy() {
      destroyed = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(staticTimer);
      observeSize.disconnect();
      motion.removeEventListener('change', syncMotion);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
    },
  };
}
