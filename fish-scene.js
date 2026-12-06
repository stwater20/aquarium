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

function eye(ctx, x, y, size, amber = '#e9944b') {
  glow(ctx, x + 1, y - 1, size * 1.9, 'rgba(255,238,198,.19)');
  disk(ctx, x + 0.6, y + 0.8, size * 1.09, size * 1.18, '#481f38', -.16);
  disk(ctx, x, y, size * .98, size, linear(ctx, x - size, y - size, x, y + size,
    [0, '#fff7d8'], [.47, amber], [1, '#825569']), -.16);
  disk(ctx, x + size * .15, y + .45, size * .66, size * .76, '#171f35', -.15);
  disk(ctx, x + size * .23, y - size * .36, size * .25, size * .23, '#fffdf1');
  disk(ctx, x - size * .16, y + size * .38, size * .10, size * .09, '#c6e8f5');
}

function flecks(ctx, x, y, size, color, count) {
  for (let index = 0; index < count; index += 1) {
    const col = index % 5;
    const row = Math.floor(index / 5);
    disk(ctx, x + col * 5 + (row % 2) * 2, y + row * 4 + col * 1.3,
      size * (1 - col * .09), size * .64, color, -.2);
  }
}

function clown(ctx, phase) {
  const body = 'M-65 2C-51-14-37-30-9-36C13-41 40-38 54-24C63-15 70-2 66 11C61 28 39 38 14 36C-16 34-47 22-65 8Z';
  const tail = 'M-59 1C-75-8-79-20-96-23C-112-24-99-7-103 3C-106 11-111 23-99 25C-82 28-72 15-59 8Z';
  ctx.save();
  ctx.translate(-61, 3);
  ctx.scale(.85 + Math.sin(phase) * .15, 1);
  ctx.translate(61, -3);
  shape(ctx, tail, linear(ctx, -100, -21, -70, 24, [0, '#efb84f'], [.25, '#ffe384'],
    [.66, '#f2ba48'], [1, '#b87434']), '#996031', 2);
  line(ctx, 'M-99-20Q-94-4-99 23M-92-17Q-85-1-92 20M-84-12Q-77 1-84 15', 'rgba(255,237,161,.7)', 1.3);
  ctx.restore();
  shape(ctx, 'M-37-23C-29-37-8-52 10-50C22-49 27-42 29-35L2-21Z',
    linear(ctx, 5, -52, 1, -26, [0, '#e1944f'], [.25, '#713d39'], [1, '#2a2436']), '#4c333d', 2);
  shape(ctx, 'M-16 25Q-6 53 21 45Q31 40 34 31Z',
    linear(ctx, 9, 23, 9, 46, [0, '#d27942'], [1, '#6a383a']), '#51313c', 1.5);
  const bodyPath = shape(ctx, body, linear(ctx, -19, -43, 14, 41, [0, '#a86745'], [.24, '#663a39'],
    [.51, '#3f2e3b'], [.73, '#8d4635'], [1, '#e19049']), '#49313b', 2);
  ctx.save();
  ctx.clip(bodyPath);
  glow(ctx, 61, 9, 46, 'rgba(255,167,86,.73)');
  const band = linear(ctx, 0, -38, 0, 38, [0, '#ffffee'], [.49, '#faf4e2'], [1, '#c7b6be']);
  shape(ctx, 'M-62-23Q-56-11-55 1Q-55 16-49 24L-62 32Q-67 9-66-10Z', band, '#4b333b', 2.2);
  shape(ctx, 'M-26-43Q-18-30-13-16Q-9-7-3 1Q1 11 1 21Q3 33 9 41L-12 46Q-24 35-25 22Q-25 13-31 3Q-39-14-42-38Z',
    band, '#4b333b', 2.6);
  shape(ctx, 'M32-44Q39-29 35-15Q31-4 25 5Q20 13 27 26Q33 35 38 40L20 45Q9 36 7 24Q4 14 10 6Q25-16 16-38Z',
    band, '#4b333b', 2.6);
  disk(ctx, -21, -25, 47, 5, 'rgba(255,228,196,.2)', -.16);
  flecks(ctx, 38, 3, 1.25, 'rgba(255,218,160,.53)', 12);
  ctx.restore();
  ctx.save();
  ctx.translate(12, 10);
  ctx.rotate(Math.sin(phase + .8) * .18);
  shape(ctx, 'M2-5Q-12-8-25 8Q-34 25-18 25Q-1 24 7 10Q9-1 2-5Z',
    linear(ctx, 4, -10, -30, 23, [0, '#ffcb70'], [.55, '#d98843'], [1, '#a85837']), '#7e493a', 1.4);
  line(ctx, 'M-2 4Q-12 5-22 18M2 6Q-7 13-19 20', 'rgba(255,218,161,.59)');
  ctx.restore();
  eye(ctx, 47, -7, 10, '#df9a55');
  line(ctx, 'M63 9Q59 11 55 10', '#69413c', 1.8);
  disk(ctx, 57, -19, 6, 2.1, 'rgba(255,237,180,.3)', .43);
}

