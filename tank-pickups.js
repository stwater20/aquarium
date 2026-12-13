const resources = {
  coin: { name: '貝幣', unit: '枚', maxVisible: 3, portion: 20, interval: 4200, firstDelay: 0 },
  shell: { name: '彩貝', unit: '枚', maxVisible: 1, portion: 3, interval: 5200, firstDelay: 700 },
  pearl: { name: '珍珠', unit: '顆', maxVisible: 1, portion: 1, interval: 5600, firstDelay: 1500 },
};

const keepsakeDesigns = {
  clown: ['#ffeac4', '#f6a583', '#9d4771', 'M18 22Q25 17 30 21M16 26Q24 21 32 26'],
  jelly: ['#edfbff', '#9ac1ec', '#525785', 'M18 19l-2 9M24 18v12M30 19l2 9'],
  tang: ['#d9ffff', '#75c8ff', '#3b54ad', 'M15 26Q19 18 30 20Q35 24 29 28Q26 30 21 27Q18 24 25 23'],
  betta: ['#fbffd0', '#bce791', '#467d74', 'M15 27Q20 19 33 18Q31 23 24 27Q20 29 15 27M15 27l11-4'],
  angel: ['#fff5b9', '#f6c674', '#8663a3', 'M15 20H33M17 24H31M19 28H29'],
  seahorse: ['#fff2bc', '#fab88b', '#995a7a', 'M31 24Q30 17 24 18Q18 18 17 23Q15 30 23 30Q30 30 28 24Q26 20 22 23'],
  ray: ['#e0fff0', '#96d8d4', '#4b758d', 'M16 26Q21 24 24 17Q29 23 33 25Q27 28 25 31Q23 26 16 26Z'],
  lionfish: ['#ffe2dd', '#f3a9ba', '#91527a', 'M24 31L14 20M24 31l-4-13M24 31l4-13M24 31l10-11'],
  knifejaw: ['#f3f5d2', '#b0c8ab', '#586982', 'M17 20l-1 6M22 18l-2 11M27 18l-2 12M32 20l-2 8'],
  boxfish: ['#fff6bc', '#f4ce70', '#946547', 'M19 21h.2M28 20h.2M24 25h.2M20 29h.2M30 27h.2'],
  puffer: ['#fff7d3', '#e7c5a3', '#996178', 'M23 17q5-1 8 3l2 4-2 4-4 2-4 2-5-3-3-5 2-4Z'],
  idol: ['#fff4cf', '#f0d48e', '#655d96', 'M16 28Q17 20 27 18Q31 17 33 19Q25 21 25 27Q24 31 16 28Z'],
  milkfish: ['#edffdd', '#a2d3b0', '#43817f', 'M15 17Q24 19 27 25Q25 28 15 31L21 24ZM27 25h6'],
  mullet: ['#f1f7e2', '#b4c7c3', '#647382', 'M15 20h17M16 24h13M18 28h12'],
  sergeant: ['#fff4b6', '#dccf84', '#5b6987', 'M16 19v8m4-9v11m4-11v12m4-12v11m4-10v8'],
  butterfly: ['#fff3a7', '#f4c273', '#78506c', 'M18 20q3-4 6 0q3 4 0 7q-3 4-6 0q-3-4 0-7ZM31 19v10'],
  blackporgy: ['#e6f2ee', '#a5b7cf', '#58688d', 'M15 28l4-7 3 4 3-7 3 6 4-4v8Z'],
  seabass: ['#eef9e3', '#a4c5cc', '#577b90', 'M14 25q4-8 10-6q6-1 10 4q-5 1-8 4q-8 3-12-2Zm2 0h8'],
};

const kinds = Object.keys(resources);
const offsets = [0, .15, -.15, .29, -.29, .42, -.42];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const keepsakeImages = new Map();
const maxVisibleKeepsakes = 5;

