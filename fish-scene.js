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
  shape(ctx, tail, linear(ctx, -100, -21, -70, 24, [0, '#7c2b39'], [.25, '#fb9f43'],
    [.66, '#e65d41'], [1, '#a73338']), '#76263c', 2);
  line(ctx, 'M-99-20Q-94-4-99 23M-92-17Q-85-1-92 20M-84-12Q-77 1-84 15', 'rgba(255,189,92,.52)', 1.3);
  ctx.restore();
  shape(ctx, 'M-37-23C-29-37-8-52 10-50C22-49 27-42 29-35L2-21Z',
    linear(ctx, 5, -52, 1, -26, [0, '#672739'], [.22, '#fa9255'], [1, '#a13442']), '#712c41', 2);
  shape(ctx, 'M-16 25Q-6 53 21 45Q31 40 34 31Z',
    linear(ctx, 9, 23, 9, 46, [0, '#f08345'], [1, '#813450']), '#75304a', 1.5);
  const bodyPath = shape(ctx, body, linear(ctx, -16, -42, 7, 38, [0, '#ffc475'], [.20, '#ffad52'],
    [.48, '#fc7b45'], [.81, '#e65342'], [1, '#a83653']), '#913143', 2);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-61-30Q-47-17-47 1Q-48 16-43 25L-53 33Q-65 9-64-11Z',
    linear(ctx, -48, -21, -52, 28, [0, '#fefef1'], [.42, '#fff5dd'], [1, '#e6a4a2']), '#583040', 3.8);
  shape(ctx, 'M-19-41Q-10-30-6-20Q-3-13 4-9Q16-4 9 5Q0 12 4 24Q7 31 20 39L-1 47Q-17 38-18 21Q-18 13-24 8Q-33 2-27-10Q-24-22-37-39Z',
    linear(ctx, -20, -31, 5, 35, [0, '#fefbef'], [.55, '#fff3da'], [1, '#e7acb1']), '#583040', 4.2);
  shape(ctx, 'M33-43Q38-29 35-15Q33-6 26 4Q22 13 29 22Q33 29 44 32L36 45Q20 39 16 25Q13 15 16 8Q25-10 20-28Z',
    linear(ctx, 29, -33, 31, 32, [0, '#fffdf5'], [.48, '#fff2d6'], [1, '#e7adb0']), '#632f3b', 3.2);
  disk(ctx, -20, -24, 46, 5, 'rgba(255,247,191,.23)', -.16);
  disk(ctx, 32, 25, 46, 9, 'rgba(128,36,101,.16)', -.11);
  flecks(ctx, 36, 2, 1.25, 'rgba(255,228,186,.46)', 12);
  flecks(ctx, -39, -8, 1, 'rgba(255,236,193,.41)', 10);
  ctx.restore();
  ctx.save();
  ctx.translate(12, 10);
  ctx.rotate(Math.sin(phase + .8) * .18);
  shape(ctx, 'M2-5Q-12-8-25 8Q-34 25-18 25Q-1 24 7 10Q9-1 2-5Z',
    linear(ctx, 4, -10, -30, 23, [0, '#ffbc5a'], [.55, '#f0784c'], [1, '#993647']), '#a23d46', 1.4);
  line(ctx, 'M-2 4Q-12 5-22 18M2 6Q-7 13-19 20', 'rgba(255,218,161,.59)');
  ctx.restore();
  eye(ctx, 47, -7, 10, '#e9a357');
  line(ctx, 'M63 9Q59 11 55 10', '#97383d', 1.8);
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
    [.65, '#f6bb3f'], [1, '#d57a35']), '#c18144', 1.8);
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
    linear(ctx, -23, -35, -28, 22, [0, '#2e459f'], [1, '#222d74']));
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