function tang(ctx, phase) {
  const tail = 'M-65 0Q-83-15-111-26Q-115-31-116-23Q-109 0-116 24Q-118 31-109 28Q-80 12-65 5Z';
  const body = 'M-73 3C-59-9-48-25-20-37C7-48 43-35 56-23C64-13 66-3 74 0Q80 3 74 8C64 19 54 29 37 34C14 44-19 41-40 26Q-61 12-73 8Z';
  ctx.save();
  ctx.translate(-75, 3);
  ctx.scale(.86 + Math.sin(phase) * .14, 1);
  ctx.translate(75, -3);
  shape(ctx, tail, linear(ctx, -114, -30, -83, 26, [0, '#fff2a0'], [.27, '#ffe167'],
    [.65, '#f6bb3f'], [1, '#d57a35']), '#292d45', 2);
  line(ctx, 'M-111-24Q-93-3-75 4M-113-14Q-97-1-75 4M-114 11Q-95 6-75 4M-113 24Q-93 10-75 4',
    'rgba(185,127,56,.47)');
  ctx.restore();
  shape(ctx, 'M-66-1Q-54-25-23-41Q23-60 49-29Q36-35 31-19Z',
    linear(ctx, -14, -47, -14, -11, [0, '#52bdfe'], [.26, '#517ef6'], [1, '#21458e']), '#303c8a', 2);
  shape(ctx, 'M-56 12Q-40 48 6 49Q29 48 43 36L4 29Z',
    linear(ctx, 2, 20, 1, 50, [0, '#48a5ff'], [.65, '#6267dc'], [1, '#3c419a']), '#3c469f', 1.5);
  const bodyPath = shape(ctx, body, linear(ctx, 0, -38, 11, 37, [0, '#a0f1ff'], [.21, '#58c9ff'], [.50, '#3c8de9'],
    [.74, '#3964d7'], [1, '#483d9d']), '#273f91', 2);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-78 4Q-55 1-38-16Q-16-38 12-31Q37-29 41-16Q43-9 29-12Q-9-21-22-1Q-37 16-50 19Z',
    linear(ctx, -23, -35, -28, 22, [0, '#2b377a'], [1, '#20244c']));
  shape(ctx, 'M-28 24Q-12 24 4 15Q27 3 42 13Q57 23 61 19L48 35Q28 36 15 29Q2 29-13 38Z',
    linear(ctx, -4, 18, 35, 40, [0, '#293f96'], [1, '#523aa6']));
  line(ctx, 'M-33-26Q1-46 33-30', 'rgba(203,255,255,.59)', 2.3);
  disk(ctx, 45, 3, 16, 8, 'rgba(90,232,253,.24)', -.24);
  flecks(ctx, 36, 3, 1.05, 'rgba(159,240,255,.45)', 14);
  ctx.restore();
  ctx.save();
  ctx.translate(24, 1);
  ctx.rotate(Math.sin(phase + 1) * .21);
  shape(ctx, 'M6-6Q-5-10-23 7Q-27 14-19 17Q-6 18 5 8Q9 2 6-6Z',
    linear(ctx, 4, -11, -21, 17, [0, '#91efff'], [.48, '#54a9e6'], [1, '#475cd4']), 'rgba(38,73,151,.56)', 1.3);
  line(ctx, 'M2-1Q-9 2-19 11M4 2Q-6 9-17 14', 'rgba(142,222,255,.70)', 1);
  ctx.restore();
  eye(ctx, 52, -10, 8.4, '#71c6eb');
  line(ctx, 'M75 4Q68 7 62 5', '#2d4caa', 1.5);
}

