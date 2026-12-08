const resources = {
  coin: { name: '貝幣', unit: '枚', maxVisible: 3, portion: 20, interval: 4200, firstDelay: 0 },
  shell: { name: '彩貝', unit: '枚', maxVisible: 1, portion: 3, interval: 5200, firstDelay: 700 },
  pearl: { name: '珍珠', unit: '顆', maxVisible: 1, portion: 1, interval: 5600, firstDelay: 1500 },
};

const kinds = Object.keys(resources);
const offsets = [0, .15, -.15, .29, -.29, .42, -.42];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createTankPickups(layer, { fishPositions, onTake }) {
  const drops = new Map();
  const nextSpawn = new Map();
  let activeHabitat;
  let dropId = 0;
  let fishIndex = 0;

  function updateLabel(drop, amount) {
    const { name, unit } = resources[drop.kind];
    const label = `收取 ${amount} ${unit}${name}`;
    drop.amount = amount;
    drop.button.title = label;
    drop.button.setAttribute('aria-label', label);
  }

  function remove(drop) {
    drop.button.remove();
    drops.delete(drop.id);
  }

  function locate(kind, width, height) {
    let origin;
    let landing;
    if (kind === 'coin') {
      const swimmers = fishPositions();
      if (!swimmers.length) return null;
      origin = swimmers[fishIndex++ % swimmers.length];
      landing = { x: origin.x, y: clamp(origin.y + .19, .55, .78) };
    } else {
      landing = { x: kind === 'shell' ? .22 : .78, y: .82 };
      origin = { x: landing.x, y: landing.y + .043 };
    }

    for (const offset of offsets) {
      const x = clamp(landing.x + offset, .1, .9);
      const y = landing.y;
      const clear = [...drops.values()].every(drop => Math.hypot((drop.x - x) * width, (drop.y - y) * height) > 52);
      if (clear) return { x, y, fromX: (origin.x - x) * width, fromY: (origin.y - y) * height };
    }
    return null;
  }

  function spawn(kind, amount) {
    const { width, height } = layer.getBoundingClientRect();
    if (!width || !height) return false;
    const position = locate(kind, width, height);
    if (!position) return false;

    const button = document.createElement('button');
    const id = String(++dropId);
    const drop = { id, kind, button, ...position };
    button.type = 'button';
    button.className = 'tank-pickup';
    button.dataset.kind = kind;
    button.dataset.pickupId = id;
    button.style.setProperty('--drop-x', `${drop.x * 100}%`);
    button.style.setProperty('--drop-y', `${drop.y * 100}%`);
    button.style.setProperty('--from-x', `${drop.fromX}px`);
    button.style.setProperty('--from-y', `${drop.fromY}px`);
    const art = document.createElement('img');
    art.className = 'resource-sprite';
    art.src = `./assets/pickups/${kind}.webp?v=7`;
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

  layer.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-pickup-id]');
    const drop = drops.get(button?.dataset.pickupId);
    if (!drop) return;
    const keyboard = event.detail === 0 && document.activeElement === button;
    remove(drop);
    onTake(drop.kind, drop.amount, { x: drop.x, y: drop.y }, activeHabitat);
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
        if (remaining > 0 && visible < resource.maxVisible && now >= nextSpawn.get(kind)
          && spawn(kind, Math.min(resource.portion, remaining))) {
          nextSpawn.set(kind, now + resource.interval);
        }
      }
    },
  };
}