function jelly(ctx, phase) {
  const pulse = Math.sin(phase * .7);
  glow(ctx, -4, -6, 84, 'rgba(151,121,249,.19)');
  ctx.save();
  ctx.scale(1 + pulse * .035, 1 - pulse * .06);
  for (let index = 0; index < 9; index += 1) {
    const x = (index - 4) * 10;
    const length = 34 + (index % 4) * 11;
    const bend = Math.sin(phase * .8 + index * .54) * 13;
    const path = `M${x} 10Q${x + 8 + bend} 23 ${x + bend * .4} 35T${x + bend} ${length + 20}`;
    line(ctx, path, linear(ctx, x, 5, x, length + 12, [0, '#ecd9ff'], [.32, '#ad8df7'],
      [1, 'rgba(115,210,255,.08)']), index % 2 ? 1.6 : 2.2);
    if (index % 2 === 0) {
      disk(ctx, x + bend * .4 + 3, 35, 1.15, 1.1, '#dec6f0');
    }
  }
  const hood = 'M-62 6C-62-17-43-47-16-52C20-63 50-32 61-7Q70 16 54 22Q31 34 12 24Q0 19-8 25Q-22 34-36 24Q-51 25-61 16Q-66 12-62 6Z';
  shape(ctx, hood, linear(ctx, -15, -54, 0, 30, [0, '#f8e7ff'], [.13, '#c4b5ff'],
    [.37, 'rgba(164,143,246,.96)'], [.74, 'rgba(108,135,238,.55)'], [1, 'rgba(211,159,255,.87)']),
    '#d0b9fe', 1.55);
  glow(ctx, -25, -25, 29, 'rgba(255,223,255,.36)');
  glow(ctx, 22, -10, 22, 'rgba(167,240,255,.30)');
  line(ctx, 'M-57 10Q-39-1-23 8T9 10T42 10T60 7', '#f8d7ff', 2.1);
  line(ctx, 'M-54 17Q-38 7-20 17T12 17T43 17T59 14', 'rgba(193,221,255,.85)', 1.45);
  line(ctx, 'M-44-14Q-35-36-12-44Q7-53 26-36', 'rgba(255,247,255,.88)', 2.1);
  line(ctx, 'M-32 7Q-30-17-13-38M-15 10Q-8-20 2-43M8 11Q13-20 13-39M30 13Q38-11 26-34',
    'rgba(233,208,252,.40)', 1.5);
  for (let index = 0; index < 21; index += 1) {
    const angle = index * 2.342;
    const radius = 10 + ((index * 13) % 34);
    disk(ctx, Math.cos(angle) * radius * 1.1, Math.sin(angle) * radius * .57 - 12,
      1.05 + index % 4 * .19, 1, index % 3 ? '#d8c3ff' : '#fff1f5');
  }
  ctx.restore();
}

function betta(ctx, phase) {
  ctx.save();
  ctx.translate(-36, 0);
  ctx.scale(.91 + Math.sin(phase) * .12, 1 + Math.sin(phase + 1) * .063);
  ctx.translate(36, 0);
  const train = 'M-24 0C-46-22-55-46-86-48Q-103-56-115-43Q-105-26-116-20Q-132-4-116 4Q-109 17-118 27Q-123 41-106 43Q-90 38-82 52Q-62 54-55 42Q-45 24-25 8Z';
  shape(ctx, train, linear(ctx, -111, -49, -37, 45, [0, '#ffb488'], [.23, '#f8799c'], [.52, '#a23477'],
    [.77, '#612555'], [1, '#e87291']), '#d376a9', 1.2);
  for (let index = 0; index < 8; index += 1) {
    const y = (index - 3.5) * 11;
    line(ctx, `M-34 5Q-63 ${y * .36} -111 ${y}`, index % 2 ? 'rgba(255,166,178,.55)' : 'rgba(252,123,169,.58)', 1.35);
  }
  line(ctx, 'M-111-43Q-101-27-109-22M-118-14Q-122-6-114 0M-116 22Q-119 33-112 38M-95 40Q-87 41-83 49',
    'rgba(255,228,192,.67)', 1.55);
  ctx.restore();
  shape(ctx, 'M-62-9Q-31-50 2-37Q21-28 33-15L-13 3Z',
    linear(ctx, -13, -42, -9, 0, [0, '#ffbd9d'], [.18, '#ec789b'], [1, '#842657']), '#db779e', 1.45);
  shape(ctx, 'M-46 4Q-41 35-17 46Q2 56 20 42Q16 41 32 24Q41 19 44 13L4 10Z',
    linear(ctx, -27, 16, -13, 46, [0, '#dc5e91'], [.65, '#a73f83'], [1, '#f79ca3']), '#d573a7', 1.25);
  line(ctx, 'M-8 25Q-6 43-16 46M4 25Q4 45-6 49M15 22Q17 39 6 46', 'rgba(255,192,198,.64)', 1.15);
  const body = 'M-59-3Q-44-13-31-16Q0-27 29-19Q48-15 51-5Q56 0 53 7Q48 19 29 24Q5 30-21 20Q-47 11-59 4Z';
  const bodyPath = shape(ctx, body, linear(ctx, -12, -23, 0, 28, [0, '#ffcc99'], [.35, '#ef8a9d'],
    [.70, '#bf4d89'], [1, '#69365e']), '#813961', 1.5);
  ctx.save();
  ctx.clip(bodyPath);
  for (let index = 0; index < 6; index += 1) {
    flecks(ctx, -44 + index * 13, 1 - (index % 2) * 5, .97, 'rgba(255,217,210,.42)', 8);
  }
  line(ctx, 'M-38-9Q1-25 33-13', 'rgba(255,227,195,.5)', 2);
  ctx.restore();
  eye(ctx, 40, -5, 7.7, '#e7a275');
  line(ctx, 'M50 7Q45 9 43 8', '#8c365c', 1.3);
  line(ctx, `M29 13Q19 30 6 ${43 + Math.sin(phase) * 5}`, '#f5adbe', 2.1);
}

