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
  disk(ctx, -.55, -1.2, size * .91, size, '#fff4e5', -.13);
  disk(ctx, size * .10, size * .06, size * .76, size * .92, linear(ctx, 0, -size, 0, size,
    [0, '#2b2e4c'], [.33, '#2a3450'], [.65, '#576181'], [1, iris]), -.13);
  disk(ctx, size * .11, -size * .071, size * .54, size * .63, '#1a203c', -.13);
  disk(ctx, -size * .16, -size * .37, size * .29, size * .24, '#fffefd', -.36);
  disk(ctx, size * .209, -size * .54, size * .091, size * .081, '#ffecd1', -.30);
  disk(ctx, size * .43, size * .33, size * .137, size * .15, '#edfaff', -.25);
  disk(ctx, size * .29, size * .55, size * .066, size * .069, '#bedcf3');
  ctx.restore();
}

function sheen(ctx, x, y, width, height, tilt, color = 'rgba(255,248,219,.62)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(1, height / width);
  glow(ctx, 0, 0, width, color);
  ctx.restore();
}

function cheek(ctx, x, y, size, color = 'rgba(255,119,153,.86)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.12);
  ctx.scale(1, .70);
  glow(ctx, 0, 0, size, color);
  disk(ctx, -size * .24, -size * .11, size * .048, size * .107, '#fff6e6c7', .50);
  disk(ctx, .3, -size * .17, size * .041, size * .096, '#ffece1c1', .50);
  disk(ctx, size * .22, -size * .22, size * .034, size * .077, '#ffe0d5b8', .50);
  ctx.restore();
}

const mouthShapes = {
  smile: 'M-5-1Q.5 6 5-1',
  double: 'M-6-1Q-3.3 4.3 0 1Q3.7 5.6 6-1',
  dimple: 'M-5 0Q-.7 4.8 5.8-2M4.1-3Q6-3.4 7 .2',
};

function smile(ctx, x, y, size, happy, color = '#603544', mouth = 'smile') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.lineCap = 'round';
  if (happy) {
    shape(ctx, 'M-5-1Q0 2 5-1Q5.4 5 1 5.4Q-3.8 5.3-5-1Z', color, color, 1.25);
    disk(ctx, 1, 3.5, 2.3, 1.2, '#f996a1');
  } else {
    line(ctx, mouthShapes[mouth], color, 2.05);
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
  const body = 'M-60-4C-48-17-37-41-11-49C12-57 49-51 63-37C77-23 82-6 76 13C71 37 48 51 23 53C-8 56-34 42-48 24Q-56 13-60 7Z';
  const tail = 'M-55 1C-71-7-80-24-94-25C-103-26-107-18-103-9Q-92 3-101 16C-108 27-99 35-90 29C-75 22-66 16-55 8Z';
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
  const bodyPath = shape(ctx, body, linear(ctx, -15, -53, 24, 56, [0, '#ffce78'], [.22, '#cd6931'],
    [.49, '#7b3b37'], [.72, '#c65a36'], [1, '#ffbd74']), '#59313a', 2.4);
  ctx.save();
  ctx.clip(bodyPath);
  glow(ctx, 63, 10, 60, 'rgba(255,164,60,.95)');
  const band = linear(ctx, 0, -48, 0, 49, [0, '#ffffee'], [.49, '#fff7ea'], [1, '#d2b6c9']);
  shape(ctx, 'M-64-29Q-54-11-54 1Q-54 17-45 24L-61 32Q-67 9-66-12Z', band, '#4b333b', 2.2);
  shape(ctx, 'M-29-54Q-19-37-13-16Q-9-7-3 1Q1 11 1 21Q2 38 13 52L-8 55Q-24 40-26 24Q-25 13-34 2Q-43-18-49-45Z',
    band, '#4b333b', 2.6);
  shape(ctx, 'M30-57Q36-37 32-17Q29-4 24 5Q19 13 27 29Q31 41 42 52L18 53Q9 43 5 25Q3 14 9 6Q21-20 9-49Z',
    band, '#4b333b', 2.6);
  sheen(ctx, 16, -38, 37, 14, .055);
  sheen(ctx, 57, 31, 21, 12, -.56, 'rgba(255,214,172,.47)');
  line(ctx, 'M-35-25Q-16-47 20-47Q41-46 50-39', 'rgba(255,236,195,.84)', 2.45);
  flecks(ctx, 35, 27, 1.43, 'rgba(255,226,175,.68)', 7);
  ctx.restore();
  ctx.save();
  ctx.translate(12, 10);
  ctx.rotate(Math.sin(phase + .8) * .18);
  shape(ctx, 'M2-5Q-12-8-25 8Q-34 25-18 25Q-1 24 7 10Q9-1 2-5Z',
    linear(ctx, 4, -10, -30, 23, [0, '#ffcb70'], [.55, '#d98843'], [1, '#a85837']), '#7e493a', 1.4);
  line(ctx, 'M-2 4Q-12 5-22 18M2 6Q-7 13-19 20', 'rgba(255,218,161,.59)');
  ctx.restore();
  cheek(ctx, 49, 20, 16.8);
  eye(ctx, 45, -9, 16.3, '#f2ab6c', openness);
  smile(ctx, 68, 13, .97, happy, '#633849', 'double');
}

function tang(ctx, phase, openness, happy) {
  const tail = 'M-62 0Q-80-11-101-23Q-112-31-111-20Q-107 1-112 23Q-115 33-104 29Q-82 16-62 6Z';
  const body = 'M-66 0C-54-13-44-38-19-49C8-62 44-53 63-35C78-20 84-5 81 11Q79 27 63 34C42 48 20 55-2 51C-29 47-48 30-58 17Q-65 10-66 3Z';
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
  const bodyPath = shape(ctx, body, linear(ctx, 0, -55, 15, 54, [0, '#c7fff5'], [.23, '#72dafa'], [.49, '#4e98ee'],
    [.75, '#5d73db'], [1, '#6759b9']), '#343e83', 2.35);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-78 4Q-55 1-38-16Q-16-38 12-31Q37-29 41-16Q43-9 29-12Q-9-21-22-1Q-37 16-50 19Z',
    linear(ctx, -23, -35, -28, 22, [0, '#2b377a'], [1, '#20244c']));
  shape(ctx, 'M-28 24Q-12 24 4 15Q27 3 42 13Q57 23 61 19L48 35Q28 36 15 29Q2 29-13 38Z',
    linear(ctx, -4, 18, 35, 40, [0, '#293f96'], [1, '#523aa6']));
  sheen(ctx, 21, -40, 42, 14, .10, 'rgba(219,255,248,.70)');
  line(ctx, 'M-32-32Q-6-54 32-44Q45-42 52-36', 'rgba(233,255,249,.89)', 2.7);
  glow(ctx, 57, 15, 38, 'rgba(131,229,255,.63)');
  sheen(ctx, 45, 36, 24, 9, -.40, 'rgba(200,185,255,.59)');
  flecks(ctx, 35, 20, 1.2, 'rgba(191,247,255,.56)', 8);
  ctx.restore();
  ctx.save();
  ctx.translate(24, 1);
  ctx.rotate(Math.sin(phase + 1) * .21);
  shape(ctx, 'M6-6Q-5-10-23 7Q-27 14-19 17Q-6 18 5 8Q9 2 6-6Z',
    linear(ctx, 4, -11, -21, 17, [0, '#91efff'], [.48, '#54a9e6'], [1, '#475cd4']), 'rgba(38,73,151,.56)', 1.3);
  line(ctx, 'M2-1Q-9 2-19 11M4 2Q-6 9-17 14', 'rgba(142,222,255,.70)', 1);
  ctx.restore();
  cheek(ctx, 50, 18, 17.6, 'rgba(250,145,208,.81)');
  eye(ctx, 48, -11, 15.8, '#63d4ef', openness);
  smile(ctx, 69, 14, 1.04, happy, '#343a77', 'dimple');
}