function damselfish(ctx, phase) {
  const white = linear(ctx, -20, -52, 21, 53, [0, '#fffef2'], [.33, '#f0f6e9'], [.68, '#becfda'], [1, '#95a8bf']);
  const black = linear(ctx, -23, -48, 14, 52, [0, '#4b5b6f'], [.31, '#222d42'], [.63, '#171e2f'], [1, '#314158']);
  ctx.save();
  ctx.translate(-49, 2);
  ctx.scale(.86 + Math.sin(phase) * .14, 1);
  ctx.translate(49, -2);
  shape(ctx, 'M-41-3Q-61-15-84-26Q-94-26-90-19L-76-2Q-74 2-80 10L-91 25Q-95 34-85 32Q-64 24-43 8Z',
    white, '#97b5c8', 1.65);
  line(ctx, 'M-87-22Q-72-5-51 2M-89 26Q-69 12-52 6', '#c1dce4', 1.3);
  ctx.restore();
  shape(ctx, 'M-42-12Q-41-31-24-43L-13-48L-9-45L5-50L8-46L22-43Q30-39 31-30L21-19Z',
    black, '#5e7288', 1.55);
  shape(ctx, 'M-42 12Q-39 37-18 47Q-1 51 10 38L17 28Z', black, '#536578', 1.4);
  const bodyPath = shape(ctx, 'M-49 4Q-44-10-35-23C-25-40-7-47 16-41Q35-38 46-25Q58-14 61-4Q66 8 58 18Q51 26 29 34C10 46-16 41-31 29Q-43 19-49 7Z',
    white, '#536c80', 1.75);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-48-41Q-37-23-35-9Q-31 3-34 14Q-34 27-18 42L-40 47L-64 13Z', black);
  shape(ctx, 'M-16-46Q1-41 6-24Q8-10 6 2Q3 20 17 39L-4 51Q-18 37-20 21Q-25 4-21-11Q-17-27-34-42Z', black);
  shape(ctx, 'M39-44Q34-24 38-13Q42-5 36 7Q29 19 34 33L55 33Q50 22 54 12Q59 3 56-12L60-28Z', black);
  line(ctx, 'M-35-19Q-13-44 25-33', 'rgba(250,255,254,.42)', 1.8);
  flecks(ctx, 7, -2, 1.1, 'rgba(253,255,254,.5)', 11);
  ctx.restore();
  ctx.save();
  ctx.translate(12, 10);
  ctx.rotate(Math.sin(phase + .8) * .15);
  shape(ctx, 'M5-5Q-9-7-21 4Q-29 18-17 20Q-3 18 6 7Q10-1 5-5Z',
    linear(ctx, 3, -11, -19, 20, [0, 'rgba(238,247,244,.9)'], [1, 'rgba(117,147,173,.84)']), 'rgba(118,146,170,.78)', 1.1);
  line(ctx, 'M2-1Q-11 4-20 13', 'rgba(232,248,252,.62)', 1.1);
  ctx.restore();
  eye(ctx, 46, -7, 8.9, '#bec9bf');
  line(ctx, 'M61 9Q56 10 53 8', '#657b8d', 1.3);
}