function angel(ctx, phase) {
  ctx.save();
  ctx.translate(-42, 0);
  ctx.scale(.91 + Math.sin(phase) * .14, 1);
  ctx.translate(42, 0);
  shape(ctx, 'M-31 2Q-55-19-83-20Q-94-18-84-7Q-78 1-87 18Q-92 28-81 27Q-57 18-31 8Z',
    linear(ctx, -81, -21, -50, 23, [0, '#fff1b0'], [.48, '#d4efd3'], [1, '#509ab3']), '#8fcdc8', 1.4);
  line(ctx, 'M-85-17Q-64-8-48 2M-81 2L-47 5M-83 21Q-67 11-47 7', 'rgba(242,255,221,.65)', 1.1);
  ctx.restore();
  const finFill = linear(ctx, 4, -72, -4, 68, [0, '#fff0a5'], [.23, '#8bd8cd'], [.46, '#327d9e'],
    [.72, '#68c6bc'], [1, '#fae990']);
  shape(ctx, 'M-44-3Q-34-39-5-58Q12-75 30-75Q19-60 18-47Q23-37 31-24L9 3Z', finFill, '#a3dfd8', 1.4);
  shape(ctx, 'M-41 7Q-38 38-17 54Q2 67 13 71Q19 72 13 64Q5 48 26 31L27 14Z', finFill, '#a3e1cf', 1.4);
  line(ctx, 'M24-70Q7-53-5-30M16-60Q-5-49-18-22M7 65Q-8 48-20 34M-5 57Q-20 46-30 29', '#9fe9da', 1.2);
  const bodyPath = shape(ctx, 'M-50 5Q-41-16-23-29Q-3-44 20-32Q35-20 43-10Q49-2 54 1Q60 5 52 9Q43 10 39 19Q24 39 4 42Q-25 44-50 10Z',
    linear(ctx, 0, -35, 18, 42, [0, '#faffd9'], [.25, '#ddf8d6'], [.54, '#9be3cd'],
      [.80, '#6ab9b9'], [1, '#3f8c9e']), '#418691', 1.5);
  ctx.save();
  ctx.clip(bodyPath);
  shape(ctx, 'M-28-50Q-19-25-23 13Q-24 31-17 44L-28 48Q-38 20-35-12L-35-54Z', '#4f90a7');
  shape(ctx, 'M-6-46Q8-22 1 14Q-3 37 4 46L-8 51Q-17 31-12 11Q-8-10-21-35Z', '#3f839f');
  shape(ctx, 'M24-38Q23-16 18-2Q13 18 24 37L14 46Q1 13 8-3Q15-17 13-37Z', '#4b97a9');
  disk(ctx, -15, -22, 32, 4.5, 'rgba(246,255,225,.54)', -.31);
  flecks(ctx, 18, 6, 1.15, 'rgba(250,255,207,.55)', 12);
  ctx.restore();
  eye(ctx, 40, -6, 7.9, '#e9cf7b');
  line(ctx, `M26 24Q21 46 13 ${81 + Math.sin(phase) * 6}M22 27Q12 53 4 ${70 - Math.sin(phase) * 10}`, '#e2edbe', 1.75);
  line(ctx, 'M53 6L48 6', '#549497', 1.2);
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
  line(ctx, 'M10-49Q16-53 25-49', 'rgba(255,249,203,.75)', 1.7);
  flecks(ctx, -11, -36, 1.06, 'rgba(255,245,195,.63)', 8);
  eye(ctx, 23, -42, 7.2, '#f3b76c');
  line(ctx, 'M54-30Q49-27 45-28', '#a85853', 1.3);
}