function keepsakeSprite(speciesId) {
  if (!keepsakeImages.has(speciesId)) {
    const [light, shade, ink, emblem] = keepsakeDesigns[speciesId] ?? keepsakeDesigns.clown;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
      <defs><linearGradient id="nacre" x1="0" y1="0" x2=".84" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
      <path d="M24 8C31 5 40 12 42 20C45 30 36 38 25 42Q23 43 21 42C10 38 4 30 6 21C7 13 16 6 24 8Z" fill="${ink}"/>
      <path d="M23 8C30 5 39 11 41 19C44 28 36 36 24 40Q23 41 21 40C11 36 5 29 7 20C8 12 15 6 23 8Z" fill="url(#nacre)" stroke="#fff7d9" stroke-width="1.5"/>
      <path d="M12 22Q11 15 20 12Q26 10 32 12" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>
      <path d="${emblem}" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"/>
      <path d="M37 5q.9 3.1 4 4q-3.1.9-4 4q-.9-3.1-4-4q3.1-.9 4-4Zm4 27q.6 2.2 3 3q-2.4.7-3 3q-.7-2.3-3-3q2.3-.8 3-3Z" fill="#fff2bb" stroke="#c8906a" stroke-width=".55"/>
    </svg>`;
    keepsakeImages.set(speciesId, 'data:image/svg+xml,' + encodeURIComponent(svg));
  }
  return keepsakeImages.get(speciesId);
}

export function createTankPickups(layer, { fishPositions, onTake, onKeepsake, fishLabel } = {}) {
  const drops = new Map();
  const nextSpawn = new Map();
  let activeHabitat;
  let dropId = 0;
  let fishIndex = 0;

  function updateLabel(drop, amount) {
    const resource = resources[drop.kind];
    const label = resource ? `收取 ${amount} ${resource.unit}${resource.name}` : `收取${drop.name}`;
    drop.amount = amount;
    drop.button.title = label;
    drop.button.setAttribute('aria-label', label);
  }

  function remove(drop) {
    drop.button.remove();
    drops.delete(drop.id);
  }

  function locate(kind, source, width, height) {
    const lowPoint = { x: kind === 'shell' ? .22 : .78, y: .82 };
    const origin = source ?? { x: lowPoint.x, y: lowPoint.y + .043 };
    const landing = source
      ? { x: source.x, y: kind === 'keepsake' ? clamp(source.y + .11, .34, .75) : clamp(source.y + .19, .55, .78) }
      : lowPoint;
    const levels = kind === 'keepsake' ? [0, -.13, .10] : [0];

    for (const level of levels) {
      for (const offset of offsets) {
        const x = clamp(landing.x + offset, .1, .9);
        const y = clamp(landing.y + level, .27, .82);
        const clear = [...drops.values()].every(drop => Math.hypot((drop.x - x) * width, (drop.y - y) * height) > 52);
        if (clear) return { x, y, fromX: (origin.x - x) * width, fromY: (origin.y - y) * height };
      }
    }
    return null;
  }

  function spawn({ kind, amount, source, fish }) {
    const { width, height } = layer.getBoundingClientRect();
    if (!width || !height || (!source && (kind === 'coin' || kind === 'keepsake'))) return false;
    const position = locate(kind, source, width, height);
    if (!position) return false;

    const button = document.createElement('button');
    const id = String(++dropId);
    const name = fish ? fishLabel?.(fish) || '魚種收藏品' : '';
    const drop = { id, kind, button, name, fishUid: fish?.uid, ...position };
    button.type = 'button';
    button.className = 'tank-pickup';
    button.dataset.kind = kind;
    button.dataset.pickupId = id;
    if (fish) {
      button.dataset.fishUid = fish.uid;
      button.dataset.species = fish.speciesId;
    }
    button.style.setProperty('--drop-x', `${drop.x * 100}%`);
    button.style.setProperty('--drop-y', `${drop.y * 100}%`);
    button.style.setProperty('--from-x', `${drop.fromX}px`);
    button.style.setProperty('--from-y', `${drop.fromY}px`);
    const art = document.createElement('img');
    art.className = 'resource-sprite';
    art.src = fish ? keepsakeSprite(fish.speciesId) : `./assets/pickups/${kind}.webp?v=7`;
    art.alt = '';
    art.width = 48;
    art.height = 48;
    art.draggable = false;
    button.append(art);
    updateLabel(drop, amount);
    drops.set(id, drop);
    layer.append(button);
    return true;
  }

  function syncKeepsakes(tank, origins) {
    if (!onKeepsake) return;
    const ready = new Map(tank.fish.filter(fish => fish.keepsakeReady).map(fish => [fish.uid, fish]));
    let visible = 0;
    for (const drop of drops.values()) {
      if (drop.kind !== 'keepsake') continue;
      if (ready.delete(drop.fishUid)) visible += 1;
      else remove(drop);
    }
    for (const fish of ready.values()) {
      if (visible >= maxVisibleKeepsakes) break;
      const source = origins.find(origin => origin.uid === fish.uid);
      if (spawn({ kind: 'keepsake', amount: 1, source, fish })) visible += 1;
    }
  }

  layer.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-pickup-id]');
    const drop = drops.get(button?.dataset.pickupId);
    if (!drop) return;
    const keyboard = event.detail === 0 && document.activeElement === button;
    const point = { x: drop.x, y: drop.y };
    remove(drop);
    if (drop.kind === 'keepsake') onKeepsake(drop.fishUid, point, activeHabitat);
    else onTake(drop.kind, drop.amount, point, activeHabitat);
    if (keyboard) (layer.firstElementChild ?? document.getElementById('feed-button'))?.focus({ preventScroll: true });
  });

  return {
    sync(state) {
      const tank = state.habitats[state.activeHabitat];
      const now = performance.now();
      if (state.activeHabitat !== activeHabitat) {
        activeHabitat = state.activeHabitat;
        drops.clear();
        layer.replaceChildren();
        fishIndex = 0;
        for (const kind of kinds) nextSpawn.set(kind, now + resources[kind].firstDelay);
      }

      const origins = fishPositions();
      syncKeepsakes(tank, origins);
      const amounts = tank.fish.length
        ? { coin: state.pendingCoins, shell: tank.pendingShells, pearl: tank.pendingPearls }
        : { coin: 0, shell: 0, pearl: 0 };
      for (const kind of kinds) {
        const resource = resources[kind];
        let remaining = amounts[kind];
        let visible = 0;
        for (const drop of drops.values()) {
          if (drop.kind !== kind) continue;
          if (remaining <= 0) {
            remove(drop);
            continue;
          }
          const amount = Math.min(drop.amount, remaining);
          if (amount !== drop.amount) updateLabel(drop, amount);
          remaining -= amount;
          visible += 1;
        }
        if (remaining <= 0 || visible >= resource.maxVisible || now < nextSpawn.get(kind)) continue;
        const source = kind === 'coin' && origins.length ? origins[fishIndex++ % origins.length] : undefined;
        if (spawn({ kind, amount: Math.min(resource.portion, remaining), source })) {
          nextSpawn.set(kind, now + resource.interval);
        }
      }
    },
  };
}