function flyingFish(ctx, phase) {
  ctx.save();
  ctx.translate(-68, 4);
  ctx.scale(.88 + Math.sin(phase) * .13, 1);
  ctx.translate(68, -4);
  shape(ctx, 'M-63 0Q-80-7-104-26Q-108-27-107-21L-91 4Q-95 10-113 35Q-120 49-116 50Q-88 32-64 9Z',
    linear(ctx, -104, -26, -91, 49, [0, '#617999'], [.31, '#91c1d2'], [.55, '#42648b'], [1, '#6aa4b5']),
    '#6291a9', 1.45);
  line(ctx, 'M-103-20Q-90-4-72 4M-110 38Q-91 18-72 6', 'rgba(187,234,227,.54)', 1.3);
  ctx.restore();

  shape(ctx, 'M-42-5Q-54-23-49-32Q-31-28-18-11Z',
    linear(ctx, -52, -32, -31, -9, [0, '#8ea4ae'], [1, '#3d6390']), '#8ab4c9', 1.1);
  shape(ctx, 'M1 4Q-32 14-46 38Q-31 44-12 35Q1 30 16 15Z',
    linear(ctx, -35, 37, 10, 8, [0, '#dee8c5'], [.57, '#a5cba8'], [1, '#536f7c']), '#c1d5ac', 1.25);

  const body = 'M-76 3Q-52-6-29-12Q1-24 42-18Q62-17 75-7Q79 0 73 6Q52 16 26 18Q-16 23-47 14Q-66 9-76 8Z';
  const bodyPath = shape(ctx, body, linear(ctx, 2, -23, 3, 20, [0, '#26446a'], [.26, '#4d7da4'], [.49, '#8bbccd'],
    [.68, '#c2e4e4'], [1, '#f1f7d9']), '#597e99', 1.6);
  ctx.save();
  ctx.clip(bodyPath);
  line(ctx, 'M-67 5Q-22-2 18-6Q44-9 66-7', 'rgba(243,255,248,.63)', 1.6);
  for (let index = 0; index < 5; index += 1) {
    flecks(ctx, -39 + index * 15, -3 + (index % 2 === 0 ? 2 : 0), .91, 'rgba(241,253,235,.58)', 8);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(27, 6);
  ctx.rotate(Math.sin(phase + .9) * .11);
  const wing = 'M2-4Q-22-24-58-34Q-73-36-94-30Q-103-26-92-18Q-82-11-86-4Q-90 3-80 12Q-71 20-75 27Q-78 35-61 34Q-44 32-31 23Q-18 14 0 10Q11 5 2-4Z';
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

  eye(ctx, 61, -7, 7, '#aed7cf');
  line(ctx, 'M77 1Q73 3 69 2M54 5Q50 10 45 9', '#577b89', 1.3);
}

function emperor(ctx, phase) {
  ctx.save();
  ctx.translate(-56, 2);
  ctx.scale(.9 + Math.sin(phase) * .12, 1);
  ctx.translate(56, -2);
  shape(ctx, 'M-46-7Q-64-20-82-22Q-95-22-89-12Q-85 1-90 12Q-94 22-83 23Q-63 21-47 8Z',
    linear(ctx, -86, -23, -57, 22, [0, '#fff09a'], [.29, '#ffd365'], [.65, '#ebb148'], [1, '#bc793c']),
    '#d9ab53', 1.5);
  line(ctx, 'M-86-17Q-64-10-50-3M-89-5Q-63-4-49 1M-86 15Q-66 8-50 5', 'rgba(255,245,172,.63)', 1.3);
  ctx.restore();
  shape(ctx, 'M-63-8Q-71-32-51-42Q-26-55 12-51Q37-46 44-32L23-21Z',
    linear(ctx, -22, -52, 17, -25, [0, '#f8e489'], [.19, '#7ac3ef'], [.58, '#3f73b1'], [1, '#345694']),
    '#78b7df', 1.45);
  shape(ctx, 'M-62 11Q-61 38-41 46Q-9 57 22 41L41 23Z',
    linear(ctx, -12, 20, -8, 51, [0, '#294170'], [.54, '#537bba'], [1, '#76d2ee']), '#668fbd', 1.4);
  const bodyPath = shape(ctx, 'M-63 1Q-63-18-48-32Q-30-45-10-43Q21-44 37-30Q48-18 55-9Q60-3 68 0Q75 4 68 10Q59 10 55 15Q49 29 25 39Q-4 49-25 42Q-55 34-63 8Z',
    linear(ctx, -10, -47, 8, 45, [0, '#81cfee'], [.31, '#5298c9'], [.58, '#3975af'], [1, '#2f4785']),
    '#2c5985', 1.6);
  ctx.save();
  ctx.clip(bodyPath);
  for (let index = 0; index < 9; index += 1) {
    const y = index * 9.1 - 39;
    line(ctx, `M-68 ${y + 5}Q-24 ${y - 5} 17 ${y}Q32 ${y + 1} 47 ${y + 4}`,
      index < 5 ? '#ffe38a' : '#edc56e', 2.55);
  }
  shape(ctx, 'M48-31Q52-24 59-17L79-6L75 22Q60 25 46 31Q45 20 47 12Q51-7 44-21Z',
    linear(ctx, 67, -30, 46, 32, [0, '#d1f0e8'], [.49, '#b8e9e6'], [.78, '#70bad7'], [1, '#6091b9']));
  shape(ctx, 'M33-43Q39-33 42-24Q44-13 42-6Q40 1 45 11Q48 19 42 31L29 36Q34 22 30 15Q26 6 28-1Q32-12 31-17Q27-30 22-41Z',
    linear(ctx, 34, -33, 40, 32, [0, '#334775'], [.38, '#172638'], [.79, '#1d2e4c'], [1, '#304a62']),
    '#70c0e6', 1.25);
  line(ctx, 'M-48-29Q-15-47 14-36M52 12Q61 7 66 7', 'rgba(202,252,255,.75)', 1.5);
  ctx.restore();
  ctx.save();
  ctx.translate(24, 13);
  ctx.rotate(Math.sin(phase + 1) * .13);
  shape(ctx, 'M5-5Q-5-10-19 3Q-29 16-15 17Q-4 16 6 6Q10-1 5-5Z',
    linear(ctx, 6, -8, -20, 16, [0, '#8dd4e8'], [.38, '#4789ae'], [1, '#385b92']), '#7fb1cd', 1.1);
  line(ctx, 'M2 1Q-11 4-18 12', 'rgba(176,230,237,.55)', 1);
  ctx.restore();
  eye(ctx, 36, -7, 7.5, '#9ed3da');
  line(ctx, 'M69 6Q63 8 61 7', '#59849b', 1.35);
}

function seahorse(ctx, phase) {
  const tail = `M-7 20Q3 47-10 59Q-26 73-38 59Q-48 46-36 39Q-27 32-24 ${44 + Math.sin(phase) * 4}Q-31 41-34 46Q-36 52-28 53Q-19 55-16 43Q-13 36-21 23Z`;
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
  shape(ctx, 'M-25 6Q-26-3-20-12Q-13-21-8-21Q-15-42 0-52Q19-63 32-47Q39-39 46-39L55-35Q59-33 54-26Q48-19 39-25L25-30Q22-11 25 1Q27 16 20 24Q10 36-5 33Q-21 30-25 6Z',
    linear(ctx, -21, -35, 28, 34, [0, '#ffe99d'], [.44, '#ffc477'], [.73, '#e58861'], [1, '#c66064']),
    '#b96d54', 1.6);
  shape(ctx, 'M-20 0Q-13-16-5-19Q-11-35-1-48Q7-52 9-49Q1-40 6-26Q9-15 13-6Q18 7 13 17Q6 31-5 29Q-18 24-20 0Z',
    linear(ctx, -5, -18, 2, 29, [0, '#ffd07b'], [.43, '#ffe4a4'], [1, '#de956f']), 'rgba(172,112,79,.36)', 1);
  shape(ctx, 'M-5-46Q-12-57-7-60Q1-59 4-54Q8-68 14-63L18-57Q23-63 28-56L30-51Z',
    linear(ctx, 1, -64, 20, -48, [0, '#ffe3a8'], [1, '#df876a']), '#d09070', 1.1);
  line(ctx, 'M-17-3Q-5 4 13-2M-18 4Q-5 11 14 6M-16 11Q-4 18 14 14M-14 18Q-3 25 10 22M-10 24Q-3 28 3 27',
    'rgba(164,101,70,.48)', 1.2);
  for (const [x, y, size] of [[-9, -17, 3.55], [-18, -4, 3.3], [-18, 11, 3.15]]) {
    disk(ctx, x, y, size + .9, size * .72 + .7, 'rgba(255,205,137,.53)', .27);
    disk(ctx, x, y, size, size * .7, '#52343c', .27);
  }
  line(ctx, 'M10-49Q16-53 25-49', 'rgba(255,249,203,.75)', 1.7);
  flecks(ctx, -11, -36, 1.06, 'rgba(255,245,195,.63)', 8);
  eye(ctx, 23, -42, 7.2, '#f3b76c');
  line(ctx, 'M54-30Q49-27 45-28', '#a85853', 1.3);
}

function ray(ctx, phase) {
  const swim = Math.sin(phase * .77);
  const tail = `M-28 8Q-49 26-72 ${31 + swim * 6}Q-99 39-126 25Q-146 13-159 ${19 + swim * 5}`;
  line(ctx, tail, '#172c47', 3.9);
  line(ctx, tail, '#779fae', 1.6);
  const outline = `M-54 6Q-31-9-21-16Q-11-27 4 ${-41 - swim * 5}Q19-60 25 ${-66 - swim * 8}Q31-65 37-51Q50-31 59-21Q62-13 67-12Q75-13 82-7Q91-1 83 6Q75 12 64 11Q59 15 54 24Q45 35 34 ${50 + swim * 7}Q23 60 16 65Q9 60 2 45Q-11 29-24 21Q-42 16-54 10Z`;
  const top = linear(ctx, 39, -62, 8, 59, [0, '#526d85'], [.21, '#3e6074'], [.46, '#20394e'],
    [.73, '#2b5064'], [1, '#5f8895']);
  const rayPath = shape(ctx, outline, top, '#80aeb3', 1.35);
  ctx.save();
  ctx.clip(rayPath);
  glow(ctx, 18, -24, 43, 'rgba(127,212,221,.32)');
  shape(ctx, 'M-45 4Q-3-18 29-22Q51-20 69-12Q82-10 85 2Q74 12 50 14Q29 21 2 17Q-27 14-45 9Z',
    linear(ctx, 18, -24, 17, 19, [0, '#546b83'], [1, '#263e54']));
  line(ctx, 'M-48 6Q-9 1 25-8Q47-15 77-5', 'rgba(185,233,237,.44)', 1.4);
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
  disk(ctx, 58, -16, 4.25, 4.9, '#1b2638');
  disk(ctx, 59.5, -17.8, 1.5, 1.5, '#e6faf4');
  disk(ctx, 54, 15, 3.6, 4.2, '#213243');
  disk(ctx, 55.2, 13.2, 1.1, 1.3, '#e6faf4');
}

function lionfish(ctx, phase) {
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
  shape(ctx, 'M-44-7L-67-32L-44-24L-59-55L-34-38L-39-68L-19-50L-17-73L-7-56L5-70L13-52L24-60L26-34L45-43L42-15Z',
    finFill, '#e1a2a2', 1.55);
  line(ctx, 'M-59-55L-31-18M-39-68L-19-22M-17-73L-8-21M5-70L7-23M24-60L23-22M45-43L34-18',
    'rgba(255,230,184,.75)', 1.64);
  const bodyPath = shape(ctx, 'M-52 3Q-45-15-17-23Q9-36 33-24Q54-19 59-4Q72 1 71 8Q68 19 48 23Q28 35 5 31Q-22 26-52 10Z',
    linear(ctx, 13, -28, 13, 31, [0, '#fff1d2'], [.35, '#e9c4a2'], [.67, '#c08c7c'], [1, '#9b6c69']),
    '#8d4c55', 1.6);
  ctx.save();
  ctx.clip(bodyPath);
  for (let index = 0; index < 10; index += 1) {
    const x = index * 12 - 48;
    line(ctx, `M${x + 14}-36Q${x + 16}-20 ${x + 5}-9Q${x}-1 ${x + 5} 11Q${x + 13} 25 ${x + 7} 38`, '#8f463f', 5.8);
    line(ctx, `M${x + 9}-34Q${x + 12}-20 ${x + 1}-8Q${x - 4}-1 ${x + 1} 11Q${x + 8} 25 ${x + 4} 36`, 'rgba(255,217,171,.59)', 1.1);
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
  eye(ctx, 49, -6, 8.8, '#efba83');
  line(ctx, 'M67 8Q62 12 56 10M58-13Q57-20 63-30M54-16Q53-22 55-34', '#ab6680', 1.3);
}

const artwork = {
  clown: { paint: clown, width: 174, height: 103, x: 19, y: 2, tint: '#ffa477', size: 1.1 },
  jelly: { paint: damselfish, width: 164, height: 105, x: 17, y: 1, tint: '#d8f4ee', size: 1, finSpeed: 5.3 },
  tang: { paint: tang, width: 194, height: 104, x: 21, y: -1, tint: '#5ba7ff', size: 1 },
  betta: { paint: flyingFish, width: 203, height: 108, x: 19, y: -5, tint: '#d7eaa9', size: .98, finSpeed: 5.6 },
  angel: { paint: emperor, width: 166, height: 112, x: 9, y: 0, tint: '#ffe29b', size: 1 },
  seahorse: { paint: seahorse, width: 104, height: 139, x: -3, y: -2, tint: '#ffd896', size: .98 },
  ray: { paint: ray, width: 249, height: 150, x: 35, y: 0, tint: '#c6eeed', size: .96, finSpeed: 2.35 },
  lionfish: { paint: lionfish, width: 180, height: 146, x: 17, y: -4, tint: '#e9a3a8', size: 1.02 },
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
  art.paint(ctx, 1);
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
    return size * fish.art.size * (.84 + fish.y * .26) * (swimmers.length > 7 ? .87 : 1);
  }

  function paintSwimmers() {
    for (const fish of [...swimmers].sort((one, two) => one.y - two.y)) {
      const x = fish.x * width;
      const y = fish.y * height;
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
      ctx.rotate(Math.sin(phase * .4) * .039);
      const squeeze = Math.max(Math.abs(facing), .16) * Math.sign(facing || 1);
      ctx.scale(squeeze, 1);
      ctx.translate(fish.art.x, fish.art.y);
      fish.art.paint(ctx, phase);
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
    if (motion.matches) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      elapsed = 0;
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