function ray(ctx, phase) {
  const swim = Math.sin(phase * .77);
  const tail = `M-24 8Q-49 27-69 ${30 + swim * 6}Q-88 32-109 19Q-119 11-126 17`;
  line(ctx, tail, '#292e73', 4.7);
  line(ctx, tail, 'rgba(186,161,240,.82)', 2.4);
  const outline = `M-47 1Q-30-10-18-16Q-15-23-4 ${-36 - swim * 5}Q11-54 22 ${-59 - swim * 10}Q33-58 39-47Q50-33 64-17Q78-7 65 5Q63 8 64 13Q65 19 60 22Q43 35 34 ${46 + swim * 7}Q23 56 17 58Q5 54-6 37Q-23 19-45 11Q-50 8-47 1Z`;
  const top = linear(ctx, 39, -58, 12, 53, [0, '#b7a7f6'], [.21, '#8e83e3'], [.51, '#5656ab'],
    [.77, '#6767c5'], [1, '#bba9f8']);
  const rayPath = shape(ctx, outline, top, '#b8adf1', 1.65);
  ctx.save();
  ctx.clip(rayPath);
  glow(ctx, 18, -21, 42, 'rgba(163,242,255,.28)');
  shape(ctx, 'M-41 1Q-3-18 29-20Q53-17 61-8Q60 9 38 17Q1 19-41 9Z',
    linear(ctx, 16, -23, 16, 17, [0, '#8987df'], [1, '#4f4a97']));
  line(ctx, 'M-45 5Q-7 1 25-8Q43-12 60-8', 'rgba(215,207,255,.48)', 1.65);
  for (let index = 0; index < 34; index += 1) {
    const angle = index * 2.4;
    const radius = 6 + (index * 5 % 38);
    disk(ctx, 17 + Math.cos(angle) * radius, Math.sin(angle) * radius * 1.3,
      1.25 + index % 3 * .28, .7 + index % 4 * .15, index % 4 ? '#a4c4f3' : '#ede5ff');
  }
  ctx.restore();
  disk(ctx, 51, -17, 4.4, 4.9, '#222754');
  disk(ctx, 53, -18.8, 1.5, 1.5, '#e7e6fc');
  disk(ctx, 48, 14, 3.6, 4.2, '#32315f');
  disk(ctx, 49, 12.7, 1.1, 1.3, '#e7e6fc');
}