function damselfish(ctx, phase, openness, happy) {
  const white = linear(ctx, -20, -55, 23, 55, [0, '#fff7e0'], [.34, '#fffbee'], [.68, '#c6d8df'], [1, '#a8b7cb']);
  const black = linear(ctx, -23, -54, 14, 56, [0, '#71818b'], [.31, '#374453'], [.65, '#212738'], [1, '#485262']);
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
  const bodyPath = shape(ctx, 'M-50 3Q-50-12-38-28C-24-51-7-55 16-53Q44-55 59-34C73-18 75 1 69 19C60 42 34 53 13 54Q-19 56-37 35Q-49 21-50 4Z',
    white, '#536c80', 2.35);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-48-52Q-38-34-35-13Q-31 3-34 14Q-34 32-16 54L-42 54L-65 13Z', black);
  shape(ctx, 'M-21-58Q3-50 8-26Q10-13 7 2Q3 23 19 54L-6 57Q-18 43-22 21Q-25 4-21-11Q-18-29-36-51Z', black);
  shape(ctx, 'M43-55Q33-39 36-24Q34-12 28 3Q24 16 28 30Q32 45 42 53L61 46Q49 31 53 17Q60 2 57-12L65-42Z', black);
  sheen(ctx, 14, -43, 34, 13, .02, 'rgba(255,250,231,.75)');
  sheen(ctx, 39, 31, 30, 11, -.42, 'rgba(239,238,255,.52)');
  line(ctx, 'M-34-29Q-12-53 27-46Q39-45 45-41', 'rgba(255,253,239,.88)', 2.5);
  flecks(ctx, 7, -2, 1.1, 'rgba(253,255,254,.5)', 11);
  ctx.restore();
  ctx.save();
  ctx.translate(12, 10);
  ctx.rotate(Math.sin(phase + .8) * .15);
  shape(ctx, 'M5-5Q-9-7-21 4Q-29 18-17 20Q-3 18 6 7Q10-1 5-5Z',
    linear(ctx, 3, -11, -19, 20, [0, 'rgba(238,247,244,.9)'], [1, 'rgba(117,147,173,.84)']), 'rgba(118,146,170,.78)', 1.1);
  line(ctx, 'M2-1Q-11 4-20 13', 'rgba(232,248,252,.62)', 1.1);
  ctx.restore();
  cheek(ctx, 42, 20, 16.5, 'rgba(255,145,187,.92)');
  eye(ctx, 44, -10, 15.7, '#93cdd8', openness);
  smile(ctx, 60, 15, 1, happy, '#4e5168', 'double');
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

  const body = 'M-72 1Q-54-7-29-14Q-3-34 27-39Q58-44 73-24Q85-9 81 9Q77 30 52 37Q27 43-4 32Q-31 25-53 16Q-67 10-72 7Z';
  const bodyPath = shape(ctx, body, linear(ctx, 2, -40, 3, 39, [0, '#5578a5'], [.28, '#7eabd0'], [.48, '#bfe3e4'],
    [.68, '#e2f3e8'], [1, '#faefcb']), '#557997', 2.1);
  ctx.save();
  ctx.clip(bodyPath);
  sheen(ctx, 39, -27, 35, 13, .03);
  sheen(ctx, 64, 25, 19, 9, -.48, 'rgba(255,239,198,.59)');
  line(ctx, 'M-46-6Q-8-34 28-33Q44-34 57-28', 'rgba(255,251,225,.89)', 2.3);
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
  line(ctx, 'M0-1Q-35-24-68-30', '#f7f0b9', 1.8);
  ctx.restore();

  cheek(ctx, 54, 21, 15.7, 'rgba(254,145,174,.81)');
  eye(ctx, 54, -11, 14.6, '#a1ebdb', openness);
  smile(ctx, 71, 14, .94, happy, '#53656e', 'dimple');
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
  const bodyPath = shape(ctx, 'M-60 0Q-59-20-46-36Q-28-49-5-50Q26-53 48-37Q69-25 77-7Q86 11 73 28Q60 41 31 50Q1 59-26 47Q-52 36-60 8Z',
    linear(ctx, -10, -51, 8, 54, [0, '#aedcfc'], [.34, '#71b5e3'], [.58, '#5792c8'], [1, '#4a5d9e']),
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
  sheen(ctx, 18, -40, 41, 13, .17, 'rgba(255,244,195,.66)');
  sheen(ctx, 55, 26, 25, 13, -.42, 'rgba(244,242,255,.54)');
  line(ctx, 'M-43-33Q-16-53 17-43M57-27Q66-22 68-14', 'rgba(240,252,231,.87)', 2.3);
  ctx.restore();
  ctx.save();
  ctx.translate(24, 13);
  ctx.rotate(Math.sin(phase + 1) * .13);
  shape(ctx, 'M5-5Q-5-10-19 3Q-29 16-15 17Q-4 16 6 6Q10-1 5-5Z',
    linear(ctx, 6, -8, -20, 16, [0, '#8dd4e8'], [.38, '#4789ae'], [1, '#385b92']), '#7fb1cd', 1.1);
  line(ctx, 'M2 1Q-11 4-18 12', 'rgba(176,230,237,.55)', 1);
  ctx.restore();
  cheek(ctx, 53, 19, 16.2, 'rgba(255,152,184,.84)');
  eye(ctx, 45, -11, 15.8, '#8ddbe3', openness);
  smile(ctx, 68, 15, .99, happy, '#465679', 'smile');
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
  shape(ctx, 'M-29 8Q-29-5-20-16Q-13-25-14-38Q-14-54 3-61Q27-70 41-50Q47-40 54-39Q66-35 61-25Q55-17 46-20Q34-26 31-23Q25-18 29-1Q34 17 24 28Q12 44-6 38Q-26 34-29 8Z',
    linear(ctx, -21, -48, 28, 39, [0, '#ffefb7'], [.44, '#ffd08e'], [.73, '#efa081'], [1, '#d67b81']),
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
  sheen(ctx, 10, -50, 25, 12, -.15, 'rgba(255,248,213,.67)');
  sheen(ctx, -4, 18, 18, 9, .37, 'rgba(255,239,182,.47)');
  line(ctx, 'M-2-54Q11-62 25-55', 'rgba(255,249,217,.89)', 2.15);
  flecks(ctx, -11, -36, 1.06, 'rgba(255,245,195,.63)', 8);
  cheek(ctx, 25, -20, 14.4, 'rgba(251,116,154,.87)');
  eye(ctx, 22, -39, 13.8, '#ffc06d', openness);
  smile(ctx, 52, -26, .73, happy, '#8e4f55', 'double');
}

function ray(ctx, phase, openness, happy) {
  const swim = Math.sin(phase * .77);
  const tail = `M-28 8Q-49 26-72 ${31 + swim * 6}Q-99 39-126 25Q-146 13-159 ${19 + swim * 5}`;
  line(ctx, tail, '#172c47', 3.9);
  line(ctx, tail, '#779fae', 1.6);
  const outline = `M-54 6Q-32-8-20-18Q-9-27 6 ${-42 - swim * 5}Q20-63 27 ${-65 - swim * 8}Q36-67 42-49Q50-32 60-28Q77-26 89-10Q101 7 86 21Q77 32 63 30Q55 33 50 42Q42 55 30 ${57 + swim * 6}Q19 70 12 66Q6 62 2 48Q-10 30-24 21Q-43 17-54 10Z`;
  const top = linear(ctx, 39, -64, 8, 65, [0, '#8da9ba'], [.21, '#6b8e9a'], [.44, '#34495e'],
    [.75, '#487b87'], [1, '#8cb3b5']);
  const rayPath = shape(ctx, outline, top, '#91bec0', 2.1);
  ctx.save();
  ctx.clip(rayPath);
  glow(ctx, 18, -24, 43, 'rgba(127,212,221,.32)');
  shape(ctx, 'M-45 4Q-2-18 30-24Q55-31 73-21Q89-13 93 3Q94 15 79 24Q63 30 49 22Q24 25 1 20Q-27 15-45 9Z',
    linear(ctx, 14, -29, 65, 31, [0, '#83a5b6'], [.57, '#526f89'], [1, '#9bc2c2']));
  sheen(ctx, 29, -23, 41, 13, -.36, 'rgba(213,249,241,.66)');
  sheen(ctx, 38, 39, 29, 10, -.59, 'rgba(255,235,220,.47)');
  line(ctx, 'M-25 1Q-1-6 23-14Q44-22 64-19', 'rgba(223,248,241,.82)', 2.3);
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
  cheek(ctx, 49, 19, 13.7, 'rgba(255,142,187,.83)');
  eye(ctx, 66, 10, 12.8, '#9cece2', openness);
  ctx.save();
  ctx.translate(86, 6);
  ctx.rotate(1.02);
  smile(ctx, 0, 0, .88, happy, '#334465', 'double');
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
  const bodyPath = shape(ctx, 'M-46 3Q-42-15-15-28Q10-46 36-39Q62-37 74-19Q85-7 81 10Q78 26 61 37Q38 51 10 41Q-19 35-46 10Z',
    linear(ctx, 13, -40, 13, 46, [0, '#fff4d9'], [.37, '#f4cbb1'], [.7, '#db9e8d'], [1, '#c28483']),
    '#8d4c55', 2.3);
  ctx.save();
  ctx.clip(bodyPath);
  for (let index = 0; index < 10; index += 1) {
    const x = index * 12 - 48;
    line(ctx, `M${x + 13}-47Q${x + 19}-26 ${x + 5}-9Q${x}-1 ${x + 5} 11Q${x + 13} 25 ${x + 7} 46`, '#a85049', 5.8);
    line(ctx, `M${x + 9}-45Q${x + 15}-24 ${x + 1}-8Q${x - 4}-1 ${x + 1} 11Q${x + 8} 25 ${x + 4} 46`, 'rgba(255,217,171,.64)', 1.25);
  }
  sheen(ctx, 33, -30, 38, 13, .12, 'rgba(255,244,201,.64)');
  sheen(ctx, 57, 30, 26, 9, -.37, 'rgba(255,211,192,.53)');
  line(ctx, 'M-7-26Q13-39 39-34Q50-33 59-28', 'rgba(255,239,212,.84)', 2.15);
  ctx.restore();
  ctx.save();
  ctx.translate(20, 4);
  ctx.rotate(sway * 2);
  shape(ctx, 'M5-6Q-19-5-37 13L-55 18Q-61 21-53 23L-44 24L-59 34Q-63 39-56 38L-43 35L-50 47Q-55 55-48 52L-35 46L-41 57Q-44 64-37 61L-22 50L-19 61Q-17 68-13 61L-8 53L-2 58Q3 63 6 56Q16 38 11 10Z',
    linear(ctx, -55, 20, 10, 16, [0, '#f2cfb0'], [.31, '#cc937d'], [.62, '#a55e53'], [1, '#764055']),
    '#e2a998', 1.3);
  line(ctx, 'M7-2L-53 20M8 1L-59 36M9 4L-51 50M10 8L-41 59M10 12L-18 62M10 17L0 58',
    'rgba(255,207,185,.73)', 1.25);
  line(ctx, 'M-41 22Q-26 38-24 51M-29 16Q-16 34-10 51M-16 11Q-8 26 1 51', 'rgba(117,53,96,.68)', 3.1);
  ctx.restore();
  cheek(ctx, 51, 21, 16);
  eye(ctx, 48, -11, 15, '#f6ba89', openness);
  smile(ctx, 70, 14, 1.01, happy, '#713e4b', 'dimple');
  line(ctx, 'M61-24Q63-30 66-34M55-28Q54-34 57-38', '#c58d81', 1.8);
}

function knifejaw(ctx, phase, openness, happy) {
  ctx.save();
  ctx.translate(-56, 1);
  ctx.scale(.87 + Math.sin(phase) * .13, 1);
  ctx.translate(56, -1);
  shape(ctx, 'M-51-2Q-72-11-96-24Q-104-29-102-19L-91-1Q-89 2-93 8L-103 24Q-105 30-96 28Q-75 22-51 8Z',
    linear(ctx, -104, -24, -62, 26, [0, '#a3b8b7'], [.53, '#718893'], [1, '#455a70']), '#485e70', 1.7);
  line(ctx, 'M-98-20Q-85-6-66 1M-98 23Q-84 11-66 5', 'rgba(226,239,221,.48)', 1.15);
  ctx.restore();

  shape(ctx, 'M-49-8Q-44-35-23-46Q-4-56 13-57Q25-55 28-43L13-24Z',
    linear(ctx, 9, -56, 7, -25, [0, '#afc6b4'], [.45, '#647980'], [1, '#45576b']), '#566b76', 1.6);
  shape(ctx, 'M-41 22Q-34 43-10 49Q8 54 22 37L2 27Z',
    linear(ctx, -3, 27, -4, 53, [0, '#a3b5b2'], [1, '#617284']), '#677887', 1.5);
  const body = shape(ctx, 'M-61 4C-53-16-43-32-22-44C-4-55 18-55 39-43C57-34 65-18 71-4Q82 6 72 15Q60 35 39 44C9 56-19 47-39 32Q-55 19-61 9Z',
    linear(ctx, -11, -50, 19, 48, [0, '#e7e9c5'], [.29, '#ccd7bd'], [.56, '#a8bebb'],
      [.79, '#849daa'], [1, '#7584a0']), '#4f6576', 2.25);
  ctx.save();
  ctx.clip(body);
  const bands = linear(ctx, 0, -52, 2, 47, [0, '#637b7b'], [.42, '#3a4b5b'], [.78, '#334054'], [1, '#4c5c71']);
  for (let index = 0; index < 7; index += 1) {
    const x = -61 + index * 17.7;
    const thickness = index === 6 ? 10.8 : 8 + (index % 2) * 2;
    line(ctx, `M${x - 9} -55Q${x - 2} -28 ${x + 1} -9Q${x + 4} 14 ${x - 1} 51`, bands, thickness);
  }
  shape(ctx, 'M58-6Q70-5 75-1Q80 3 76 10Q69 15 61 11Q56 7 58-6Z', 'rgba(54,54,70,.70)');
  sheen(ctx, 13, -37, 41, 13, .10, 'rgba(255,247,206,.74)');
  sheen(ctx, 30, 32, 32, 9, -.34, 'rgba(200,229,238,.58)');
  line(ctx, 'M-35-28Q-10-52 24-45', 'rgba(251,250,226,.83)', 2.15);
  ctx.restore();

  ctx.save();
  ctx.translate(21, 13);
  ctx.rotate(Math.sin(phase + .9) * .18);
  shape(ctx, 'M4-4Q-8-8-21 6Q-28 18-17 22Q-4 24 6 8Q10 1 4-4Z',
    linear(ctx, 4, -6, -23, 21, [0, '#c0cfba'], [.47, '#869e9e'], [1, '#5f7488']), '#738c95', 1.2);
  line(ctx, 'M4 0Q-9 7-20 15M3 5Q-7 14-16 17', 'rgba(229,236,206,.71)', 1.05);
  ctx.restore();

  cheek(ctx, 48, 19, 14.7, 'rgba(247,145,153,.82)');
  eye(ctx, 48, -12, 15.8, '#dbbc79', openness);
  smile(ctx, 68, 9, .85, happy, '#4b4352', 'dimple');
}

const boxfishSpots = [
  [-40, -21, 4.0], [-28, -36, 3.5], [-11, -36, 3.9], [7, -34, 4.3], [24, -34, 3.1],
  [-31, -6, 4.8], [-15, -19, 4.7], [2, -16, 3.7], [20, -17, 4.9], [-44, 4, 3.2],
  [-24, 11, 4.3], [-7, -1, 5.0], [25, 1, 3.2], [-36, 23, 3.4], [-15, 30, 4.5],
  [0, 19, 3.7], [17, 28, 4.0], [30, 17, 3.5], [41, 32, 3.1], [52, 25, 2.8],
];

function boxfish(ctx, phase, openness, happy) {
  const fin = linear(ctx, -92, -22, -53, 27, [0, '#ffe8a0'], [.44, '#efbd55'], [1, '#bd8738']);
  ctx.save();
  ctx.translate(-49, 4);
  ctx.rotate(Math.sin(phase) * .14);
  ctx.translate(49, -4);
  shape(ctx, 'M-44-1Q-62-3-79-18Q-96-22-93-6Q-88 5-95 15Q-101 23-88 27Q-74 29-59 16L-43 9Z',
    fin, '#b08740', 1.6);
  line(ctx, 'M-89-14Q-78-7-59 4M-91 4Q-75 7-60 6M-92 20Q-74 14-59 9',
    'rgba(255,244,172,.70)', 1.25);
  ctx.restore();
  shape(ctx, 'M-42-31Q-46-52-28-53Q-16-50-13-39L-15-30Z', fin, '#b38a42', 1.45);
  shape(ctx, 'M-45 20Q-50 44-33 47Q-23 45-20 34L-22 25Z', fin, '#b38a42', 1.35);

  const body = shape(ctx, 'M-56-16Q-53-33-37-41L20-46Q38-47 48-39L62-25Q68-18 68-8Q67 1 74 2Q81 5 75 11L67 18Q63 35 47 42Q28 48 9 44L-30 39Q-45 36-52 22Q-61 8-56-16Z',
    linear(ctx, -25, -46, 26, 49, [0, '#fff2a4'], [.24, '#ffe078'], [.48, '#f4bf54'],
      [.76, '#efa849'], [1, '#d98949']), '#a97639', 2.25);
  ctx.save();
  ctx.clip(body);
  shape(ctx, 'M-61-29L34-44Q50-44 64-23L37-27L-43-22L-60-7Z',
    linear(ctx, 1, -43, 2, -22, [0, '#fff4b3'], [1, '#ffdb73']));
  shape(ctx, 'M37-30Q45-30 65-23L80 5Q80 36 49 45L26 50Q43 39 43 21Q44 4 37-30Z',
    linear(ctx, 51, -31, 51, 45, [0, '#ffdf8c'], [.6, '#ffc86f'], [1, '#e79a5b']));
  for (const [x, y, size] of boxfishSpots) {
    disk(ctx, x, y, size + .8, size * .9 + .4, '#e5a14c', -.23);
    disk(ctx, x, y, size, size * .9, '#594137', -.23);
    disk(ctx, x - size * .18, y - size * .26, size * .29, size * .20, 'rgba(255,212,142,.42)', -.23);
  }
  sheen(ctx, 6, -35, 37, 12, -.03, 'rgba(255,246,187,.73)');
  sheen(ctx, 53, 30, 20, 10, -.65, 'rgba(255,231,162,.69)');
  line(ctx, 'M-38-33Q-17-36 7-37Q18-39 27-36', 'rgba(255,249,204,.81)', 2.15);
  ctx.restore();

  ctx.save();
  ctx.translate(9, 9);
  ctx.rotate(Math.sin(phase + .85) * .29);
  shape(ctx, 'M4-5Q-8-8-17 3Q-26 15-16 18Q-5 19 4 7Q11 0 4-5Z',
    linear(ctx, -2, -8, -19, 15, [0, '#ffe698'], [.54, '#efb865'], [1, '#d98b48']), '#c89153', 1.25);
  line(ctx, 'M3-1Q-8 4-15 11M2 3Q-6 11-14 14', '#ffe2a0', 1.05);
  ctx.restore();

  cheek(ctx, 54, 19, 15.2, 'rgba(249,125,147,.78)');
  eye(ctx, 49, -11, 15.4, '#ecb457', openness);
  if (happy) {
    smile(ctx, 69, 7, .97, true, '#784638');
  } else {
    shape(ctx, 'M65 5Q71 3 73 7Q74 13 68 12Q64 10 65 5Z', '#844e3d', '#eea46d', 1.45);
    disk(ctx, 68.7, 9.8, 1.38, .72, '#f59b95', .2);
  }
}

const pufferMarks = [
  [-36, -19, 1.8], [-47, -8, 2.3], [-39, 4, 2.1], [-27, 13, 1.8], [-17, 29, 2.1], [-37, 24, 1.85],
  [-2, -37, 2.15], [14, -33, 2.4], [26, -38, 1.9], [3, -14, 2.25], [19, -18, 1.75],
  [-15, -13, 2.25], [-6, 9, 2.2], [9, 25, 1.9], [28, 35, 1.8], [14, 7, 1.95], [44, -32, 1.55],
];

function puffer(ctx, phase, openness, happy) {
  const fin = linear(ctx, -82, -25, -44, 30, [0, '#f7e4bc'], [.5, '#e7c6a0'], [1, '#bd957c']);
  ctx.save();
  ctx.translate(-46, 0);
  ctx.rotate(Math.sin(phase) * .17);
  ctx.translate(46, 0);
  shape(ctx, 'M-41 1Q-58-6-75-21Q-91-29-91-12Q-81 2-91 15Q-94 25-82 26Q-64 27-43 9Z',
    fin, '#ae8c78', 1.55);
  line(ctx, 'M-87-15Q-71-3-55 3M-89 18Q-72 8-55 6', 'rgba(255,248,220,.69)', 1.35);
  ctx.restore();
  shape(ctx, 'M-36-25Q-42-49-24-51Q-14-48-7-36Z', fin, '#ae8c78', 1.5);
  const body = shape(ctx, 'M-57-4Q-60-9-63-16Q-63-19-55-17L-51-26Q-54-29-54-36Q-52-40-45-34L-34-43Q-36-47-33-54Q-31-57-25-47L-13-51Q-13-56-8-62Q-5-64-1-53L10-53Q12-60 18-61Q20-60 22-52L32-49Q38-55 42-55Q45-53 43-44L50-38Q62-32 66-19Q70-12 69-4Q74-1 77 4Q82 10 75 16L68 20Q66 31 56 39Q44 50 31 54L27 59Q24 63 21 56L9 58Q4 65 0 65Q-3 63-2 57L-14 55Q-20 62-24 59Q-26 57-25 51L-37 44Q-44 47-48 44Q-49 41-44 37Q-57 25-58 11Q-65 9-66 5Q-66 1-57-4Z',
    linear(ctx, -22, -59, 10, 60, [0, '#e6c18e'], [.23, '#cfaa81'], [.48, '#dab891'], [.71, '#fff1d2'],
      [.89, '#fff7de'], [1, '#e2ccb2']), '#9d7e70', 2.15);
  ctx.save();
  ctx.clip(body);
  const blotch = linear(ctx, -11, -55, -7, 24, [0, '#7a6055'], [.48, '#89675a'], [1, '#af8774']);
  shape(ctx, 'M-56-40Q-47-51-35-47Q-29-45-30-36Q-34-27-43-28Q-51-28-56-32Z', blotch);
  shape(ctx, 'M-17-53Q-3-59 8-55Q17-51 15-43Q11-37 1-37Q-12-35-19-42Q-24-47-17-53Z', blotch);
  shape(ctx, 'M-23-11Q-24-23-16-26Q-1-30 4-22Q6-14-2-10Q-9-5-15-5Q-20-5-23-11Z', blotch);
  shape(ctx, 'M24-28Q33-35 43-33Q52-32 53-26Q52-21 44-18Q32-15 26-18Q22-21 24-28Z', blotch);
  shape(ctx, 'M-43 6Q-36 1-29 4Q-21 6-27 12Q-35 21-43 16Q-47 13-43 6Z', blotch);
  for (const [x, y, size] of pufferMarks) disk(ctx, x, y, size, size * .78, '#8f6a5f', -.24);
  line(ctx, 'M-37-11L-31-19L-28-12M-7 1L-1-8L2-2M14 19L19 11L22 16M-28 34L-22 28L-17 33',
    'rgba(255,242,206,.73)', 1.3);
  sheen(ctx, 13, -43, 39, 14, .09);
  sheen(ctx, 24, 39, 34, 14, -.27, 'rgba(255,250,224,.82)');
  line(ctx, 'M-32-30Q-12-49 18-47', 'rgba(255,246,215,.82)', 2.15);
  ctx.restore();
  ctx.save();
  ctx.translate(17, 16);
  ctx.rotate(Math.sin(phase + 1) * .23);
  shape(ctx, 'M3-3Q-10-9-22 7Q-29 20-15 21Q-5 19 5 7Q8 0 3-3Z', fin, '#b9977e', 1.2);
  line(ctx, 'M3 0Q-9 4-20 14M3 4Q-8 13-16 16', '#fff0c9', 1.1);
  ctx.restore();
  cheek(ctx, 53, 20, 17, 'rgba(245,140,153,.86)');
  eye(ctx, 49, -12, 17.2, '#dca369', openness);
  smile(ctx, 68, 10, .95, happy, '#88584d', 'double');
}

function idol(ctx, phase, openness, happy) {
  const flutter = Math.sin(phase * .76);
  ctx.save();
  ctx.translate(-51, 6);
  ctx.scale(.84 + Math.sin(phase) * .16, 1);
  ctx.translate(51, -6);
  shape(ctx, 'M-47 0Q-64-7-87-20Q-97-24-92-12Q-83 2-91 18Q-99 30-87 27Q-68 24-48 11Z',
    linear(ctx, -91, -21, -61, 27, [0, '#748197'], [.29, '#41495e'], [.72, '#414557'], [1, '#777784']),
    '#374859', 1.65);
  line(ctx, 'M-89-15Q-74-4-57 4M-87 21Q-72 12-57 8', 'rgba(202,217,218,.49)', 1.15);
  ctx.restore();

  shape(ctx, 'M-49 10Q-34 41-6 58Q6 64 11 56Q8 40 26 24L5 13Z',
    linear(ctx, -17, 25, 3, 58, [0, '#ffda76'], [.56, '#eab65e'], [1, '#a17653']), '#92745a', 1.55);
  const streamerTip = -71 + flutter * 7;
  shape(ctx, `M-56-2Q-42-43-10-64Q15-80 ${streamerTip} -93Q-24-107 2-91Q27-75 22-43L-8-23Z`,
    linear(ctx, -28, -98, 3, -21, [0, '#fff9dc'], [.33, '#fff2b8'], [.73, '#f5c764'], [1, '#a37563']), '#a08c69', 1.5);
  line(ctx, `M${streamerTip + 14} -94Q-20-96 0-78Q9-68 7-54`, '#fff6d0', 1.6);
  const body = shape(ctx, 'M-57 3Q-52-17-41-34Q-27-54-8-53Q13-54 35-39Q43-33 46-25Q49-18 55-13L72-9Q81-8 81-2Q81 5 72 9L57 11Q50 15 47 22Q37 41 13 50Q-10 58-33 40Q-51 26-57 10Z',
    linear(ctx, -11, -55, 13, 54, [0, '#fff6d3'], [.34, '#fff2c8'], [.67, '#e4dfd0'], [1, '#b8b1bb']),
    '#747485', 2.25);
  ctx.save();
  ctx.clip(body);
  shape(ctx, 'M-55-26Q-37-45-24-46Q-11-15-11-2Q-14 21-12 38L-4 63L-28 55Q-37 37-40 22Q-43 5-50-4Z',
    linear(ctx, -30, -50, -25, 54, [0, '#515d6d'], [.52, '#29364b'], [1, '#485271']));
  shape(ctx, 'M-11-58Q6-54 22-43Q15-28 16-15Q12 5 17 18Q22 31 29 46L15 58Q7 49 0 31Q-7 12-7-1Q-8-16-19-42Z',
    linear(ctx, 1, -48, 7, 50, [0, '#fff2a3'], [.48, '#ffd376'], [1, '#efad5c']));
  shape(ctx, 'M27-50Q50-35 58-14Q61-4 57 13Q50 22 44 30Q36 41 25 50L17 53Q18 43 23 36Q26 28 24 17Q17 4 17-11Q17-30 27-50Z',
    linear(ctx, 38, -48, 36, 54, [0, '#586477'], [.51, '#2c344a'], [1, '#46425e']));
  shape(ctx, 'M53-26Q59-20 62-15Q67-13 82-9L74 3Q65 2 61 1Q58-11 53-15Z', '#f9bd55', '#6b5a63', 1.35);
  sheen(ctx, 14, -41, 32, 13, .16);
  sheen(ctx, 26, 34, 28, 10, -.45, 'rgba(255,240,192,.64)');
  line(ctx, 'M-31-32Q-12-53 12-46', '#fff9dfbd', 2.1);
  line(ctx, 'M37-29Q46-26 48-20M38-25Q44-23 45-18', 'rgba(255,243,215,.59)', 1.25);
  ctx.restore();

  ctx.save();
  ctx.translate(16, 16);
  ctx.rotate(Math.sin(phase + 1.4) * .16);
  shape(ctx, 'M5-6Q-7-10-19 2Q-26 13-15 18Q-5 21 6 7Q11 0 5-6Z',
    linear(ctx, 6, -6, -21, 18, [0, '#fff0bd'], [.42, '#ecd095'], [1, '#9c90a0']), '#9a8892', 1.18);
  line(ctx, 'M3-1Q-8 3-17 12M3 3Q-8 12-15 15', '#fff2c598', 1.0);
  ctx.restore();

  cheek(ctx, 47, 15, 15.1, 'rgba(244,142,172,.81)');
  eye(ctx, 39, -14, 15.5, '#f0c779', openness);
  smile(ctx, 72, 3, .72, happy, '#73545a', 'dimple');
}

function milkfish(ctx, phase, openness, happy) {
  const fin = linear(ctx, -107, -35, -39, 35, [0, '#d6efb8'], [.37, '#91b9aa'],
    [.68, '#649a98'], [1, '#446682']);
  ctx.save();
  ctx.translate(-62, 3);
  ctx.scale(.88 + Math.sin(phase) * .12, 1);
  ctx.translate(62, -3);
  shape(ctx, 'M-58 1Q-76-12-104-36Q-114-45-113-34Q-107-18-92-2Q-88 2-93 8Q-105 20-111 35Q-114 44-104 38Q-76 22-58 7Z',
    fin, '#527b7d', 1.6);
  line(ctx, 'M-106-33Q-92-15-65 2M-106 35Q-88 17-65 5', '#e3fae099', 1.2);
  ctx.restore();

  shape(ctx, 'M-23-18Q-17-38-5-50Q1-54 6-46Q18-29 31-22L8-18Z',
    linear(ctx, 2, -51, 6, -23, [0, '#b8d5a1'], [.49, '#6d9a8f'], [1, '#416f7a']),
    '#68978f', 1.45);
  shape(ctx, 'M-39 15Q-39 34-22 37Q-10 34-1 20Z', fin, '#709d96', 1.4);
  const body = shape(ctx, 'M-66 3Q-49-10-32-20Q-8-33 19-36Q48-39 68-25Q82-15 79 0Q79 16 63 25Q40 39 10 36Q-16 34-42 22Q-57 15-66 8Z',
    linear(ctx, 0, -38, 17, 38, [0, '#68947d'], [.28, '#8fbca2'], [.50, '#c4dcc4'],
      [.68, '#f8f4d9'], [1, '#c4d5d6']), '#688684', 2.15);
  ctx.save();
  ctx.clip(body);
  line(ctx, 'M-59 5Q-24-1 5-4Q34-7 65-8', '#55878483', 1.65);
  sheen(ctx, 5, -10, 56, 11, -.12, 'rgba(235,249,207,.80)');
  sheen(ctx, 35, 21, 35, 11, -.12, 'rgba(255,255,230,.71)');
  line(ctx, 'M-37-16Q0-38 35-31', '#f1ffe285', 2.05);
  for (const [x, y] of [[-41, 2], [-24, 5], [-8, 0], [9, 3], [24, 2]]) {
    flecks(ctx, x, y, 1.04, '#f7f9dcaa', 5);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(27, 10);
  ctx.rotate(Math.sin(phase + .75) * .17);
  shape(ctx, 'M5-4Q-6-8-25 8Q-28 13-23 16Q-13 18 1 10Q10 4 5-4Z',
    linear(ctx, 2, -6, -23, 16, [0, '#e7eec2'], [.56, '#a4b7a1'], [1, '#688b90']), '#8bac9d', 1.2);
  line(ctx, 'M3 0Q-10 5-22 11M2 5Q-9 10-20 14', '#edf7d195', 1.05);
  ctx.restore();
  cheek(ctx, 51, 17, 14, 'rgba(238,158,169,.72)');
  eye(ctx, 55, -10, 15.1, '#bfcb8e', openness);
  smile(ctx, 72, 8, .87, happy, '#607676', 'smile');
}

function mullet(ctx, phase, openness, happy) {
  const fin = linear(ctx, -92, -27, -45, 34, [0, '#a7baba'], [.45, '#7d969f'], [1, '#67758b']);
  ctx.save();
  ctx.translate(-52, 3);
  ctx.rotate(Math.sin(phase) * .11);
  ctx.translate(52, -3);
  shape(ctx, 'M-48-2Q-68-11-93-24Q-103-28-101-20Q-97-7-89 0Q-84 5-91 11Q-99 18-100 25Q-101 33-92 29Q-68 22-48 9Z',
    fin, '#60788a', 1.6);
  line(ctx, 'M-94-19Q-80-7-61 2M-96 24Q-78 13-61 6', '#dae9e587', 1.18);
  ctx.restore();

  shape(ctx, 'M-38-20Q-34-35-26-41Q-19-41-12-25Z', fin, '#60788a', 1.45);
  shape(ctx, 'M-3-26Q0-39 11-51Q15-52 17-43Q23-29 32-23Z',
    linear(ctx, 11, -52, 14, -25, [0, '#abb9a9'], [.46, '#80988d'], [1, '#647c89']),
    '#677d86', 1.5);
  line(ctx, 'M8-40L13-49M11-33L16-42M16-29L20-35', '#d3e3cb77', 1.08);
  shape(ctx, 'M-34 20Q-31 39-14 40Q-4 38 4 24Z', fin, '#738998', 1.4);
  const body = shape(ctx, 'M-58 4Q-47-8-34-17Q-12-31 16-35Q40-39 62-33Q76-29 79-17L80 5Q78 23 61 29Q40 39 10 37Q-17 34-39 23Q-53 15-58 8Z',
    linear(ctx, -4, -37, 14, 37, [0, '#879b82'], [.28, '#9fb6a3'], [.50, '#c5d5cd'],
      [.69, '#ebede1'], [1, '#b9c5cf']), '#607684', 2.2);
  ctx.save();
  ctx.clip(body);
  for (let i = 0; i < 6; i += 1) {
    const y = -18 + i * 7.1;
    line(ctx, `M-49 ${y * .50 + 4}Q-3 ${y - 1} 45 ${y + 1}`,
      i < 3 ? '#6b706a9c' : '#777e85a4', 1.35);
  }
  sheen(ctx, 12, -24, 44, 10, -.08, 'rgba(236,246,220,.78)');
  sheen(ctx, 47, 23, 30, 9, -.18, 'rgba(255,239,218,.70)');
  line(ctx, 'M-28-18Q-6-29 25-32Q43-33 59-28', '#ebf9dc88', 2.0);
  ctx.restore();
  ctx.save();
  ctx.translate(28, 10);
  ctx.rotate(Math.sin(phase + .84) * .20);
  shape(ctx, 'M3-5Q-5-10-17-1Q-30 8-26 14Q-23 21-8 17Q5 11 7 3Q9-2 3-5Z',
    linear(ctx, 6, -7, -22, 18, [0, '#d4e6d6'], [.47, '#91a8b3'], [1, '#677f93']), '#7d96a2', 1.2);
  line(ctx, 'M2-1Q-14 5-22 12M2 4Q-9 11-19 15', '#eef3d5b3', 1.05);
  ctx.restore();
  cheek(ctx, 56, 17, 14.6, 'rgba(236,155,171,.8)');
  eye(ctx, 59, -11, 15.2, '#ddbd7c', openness);
  smile(ctx, 72, 10, .85, happy, '#6d6774', 'dimple');
}

function sergeant(ctx, phase, openness, happy) {
  const clearFin = linear(ctx, -93, -30, -55, 32, [0, '#d5eff4'], [.47, '#a4cddc'], [1, '#729bb7']);
  ctx.save();
  ctx.translate(-51, 2);
  ctx.scale(.86 + Math.sin(phase) * .14, 1);
  ctx.translate(51, -2);
  shape(ctx, 'M-47-1Q-67-18-84-28Q-98-36-94-24Q-90-12-79-3Q-74 3-81 9Q-91 19-96 27Q-98 35-89 34Q-68 29-48 10Z',
    clearFin, '#7799b5', 1.65);
  line(ctx, 'M-92-26Q-81-13-57 2M-93 27Q-77 17-57 7', '#e6feff9b', 1.25);
  ctx.restore();
  shape(ctx, 'M-42-12Q-38-37-23-48L-15-50L-11-49L-7-55L0-53L6-57L11-54L16-57Q34-55 38-42L20-28Z',
    linear(ctx, 7, -57, 2, -29, [0, '#fff2a4'], [.58, '#d4ae72'], [1, '#758aa0']), '#9c927d', 1.55);
  shape(ctx, 'M-36 24Q-32 47-14 53Q1 54 14 38L8 22Z', clearFin, '#7e9ab2', 1.42);
  const body = shape(ctx, 'M-55 4Q-49-10-40-25Q-23-47 8-50Q37-53 56-33Q70-17 70 0Q72 19 58 34Q43 49 17 51Q-11 52-30 35Q-45 22-55 8Z',
    linear(ctx, 1, -49, 10, 50, [0, '#ffe084'], [.29, '#f3db8d'], [.46, '#e2e6cd'],
      [.69, '#c6deeb'], [1, '#9ebbd4']), '#718daa', 2.2);
  ctx.save();
  ctx.clip(body);
  const bands = linear(ctx, -2, -44, 5, 45, [0, '#615d6b'], [.40, '#343f5b'], [.78, '#384b6b'], [1, '#647d99']);
  for (const [x, thickness] of [[-44, 9.3],[-26, 10.4],[-6, 10.7],[15, 10.5],[36, 10.4]]) {
    line(ctx, `M${x + 2} -54Q${x - 3} -29 ${x} -5Q${x + 6} 21 ${x + 1} 52`, bands, thickness);
  }
  sheen(ctx, 26, -37, 33, 11, .10, 'rgba(255,250,199,.80)');
  sheen(ctx, 12, 32, 36, 12, -.25, 'rgba(243,252,255,.71)');
  line(ctx, 'M-35-28Q-12-49 22-44', '#fff5caaf', 2.08);
  ctx.restore();
  ctx.save();
  ctx.translate(16, 13);
  ctx.rotate(Math.sin(phase + .9) * .18);
  shape(ctx, 'M5-5Q-8-10-19 1Q-28 12-20 16Q-6 19 4 7Q10 0 5-5Z',
    linear(ctx, 1, -8, -19, 17, [0, '#f0f7d2'], [.61, '#adcbd7'], [1, '#749cb7']), '#8ab1c3', 1.18);
  line(ctx, 'M2-2Q-7 2-16 10M5 2Q-4 9-15 13', '#f4faffae', 1);
  ctx.restore();
  cheek(ctx, 47, 19, 15.6, 'rgba(255,144,177,.82)');
  eye(ctx, 50, -11, 15.8, '#a9cbd8', openness);
  smile(ctx, 63, 15, .91, happy, '#65708c', 'double');
}

function butterfly(ctx, phase, openness, happy) {
  ctx.save();
  ctx.translate(-49, 3);
  ctx.scale(.87 + Math.sin(phase) * .13, 1);
  ctx.translate(49, -3);
  shape(ctx, 'M-44-4Q-64-15-82-20Q-92-21-89-13Q-84-2-86 8Q-92 22-83 24Q-68 23-45 9Z',
    linear(ctx, -89, 2, -46, 2, [0, '#fff7d9'], [.30, '#fff1b5'], [.56, '#efb95c'], [1, '#da9056']), '#bb9358', 1.6);
  line(ctx, 'M-84-16Q-70-9-56-4M-85 20Q-73 14-56 8', '#fff7bf9e', 1.20);
  ctx.restore();
  shape(ctx, 'M-54-8Q-54-32-36-48Q-21-61-6-64Q12-67 22-57Q29-51 25-39L6-15Z',
    linear(ctx, -25, -61, 6, -32, [0, '#fff39f'], [.54, '#f3c152'], [1, '#e09549']), '#c29352', 1.5);
  shape(ctx, 'M-55 9Q-54 33-35 48Q-14 65-1 58Q10 52 13 36L-2 11Z',
    linear(ctx, -36, 13, 0, 60, [0, '#ffd86f'], [.61, '#edac56'], [1, '#c67b57']), '#b48254', 1.5);
  const body = shape(ctx, 'M-57 3Q-57-18-42-36Q-23-57 4-54Q28-53 46-37Q54-26 58-17Q62-12 72-11Q81-10 80-4Q79 3 71 7L61 12Q57 16 56 25Q45 43 25 51Q0 62-23 48Q-52 33-57 10Z',
    linear(ctx, -13, -53, 13, 53, [0, '#fff4a0'], [.31, '#ffdf76'], [.61, '#f8be54'],
      [.81, '#efab4c'], [1, '#d9905d']), '#bd8a55', 2.25);
  ctx.save();
  ctx.clip(body);
  for (const y of [-38,-26,-14,-2,10,22,34]) {
    line(ctx, `M-61 ${y + 2}Q-10 ${y - 4} 49 ${y + 1}`, '#fff0a780', 1.08);
  }
  shape(ctx, 'M-44-35Q-36-44-23-43Q-7-42 0-31Q7-20 1-9Q-4 1-19 0Q-34-1-44-12Q-52-23-44-35Z',
    linear(ctx, -37, -40, -14, 0, [0, '#514963'], [.58, '#353346'], [1, '#454055']));
  shape(ctx, 'M33-54Q44-46 47-34Q48-17 54-8Q59 5 56 19Q54 35 43 48L27 55Q34 37 34 23Q35 7 29-5Q22-20 25-35L23-51Z',
    linear(ctx, 38, -54, 38, 52, [0, '#5a4f65'], [.57, '#333749'], [1, '#4f4560']));
  sheen(ctx, 15, -37, 27, 12, .20);
  sheen(ctx, 27, 36, 31, 11, -.31, 'rgba(255,233,171,.55)');
  line(ctx, 'M-16-46Q3-56 23-44', '#fff7c398', 2.18);
  ctx.restore();

  ctx.save();
  ctx.translate(20, 10);
  ctx.rotate(Math.sin(phase + .72) * .20);
  shape(ctx, 'M6-4Q-4-10-16 4Q-27 15-18 20Q-7 22 2 11Q10 3 6-4Z',
    linear(ctx, 4, -7, -19, 20, [0, '#fff4ae'], [.53, '#eac275'], [1, '#dfa05a']), '#ca9b53', 1.2);
  line(ctx, 'M2-2Q-7 2-15 10M4 2Q-5 10-15 15', '#fff7c5a8', 1.08);
  ctx.restore();
  cheek(ctx, 52, 16, 14, 'rgba(249,144,158,.80)');
  eye(ctx, 47, -11, 15.4, '#e6c371', openness);
  smile(ctx, 72, 2, .73, happy, '#725b61', 'dimple');
}

function blackporgy(ctx, phase, openness, happy) {
  const shadowFin = linear(ctx, -96, -28, -39, 32, [0, '#a2a8b8'], [.27, '#6f7c91'],
    [.65, '#58667f'], [1, '#414961']);
  ctx.save();
  ctx.translate(-53, 1);
  ctx.scale(.86 + Math.sin(phase) * .14, 1);
  ctx.translate(53, -1);
  shape(ctx, 'M-49-1Q-69-14-96-28Q-107-33-103-22Q-95-8-88 0Q-82 5-92 14Q-103 23-105 29Q-108 35-98 33Q-71 26-49 9Z',
    shadowFin, '#45516c', 1.8);
  line(ctx, 'M-98-24Q-84-10-62 2M-100 28Q-83 14-62 6', '#c7cbdba1', 1.14);
  ctx.restore();

  shape(ctx, 'M-51-8Q-49-28-39-36L-31-34L-29-44L-20-42L-18-52L-10-49L-6-60L2-55L8-65L15-59L22-65Q29-64 33-58L42-53Q49-47 43-38L23-20Z',
    linear(ctx, 2, -66, 9, -31, [0, '#9da5bc'], [.36, '#59637b'], [.70, '#424b68'], [1, '#363d56']),
    '#46516e', 1.7);
  line(ctx, 'M-24-42L-15-34M-11-51L-4-43M1-56L7-43M13-60L18-45M26-58L30-46', '#a6b7c884', 1.16);
  shape(ctx, 'M-40 22Q-35 43-18 50Q-1 58 15 40L10 22Z', shadowFin, '#5f7084', 1.48);

  const body = shape(ctx, 'M-58 3Q-49-14-32-31Q-12-55 13-54Q40-56 58-39Q74-25 77-6Q81 13 67 26Q47 48 20 51Q-12 53-35 33Q-51 20-58 8Z',
    linear(ctx, -6, -54, 14, 52, [0, '#656f88'], [.25, '#77869a'], [.48, '#9cabb6'],
      [.70, '#ccd1d1'], [.89, '#a0acbb'], [1, '#899cb1']), '#485770', 2.2);
  ctx.save();
  ctx.clip(body);
  for (const x of [-36,-18,0,18]) {
    line(ctx, `M${x} -48Q${x + 7} -27 ${x + 6} -6Q${x + 4} 10 ${x + 12} 37`, '#505d7461', 4.25);
  }
  line(ctx, 'M-45 7Q-10-10 25-14Q31-14 35-15', '#54657c81', 1.64);
  for (const [x, y] of [[-32,2],[-18,-3],[-3,4],[11,2],[-21,13],[-4,15],[10,11]]) {
    flecks(ctx, x, y, 1.12, '#e5f1e5a6', 5);
  }
  sheen(ctx, 20, -40, 38, 13, .10, 'rgba(231,241,232,.67)');
  sheen(ctx, 44, 31, 34, 13, -.33, 'rgba(243,234,231,.63)');
  line(ctx, 'M-30-29Q-5-50 27-46', '#e5eceb9d', 2.07);
  ctx.restore();

  ctx.save();
  ctx.translate(20, 13);
  ctx.rotate(Math.sin(phase + .95) * .14);
  disk(ctx, 3,-2.5,4.1,3.0,'#565971');
  shape(ctx, 'M5-3Q-7-11-20 3Q-27 11-22 17Q-14 22-3 13Q9 6 5-3Z',
    linear(ctx, 2, -7, -22, 18, [0, '#d6ded4'], [.57, '#9eabb7'], [1, '#64748c']), '#8294a3', 1.15);
  line(ctx, 'M3-1Q-5 3-19 11M5 2Q-4 8-19 15', '#e5eff1ab', 1.08);
  ctx.restore();
  cheek(ctx, 51, 20, 16, 'rgba(244,145,168,.77)');
  eye(ctx, 51, -11, 16, '#b7cbd8', openness);
  smile(ctx, 69, 11, .98, happy, '#535e77', 'double');
}

function seabass(ctx, phase, openness, happy) {
  const fin = linear(ctx, -102, -34, -42, 35, [0, '#d6c69e'], [.37, '#9eafab'],
    [.67, '#71899f'], [1, '#556f89']);
  ctx.save();
  ctx.translate(-62, 3);
  ctx.scale(.85 + Math.sin(phase) * .15, 1);
  ctx.translate(62, -3);
  shape(ctx, 'M-53 0Q-68-11-98-26Q-109-31-107-22Q-100-7-94-1Q-90 6-96 13Q-103 21-108 27Q-111 35-101 32Q-75 24-53 10Z',
    fin, '#718498', 1.6);
  line(ctx, 'M-101-22Q-87-9-64 2M-103 28Q-87 16-65 6', '#e1ede48d', 1.16);
  ctx.restore();

  shape(ctx, 'M-44-18Q-39-34-30-40Q-23-43-18-36Q-8-29-7-23Z', fin, '#7f939d', 1.43);
  shape(ctx, 'M-4-26L1-38L6-37L11-47L17-44L24-52Q28-53 29-47Q29-34 42-26Z',
    linear(ctx, 20, -51, 19, -25, [0, '#cbbd91'], [.37, '#8a978f'], [1, '#596e82']),
    '#758a96', 1.5);
  line(ctx, 'M14-39L23-48M18-33L28-42M25-31L32-35', '#edf2d180', 1.0);
  shape(ctx, 'M-43 18Q-32 34-18 37Q-6 38 4 29L2 17Z', fin, '#7f939d', 1.42);

  const body = shape(ctx, 'M-68 3Q-53-10-27-22Q4-36 31-37Q56-40 72-26Q79-19 83-13Q89-13 91-9Q94-5 88 0Q92 3 93 8Q94 13 86 18L71 21Q51 34 28 39Q-7 43-39 24Q-55 16-68 9Z',
    linear(ctx, -7, -38, 15, 38, [0, '#698397'], [.24, '#84a0ae'], [.46, '#acc4cc'],
      [.69, '#e5e8dc'], [.86, '#d4cfc8'], [1, '#aebcca']), '#657f92', 2.2);
  ctx.save();
  ctx.clip(body);
  sheen(ctx, 11, -22, 47, 11, -.15, 'rgba(219,248,233,.78)');
  sheen(ctx, 42, 27, 37, 12, -.14, 'rgba(255,240,212,.77)');
  line(ctx, 'M-61 7Q-21-1 12-4Q36-7 63-6', '#60849897', 1.70);
  line(ctx, 'M-32-18Q-1-34 30-32Q44-33 61-27', '#e4f6eca3', 2.0);
  for (const [x, y] of [[-41,4],[-21,3],[-4,1],[11,-3],[26,-7]]) {
    flecks(ctx, x, y, 1.07, '#edf7ec9e', 5);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(35, 10);
  ctx.rotate(Math.sin(phase + 1.08) * .21);
  shape(ctx, 'M5-5Q-3-10-24 1Q-32 8-27 13Q-18 18-2 10Q10 4 5-5Z',
    linear(ctx, 3, -6, -22, 14, [0, '#f0e9c7'], [.57, '#a6b8b3'], [1, '#708d9f']), '#8b9ea7', 1.2);
  line(ctx, 'M3-1Q-11 4-23 9M3 3Q-10 9-21 12', '#f3f7e8b0', 1.05);
  ctx.restore();
  cheek(ctx, 59, 18, 16.2, 'rgba(233,144,167,.78)');
  eye(ctx, 61, -10, 15.3, '#a3c5cb', openness);
  if (happy) {
    smile(ctx, 82, 8, 1.09, true, '#677487');
  } else {
    line(ctx, 'M89 1Q84 4 76 3Q69 1 65 3', '#657786', 2.1);
    line(ctx, 'M83 10Q77 13 70 9', '#f3e5d3b8', 1.3);
  }
}

const artwork = {
  clown: { paint: clown, width: 185, height: 121, x: 13, y: 1, tint: '#ffa477', size: 1.12 },
  jelly: { paint: damselfish, width: 166, height: 117, x: 11, y: 1, tint: '#d8f4ee', size: 1.03, finSpeed: 5.3 },
  tang: { paint: tang, width: 196, height: 124, x: 15, y: -1, tint: '#5ba7ff', size: 1.03 },
  betta: { paint: flyingFish, width: 203, height: 111, x: 19, y: -7, tint: '#d7eaa9', size: .98, finSpeed: 5.6 },
  angel: { paint: emperor, width: 175, height: 114, x: 9, y: 0, tint: '#ffe29b', size: 1 },
  seahorse: { paint: seahorse, width: 112, height: 143, x: -5, y: 0, tint: '#ffd896', size: 1.02, finSpeed: 5.8 },
  ray: { paint: ray, width: 261, height: 151, x: 31, y: 0, tint: '#c6eeed', size: .96, finSpeed: 2.35 },
  lionfish: { paint: lionfish, width: 189, height: 148, x: 15, y: 3, tint: '#e9a3a8', size: 1.02 },
  knifejaw: { paint: knifejaw, width: 185, height: 118, x: 12, y: 2, tint: '#e1dec0', size: 1.05 },
  boxfish: { paint: boxfish, width: 180, height: 106, x: 9, y: 2, tint: '#ffd891', size: .94, finSpeed: 5.7 },
  puffer: { paint: puffer, width: 180, height: 133, x: 8, y: -1, tint: '#f8d6a3', size: .98, finSpeed: 5.2 },
  idol: { paint: idol, width: 183, height: 166, x: 8, y: 19, tint: '#ffe4a8', size: .92, finSpeed: 3.1 },
  milkfish: { paint: milkfish, width: 200, height: 101, x: 17, y: 5, tint: '#d6edc7', size: 1.03, finSpeed: 3.7 },
  mullet: { paint: mullet, width: 188, height: 101, x: 12, y: 6, tint: '#d2ded2', size: 1.02, finSpeed: 4.1 },
  sergeant: { paint: sergeant, width: 177, height: 117, x: 12, y: 2, tint: '#f9e7b1', size: .98, finSpeed: 5.5 },
  butterfly: { paint: butterfly, width: 178, height: 133, x: 6, y: 3, tint: '#ffe08d', size: .95, finSpeed: 5.9 },
  blackporgy: { paint: blackporgy, width: 192, height: 124, x: 13, y: 6, tint: '#d3d9e7', size: 1.07, finSpeed: 3.6 },
  seabass: { paint: seabass, width: 210, height: 99, x: 8, y: 6, tint: '#d2e8e4', size: 1.06, finSpeed: 4.7 },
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
  'shell-mobile'(ctx, phase) {
    const gold = linear(ctx, -38, -83, 29, -6, [0, '#e9ca96'], [.48, '#ae8b6e'], [1, '#6d5662']);
    shape(ctx, 'M-37 1Q-35-12-20-14Q-8-16 0-10Q14-18 28-9Q33-5 38 1Z',
      linear(ctx, -26, -17, 17, 1, [0, '#8eb6b2'], [.54, '#588f94'], [1, '#515f77']), '#8db0b0', 1.35);
    line(ctx, 'M-22-5Q-32-22-30-44Q-30-66-16-81Q1-96 20-86Q31-82 35-73', '#635261', 6);
    line(ctx, 'M-22-5Q-32-22-30-44Q-30-66-16-81Q1-96 20-86Q31-82 35-73', gold, 3.75);
    line(ctx, 'M-27-34Q-29-56-21-68Q-11-88 5-87', '#f1d6a0', 1.25);
    line(ctx, 'M-16-81Q-17-75-14-72Q7-74 29-75', '#b39d84', 1.35);
    const ornaments = [
      [-15, -74, 23, .79, '#f6c3ab', '#b17282'],
      [3, -75, 44, .93, '#f5ecbc', '#ac8786'],
      [23, -77, 25, .77, '#bde7d8', '#6798a8'],
    ];
    for (const [x, y, length, size, light, shadow] of ornaments) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(phase * 1.35 + x * .16) * .115);
      line(ctx, `M0 0Q-2 ${length * .55} 0 ${length}`, '#e2c894', 1.25);
      ctx.translate(0, length);
      ctx.scale(size, size);
      shape(ctx, 'M-10-4Q-15-9-9-12Q-8-16-3-15Q0-19 3-15Q8-16 10-12Q15-9 10-4Q6 1 3 3L-3 3Q-6 1-10-4Z',
        linear(ctx, -7, -15, 4, 5, [0, '#fff4dc'], [.42, light], [1, shadow]), shadow, 1.3);
      line(ctx, 'M0 1Q-2-6-8-11M0 1Q0-8 0-14M0 1Q3-7 8-11', '#fff6e29e', 1.1);
      ctx.restore();
    }
    const shimmer = Math.sin(phase * 1.35 + .48) * 3;
    glow(ctx, 3 + shimmer, -42, 19, 'rgba(255,238,200,.35)');
    disk(ctx, 3 + shimmer, -42, 5.0, 5.0,
      linear(ctx, 1, -46, 5, -37, [0, '#fffce6'], [.55, '#f4ddc7'], [1, '#c5a4a8']));
    disk(ctx, 1.5 + shimmer, -44, 1.48, 1.16, '#fffdf1');
  },
  'night-fan'(ctx, phase) {
    glow(ctx, 0, -58, 79, `rgba(123,144,252,${.23 + Math.sin(phase * 1.35) * .04})`);
    shape(ctx, 'M-41 2Q-38-8-25-12Q-15-18-4-13Q6-19 20-14L34-8Q39-4 42 2Z',
      linear(ctx, -30, -16, 12, 3, [0, '#53678d'], [.54, '#36466a'], [1, '#252e50']), '#7480a3', 1.3);
    line(ctx, 'M-30-6Q-21-11-14-10M16-8Q23-10 29-5', '#9ca6c382', 1.25);

    ctx.save();
    ctx.rotate(Math.sin(phase * .88) * .030);
    shape(ctx, 'M-4-7Q-15-21-34-29Q-52-40-56-55Q-63-66-49-72Q-48-85-34-86Q-26-98-12-94Q-3-106 11-97Q25-103 35-89Q49-91 51-77Q64-72 59-58Q59-45 44-43Q36-31 21-27Q8-20 5-8Z',
      linear(ctx, -38, -95, 27, -14, [0, '#7196e252'], [.47, '#5969c367'], [1, '#342a7791']), '#8eaff079', 1.35);
    const tips = [[-54, -59], [-48, -73], [-36, -85], [-22, -91], [-8, -98],
      [8, -98], [23, -96], [36, -87], [49, -77], [58, -62], [48, -49]];
    const pointOnRib = ([x, y], fraction) => {
      const remainder = 1 - fraction;
      return [x * (fraction * fraction + .82 * fraction * remainder),
        -8 * remainder * remainder - 78 * fraction * remainder + y * fraction * fraction];
    };
    const veins = linear(ctx, -57, -94, 49, -12, [0, '#93f2f6'], [.31, '#7bbae9'], [.60, '#b09af8'], [1, '#625fae']);
    for (const fraction of [.48, .64, .79, .92]) {
      const points = tips.map(tip => pointOnRib(tip, fraction));
      const lace = points.slice(1).map(([x, y], index) => {
        const [left, top] = points[index];
        return `M${left} ${top}Q${(x + left) / 2} ${(y + top) / 2 - 4.5} ${x} ${y}`;
      }).join('');
      line(ctx, lace, veins, fraction > .8 ? .95 : 1.30);
    }
    const ribs = tips.map(([x, y]) => `M0-8Q${x * .41} -39 ${x} ${y}`).join('');
    line(ctx, ribs, '#3b437e', 3.5);
    line(ctx, ribs, veins, 1.9);
    line(ctx, 'M0-4Q-5-12 1-27Q4-34 5-42', '#7891d6', 2.55);
    for (const [index, [x, y]] of tips.entries()) {
      const flicker = (Math.sin(phase * 1.8 + index * .9) + 1) * .44;
      disk(ctx, x, y, 1.25 + flicker, 1.15 + flicker, index % 3 ? '#a3eaf6' : '#e2cbff');
    }
    star(ctx, -37, -76, 2.0 + Math.sin(phase * 1.2) * .6, '#d5faff', 1.3);
    star(ctx, 29, -76, 2.3 + Math.sin(phase * 1.5 + .8) * .6, '#ead9ff', 1.25);
    ctx.restore();
  },
};

export function drawDecorationPortrait(canvas, id) {
  const ctx = canvas.getContext('2d');
  const paint = decorations[id];
  if (!ctx || !paint) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const height = { driftwood: 57, lantern: 82, geode: 67, garden: 55, gate: 94, 'shell-mobile': 92, 'night-fan': 105 }[id];
  const scale = Math.min(canvas.width / 158, canvas.height / (Math.max(height, 70) + 34));
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2 + (height - 6) * scale / 2);
  ctx.scale(scale, scale);
  disk(ctx, 0, 1, 54, 7, 'rgba(15,19,43,.30)');
  paint(ctx, 1);
  ctx.restore();
}

const starterAnchors = [
  [.275, .52], [.53, .275], [.73, .57], [.39, .69],
  [.72, .38], [.21, .34], [.54, .57], [.79, .49],
];
const anchors = [
  ...starterAnchors,
  ...starterAnchors.map(([x, y]) => [1 - x, 1 - y]),
  [.43, .28], [.58, .48], [.77, .28], [.18, .23], [.39, .57], [.63, .70],
];

const decorationPositions = {
  left: { x: .26, y: .88 },
  center: { x: .52, y: .87 },
  right: { x: .76, y: .86 },
};

const gestures = {
  clown: { duration: 1.12, lift: 31, travel: 14, tilt: .16, swell: .095, beats: 1 },
  jelly: { duration: .9, lift: 12, travel: 13, tilt: .23, swell: .12, beats: 3 },
  tang: { duration: .85, lift: 16, travel: 59, tilt: .15, swell: -.08, beats: 1 },
  betta: { duration: 1.24, lift: 55, travel: 31, tilt: .39, swell: -.10, beats: 1 },
  angel: { duration: 1.24, lift: 18, travel: 26, tilt: .36, swell: .05, beats: 2 },
  seahorse: { duration: 1.32, lift: 44, travel: 7, tilt: .16, swell: .075, beats: 2 },
  ray: { duration: 1.30, lift: 18, travel: 53, tilt: .23, swell: .12, beats: 1 },
  lionfish: { duration: 1.30, lift: 12, travel: 12, tilt: .13, swell: .20, beats: 2 },
  knifejaw: { duration: .87, lift: 15, travel: 43, tilt: .20, swell: -.05, beats: 2 },
  boxfish: { duration: .95, lift: 21, travel: 7, tilt: .34, swell: .13, beats: 3 },
  puffer: { duration: 1.55, lift: 7, travel: 6, tilt: .10, swell: .35, beats: 1 },
  idol: { duration: 1.31, lift: 36, travel: 27, tilt: .45, swell: .065, beats: 2 },
  milkfish: { duration: 1.43, lift: 25, travel: 63, tilt: .08, swell: -.095, beats: 1 },
  mullet: { duration: 1.27, lift: 13, travel: 21, tilt: .18, swell: .16, beats: 2 },
  sergeant: { duration: 1.02, lift: 35, travel: 23, tilt: .29, swell: .085, beats: 3 },
  butterfly: { duration: 1.17, lift: 27, travel: 9, tilt: .41, swell: .11, beats: 3 },
  blackporgy: { duration: 1.39, lift: 22, travel: 17, tilt: .19, swell: .24, beats: 1 },
  seabass: { duration: 1.00, lift: 11, travel: 70, tilt: .14, swell: -.12, beats: 2 },
};

const palettes = {
  reef: { particle: '#b9f4ea', light: '#c4ffeb', bubble: 'rgba(183,247,251,.49)' },
  grotto: { particle: '#bdb9ff', light: '#ded2ff', bubble: 'rgba(181,177,250,.53)' },
  moon: { particle: '#e4d6fb', light: '#f3e1ff', bubble: 'rgba(196,215,253,.57)' },
  northeast: { particle: '#c6e4cb', light: '#e7f7da', bubble: 'rgba(166,226,215,.50)' },
  liuqiu: { particle: '#c2f9f9', light: '#e7fff1', bubble: 'rgba(172,230,255,.59)' },
  taijiang: { particle: '#d0e9be', light: '#ecf7cc', bubble: 'rgba(157,218,202,.52)' },
  shitiping: { particle: '#d2faf0', light: '#ebfbff', bubble: 'rgba(160,228,245,.56)' },
  matsu: { particle: '#cddff0', light: '#e8f2ff', bubble: 'rgba(172,205,231,.53)' },
};

const effects = {
  collect: ['#ffecaf', '#fdbb72'],
  clean: ['#e1fffb', '#65e8de'],
  reward: ['#fff3bc', '#ffc97d'],
  unlock: ['#f5e6ff', '#a2c9ff'],
  fish: ['#ffe8c5', '#ff9aab'],
  keepsake: ['#fff2c4', '#ffcce5', '#a9f8ec'],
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

function heart(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  shape(ctx, 'M0 .79C-.31 .49-.96 .05-.96-.39C-.95-.92-.34-1.05 0-.54C.34-1.05 .95-.92 .96-.39C.96 .05 .31 .49 0 .79Z',
    linear(ctx, -.26, -.8, .12, .78, [0, '#ffd1d8'], [.59, '#f286ab'], [1, '#de689d']), '#fff0df', .12);
  disk(ctx, -.53, -.43, .14, .10, '#fff7e5', -.61);
  ctx.restore();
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
  let placedDecorations = [];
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

  function mouth(fish) {
    const reach = fish.art.width * fishScale(fish) * .39 / Math.max(1, width);
    return { x: fish.x + reach * fish.facing, y: fish.y };
  }

  function updatePositions(dt) {
    const motionBlend = motion.matches ? 0 : 1 - Math.exp(-elapsed * 1.15);
    const compact = width < 520 || height < 330;
    swimmers.forEach((fish, index) => {
      const swimTime = elapsed * fish.speed;
      const range = compact ? .072 : .12;
      const rangeX = Math.min(range, fish.goalX - .15, .85 - fish.goalX);
      const rangeY = Math.min(compact ? .067 : .095, fish.goalY - .20, .80 - fish.goalY);
      const pathX = fish.goalX + Math.sin(swimTime + fish.phase) * rangeX * motionBlend;
      const pathY = fish.goalY + Math.sin(swimTime * .73 + fish.phase) * rangeY * motionBlend;
      let targetX = pathX;
      let targetY = pathY;
      if (meal) {
        // Approach from each swimmer's own side. Let the front three eat
        // around the falling pellets while the rest circle the outside.
        const side = Math.sign(fish.goalX - .5);
        if (index < 3) {
          const reach = fish.art.width * fishScale(fish) * .48 / Math.max(1, width);
          const above = index === 1;
          const sink = (3.4 - meal.life) * .038;
          targetX = clamp(meal.x + side * (reach + (above ? -.025 : .035)), .15, .85);
          targetY = clamp(meal.y + sink - (above ? .21 : .015), .20, .79);
        } else {
          targetX = clamp(meal.x + (pathX - .5) * .72 + side * .094, .15, .85);
          targetY = clamp(meal.y + pathY - .46, .2, .8);
        }
      }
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

  function paintBubbleTrail() {
    ctx.save();
    const unit = clamp(height / 380, .65, 1.25);
    // Different rise speeds break the trail into small clusters around the aerator.
    for (let index = 0; index < 19; index++) {
      const phase = index * 2.4;
      const rise = (index * .382 + elapsed * (.095 + (index % 5) * .009)) % 1;
      const y = height * (.86 - rise * .84);
      const x = width * .837 + unit * (Math.sin(phase) * 11 + Math.sin(rise * 15 + phase) * (5 + rise * 12));
      const radius = unit * (1.35 + (index % 4) * .87) * (.7 + rise);
      ctx.globalAlpha = Math.min(1, rise * 6, (1 - rise) * 9) * .8;
      ctx.lineWidth = .85;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.strokeStyle = palette.bubble;
      ctx.stroke();
      disk(ctx, x - radius * .32, y - radius * .47, radius * .32, radius * .17, '#f5fcff', -.57);
      disk(ctx, x + radius * .35, y + radius * .48, radius * .21, radius * .12, palette.light, -.51);
    }
    ctx.restore();
  }

  function fishScale(fish) {
    const size = Math.pow(clamp(Math.min(width / 920, height / 580), .25, 1.36), .62);
    const ageScale = fish.item.juvenile ? .61 : 1;
    const crowdScale = swimmers.length > 7 ? .87 * Math.min(1, Math.sqrt(16 / swimmers.length)) : 1;
    return ageScale * size * fish.art.size * (.84 + fish.y * .26) * crowdScale;
  }

  function fishPose(fish) {
    const gesture = gestures[fish.item.speciesId] ?? gestures.clown;
    const friendly = fish.reaction?.kind === 'friendly';
    const progress = fish.reaction && !motion.matches
      ? clamp((elapsed - fish.reaction.started) / (gesture.duration * (friendly ? 1.35 : 1)), 0, 1)
      : 1;
    const intensity = progress === 1 ? 0 : Math.sin(Math.PI * progress) * (fish.reaction.kind === 'soothe' ? .56 : 1);
    const beat = Math.sin(progress * TAU * (gesture.beats + Number(friendly)));
    const nearFood = Boolean(meal && Math.abs(mouth(fish).x - meal.x) < .1);
    const happy = nearFood || intensity > .28;
    const swimBeat = elapsed * 2.1 + fish.phase;
    const bounce = motion.matches ? 0 : Math.sin(swimBeat) * (happy ? .051 : .031);
    const blinkTime = (elapsed + fish.phase * 1.57) % fish.blinkPeriod;
    const blink = motion.matches || blinkTime > .20 ? 1 : 1 - Math.sin(Math.PI * blinkTime / .20);
    const openness = happy ? Math.min(blink, .68 + Math.cos(swimBeat * 1.6) * .24) : blink;
    const heading = Math.sign(fish.facing || 1);
    const motionScale = clamp(width / 740, .57, 1) * (fish.item.juvenile ? .72 : 1);
    const rise = gesture.lift * intensity * motionScale;
    const travel = gesture.travel * intensity * Math.sin(progress * TAU) * motionScale * heading;
    const scale = fishScale(fish);
    const swell = gesture.swell * intensity;
    // Keep the body round as the swimmer banks and turns away.
    const turn = 1 - Math.abs(fish.facing);
    const stretchX = (1 - turn * .46) * heading * (1 + bounce + swell);
    const stretchY = 1 - bounce + swell * .92;
    const belly = Math.min(width / 2, fish.art.width * scale * Math.abs(stretchX) * .46);
    const x = intensity > 0 ? clamp(fish.x * width + travel, belly, width - belly) : fish.x * width;
    const y = fish.y * height + bounce * 99 - rise * (1 + beat * .16);
    const tilt = motion.matches ? 0 : Math.sin(swimBeat) * (happy ? .09 : .058)
      + gesture.tilt * beat * intensity - heading * turn * .16;
    const phase = elapsed * (fish.art.finSpeed ?? 4.2) + fish.phase + beat * intensity * .91;
    return { x, y, scale, stretchX, stretchY, tilt, phase, openness, happy };
  }

  function orderedSwimmers() {
    return swimmers.map((fish) => ({ fish, pose: fishPose(fish) })).sort((one, two) => one.pose.y - two.pose.y);
  }

  function paintSwimmers() {
    for (const { fish, pose } of orderedSwimmers()) {
      ctx.save();
      ctx.translate(pose.x, pose.y);
      ctx.scale(pose.scale, pose.scale);
      if (hoverId === fish.id) {
        glow(ctx, 0, 1, fish.art.width * .64, fish.art.tint + '34');
        star(ctx, fish.art.width * .37, -fish.art.height * .38, 4.2, '#fff2cd', 1.45);
      }
      ctx.rotate(pose.tilt);
      ctx.scale(pose.stretchX, pose.stretchY);
      ctx.translate(fish.art.x, fish.art.y);
      fish.art.paint(ctx, pose.phase, pose.openness, pose.happy);
      ctx.restore();
    }
  }

  function paintReflectedLight() {
    const band = width * .36;
    const center = width * (.44 + Math.sin(elapsed * .54) * .28);
    ctx.save();
    ctx.translate(center, 0);
    ctx.transform(1, 0, -.42, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = linear(ctx, -band, 0, band, 0,
      [0, 'transparent'], [.24, palette.light + '09'], [.33, palette.light + '23'],
      [.39, palette.light + '05'], [.51, palette.light + '19'], [.75, 'transparent'],
      [.82, palette.light + '13'], [1, 'transparent']);
    ctx.fillRect(-band, 0, band * 2, height);
    ctx.restore();
  }

  function paintDecorations() {
    const scale = clamp(width / 850, .64, 1.2);
    for (const { paint, x, y } of placedDecorations) {
      ctx.save();
      ctx.translate(width * x, height * y);
      ctx.scale(scale, scale);
      disk(ctx, 0, 1, 51, 8, 'rgba(15,19,43,.24)');
      paint(ctx, elapsed + (x - .52) * 3);
      ctx.restore();
    }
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
      if (particle.heart) {
        heart(ctx, particle.x, particle.y, particle.size);
      } else if (particle.star) {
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
    paintDecorations();
    paintBubbleTrail();
    paintSwimmers();
    paintReflectedLight();
    paintPellets();
    paintEffects();
  }

  function cheerAtMeal() {
    if (!meal || meal.cheered.size >= 3 || elapsed < meal.nextHeartAt) return;
    const fish = swimmers.find((swimmer) => !meal.cheered.has(swimmer.id)
      && Math.abs(mouth(swimmer).x - meal.x) < .1 && Math.abs(swimmer.y - meal.y) < .24);
    if (!fish) return;
    meal.cheered.add(fish.id);
    meal.nextHeartAt = elapsed + .47;
    const heading = Math.sign(fish.facing || 1);
    particles.push({
      x: fish.x * width + heading * Math.min(width * .041, 36),
      y: fish.y * height - Math.min(height * .067, 35),
      vx: heading * 11,
      vy: -27,
      life: 1.16,
      size: fish.item.juvenile ? 6 : 8.3,
      heart: true,
    });
  }

  function step(dt) {
    elapsed += dt;
    if (meal) {
      meal.life -= dt;
      if (meal.life <= 0) meal = null;
    }
    updatePositions(dt);
    cheerAtMeal();
    for (const particle of particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.life -= dt * 1.23;
    }
    particles = particles.filter((particle) => particle.life > 0);
    const mouths = pellets.length ? swimmers.map(mouth) : [];
    for (const pellet of pellets) {
      pellet.y += pellet.speed * dt;
      const fishReached = pellet.life < 2.55 && mouths.some(({ x, y }) =>
        Math.hypot(x - pellet.x, y - pellet.y) < .055);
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
      swimmers.forEach((fish) => { fish.reaction = null; });
      updatePositions(0);
      draw();
    } else if (!frame) {
      lastTime = 0;
      frame = window.requestAnimationFrame(loop);
    }
  }

  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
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

  function reactToFish(uid, kind = 'play') {
    const fish = swimmers.find((swimmer) => swimmer.id === uid);
    if (!fish) return false;
    if (fish.reaction && elapsed - fish.reaction.started < .18) return true;
    const pose = fishPose(fish);
    const heading = Math.sign(fish.facing || 1);
    const x = pose.x + heading * Math.min(22, width * .045);
    const y = pose.y - Math.min(31, height * .06);
    if (!motion.matches) {
      fish.reaction = { kind, started: elapsed };
      particles.push({ x, y, vx: 10 * heading, vy: -32, life: 1.28, size: fish.item.juvenile ? 7 : 10, heart: true });
      if (kind === 'friendly') {
        particles.push(
          { x: x - 9, y, vx: -19, vy: -22, life: .92, size: 6, heart: true },
          { x: x + 9, y, vx: 19, vy: -37, life: 1.13, size: 7, heart: true },
        );
      }
    }
    const point = { x: x / Math.max(1, width), y: y / Math.max(1, height) };
    const gift = kind === 'gift';
    floaters(gift ? 'keepsake' : 'fish', point, gift || kind === 'friendly' ? 16 : 8);
    return true;
  }

  function setDecorations(placements) {
    const bySlot = new Map();
    for (const { id, slot } of placements) {
      if (Object.hasOwn(decorations, id) && Object.hasOwn(decorationPositions, slot)) {
        bySlot.set(slot, { paint: decorations[id], ...decorationPositions[slot] });
      }
    }
    placedDecorations = [...bySlot.values()].sort((one, two) => one.y - two.y);
    draw();
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
    };
  }

  function pick(point) {
    return orderedSwimmers().reverse().find(({ fish, pose }) => {
      const dx = point.x * width - pose.x;
      const dy = point.y * height - pose.y;
      const cos = Math.cos(pose.tilt);
      const sin = Math.sin(pose.tilt);
      const radiusX = Math.max(23, fish.art.width * pose.scale * Math.abs(pose.stretchX) * .48);
      const radiusY = Math.max(21, fish.art.height * pose.scale * pose.stretchY * .46);
      const x = (dx * cos + dy * sin) / radiusX;
      const y = (dy * cos - dx * sin) / radiusY;
      return x * x + y * y < 1;
    })?.fish;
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
    if (onFishClick?.(fish.item, point) !== false) reactToFish(fish.id);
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
    getFishPositions() {
      return swimmers.map(({ x, y }) => ({ x, y }));
    },
    getPickupOrigins() {
      return swimmers.map((fish) => {
        const pose = fishPose(fish);
        return { uid: fish.id, speciesId: fish.item.speciesId, x: width ? pose.x / width : fish.x, y: height ? pose.y / height : fish.y };
      });
    },
    reactToFish,
    setDecorations,
    setFish(items) {
      const previous = new Map(swimmers.map((fish) => [fish.id, fish]));
      swimmers = items.flatMap((item, index) => {
        const art = artwork[item.speciesId];
        if (!art) return [];
        const id = item.uid ?? item.id ?? index;
        const existing = previous.get(id);
        const [goalX, goalY] = anchors[index % anchors.length];
        const direction = index % 2 === 0 ? 1 : -1;
        return [{
          item, id, art,
          x: existing?.x ?? goalX,
          y: existing?.y ?? goalY,
          goalX, goalY,
          direction: existing?.direction ?? direction,
          facing: existing?.facing ?? direction,
          reaction: existing?.reaction ?? null,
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
      swimmers.forEach((fish) => { fish.reaction = null; });
      draw();
    },
    setDecoration(id) {
      setDecorations(id ? [{ id, slot: 'center' }] : []);
    },
    feed(point = { x: .51, y: .47 }) {
      const x = clamp(point.x, .15, .85);
      const y = clamp(point.y, .20, .75);
      meal = motion.matches ? null : { x, y, life: 3.4, cheered: new Set(), nextHeartAt: elapsed + .58 };
      pellets = Array.from({ length: 12 }, (_, index) => ({
        x: x + .158 * (Math.random() - .5),
        y: y - index * .008 - (motion.matches ? 0 : .13),
        speed: .041 + Math.random() * .049,
        life: 3.4 + Math.random() * .58,
        phase: index * 2.36,
        size: 1.3 + Math.random() * 1.9,
      }));
      floaters('reward', { x, y: y - .095 }, 8);
    },
    celebrate(kind, point = { x: .51, y: .53 }) {
      floaters(kind, point);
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
