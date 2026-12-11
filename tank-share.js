import { decorations, habitats, species } from './game-state.js?v=14';

const habitatIds = new Set(habitats.map(habitat => habitat.id));
const speciesIds = new Set(species.map(fish => fish.id));
const decorationIds = new Set(decorations.map(decoration => decoration.id));
const slots = new Set(['left', 'center', 'right']);
const habitatById = new Map(habitats.map(habitat => [habitat.id, habitat]));
const shareBase = new URL('./', import.meta.url);

function safeName(name) {
  if (typeof name !== 'string') return '';
  return [...name.replace(/[\p{C}]/gu, '').trim()].slice(0, 12).join('');
}

export function tankSnapshot(state) {
  const habitatId = state.activeHabitat;
  const tank = state.habitats[habitatId];
  return {
    habitatId,
    fish: tank.fish.map(({ speciesId, nickname, juvenile }) => ({ speciesId, nickname: safeName(nickname), juvenile })),
    decorations: tank.decorations,
  };
}

export function validateSnapshot(value) {
  if (!value || !habitatIds.has(value.habitatId) || !Array.isArray(value.fish) || !Array.isArray(value.decorations)) return null;
  const habitat = habitatById.get(value.habitatId);
  if (value.fish.length > habitat.capacity || value.decorations.length > slots.size) return null;
  if (!value.fish.every(fish => speciesIds.has(fish?.speciesId))) return null;
  if (!value.decorations.every(item => decorationIds.has(item?.id) && slots.has(item.slot))) return null;
  if (new Set(value.decorations.map(item => item.slot)).size !== value.decorations.length) return null;
  if (new Set(value.decorations.map(item => item.id)).size !== value.decorations.length) return null;
  return {
    habitatId: habitat.id,
    fish: value.fish.map((fish, index) => ({
      uid: `visit-${index}`, speciesId: fish.speciesId, nickname: safeName(fish.nickname), juvenile: fish.juvenile === true,
    })),
    decorations: value.decorations.map(({ id, slot }) => ({ id, slot })),
  };
}

export function snapshotLink(state) {
  const snapshot = tankSnapshot(state);
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
  const key = btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  const url = new URL(shareBase);
  url.hash = `visit=${key}`;
  return url.href;
}

export function readSnapshot(key) {
  if (!/^[A-Za-z0-9_-]{1,5500}$/.test(key || '')) return null;
  try {
    const input = atob(key.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(input, char => char.charCodeAt(0));
    return validateSnapshot(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch {
    return null;
  }
}

export async function downloadTankCard(canvas, habitatName, habitatId) {
  const water = new Image();
  water.src = new URL(`./assets/${habitatId}.webp`, shareBase).href;
  await water.decode();

  const card = document.createElement('canvas');
  const width = 1200;
  const height = Math.round(Math.min(1200, Math.max(600, width * canvas.height / canvas.width)));
  card.width = width;
  card.height = height;
  const ctx = card.getContext('2d');
  const scale = Math.max(width / water.naturalWidth, height / water.naturalHeight);
  const waterWidth = water.naturalWidth * scale;
  const waterHeight = water.naturalHeight * scale;
  ctx.drawImage(water, (width - waterWidth) / 2, (height - waterHeight) * .49, waterWidth, waterHeight);
  const fishScale = Math.min(width / canvas.width, height / canvas.height);
  const fishWidth = canvas.width * fishScale;
  const fishHeight = canvas.height * fishScale;
  ctx.drawImage(canvas, (width - fishWidth) / 2, (height - fishHeight) / 2, fishWidth, fishHeight);

  const shade = ctx.createLinearGradient(0, height - 175, 0, height);
  shade.addColorStop(0, '#00244000');
  shade.addColorStop(1, '#062b40ed');
  ctx.fillStyle = shade;
  ctx.fillRect(0, height - 175, width, 175);
  ctx.fillStyle = '#f0ffff';
  ctx.font = '800 43px "PingFang TC", sans-serif';
  ctx.fillText(habitatName, 44, height - 62);
  ctx.font = '600 23px "PingFang TC", sans-serif';
  ctx.fillStyle = '#c9f5ef';
  ctx.fillText('台灣水族箱・潮汐小境', 46, height - 29);

  const image = await new Promise(resolve => card.toBlob(resolve, 'image/png'));
  if (!image) throw new Error('找不到可用的魚缸照片。');
  const download = document.createElement('a');
  download.href = URL.createObjectURL(image);
  download.download = `台灣水族箱-${habitatName}.png`;
  download.click();
  setTimeout(() => URL.revokeObjectURL(download.href), 1500);
}