function lionfish(ctx, phase) {
  const sway = Math.sin(phase) * .1;
  const finFill = linear(ctx, -32, -58, 15, 52, [0, '#fff0ba'], [.37, '#d79390'], [.6, '#b96885'], [1, '#853a5d']);
  ctx.save();
  ctx.translate(-31, 0);
  ctx.rotate(sway);
  ctx.translate(31, 0);
  shape(ctx, 'M-27-4Q-57-31-98-23Q-111-12-99 0Q-105 13-97 24Q-55 23-27 6Z',
    finFill, '#e5ab97', 1.25);
  line(ctx, 'M-100-22Q-79-6-40 1M-105-13Q-79 0-40 2M-104 6Q-74 10-41 4M-99 20Q-69 18-46 7',
    '#f0c2a3', 1.4);
  line(ctx, 'M-92-23Q-83-3-92 23M-80-20Q-69-2-79 21M-68-16Q-57 0-68 18',
    '#854068', 3.2);
  ctx.restore();
  shape(ctx, 'M-44-7L-67-32L-44-24L-59-55L-34-38L-39-68L-19-50L-17-73L-7-56L5-70L13-52L24-60L26-34L45-43L42-15Z',
    finFill, '#e1a2a2', 1.55);
  line(ctx, 'M-59-55L-31-18M-39-68L-19-22M-17-73L-8-21M5-70L7-23M24-60L23-22M45-43L34-18',
    'rgba(255,230,184,.75)', 1.64);
  const bodyPath = shape(ctx, 'M-52 3Q-45-15-17-23Q9-36 33-24Q54-19 59-4Q72 1 71 8Q68 19 48 23Q28 35 5 31Q-22 26-52 10Z',
    linear(ctx, 13, -28, 13, 31, [0, '#fff0c6'], [.35, '#ebba9f'], [.67, '#c58ca0'], [1, '#9b738d']),
    '#8d4c68', 1.6);
  ctx.save();
  ctx.clip(bodyPath);
  for (let index = 0; index < 6; index += 1) {
    const x = index * 20 - 46;
    line(ctx, `M${x + 14}-36Q${x + 16}-20 ${x + 5}-9Q${x}-1 ${x + 5} 11Q${x + 13} 25 ${x + 7} 38`, '#934966', 9.2);
    line(ctx, `M${x + 9}-34Q${x + 12}-20 ${x + 1}-8Q${x - 4}-1 ${x + 1} 11Q${x + 8} 25 ${x + 4} 36`, 'rgba(255,217,171,.59)', 1.2);
  }
  ctx.restore();
  ctx.save();
  ctx.translate(20, 4);
  ctx.rotate(sway * 2);
  shape(ctx, 'M5-6Q-19-5-37 13L-56 19L-44 24L-61 36L-43 35L-52 50L-35 46L-42 60L-22 50L-18 64L-8 53L0 60Q17 40 11 10Z',
    linear(ctx, -55, 20, 10, 16, [0, '#f2cfb0'], [.31, '#cc969f'], [.62, '#a56085'], [1, '#763f6e']),
    '#e2a5a5', 1.3);
  line(ctx, 'M7-2L-53 20M8 1L-59 36M9 4L-51 50M10 8L-41 59M10 12L-18 62M10 17L0 58',
    'rgba(255,207,185,.73)', 1.25);
  line(ctx, 'M-41 22Q-26 38-24 51M-29 16Q-16 34-10 51M-16 11Q-8 26 1 51', 'rgba(117,53,96,.68)', 3.1);
  ctx.restore();
  eye(ctx, 49, -6, 8.8, '#efba83');
  line(ctx, 'M67 8Q62 12 56 10M58-13Q57-20 63-30M54-16Q53-22 55-34', '#ab6680', 1.3);
}

const artwork = {
  clown: { paint: clown, width: 174, height: 103, x: 19, y: 2, tint: '#ffa477', size: 1.1 },
  jelly: { paint: jelly, width: 142, height: 145, x: 0, y: -10, tint: '#c0a1ff', size: 1.04, bidirectional: true },
  tang: { paint: tang, width: 194, height: 104, x: 21, y: -1, tint: '#5ba7ff', size: 1 },
  betta: { paint: betta, width: 182, height: 109, x: 33, y: -1, tint: '#f387a3', size: .96 },
  angel: { paint: angel, width: 153, height: 157, x: 14, y: -3, tint: '#aee6bd', size: .91 },
  seahorse: { paint: seahorse, width: 104, height: 139, x: -3, y: -2, tint: '#ffd896', size: .98 },
  ray: { paint: ray, width: 205, height: 128, x: 25, y: -1, tint: '#bbbaff', size: 1.04 },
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
    swimmers.forEach((fish, index) => {
      const wander = elapsed * fish.speed + fish.phase;
      const timedWander = motion.matches ? 0 : elapsed * fish.speed;
      const range = width < 600 ? .095 : .128;
      const dx = (Math.sin(wander) - Math.sin(fish.phase)) * range;
      const dy = (Math.sin(timedWander * .73 + fish.phase) - Math.sin(fish.phase)) * .11;
      const pathX = motion.matches ? fish.goalX : clamp(fish.goalX + dx, .15, .85);
      const pathY = motion.matches ? fish.goalY : clamp(fish.goalY + dy, .20, .76);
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
      const facing = fish.art.bidirectional ? 1 : fish.facing;
      const phase = elapsed * (fish.speciesId === 'jelly' ? 2.35 : 4.2) + fish.phase;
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
          item, id, art, speciesId: item.speciesId,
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
