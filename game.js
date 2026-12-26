import { collections, createGame, decorations, expeditions, habitats, holdingCapacity, keepsakes, nightObservation, nurseryDurationSeconds, nurseryShellCost, quests, species, weeklyExpedition } from './game-state.js?v=16';
import { createScene, drawDecorationPortrait, drawPortrait } from './fish-scene.js?v=13';
import { createTankPickups } from './tank-pickups.js?v=11';
import { downloadTankCard, readSnapshot, snapshotLink, tankSnapshot, validateSnapshot } from './tank-share.js?v=16';
import { connectFriends, connectedDestination, disconnectFriends, hasSocialSession, publishedTankLink, socialEnabled, socialRequest } from './social-client.js?v=11';
import { downloadBackup, maxBackupBytes, readRollbackBackup, restoreLocalBackup } from './save-transfer.js?v=13';

const game = createGame();
const number = new Intl.NumberFormat('zh-TW');
const backupDate = new Intl.DateTimeFormat('zh-TW', { dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23' });
const byId = (id) => document.getElementById(id);
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
const rewardIcon = (name) => `<img class="resource-sprite" src="./assets/pickups/${name}.webp?v=7" alt="" width="18" height="18">`;
const amount = (value) => number.format(Math.floor(value));
const escape = (value) => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const speciesById = new Map(species.map((entry) => [entry.id, entry]));
const habitatsById = new Map(habitats.map((entry) => [entry.id, entry]));
const habitatGroups = [
  ['南部與近海離島', ['reef', 'liuqiu']],
  ['東部太平洋', ['shitiping', 'grotto']],
  ['西部與台灣海峽', ['taijiang', 'moon']],
  ['東北海岸與馬祖', ['northeast', 'matsu']],
];
const habitatFilters = [
  ['all', '全部棲地'],
  ['open', '已解鎖'],
  ['locked', '待探索'],
];
const fishFilters = {
  shop: [['all', '全部魚種'], ['buyable', '可購入']],
  compendium: [['all', '全部魚種'], ['logged', '已登錄'], ['missing', '待發現']],
};
const normalizeFishQuery = value => value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
const fishSearchNames = new Map(species.map(entry => [
  entry.id, [entry.name, entry.alias, entry.scientificName].filter(Boolean).map(normalizeFishQuery),
]));
const keepsakesById = new Map(keepsakes.map((entry) => [entry.id, entry]));
const slotLabels = { left: '左側', center: '中央', right: '右側' };
const dailyQuests = quests.filter((quest) => quest.daily).slice(0, 3);
const rarityTypes = { 常見: 'common', 稀有: 'rare', 珍奇: 'epic' };
const stage = byId('tank-stage');
const tankCanvas = byId('tank-canvas');
const roomGlass = byId('room-glass');
const roomSound = byId('room-sound');
const starterPath = byId('starter-path');
const starterNext = byId('starter-next');
const starterPreference = 'tidelight-starter-guide-dismissed';
const emptyTank = document.createElement('div');
emptyTank.className = 'tank-empty';
emptyTank.innerHTML = `<p>這座魚缸還沒有住民</p><div class="empty-tank-actions">
  <button type="button" class="button button-primary" data-action="shop">${icon('fish')}魚種商店</button>
  <button type="button" class="button button-quiet" data-action="holding" hidden>${icon('shell')}暫養池</button>
</div>`;
const emptyHolding = emptyTank.querySelector('[data-action="holding"]');
const dialog = byId('game-dialog');
const dialogContent = byId('dialog-content');
const toastRegion = byId('toast-region');
const harvestButton = byId('harvest-button');
const nurseryButton = document.querySelector('[data-action="nursery"]');
const nurseryStatus = byId('nursery-status');
const inspectFish = byId('tank-inspect');
const tankHint = byId('tank-hint');
const residentsButton = document.querySelector('.tank-residents');
const dialogToastRegion = document.createElement('div');
dialogToastRegion.className = 'toast-region dialog-toast-region';
dialogToastRegion.setAttribute('role', 'status');
dialogToastRegion.setAttribute('aria-live', 'polite');
dialogToastRegion.setAttribute('aria-atomic', 'false');
dialog.insertBefore(dialogToastRegion, dialogContent);
const scene = createScene(tankCanvas, {
  onFishClick: (fish) => petResident(fish.uid),
});
const tankPickups = createTankPickups(byId('tank-pickups'), {
  fishPositions: () => scene.getPickupOrigins(),
  fishLabel: (fish) => keepsakesById.get(fish.speciesId)?.name ?? '魚種收藏品',
  onTake: collectTankPickup,
  onKeepsake: takeKeepsake,
});

const modalLabels = {
  shop: ['潮間市集', '魚種商店'],
  compendium: ['海洋紀錄', '台灣魚類圖鑑'],
  decorate: ['水下造景', '佈置魚缸'],
  journal: ['航行紀錄', '航海日誌'],
  settings: ['遊戲選項', '設定'],
  backups: ['', '備份與還原'],
  habitats: ['潮汐海圖', '選擇魚缸'],
  fish: ['生物觀察', '魚種資訊'],
  nursery: ['魚缸日常', '育幼所'],
  residents: ['魚缸日常', '魚缸住民'],
  'manage-fish': ['住民管理', '管理這尾魚'],
  holding: ['住民管理', '暫養池'],
  rehome: ['住民管理', '確認送養'],
  collection: ['魚種寶物', '收藏'],
  observations: ['台灣海域', '海域觀察'],
  'share-tank': ['魚缸相簿', '分享魚缸'],
  visit: ['水族箱參觀', '魚友的魚缸'],
  friends: ['魚友互助', '魚友'],
};

const soundNotes = {
  feed: [392, 523.25],
  collect: [523.25, 659.25, 783.99],
  clean: [440, 587.33],
  reward: [523.25, 659.25, 783.99, 1046.5],
  unlock: [392, 523.25, 659.25, 783.99],
  fish: [493.88, 659.25],
  fry: [587.33, 739.99, 880, 1174.66],
  equip: [440, 554.37, 659.25],
};

let audioContext;
let view = null;
let dialogTrigger = null;
let lastQuestKey;
let lastTankKey;
let lastNurseryKey;
let lastObservationKey;
let lastHabitat;
let selectedFishId;
let visitingScene;
let visitingTank;
let visitingProfile;
let visitLoading = false;
let visitError = '';
let visitRun = 0;
let friendAccount;
let friendLoading = false;
let friendError = '';
let pendingBackup = null;
let backupFeedback = null;
let backupReadId = 0;
let backupBusy = false;
let starterDismissed = false;
try {
  starterDismissed = localStorage.getItem(starterPreference) === 'yes';
} catch {
  // A storage restriction should not prevent the aquarium from starting.
}

const starterSteps = {
  feed: ['餵魚一口點心', '撒下飼料，看看魚兒游過來用餐。', '餵食'],
  pet: ['和魚兒打聲招呼', '點魚就能和牠玩，第一次互動會留下魚種信物。', '逗一尾魚'],
  pickup: ['撿起第一件信物', '點一下魚缸裡的信物，就能收入收藏。', '找出信物'],
};

function playSound(kind) {
  if (!game.state.sound) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    const notes = soundNotes[kind] ?? soundNotes.feed;
    const start = audioContext.currentTime + 0.01;

    for (const [index, note] of notes.entries()) {
      const time = start + index * 0.065;
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = note;
      volume.gain.setValueAtTime(0.0001, time);
      volume.gain.exponentialRampToValueAtTime(0.075 / notes.length * 2, time + 0.025);
      volume.gain.exponentialRampToValueAtTime(0.0001, time + 0.26);
      oscillator.connect(volume).connect(audioContext.destination);
      oscillator.start(time);
      oscillator.stop(time + 0.27);
    }
  } catch {
    // Audio is optional on browsers that restrict playback.
  }
}

function setText(id, value) {
  const element = byId(id);
  const text = String(value);
  if (element && element.textContent !== text) element.textContent = text;
}

function setProgress(id, value, total = 100) {
  const element = byId(id);
  if (!element) return;
  const percent = `${Math.min(100, Math.max(0, value / Math.max(1, total) * 100))}%`;
  if (element.style.width !== percent) element.style.width = percent;
  const progress = element.closest('[role="progressbar"]');
  if (progress) {
    progress.setAttribute('aria-valuenow', value);
    progress.setAttribute('aria-valuemax', total);
  }
}

function setCooldown(action, seconds) {
  const button = document.querySelector(`[data-action="${action}"]`);
  if (!button) return;
  const label = action === 'feed' ? '餵食' : '清潔';
  button.title = seconds > 0 ? `${seconds} 秒後可再次${label}` : label;
}

function toast(message, tone = 'success') {
  if (!message) return;
  const element = document.createElement('div');
  element.className = 'toast';
  element.dataset.tone = tone;
  element.innerHTML = `${icon(tone === 'success' ? 'spark' : 'info')}<span></span>`;
  element.lastElementChild.textContent = message;
  const region = dialog.open ? dialogToastRegion : toastRegion;
  region.append(element);
  while (region.children.length > 3) region.firstElementChild.remove();
  window.setTimeout(() => element.remove(), 3900);
}

function rewardMarkup({ coins = 0, pearls = 0, xp = 0 }, xpRemaining = Infinity) {
  const items = [];
  const availableXp = Math.min(xp, xpRemaining);
  if (coins) items.push(`<span>${rewardIcon('coin')}${amount(coins)}<span class="sr-only"> 貝幣</span></span>`);
  if (pearls) items.push(`<span>${rewardIcon('pearl')}${amount(pearls)}<span class="sr-only"> 珍珠</span></span>`);
  if (availableXp) items.push(`<span>${icon('spark')}${amount(availableXp)} XP</span>`);
  return items.join('');
}

function costMarkup(entry) {
  return rewardMarkup({ coins: entry.price, pearls: entry.pearlPrice });
}

function buttonMarkup(label, action, id = '', options = {}) {
  const { disabled = false, quiet = false, danger = false, pressed, symbol, accessibleLabel } = options;
  const variant = danger ? 'button-danger' : quiet ? 'button-quiet' : 'button-primary';
  return `<button type="button" class="button ${variant}" data-action="${action}"${id ? ` data-id="${escape(id)}"` : ''}${disabled ? ' disabled' : ''}${typeof pressed === 'boolean' ? ` aria-pressed="${pressed}"` : ''}${accessibleLabel ? ` aria-label="${escape(accessibleLabel)}"` : ''}>${symbol ? icon(symbol) : ''}${escape(label)}</button>`;
}

function rarityBadge(entry) {
  return `<span class="dialog-badge" data-rarity="${rarityTypes[entry.rarity]}">${entry.rarity}</span>`;
}

function portraitMarkup(id, discovered = true) {
  return `<div class="dialog-card-art${discovered ? '' : ' is-undiscovered'}" data-species="${id}"><canvas width="256" height="148" data-portrait="${id}" aria-hidden="true"></canvas></div>`;
}

function drawPortraits(container = dialogContent) {
  for (const canvas of container.querySelectorAll('[data-portrait]')) {
    drawPortrait(canvas, canvas.dataset.portrait);
  }
  for (const canvas of container.querySelectorAll('[data-decoration-portrait]')) {
    drawDecorationPortrait(canvas, canvas.dataset.decorationPortrait);
  }
}

function compactQuest(quest, progress) {
  const mark = progress.complete ? 'check' : 'spark';
  const percent = Math.min(100, progress.count / progress.target * 100);

  return `<div class="quest-entry${progress.complete ? ' is-complete' : ''}${progress.claimed ? ' is-claimed' : ''}">
    <span class="quest-marker">${icon(mark)}</span>
    <div class="quest-copy">
      <strong>${quest.name}</strong>
      <span class="quest-track" aria-hidden="true"><span style="width:${percent}%"></span></span>
      <span class="quest-progress" aria-label="進度 ${progress.count} / ${progress.target}">${progress.count}/${progress.target}</span>
    </div>
    <div class="quest-reward">${progress.complete && !progress.claimed
      ? `<button type="button" class="quest-claim" data-action="claim" data-id="${quest.id}" aria-label="領取${quest.name}獎勵">領取</button>`
      : progress.claimed ? icon('check') : rewardMarkup({ coins: quest.coins, pearls: quest.pearls })}</div>
  </div>`;
}

function renderQuests(state) {
  const questList = byId('quest-list');
  const entries = dailyQuests.map((quest) => [quest, state.questProgress[quest.id]]);
  const complete = entries.filter(([, progress]) => progress.complete).length;
  setText('quest-summary', `已完成 ${complete} / ${entries.length}`);
  const key = entries.map(([, progress]) => `${progress.count}:${progress.claimed}`).join(',');
  if (key === lastQuestKey) return;
  lastQuestKey = key;
  const focusedId = questList.contains(document.activeElement) ? document.activeElement.dataset.id : null;
  questList.innerHTML = entries.map(([quest, progress]) => compactQuest(quest, progress)).join('');
  if (focusedId) {
    const next = [...questList.querySelectorAll('button')].find((button) => button.dataset.id === focusedId);
    (next || document.querySelector('[data-action="journal"]'))?.focus({ preventScroll: true });
  }
}

function inRoom() {
  return document.body.dataset.mode === 'room';
}

function displayAquarium(mode, navigate = false) {
  // The same swimmers move between the desk and the close-up view.
  document.body.dataset.mode = mode;
  if (inRoom()) roomGlass.append(tankCanvas);
  else stage.insertBefore(tankCanvas, byId('tank-pickups'));
  if (!navigate) return;
  const path = location.pathname + location.search;
  history.replaceState(null, '', inRoom() ? path : path + '#tank');
  window.scrollTo(0, 0);
  const destination = inRoom() ? byId('room-start') : residentsButton;
  if (dialog.open) dialogTrigger = destination;
  else destination.focus({ preventScroll: true });
  renderHud();
}

function renderRoom(state, tank, habitat) {
  setText('room-habitat', habitat.name);
  setText('room-count', `${state.discoveredSpeciesIds.length} / ${species.length}`);
  const firstMeal = !state.questProgress['first-feed'].complete && tank.fish.length && !tank.feedCooldownSeconds;
  setText('room-start-label', firstMeal ? '餵魚開飯' : '回到魚缸');
  const start = byId('room-start');
  const feed = firstMeal ? 'yes' : 'no';
  if (start.dataset.feed !== feed) start.dataset.feed = feed;
  if (roomGlass.dataset.habitat !== habitat.id) roomGlass.dataset.habitat = habitat.id;
  const label = `走近${habitat.name}，查看 ${tank.fish.length} 隻住民`;
  if (roomGlass.getAttribute('aria-label') !== label) roomGlass.setAttribute('aria-label', label);
  if (roomSound.getAttribute('aria-pressed') !== String(state.sound)) {
    roomSound.setAttribute('aria-pressed', String(state.sound));
    roomSound.title = state.sound ? '關閉音效' : '開啟音效';
    roomSound.querySelector('use').setAttribute('href', state.sound ? '#icon-sound' : '#icon-mute');
  }
}

function renderHud(state = game.state) {
  const tank = state.habitats[state.activeHabitat];
  const habitat = habitatsById.get(state.activeHabitat);
  const freshness = Math.round(tank.freshness);
  const happiness = Math.round(tank.happiness);
  setText('coin-count', amount(state.coins));
  setText('pearl-count', amount(state.pearls));
  setText('shell-count', amount(state.shells));
  setText('level-number', state.level);
  const maxLevel = state.xpToNext === 0;
  setText('xp-text', maxLevel ? '已達滿等' : `${amount(state.xpInLevel)} / ${amount(state.xpToNext)} XP`);
  setProgress('xp-fill', maxLevel ? 1 : state.xpInLevel, maxLevel ? 1 : state.xpToNext);
  setText('habitat-name', habitat.name);
  setText('tank-count', `${tank.fish.length} / ${habitat.capacity}`);
  const full = !availableSlots(state, state.activeHabitat);
  residentsButton.classList.toggle('is-full', full);
  residentsButton.title = full ? `${slotStatus(tank, habitat)}，點此管理住民` : '查看魚缸住民';
  setText('tank-hint-copy', full ? `${slotStatus(tank, habitat)}，點「住民」管理` : '點魚互動，點寶物收取');
  emptyHolding.hidden = !state.holding.length;
  setText('freshness-value', `${freshness}%`);
  setText('happiness-value', tank.fish.length ? `${happiness}%` : '—');
  setProgress('freshness-fill', freshness);
  setProgress('happiness-fill', tank.fish.length ? happiness : 0);
  setText('pending-count', amount(state.pendingCoins));
  setText('rate-count', `${amount(state.coinsPerHour)} / 小時`);
  const incomeNotice = byId('income-notice');
  const coinsFull = state.pendingCoins >= state.pendingCoinsLimit;
  incomeNotice.hidden = !coinsFull;
  setText('income-notice', coinsFull ? `已存滿 ${amount(state.pendingCoinsLimit)} 枚，收取後可繼續累積。` : '');
  byId('collect-button').disabled = state.pendingCoins < 1;
  byId('collect-button').classList.toggle('is-ready', state.pendingCoins >= 1);
  setText('pending-shell-count', amount(tank.pendingShells));
  setText('pending-pearl-count', amount(tank.pendingPearls));
  harvestButton.disabled = tank.pendingShells + tank.pendingPearls === 0;
  harvestButton.title = tank.fish.length
    ? `這座魚缸每小時累積約 ${number.format(tank.shellsPerHour)} 枚彩貝和 ${number.format(tank.pearlsPerHour)} 顆珍珠`
    : '讓魚兒入住後，這座魚缸會開始累積彩貝和珍珠';
  nurseryStatus.hidden = !tank.nursery;
  nurseryButton.classList.toggle('is-ready', Boolean(tank.nursery?.ready));
  setText('nursery-status', tank.nursery?.ready ? '可接回' : tank.nursery ? nurseryTime(tank.nursery.remainingSeconds) : '');
  setCooldown('feed', tank.feedCooldownSeconds);
  setCooldown('clean', tank.cleanCooldownSeconds);
  renderQuests(state);

  const collectionBadge = byId('collection-badge');
  const claimable = Object.values(state.collectionProgress).filter(progress => progress.complete && !progress.claimed).length;
  collectionBadge.hidden = !claimable;
  setText('collection-badge', claimable || '');

  if (lastHabitat !== state.activeHabitat) {
    lastHabitat = state.activeHabitat;
    selectedFishId = null;
    stage.dataset.habitat = state.activeHabitat;
    scene.setHabitat(state.activeHabitat);
  }
  const tankKey = JSON.stringify([
    state.activeHabitat, tank.decorations,
    tank.fish.map(({ uid, speciesId, juvenile, nickname, friendship }) => [uid, speciesId, juvenile, nickname, friendship]),
  ]);
  if (tankKey !== lastTankKey) {
    lastTankKey = tankKey;
    scene.setDecorations(tank.decorations);
    scene.setFish(tank.fish);
    if (tank.fish.length) emptyTank.remove();
    else if (!emptyTank.isConnected) stage.append(emptyTank);
  }
  const selected = tank.fish.find(fish => fish.uid === selectedFishId);
  inspectFish.hidden = !selected;
  tankHint.hidden = Boolean(selected);
  if (selected) inspectFish.setAttribute('aria-label', `查看${selected.nickname || speciesById.get(selected.speciesId).name}的魚兒資料`);
  if (inRoom()) renderRoom(state, tank, habitat);
  else tankPickups.sync(state);
  renderStarterPath(state, tank);
}

function renderStarterPath(state, tank) {
  const show = !starterDismissed && state.activeHabitat === 'reef'
    && state.level <= 2 && tank.fish.length > 0 && state.discoveredKeepsakeIds.length === 0;
  starterPath.hidden = !show;
  if (!show) return;
  const step = tank.fish.some(fish => fish.keepsakeReady) ? 'pickup'
    : state.questProgress['first-feed'].complete ? 'pet' : 'feed';
  if (starterPath.dataset.step === step) return;
  starterPath.dataset.step = step;
  const [title, detail, button] = starterSteps[step];
  setText('starter-title', title);
  setText('starter-detail', detail);
  setText('starter-next', button);
}

function useStarterStep() {
  const step = starterPath.dataset.step;
  if (step === 'feed') applyAction('feed');
  else if (step === 'pet') {
    const state = game.state;
    const fish = state.habitats[state.activeHabitat].fish.find(resident => resident.petCooldownSeconds === 0);
    if (fish) petResident(fish.uid);
    else toast('魚兒還在玩，稍等一下再逗魚。', 'notice');
  } else if (step === 'pickup') {
    const pickup = byId('tank-pickups').querySelector('[data-kind="keepsake"]');
    if (pickup) pickup.focus();
    else toast('魚兒的信物正在掉進缸裡。', 'notice');
  }
}

function dismissStarterPath() {
  starterDismissed = true;
  try {
    localStorage.setItem(starterPreference, 'yes');
  } catch {
    // Leave this visit's dismissal in memory.
  }
  renderHud();
  byId('feed-button').focus({ preventScroll: true });
}

function blockedPurchase(entry, state) {
  if (state.level < entry.level) return `Lv. ${entry.level} 解鎖`;
  if (state.coins < entry.price) return '貝幣不足';
  if (state.pearls < entry.pearlPrice) return '珍珠不足';
  return '';
}

function availableSlots(state, id) {
  const tank = state.habitats[id];
  return Math.max(0, habitatsById.get(id).capacity - tank.fish.length - Number(Boolean(tank.nursery)));
}

function slotStatus(tank, habitat) {
  return tank.nursery && tank.fish.length < habitat.capacity ? '已預留幼魚空位' : '魚缸已滿';
}

function capacityNotice(state) {
  const habitat = habitatsById.get(state.activeHabitat);
  const tank = state.habitats[habitat.id];
  return `<section class="capacity-notice">
      <div><h3>${slotStatus(tank, habitat)}</h3><p>可把魚移到另一座魚缸，或先放入暫養池。${tank.nursery ? '育幼中的空位會留給小魚。' : ''}</p><a class="species-source" href="./guide/#tank-capacity">查看滿缸處理教學</a></div>
      <div class="resident-actions">
        ${buttonMarkup('管理住民', 'residents', '', { symbol: 'fish' })}
        ${buttonMarkup('暫養池', 'holding', '', { quiet: true, symbol: 'shell' })}
      </div>
    </section>`;
}

function fishCard(entry, state, shop) {
  const tank = state.habitats[state.activeHabitat];
  const habitat = habitatsById.get(state.activeHabitat);
  const discovered = state.discoveredSpeciesIds.includes(entry.id);
  const disabledLabel = availableSlots(state, habitat.id) ? blockedPurchase(entry, state) : slotStatus(tank, habitat);
  const label = shop ? entry.name : discovered ? entry.name : '未發現的魚種';
  const description = shop || discovered ? entry.description : `於 Lv. ${entry.level} 解鎖。將牠迎進魚缸後，即可登錄圖鑑。`;

  return `<article class="dialog-card" data-species="${entry.id}">
    ${portraitMarkup(entry.id, shop || discovered)}
    <div class="dialog-card-body">
      <div class="dialog-card-heading"><div><h3>${label}</h3>${(shop || discovered) && entry.alias ? `<small class="fish-alias">${entry.alias}</small>` : ''}</div>${rarityBadge(entry)}</div>
      <p>${description}</p>
      ${shop || discovered ? `<div class="dialog-card-meta">${icon('coin')} ${amount(entry.rate)} 貝幣 / 小時</div>` : ''}
      <div class="dialog-card-foot">
        ${shop
          ? `<div class="dialog-cost">${costMarkup(entry)}</div>${buttonMarkup(disabledLabel || '購入', 'buy-fish', entry.id, { disabled: Boolean(disabledLabel) })}`
          : discovered ? buttonMarkup('查看', 'fish-details', entry.id, { quiet: true }) : ''}
      </div>
    </div>
  </article>`;
}

function matchingFish(state, shop) {
  const query = normalizeFishQuery(view.fishQuery ?? '');
  const discovered = new Set(state.discoveredSpeciesIds);
  const available = availableSlots(state, state.activeHabitat) > 0;
  return species.filter(entry => {
    const logged = discovered.has(entry.id);
    if (view.fishFilter === 'buyable' && (!available || blockedPurchase(entry, state))) return false;
    if (view.fishFilter === 'logged' && !logged) return false;
    if (view.fishFilter === 'missing' && logged) return false;
    return !query || ((shop || logged) && fishSearchNames.get(entry.id).some(name => name.includes(query)));
  });
}

function fishListCards(entries, state, shop) {
  if (!entries.length) {
    let message = '這個分類目前沒有魚種。';
    if (view.fishQuery?.trim()) {
      message = view.fishFilter === 'missing' ? '魚種登錄後，即可依名稱搜尋。' : '找不到相符的魚種。';
    } else if (view.fishFilter === 'buyable') {
      message = '目前沒有符合購買條件的魚種。';
    }
    return `<p class="dialog-empty">${message}</p>`;
  }
  return `<div class="dialog-grid fish-catalog-grid">${entries.map(entry => fishCard(entry, state, shop)).join('')}</div>`;
}

function updateFishResults() {
  const state = game.state;
  const shop = view.type === 'shop';
  const entries = matchingFish(state, shop);
  const results = byId('fish-results');
  const count = byId('fish-results-count');
  const label = `顯示 ${entries.length} 種`;
  if (count.textContent !== label) count.textContent = label;
  results.innerHTML = fishListCards(entries, state, shop);
  drawPortraits(results);
}

function renderFishList(state, shop) {
  const tank = state.habitats[state.activeHabitat];
  const habitat = habitatsById.get(state.activeHabitat);
  const caption = shop
    ? `${habitat.name} · 魚群 ${tank.fish.length} / ${habitat.capacity}`
    : `已登錄 ${state.discoveredSpeciesIds.length} / ${species.length} 種台灣海魚`;

  const filter = view.fishFilter ?? 'all';
  const entries = matchingFish(state, shop);
  return `<p class="dialog-intro">${caption}</p>
    ${shop && !availableSlots(state, habitat.id) ? capacityNotice(state) : ''}
    <div class="fish-list-tools">
      <label for="fish-search">搜尋${shop ? '魚種' : '已登錄魚種'}</label>
      <input class="fish-input" id="fish-search" type="search" value="${escape(view.fishQuery ?? '')}" placeholder="魚名、俗名或學名" maxlength="64" autocomplete="off">
      <div class="fish-list-filter">
        <div role="group" aria-label="魚種篩選">
          ${fishFilters[view.type].map(([id, label]) => buttonMarkup(label, 'filter-fish', id, { pressed: id === filter, quiet: id !== filter })).join('')}
        </div>
        <p id="fish-results-count" role="status">顯示 ${entries.length} 種</p>
      </div>
    </div>
    <div id="fish-results">${fishListCards(entries, state, shop)}</div>`;
}

function renderFish(entry, state, uid) {
  const tank = state.habitats[state.activeHabitat];
  const residents = tank.fish.filter((fish) => fish.speciesId === entry.id);
  const fryCount = residents.filter((fish) => fish.juvenile).length;
  const selected = residents.find(fish => fish.uid === uid);
  const care = selected ? `<section class="fish-care" aria-label="照顧這尾魚">
    <div class="fish-care-heading">
      <strong>親密度</strong><span id="fish-friendship">${selected.friendship} / 100</span>
      ${buttonMarkup('逗魚', 'pet-fish', selected.uid, { quiet: true, symbol: 'heart' })}
    </div>
    <div class="meter meter-heart" role="progressbar" aria-label="魚兒親密度" aria-valuenow="${selected.friendship}"><span class="friendship-fill" style="width:${selected.friendship}%"></span></div>
    <p>${selected.friendship >= 30 ? '已解鎖更親近的互動動作。' : '親密度達到 30 會解鎖更親近的互動動作。'}</p>
    <form class="fish-name-form" id="fish-name-form" data-fish-uid="${escape(selected.uid)}">
      <label for="fish-nickname">魚兒名字</label>
      <div class="fish-form-controls">
        <input class="fish-input" id="fish-nickname" name="nickname" type="text" maxlength="24" value="${escape(selected.nickname)}" placeholder="${entry.name}" autocomplete="off">
        <button class="button button-primary" type="submit">儲存名字</button>
      </div>
      <p>最多 12 個字，清空會恢復魚種名稱。</p>
    </form>
  </section>` : '';

  return `${view.returnView ? `<p class="dialog-intro">${buttonMarkup('返回圖鑑', 'back-to-fish-list', '', { quiet: true, symbol: 'book' })}</p>` : ''}
  <article class="dialog-card dialog-fish-detail" data-species="${entry.id}">
    ${portraitMarkup(entry.id)}
    <div class="dialog-card-body">
      <div class="dialog-card-heading"><i class="species-latin" lang="la">${entry.scientificName}</i>${selected?.juvenile ? '<span class="dialog-badge">幼魚</span>' : rarityBadge(entry)}</div>
      <p>${entry.description}</p>
      ${care}
      <dl class="species-facts">
        ${entry.alias ? `<div><dt>俗名</dt><dd>${entry.alias}</dd></div>` : ''}
        <div><dt>台灣分布</dt><dd>${entry.distribution}</dd></div>
        <div><dt>基礎收益</dt><dd>${amount(entry.rate)} 貝幣 / 小時</dd></div>
        <div><dt>目前魚缸</dt><dd>${residents.length} 隻${fryCount ? `（${fryCount} 隻幼魚）` : ''}</dd></div>
      </dl>
      ${!selected && residents.length ? `<div class="dialog-reference-links">${residents.map((fish, index) =>
        buttonMarkup(fish.nickname || `${entry.name} ${index + 1}`, 'resident-details', fish.uid, { quiet: true, symbol: 'fish' })).join('')}</div>` : ''}
      <div class="dialog-card-foot">
        <div class="dialog-reference-links">
          <a class="species-source" href="./fish/${entry.id}/">${entry.name}介紹</a>
          <a class="species-source" href="${entry.sourceUrl}" target="_blank" rel="noopener">臺灣魚類資料庫</a>
        </div>
        ${view.returnView ? '' : buttonMarkup('魚類圖鑑', 'compendium', '', { quiet: true, symbol: 'book' })}
        ${selected ? buttonMarkup('管理這尾魚', 'manage-fish', selected.uid, { quiet: true, symbol: 'fish' }) : ''}
      </div>
    </div>
  </article>`;
}

function residentName(fish) {
  return fish.nickname || speciesById.get(fish.speciesId).name;
}

function residentInfo(fish) {
  const entry = speciesById.get(fish.speciesId);
  return `<img src="./assets/fish/${entry.id}.webp?v=9" alt="" width="84" height="49">
    <div class="resident-info">
      <strong>${escape(residentName(fish))}</strong>
      <small>${entry.name}${fish.juvenile ? ' · 幼魚' : ''} · 親密度 ${fish.friendship}${fish.keepsakeReady ? ' · 有信物待收' : ''}</small>
    </div>`;
}

function renderResidents(state) {
  const habitat = habitatsById.get(state.activeHabitat);
  const tank = state.habitats[habitat.id];
  const rows = tank.fish.map((fish, index) => `<li class="resident-row">
    ${residentInfo(fish)}
    <div class="resident-actions">
      ${buttonMarkup('魚兒資料', 'resident-details', fish.uid, { quiet: true, accessibleLabel: `查看${residentName(fish)}（住民 ${index + 1}）的資料` })}
      ${buttonMarkup('管理這尾魚', 'manage-fish', fish.uid, { quiet: true, accessibleLabel: `管理${residentName(fish)}（住民 ${index + 1}）` })}
    </div>
  </li>`);
  return `<div class="resident-toolbar">
    <p>${habitat.name} · ${tank.fish.length} / ${habitat.capacity} 隻${tank.nursery ? ' · 幼魚預留 1 位' : ''}</p>
    ${buttonMarkup(`暫養池 ${state.holding.length} / ${holdingCapacity}`, 'holding', '', { quiet: true, symbol: 'shell' })}
  </div>
    ${rows.length ? `<ul class="resident-list">${rows.join('')}</ul>`
      : `<p class="dialog-empty">這座魚缸還沒有住民。</p>${buttonMarkup('魚種商店', 'shop', '', { symbol: 'fish' })}`}`;
}

function nurseryNeedsFish(tank, fish) {
  return !fish.juvenile && tank.nursery?.speciesId === fish.speciesId
    && tank.fish.filter(item => item.speciesId === fish.speciesId && !item.juvenile).length <= 2;
}

function canRehomeFish(state) {
  return state.holding.length + Object.values(state.habitats).reduce((sum, tank) => sum + tank.fish.length, 0) > 1;
}

function rehomeStatus(state, protectedParent = false) {
  if (protectedParent) return '育幼所需要保留兩隻同種成魚。';
  return canRehomeFish(state) ? '' : '水族箱會保留最後一尾住民。';
}

function renderFishManagement(state, uid) {
  const tank = state.habitats[state.activeHabitat];
  const fish = tank.fish.find(item => item.uid === uid);
  if (!fish) return `<p class="dialog-empty">這尾魚目前不在這座魚缸。</p>${buttonMarkup('返回住民', 'residents', '', { quiet: true })}`;
  const protectedParent = nurseryNeedsFish(tank, fish);
  const rehomeReason = rehomeStatus(state, protectedParent);
  const targets = state.availableHabitatIds.filter(id => id !== state.activeHabitat).map(id => {
    const habitat = habitatsById.get(id);
    const room = availableSlots(state, id);
    return `<li class="transfer-destination">
      <div><strong>${habitat.name}</strong><small>${room ? `可入住 ${room} 隻` : slotStatus(state.habitats[id], habitat)}</small></div>
      ${buttonMarkup('移到這裡', 'move-fish', id, { disabled: protectedParent || !room, accessibleLabel: `移到${habitat.name}` })}
    </li>`;
  });
  return `<div class="resident-row managed-resident">${residentInfo(fish)}</div>
    ${protectedParent ? '<p class="capacity-alert">這座育幼所需要保留兩隻同種成魚，接回幼魚後就可移動這尾魚。</p>' : ''}
    <section class="dialog-section fish-transfer-section">
      <h3>移到其他魚缸</h3>
      ${targets.length ? `<ul class="resident-list">${targets.join('')}</ul>`
        : `<div class="transfer-destination"><p>目前只有一座已解鎖的魚缸。</p>${buttonMarkup('查看棲地', 'habitats', '', { quiet: true, symbol: 'compass' })}</div>`}
    </section>
    <section class="dialog-section fish-transfer-section">
      <h3>暫養池 <span class="dialog-badge">${state.holding.length} / ${holdingCapacity}</span></h3>
      <p>會保留魚名和親密度，暫養期間暫停產出資源。</p>
      ${buttonMarkup('移至暫養池', 'hold-fish', fish.uid, { disabled: protectedParent || state.holding.length >= holdingCapacity, symbol: 'shell' })}
    </section>
    <div class="field-actions">
      ${buttonMarkup('返回住民', 'residents', '', { quiet: true })}
      ${buttonMarkup('送養', 'rehome-fish', fish.uid, { disabled: Boolean(rehomeReason), quiet: true })}
    </div>
    ${rehomeReason && !protectedParent ? `<p class="capacity-alert">${rehomeReason}</p>` : ''}`;
}

function renderHolding(state) {
  const habitat = habitatsById.get(state.activeHabitat);
  const room = availableSlots(state, habitat.id);
  const canRehome = canRehomeFish(state);
  const rows = state.holding.map((fish, index) => `<li class="resident-row">
    ${residentInfo(fish)}
    <div class="resident-actions">
      ${buttonMarkup('放回目前魚缸', 'return-fish', fish.uid, { disabled: !room, accessibleLabel: `把${residentName(fish)}（暫養 ${index + 1}）放回目前魚缸` })}
      ${buttonMarkup('送養', 'rehome-fish', fish.uid, { disabled: !canRehome, quiet: true, accessibleLabel: `送養${residentName(fish)}（暫養 ${index + 1}）` })}
    </div>
  </li>`);
  return `<div class="resident-toolbar">
    <p>已暫養 ${state.holding.length} / ${holdingCapacity} 隻</p>
    ${buttonMarkup('管理住民', 'residents', '', { quiet: true, symbol: 'fish' })}
  </div>
    <p class="dialog-intro">暫養池會保留魚名、成長進度和親密度。暫養期間，魚兒暫停產出資源。</p>
    <p class="capacity-alert">${habitat.name} · ${room ? `可入住 ${room} 隻` : slotStatus(state.habitats[habitat.id], habitat)}</p>
    ${rows.length ? `<ul class="resident-list">${rows.join('')}</ul>` : '<p class="dialog-empty">暫養池目前沒有住民。</p>'}
    ${!canRehome && rows.length ? '<p class="capacity-alert">水族箱會保留最後一尾住民。</p>' : ''}`;
}

function renderRehome(state, uid, fromHolding) {
  const tank = state.habitats[state.activeHabitat];
  const fish = (fromHolding ? state.holding : tank.fish).find(item => item.uid === uid);
  if (!fish) return `<p class="dialog-empty">找不到這尾魚。</p>${buttonMarkup('返回', 'cancel-rehome', '', { quiet: true })}`;
  const reason = rehomeStatus(state, !fromHolding && nurseryNeedsFish(tank, fish));
  return `<div class="resident-row managed-resident">${residentInfo(fish)}</div>
    <p class="capacity-alert">確認後會從目前存檔移除${escape(residentName(fish))}。如果只是要空出位置，可以使用暫養池。</p>
    ${reason ? `<p class="capacity-alert">${reason}</p>` : ''}
    <div class="field-actions">
      ${buttonMarkup('取消', 'cancel-rehome', '', { quiet: true })}
      ${buttonMarkup('確認送養', 'confirm-rehome', fish.uid, { disabled: Boolean(reason), danger: true })}
    </div>`;
}

function nurseryKey(state) {
  const tank = state.habitats[state.activeHabitat];
  return [state.activeHabitat, state.shells, tank.pendingShells, tank.pendingPearls,
    tank.nursery?.speciesId, tank.nursery?.ready,
    ...tank.fish.map(fish => `${fish.uid}-${fish.juvenile}`),
  ].join(':');
}

function nurseryTime(seconds) {
  if (seconds < 60) return `${seconds} 秒`;
  return `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
}

function renderNursery(state) {
  lastNurseryKey = nurseryKey(state);
  const tank = state.habitats[state.activeHabitat];
  const habitat = habitatsById.get(state.activeHabitat);
  const job = tank.nursery;
  const canHarvest = tank.pendingShells + tank.pendingPearls > 0;
  const summary = `<div class="nursery-summary">
    <div><strong>${icon('shell')} 持有 ${amount(state.shells)} 枚彩貝</strong>
      <p>待採集 ${amount(tank.pendingShells)} 枚彩貝、${amount(tank.pendingPearls)} 顆珍珠</p></div>
    ${buttonMarkup('採集', 'harvest', '', { disabled: !canHarvest, quiet: true, symbol: 'shell' })}
  </div>`;

  if (job) {
    const entry = speciesById.get(job.speciesId);
    const elapsed = nurseryDurationSeconds - job.remainingSeconds;
    return `${summary}<article class="dialog-card dialog-fish-detail">
      ${portraitMarkup(entry.id)}
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${entry.name}幼魚</h3><span class="dialog-badge">${job.ready ? '可以接回' : '育幼中'}</span></div>
        <div class="nursery-status">
          <p id="nursery-timer" role="timer">${job.ready ? '小魚準備好加入魚缸了！' : `還要 ${nurseryTime(job.remainingSeconds)}`}</p>
          <div class="meter" role="progressbar" aria-label="幼魚培育進度" aria-valuenow="${elapsed}" aria-valuemin="0" aria-valuemax="${nurseryDurationSeconds}"><span id="nursery-progress-fill" style="width:${elapsed / nurseryDurationSeconds * 100}%"></span></div>
        </div>
        <div class="dialog-card-foot">${buttonMarkup('接回小魚', 'claim-fry', '', { disabled: !job.ready, symbol: 'fish' })}</div>
      </div>
    </article>`;
  }

  const adultCounts = new Map();
  for (const fish of tank.fish) {
    if (!adultCounts.has(fish.speciesId)) adultCounts.set(fish.speciesId, 0);
    if (!fish.juvenile) adultCounts.set(fish.speciesId, adultCounts.get(fish.speciesId) + 1);
  }
  const spaceAvailable = tank.fish.length < habitat.capacity;
  const spaceNotice = spaceAvailable ? '' : capacityNotice(state);
  const cards = species.filter(entry => adultCounts.has(entry.id)).map(entry => {
    const adults = adultCounts.get(entry.id);
    const reason = adults < 2 ? '需要兩隻成魚'
      : !spaceAvailable ? '魚缸已滿'
      : state.shells < nurseryShellCost ? '彩貝不足' : '';
    return `<article class="dialog-card">
      ${portraitMarkup(entry.id)}
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${entry.name}</h3><span class="dialog-badge">成魚 ${adults} 隻</span></div>
        <div class="dialog-card-foot">
          <span class="dialog-cost">${icon('shell')}${nurseryShellCost} 彩貝</span>
          ${buttonMarkup(reason || '開始培育', 'start-nursery', entry.id, { disabled: Boolean(reason) })}
        </div>
      </div>
    </article>`;
  });
  const shopLink = [...adultCounts.values()].some(adults => adults >= 2) || !spaceAvailable
    ? '' : buttonMarkup('前往魚種商店', 'shop', '', { quiet: true, symbol: 'fish' });

  return `${summary}<p class="dialog-intro">每座魚缸一次培育一隻幼魚。準備兩隻同種成魚、${nurseryShellCost} 枚彩貝和一個空位，等 ${nurseryTime(nurseryDurationSeconds)} 就能接小魚回家。</p>
    ${spaceNotice}
    ${cards.length ? `<div class="dialog-grid">${cards.join('')}</div>` : '<p class="dialog-empty">先迎接兩隻同種魚兒入住。</p>'}
    ${shopLink ? `<p class="nursery-shop-link">${shopLink}</p>` : ''}`;
}

function refreshNursery(state) {
  if (!dialog.open || view?.type !== 'nursery') return;
  if (lastNurseryKey !== nurseryKey(state)) {
    renderDialog(true);
    return;
  }
  const job = state.habitats[state.activeHabitat].nursery;
  if (job && !job.ready) {
    setText('nursery-timer', `還要 ${nurseryTime(job.remainingSeconds)}`);
    setProgress('nursery-progress-fill', nurseryDurationSeconds - job.remainingSeconds, nurseryDurationSeconds);
  }
}

function habitatThumbnail(id) {
  return `<div class="dialog-card-art habitat-thumbnail">
    <img alt="" src="./assets/${id}.webp" width="1536" height="1024" loading="lazy" decoding="async">
  </div>`;
}

function habitatCard(habitat, state, unlocked) {
  const active = state.activeHabitat === habitat.id;
  const reason = unlocked ? '' : blockedPurchase(habitat, state);
  let control = buttonMarkup(reason || '解鎖', 'unlock-habitat', habitat.id, { disabled: Boolean(reason) });
  if (active) control = buttonMarkup('目前魚缸', 'switch-habitat', habitat.id, { quiet: true, disabled: true });
  else if (unlocked) control = buttonMarkup('前往', 'switch-habitat', habitat.id);
  return `<article class="dialog-card" data-habitat="${habitat.id}">
      ${habitatThumbnail(habitat.id)}
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h4>${habitat.name}</h4>${active ? '<span class="dialog-badge">所在位置</span>' : ''}</div>
        <p>${habitat.description}</p>
        <div class="dialog-card-meta">${icon('fish')} 可容納 ${habitat.capacity} 隻</div>
        <a class="species-source habitat-detail-link" href="./habitats/${habitat.id}/" aria-label="${habitat.name}棲地介紹">棲地介紹</a>
        <div class="dialog-card-foot"><div class="dialog-cost">${unlocked ? '' : costMarkup(habitat)}</div>${control}</div>
      </div>
    </article>`;
}

function renderHabitats(state) {
  const unlocked = new Set(state.availableHabitatIds);
  const filter = view.habitatFilter ?? 'all';
  const visible = id => filter === 'all' || unlocked.has(id) === (filter === 'open');
  const sections = habitatGroups.map(([title, ids]) => {
    const cards = ids.filter(visible).map(id => habitatCard(habitatsById.get(id), state, unlocked.has(id)));
    return cards.length ? `<section class="dialog-section habitat-group"><h3>${title}</h3><div class="dialog-grid">${cards.join('')}</div></section>` : '';
  }).join('');
  return `<div class="habitat-filter-bar">
      <p>已解鎖 <strong>${unlocked.size} / ${habitats.length}</strong> 座棲地</p>
      <nav aria-label="棲地篩選">
        ${habitatFilters.map(([id, label]) => buttonMarkup(label, 'filter-habitats', id, { pressed: id === filter, quiet: id !== filter })).join('')}
      </nav>
    </div>
    ${sections || '<p class="dialog-empty">八座棲地都已解鎖。</p>'}`;
}

function renderDecorations(state) {
  const tank = state.habitats[state.activeHabitat];
  const cards = decorations.map((entry) => {
    const owned = state.ownedDecorationIds.includes(entry.id);
    const equipped = tank.decorations.find(placement => placement.id === entry.id);
    const reason = owned ? '' : blockedPurchase(entry, state);
    const craft = entry.recipe?.length && !owned;
    const observationReward = entry.rewardOnly && !owned;
    const options = Object.entries(slotLabels).map(([slot, label]) => {
      const occupant = tank.decorations.find(placement => placement.slot === slot);
      const occupied = occupant && occupant.id !== entry.id;
      const selected = (equipped?.slot ?? Object.keys(slotLabels).find(position => !tank.decorations.some(item => item.slot === position))) === slot;
      return `<option value="${slot}"${selected ? ' selected' : ''}>${label}${occupied ? equipped ? '（交換）' : '（替換）' : ''}</option>`;
    }).join('');
    const canCraft = !reason && entry.recipe?.every(item => (state.keepsakes[item.id] ?? 0) >= item.amount);
    let control = buttonMarkup(reason || '購入', 'buy-decoration', entry.id, { disabled: Boolean(reason) });
    if (craft) control = buttonMarkup(reason || '製作', 'craft-decoration', entry.id, { disabled: !canCraft, symbol: 'spark' });
    if (observationReward) control = buttonMarkup('查看綠島夜觀紀念', 'observations', '', { quiet: true, symbol: 'compass' });
    if (owned) control = `<form class="decor-place-form" data-decoration="${entry.id}">
      <label><span class="sr-only">${entry.name}位置</span><select class="fish-input" name="slot">${options}</select></label>
      <button class="button button-primary" type="submit">${equipped ? '移動' : '擺放'}</button>
      ${equipped ? buttonMarkup('收起', 'remove-decoration', entry.id, { quiet: true }) : ''}
    </form>`;
    const supplies = craft
      ? entry.recipe.map(item => `<span>${keepsakesById.get(item.id).name} ${state.keepsakes[item.id] ?? 0}/${item.amount}</span>`).join('')
      : owned || observationReward ? '' : costMarkup(entry);

    return `<article class="dialog-card" data-decoration="${entry.id}">
      <div class="dialog-card-art dialog-decoration-art" data-decoration="${entry.id}" aria-hidden="true"><canvas width="256" height="148" data-decoration-portrait="${entry.id}"></canvas></div>
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${entry.name}</h3>${owned ? `<span class="dialog-badge">${equipped ? slotLabels[equipped.slot] : '已擁有'}</span>` : ''}</div>
        <p>${entry.description}</p>
        <div class="dialog-card-foot"><div class="dialog-cost">${supplies}</div>${control}</div>
      </div>
    </article>`;
  });

  return `<p class="dialog-intro">${habitatsById.get(state.activeHabitat).name} · 已擺放 ${tank.decorations.length} / 3 件造景</p><div class="dialog-grid">${cards.join('')}</div>`;
}

function renderCollection(state) {
  const collected = new Set(state.discoveredKeepsakeIds);
  const active = state.habitats[state.activeHabitat];
  const pending = active.fish.some(fish => fish.keepsakeReady);
  const rewards = collections.map(collection => {
    const progress = state.collectionProgress[collection.id];
    const items = collection.speciesIds.map(id => {
      const name = keepsakesById.get(id).name;
      return `<li>${icon(collected.has(id) ? 'check' : 'shell')}<span>${name}</span></li>`;
    });
    return `<article class="dialog-card">
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${collection.name}</h3><span class="dialog-badge">${progress.count} / ${progress.target}</span></div>
        <p>${collection.description}</p><ul class="objectives">${items.join('')}</ul>
        <div class="dialog-card-foot"><div class="dialog-cost">${rewardMarkup(collection, state.xpRemaining)}</div>
          ${buttonMarkup(progress.claimed ? '已領取' : '領取獎勵', 'claim-collection', collection.id, { disabled: progress.claimed || !progress.complete, symbol: 'gift' })}
        </div>
      </div>
    </article>`;
  });
  const inventory = keepsakes.map(keepsake => `<li class="keepsake-entry${collected.has(keepsake.id) ? '' : ' is-unfound'}">
    <span class="keepsake-mark" style="--keepsake-color:${escape(keepsake.color)}">${icon('shell')}</span>
    <div><strong>${keepsake.name}</strong><small>${speciesById.get(keepsake.id).name} · ${keepsake.description}</small></div>
    <span class="dialog-badge">${collected.has(keepsake.id) ? `持有 ${amount(state.keepsakes[keepsake.id] ?? 0)}` : '尚未拾到'}</span>
  </li>`);
  return `<p class="dialog-intro">已發現 ${collected.size} / ${keepsakes.length} 種寶物。${pending ? '缸內有寶物，點一下即可收下。' : '和魚兒互動，再從魚缸拾取牠留下的寶物。'}</p>
    <section class="dialog-section"><h3>收藏套組</h3><div class="dialog-grid">${rewards.join('')}</div></section>
    <section class="dialog-section"><h3>已知寶物</h3><ul class="resident-list">${inventory.join('')}</ul></section>`;
}

function renderObservations(state) {
  lastObservationKey = observationKey(state);
  const weekly = state.weeklyExpeditionProgress;
  const night = state.nightObservationProgress;
  const cards = expeditions.map(entry => {
    const progress = state.expeditionProgress[entry.id];
    const inHabitat = state.activeHabitat === entry.habitatId;
    const unlocked = state.availableHabitatIds.includes(entry.habitatId);
    const habitat = habitatsById.get(entry.habitatId);
    const objectives = progress.objectives.map(objective => `<li>
      ${icon(objective.complete ? 'check' : 'spark')}<span>${objective.label}</span><strong>${objective.count} / ${objective.target}</strong>
    </li>`).join('');
    let action = buttonMarkup(progress.claimed ? '今日已領取' : '領取觀察獎勵', 'claim-expedition', entry.id, {
      disabled: progress.claimed || !progress.complete, symbol: 'gift',
    });
    if (!unlocked) action = buttonMarkup('查看棲地', 'habitats', '', { quiet: true, symbol: 'compass' });
    else if (!inHabitat && !progress.complete) action = buttonMarkup('前往魚缸', 'switch-habitat', entry.habitatId, { quiet: true, symbol: 'compass' });
    return `<article class="dialog-card">
      ${habitatThumbnail(habitat.id)}
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${entry.name}</h3>${unlocked ? '' : '<span class="dialog-badge">尚未解鎖</span>'}</div>
        <p>${habitat.name}</p><ul class="objectives">${objectives}</ul>
        <div class="dialog-card-foot"><div class="dialog-cost">${rewardMarkup(entry, state.xpRemaining)}</div>${action}</div>
      </div>
    </article>`;
  });
  return `<section class="observation-week">
      <div><h3>${weeklyExpedition.name}</h3><p>本週在三座不同海域完成並領取觀察獎勵。</p></div>
      <strong>${weekly.count} / ${weekly.target}</strong>
      ${buttonMarkup(weekly.claimed ? '本週已領取' : '領取每週獎勵', 'claim-weekly-expedition', '', { disabled: weekly.claimed || !weekly.complete, symbol: 'gift' })}
    </section>
    <section class="dialog-card night-observation">
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${nightObservation.name}</h3><span class="dialog-badge">可分多天完成</span></div>
        <p>和綠島的魚兒相處，完成後可把夜光海扇帶回魚缸。</p>
        <ul class="objectives">
          ${night.objectives.map(objective => `<li>${icon(objective.complete ? 'check' : 'spark')}<span>${objective.label}</span></li>`).join('')}
        </ul>
        <div class="dialog-card-foot">${buttonMarkup(night.claimed ? '已領取夜光海扇' : '領取夜光海扇', 'claim-night-observation', '', {
          disabled: night.claimed || !night.complete, symbol: 'gift',
        })}</div>
      </div>
    </section>
    <p class="dialog-intro">各海域每天更新，完成指定魚缸的目標就能領取獎勵。</p>
    <div class="dialog-grid">${cards.join('')}</div>`;
}

function observationKey(state) {
  return JSON.stringify([state.weeklyExpeditionProgress, state.expeditionProgress, state.nightObservationProgress, state.availableHabitatIds, state.activeHabitat]);
}

function renderShareTank(state) {
  const habitat = habitatsById.get(state.activeHabitat);
  return `<div class="tank-share-preview dialog-habitat-art" data-habitat="${habitat.id}"><strong>${habitat.name}</strong></div>
    <div class="field-actions">
      ${buttonMarkup('下載魚缸照片', 'download-tank', '', { symbol: 'expand' })}
      ${buttonMarkup('複製參觀連結', 'copy-tank', '', { quiet: true, symbol: 'fish' })}
    </div>
    <p class="dialog-intro">參觀連結會保存目前魚缸的魚兒、名字和造景。分享前可先確認魚兒名字。</p>
    <div class="field-copy" id="snapshot-copy" hidden>
      <label for="snapshot-url">魚缸參觀連結</label>
      <input id="snapshot-url" class="fish-input" readonly value="${escape(snapshotLink(state))}">
    </div>`;
}

function renderVisit() {
  if (visitLoading) return '<p class="dialog-empty" role="status">正在開啟魚友的魚缸…</p>';
  if (!visitingTank) return `<p class="dialog-empty">${escape(visitError || '這個魚缸參觀連結無法讀取，請確認連結是否完整。')}</p>`;
  const habitat = habitatsById.get(visitingTank.habitatId);
  const inTank = visitingTank.fish.map(fish => escape(fish.nickname || speciesById.get(fish.speciesId).name)).join('、');
  const profile = visitingProfile;
  const ownTank = profile && profile.id === friendAccount?.id;
  const help = profile && !ownTank ? hasSocialSession()
    ? [
      buttonMarkup('幫忙餵魚', 'social-feed', profile.id, { disabled: friendLoading || !visitingTank.fish.length, symbol: 'feed' }),
      buttonMarkup('送 2 枚彩貝', 'social-shell', profile.id, { disabled: friendLoading, quiet: true, symbol: 'gift' }),
    ].join('')
    : buttonMarkup('連線後幫餵與送禮', 'social-connect', '', { symbol: 'heart' }) : '';
  return `<div class="tank-share-preview visit-tank dialog-habitat-art" data-habitat="${habitat.id}">
      <strong>${profile ? `${escape(profile.name)} · ` : ''}${habitat.name}</strong>
      <canvas id="visit-canvas" aria-label="正在魚缸裡游泳的魚兒"></canvas>
    </div>
    <p class="field-visit-residents">${inTank || '這座魚缸尚未放入魚兒。'}</p>
    <div class="field-actions">
      ${profile ? help : buttonMarkup('看看魚群用餐', 'visit-preview-feed', '', { disabled: !visitingTank.fish.length, symbol: 'feed' })}
      ${buttonMarkup('回到我的魚缸', 'close-dialog', '', { quiet: true })}
    </div>`;
}

function renderFriends() {
  const status = friendError ? `<p class="dialog-empty" role="status">${escape(friendError)}</p>` : '';
  if (!hasSocialSession()) return `${status}
    <p class="dialog-intro">連線後可以發佈魚缸、拜訪魚友、幫忙餵魚和送彩貝。遊戲進度仍保存在這個瀏覽器。</p>
    ${buttonMarkup('使用 ChatGPT 連線', 'social-connect', '', { disabled: friendLoading, symbol: 'heart' })}`;
  if (!friendAccount) return `${status}${friendLoading
    ? '<p class="dialog-empty" role="status">正在開啟魚友資料…</p>'
    : buttonMarkup('重試連線', 'social-refresh', '', { symbol: 'heart' })}`;
  const { profile, id, deliveries } = friendAccount;
  const feed = deliveries.filter(item => item.kind === 'feed').length;
  const shells = deliveries.filter(item => item.kind === 'shell').length;
  return `${status}<div class="friends-grid">
    <section class="dialog-card">
      <div class="dialog-card-body">
        <h3>我的拜訪連結</h3>
        <p>發佈當下的魚缸、魚兒名字和造景。知道連結的人就能參觀，你可以更新魚缸或停止分享。</p>
        <form class="social-profile-form" id="social-profile-form">
          <label for="social-name">魚友顯示名稱</label>
          <div class="fish-form-controls"><input class="fish-input" id="social-name" name="name" value="${escape(profile?.name ?? '')}" maxlength="24" placeholder="海邊的魚友" autocomplete="off" required${friendLoading ? ' disabled' : ''}>
          <button class="button button-primary" type="submit"${friendLoading ? ' disabled' : ''}>${profile ? '更新魚缸' : '發佈魚缸'}</button></div>
        </form>
        ${profile ? `<div class="field-copy">
          <label for="live-tank-link">魚缸參觀連結</label>
          <input class="fish-input" id="live-tank-link" readonly value="${escape(publishedTankLink(id))}">
        </div>
        <div class="dialog-card-foot">
          ${buttonMarkup('複製拜訪連結', 'social-copy', '', { disabled: friendLoading, quiet: true })}
          ${buttonMarkup('停止分享', 'social-unpublish', '', { disabled: friendLoading, quiet: true })}
        </div>` : ''}
      </div>
    </section>
    <section class="dialog-card">
      <div class="dialog-card-body">
        <h3>魚友來訪</h3>
        <p>待領 ${feed} 次代餵、${shells * 2} 枚彩貝。代餵會提升對應魚缸的住民心情。</p>
        <div class="dialog-card-foot">${buttonMarkup('領取互助', 'social-claim', '', { disabled: friendLoading || !deliveries.length, symbol: 'gift' })}</div>
      </div>
    </section>
  </div>
  <p class="backup-help">互助會加入目前瀏覽器的進度。換裝置可使用<a href="./guide/#save">JSON 存檔轉移教學</a>。</p>
  <div class="field-actions">
    ${buttonMarkup('重新整理魚友資料', 'social-refresh', '', { disabled: friendLoading, quiet: true })}
    ${buttonMarkup('中斷此裝置連線', 'social-disconnect', '', { disabled: friendLoading, quiet: true })}
  </div>`;
}

function journalQuest(quest, progress, xpRemaining) {
  const status = progress.claimed ? '已領取' : `${progress.count} / ${progress.target}`;
  return `<article class="dialog-card">
    <div class="dialog-card-body">
      <div class="dialog-card-heading"><h3>${quest.name}</h3><span class="dialog-badge">${status}</span></div>
      <p>${quest.description}</p>
      <div class="dialog-card-foot">
        <div class="dialog-cost">${rewardMarkup(quest, xpRemaining)}</div>
        ${progress.complete && !progress.claimed ? buttonMarkup('領取', 'claim', quest.id, { symbol: 'gift' }) : ''}
      </div>
    </div>
  </article>`;
}

function renderJournal(state) {
  const groups = [[true, '每日委託'], [false, '探索里程碑']];
  return groups.map(([daily, label]) => {
    const cards = quests.filter((quest) => quest.daily === daily).map((quest) => journalQuest(quest, state.questProgress[quest.id], state.xpRemaining));
    return cards.length ? `<section class="dialog-section"><h3 class="dialog-intro">${label}</h3><div class="dialog-grid">${cards.join('')}</div></section>` : '';
  }).join('');
}

function renderSettings(state) {
  return `<div class="settings-row">
    <div><h3>遊戲音效</h3><p>餵食、收取與探索的互動音效。</p></div>
    ${buttonMarkup(state.sound ? '已開啟' : '已關閉', 'toggle-sound', '', { quiet: !state.sound, pressed: state.sound, symbol: state.sound ? 'sound' : 'mute', accessibleLabel: '遊戲音效' })}
  </div>
  <div class="settings-row">
    <div><h3>操作方式</h3><p>點魚能和牠玩，從「住民」可查看魚兒資料。點魚缸的掉落物可收下，按「餵食」或 F 鍵可以餵魚。</p></div>
    ${icon('info')}
  </div>
  <div class="settings-row">
    <div><h3>遊戲進度</h3><p>進度只保存在目前使用的瀏覽器。換裝置或清除網站資料前，可先下載 JSON 存檔。</p></div>
    ${buttonMarkup('備份與還原', 'backups', '', { quiet: true, symbol: 'book' })}
  </div>`;
}

function renderBackups() {
  const rollback = readRollbackBackup(game);
  const preview = pendingBackup?.summary;
  const date = preview ? backupDate.format(preview.updatedAt) : '';
  const rollbackDate = rollback ? backupDate.format(rollback.summary.updatedAt) : '';
  const feedback = backupFeedback ? escape(backupFeedback.message) : '';
  return `<p class="dialog-intro">遊戲會在這個瀏覽器自動存檔。要換手機、電腦或瀏覽器，可用同一份 JSON 備份帶走進度。</p>
    <div class="backup-options">
      <section class="settings-row backup-option">
        <div><h3>下載備份</h3><p>把存檔放進「檔案」或複製到另一個裝置。建議在清除網站資料前留一份。</p></div>
        ${buttonMarkup('下載存檔', 'download-backup', '', { disabled: backupBusy, symbol: 'book' })}
      </section>
      <section class="settings-row backup-option">
        <div><h3>從檔案還原</h3><p>選擇先前下載的 JSON 存檔，核對進度後再還原。</p></div>
        <div class="backup-file-picker">
          <input id="backup-file" type="file" accept=".json,application/json"${backupBusy ? ' disabled' : ''}>
          <label class="button button-quiet" for="backup-file">${icon('plus')}選擇存檔</label>
        </div>
      </section>
      ${rollback ? `<section class="settings-row backup-option">
        <div><h3>上次匯入前的進度</h3><p>${escape(rollbackDate)} · 等級 ${rollback.summary.level} · ${rollback.summary.fishCount} 隻魚</p></div>
        ${buttonMarkup('復原到匯入前', 'undo-backup', '', { disabled: backupBusy, quiet: true, symbol: 'clock' })}
      </section>` : ''}
    </div>
    <p id="backup-status" class="backup-status" role="status"${backupFeedback?.tone ? ` data-tone="${backupFeedback.tone}"` : ''}>${feedback}</p>
    ${preview ? `<section class="backup-preview" aria-labelledby="backup-preview-title">
      <h3 id="backup-preview-title">${pendingBackup.undo ? '匯入前的進度' : '備份預覽'}</h3>
      ${pendingBackup.name ? `<p class="backup-filename">${escape(pendingBackup.name)}</p>` : ''}
      <dl class="backup-facts">
        <div><dt>備份時間</dt><dd>${escape(date)}</dd></div>
        <div><dt>等級</dt><dd>${preview.level} 級</dd></div>
        <div><dt>所在棲地</dt><dd>${habitatsById.get(preview.activeHabitat).name}</dd></div>
        <div><dt>棲地與住民</dt><dd>${preview.habitatCount} 座 · ${preview.fishCount} 隻魚${preview.holdingCount ? `（暫養 ${preview.holdingCount} 隻）` : ''}</dd></div>
        <div><dt>貝幣、彩貝及珍珠</dt><dd>${amount(preview.coins)} · ${amount(preview.shells)} · ${amount(preview.pearls)}</dd></div>
      </dl>
      <p>${pendingBackup.undo ? '這會用匯入前的進度取代目前的進度。要保留目前進度，可先下載存檔。' : '還原會以這份備份取代目前進度，並保留一份匯入前的進度供復原。'}</p>
      <div class="field-actions">
        ${buttonMarkup(backupBusy ? '正在還原…' : '確認還原', 'restore-backup', '', { disabled: backupBusy, symbol: 'check' })}
        ${buttonMarkup('取消', 'cancel-backup', '', { disabled: backupBusy, quiet: true })}
      </div>
    </section>` : ''}
    <p class="backup-help"><a href="./guide/#save">查看存檔轉移與復原教學</a></p>`;
}

async function previewBackupFile(file) {
  if (!file || backupBusy) return;
  const id = ++backupReadId;
  pendingBackup = null;
  if (file.size > maxBackupBytes) {
    backupFeedback = { message: '這個檔案超過存檔大小限制，請選擇從遊戲下載的 JSON 檔。', tone: 'notice' };
    renderDialog(true);
    byId('backup-status')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  backupFeedback = { message: '正在讀取存檔…' };
  renderDialog(true);
  let text;
  try {
    text = await file.text();
  } catch {
    text = null;
  }
  if (id !== backupReadId || view?.type !== 'backups' || !dialog.open) return;
  const inspection = game.inspectBackup(text);
  if (inspection.ok) pendingBackup = { text, summary: inspection.summary, name: file.name };
  backupFeedback = inspection.ok ? null : { message: inspection.message, tone: 'notice' };
  renderDialog(true);
  const focus = dialogContent.querySelector('[data-action="restore-backup"]') ?? byId('backup-file');
  focus?.focus();
}

async function handleBackupAction(action) {
  if (backupBusy) return;
  if (action === 'download-backup') {
    try {
      downloadBackup(game);
      backupFeedback = { message: '已準備下載存檔。請在下載項目或「檔案」中確認 JSON 檔。' };
    } catch {
      backupFeedback = { message: '這次未能下載存檔，請再試一次。', tone: 'notice' };
    }
  } else if (action === 'undo-backup') {
    backupReadId += 1;
    const rollback = readRollbackBackup(game);
    pendingBackup = rollback ? { ...rollback, undo: true } : null;
    backupFeedback = rollback ? null : { message: '這個瀏覽器沒有可復原的匯入前進度。', tone: 'notice' };
  } else if (action === 'cancel-backup') {
    backupReadId += 1;
    pendingBackup = null;
    backupFeedback = { message: '已取消還原，保留目前進度。' };
  } else if (action === 'restore-backup' && pendingBackup) {
    const { text, undo } = pendingBackup;
    backupBusy = true;
    backupFeedback = null;
    renderDialog(true);
    let result;
    try {
      result = await restoreLocalBackup(game, text, { undo });
    } catch {
      result = { ok: false, message: '瀏覽器無法完成存檔還原，請再試一次。' };
    }
    backupBusy = false;
    if (result.ok) {
      pendingBackup = null;
      renderHud();
    }
    backupFeedback = result.ok
      ? { message: undo ? '已復原到匯入前的進度。' : '備份已還原，現在可以接著養魚。' }
      : { message: result.message, tone: 'notice' };
  }
  if (view?.type !== 'backups' || !dialog.open) return;
  renderDialog(true);
  if (action === 'undo-backup' && pendingBackup) dialogContent.querySelector('[data-action="restore-backup"]')?.focus();
  if (action === 'cancel-backup' || action === 'restore-backup') {
    byId('backup-status')?.scrollIntoView({ block: 'nearest' });
    byId('backup-file')?.focus({ preventScroll: true });
  }
}

function renderDialog(preservePosition = false) {
  if (!view) return;
  const state = game.state;
  const active = dialogContent.contains(document.activeElement) ? document.activeElement : null;
  const savedAction = active?.dataset.action;
  const savedId = active?.dataset.id;
  const scroll = preservePosition ? dialogContent.scrollTop : 0;
  const [kicker, title] = modalLabels[view.type];
  const entry = view.type === 'fish' ? speciesById.get(view.id) : null;
  const resident = game.state.habitats[state.activeHabitat].fish.find(fish => view.uid === fish.uid);
  byId('dialog-kicker').textContent = kicker;
  byId('dialog-title').textContent = view.type === 'fish' ? resident?.nickname || entry?.name || title : title;
  dialog.dataset.view = view.type;
  const shelfPanel = view.type === 'habitats' ? 'observations' : view.type;
  const object = document.querySelector(`.room-shelf [data-panel="${shelfPanel}"] .studio-object`);
  const header = dialog.querySelector('.dialog-header');
  header.querySelector('.studio-object')?.remove();
  if (object) header.prepend(object.cloneNode());

  const renderers = {
    shop: () => renderFishList(state, true),
    compendium: () => renderFishList(state, false),
    decorate: () => renderDecorations(state),
    journal: () => renderJournal(state),
    settings: () => renderSettings(state),
    backups: renderBackups,
    habitats: () => renderHabitats(state),
    fish: () => renderFish(entry, state, view.uid),
    nursery: () => renderNursery(state),
    residents: () => renderResidents(state),
    'manage-fish': () => renderFishManagement(state, view.uid),
    holding: () => renderHolding(state),
    rehome: () => renderRehome(state, view.uid, view.id === 'holding'),
    collection: () => renderCollection(state),
    observations: () => renderObservations(state),
    'share-tank': () => renderShareTank(state),
    visit: renderVisit,
    friends: renderFriends,
  };
  visitingScene?.destroy();
  visitingScene = null;
  dialogContent.innerHTML = renderers[view.type]();
  drawPortraits();
  if (view.type === 'visit' && visitingTank) {
    visitingScene = createScene(byId('visit-canvas'), { onFishClick: (fish) => visitingScene?.reactToFish(fish.uid) });
    visitingScene.setHabitat(visitingTank.habitatId);
    visitingScene.setDecorations(visitingTank.decorations);
    visitingScene.setFish(visitingTank.fish);
  }
  dialogContent.scrollTop = scroll;

  if (preservePosition && active?.id === 'fish-search') {
    byId('fish-search')?.focus({ preventScroll: true });
  } else if (active && preservePosition) {
    const matching = [...dialogContent.querySelectorAll('[data-action]:enabled')].find((button) => button.dataset.action === savedAction && button.dataset.id === savedId);
    (matching || dialog.querySelector('[data-action="close-dialog"]'))?.focus({ preventScroll: true });
  }
}

function openDialog(type, id, uid, { returnView, trigger } = {}) {
  if (type === 'fish' && !speciesById.has(id)) return;
  const alreadyOpen = dialog.open;
  if (!alreadyOpen) dialogTrigger = trigger ?? document.activeElement;
  if (type === 'backups' && view?.type !== 'backups') {
    pendingBackup = null;
    backupFeedback = null;
  }
  view = { type, id, uid, returnView };
  renderDialog();
  if (!alreadyOpen) dialog.showModal();
  dialog.querySelector('[data-action="close-dialog"]')?.focus({ preventScroll: true });
  if (type === 'friends' && !friendLoading && hasSocialSession()) runSocial('social-refresh');
}

async function runSocial(action, value) {
  if (!socialEnabled || friendLoading) return;
  if (action === 'social-copy') {
    try {
      await navigator.clipboard.writeText(publishedTankLink(friendAccount.id));
      toast('已複製魚友拜訪連結。');
    } catch {
      const link = byId('live-tank-link');
      link?.focus();
      link?.select();
    }
    return;
  }
  friendLoading = true;
  friendError = '';
  let showFeeding = false;
  let updateAccount = false;
  if (dialog.open && view.type === 'friends') renderDialog(true);
  try {
    if (action === 'social-connect') {
      await connectFriends();
      return;
    }
    if (action === 'social-refresh') friendAccount = await socialRequest('/me');
    else if (action === 'social-disconnect') {
      await disconnectFriends();
      friendAccount = null;
      toast('已中斷此裝置的魚友連線。');
    } else if (action === 'social-feed' || action === 'social-shell') {
      const kind = action === 'social-feed' ? 'feed' : 'shell';
      await socialRequest(`/visit/${value}/aid`, { method: 'POST', body: { kind } });
      showFeeding = kind === 'feed';
      toast(showFeeding ? '已幫魚友餵魚！' : '已送出 2 枚彩貝！');
    } else if (action === 'social-publish') {
      await socialRequest('/profile', { method: 'PUT', body: { name: value, snapshot: tankSnapshot(game.state) } });
      toast('這座魚缸可以開放拜訪了。');
      updateAccount = true;
    } else if (action === 'social-unpublish') {
      await socialRequest('/profile', { method: 'DELETE' });
      toast('已停止分享魚缸。');
      updateAccount = true;
    } else if (action === 'social-claim') {
      const receive = () => receiveFriendAid(friendAccount.deliveries);
      if (navigator.locks?.request) await navigator.locks.request('tidelight-aquarium-friend-aid', receive);
      else await receive();
      updateAccount = true;
    }
    if (updateAccount) friendAccount = await socialRequest('/me');
  } catch (error) {
    friendError = error.message;
    if (error.status === 401) friendAccount = null;
    toast(error.message, 'notice');
  } finally {
    friendLoading = false;
    if (dialog.open && ['friends', 'visit'].includes(view.type)) renderDialog(true);
    if (showFeeding && view?.type === 'visit') visitingScene?.feed();
  }
}

async function receiveFriendAid(deliveries) {
  const preview = game.previewFriendAid(deliveries);
  if (!preview.ok) throw new Error(preview.message);
  const claim = await socialRequest('/aid/claim', { method: 'POST', body: { ids: preview.appliedIds } });
  if (!claim.deliveries?.length) {
    toast('這批互助的領取狀態已更新。', 'notice');
    return;
  }
  const result = game.claimFriendAid(claim.deliveries, { durable: true });
  if (!result.ok) throw new Error(result.message);
  renderHud();
  try {
    await socialRequest('/aid/ack', { method: 'POST', body: { ids: result.appliedIds } });
  } catch {
    throw new Error('互助已存到這個瀏覽器，回覆魚友服務時斷線。可用同一個瀏覽器重試確認。');
  }
  toast(result.message);
}

function announceLevel(previous, current) {
  if (current <= previous) return;
  scene.celebrate('unlock');
  toast(`管理員升到 Lv. ${current}！`);
}

function collectTankPickup(kind, quantity, point, habitatId) {
  const previousLevel = game.state.level;
  const result = game.collectPickup(kind, quantity, habitatId);
  const state = game.state;
  renderHud(state);

  if (result.ok) {
    playSound('collect');
    scene.celebrate(kind === 'coin' ? 'collect' : 'reward', point);
  }
  toast(result.message, result.ok ? 'success' : 'notice');
  announceLevel(previousLevel, state.level);
}

function findResident(uid) {
  const state = game.state;
  return state.habitats[state.activeHabitat].fish.find(fish => fish.uid === uid);
}

function showResident(uid, trigger) {
  const fish = findResident(uid);
  if (fish) openDialog('fish', fish.speciesId, fish.uid, { trigger });
}

function petResident(uid) {
  const fish = findResident(uid);
  if (!fish) return;
  selectedFishId = uid;
  const result = game.petFish(uid);
  renderHud();
  const close = fish.friendship + (result.friendshipGained ?? 0) >= 30;
  scene.reactToFish(uid, result.newKeepsake ? 'gift' : close ? 'friendly' : 'pet');
  if (result.ok) {
    playSound('fish');
    toast(result.message);
    if (dialog.open && view?.type === 'fish') renderDialog(true);
  } else if (dialog.open) toast(result.message, 'notice');
  return false;
}

function takeKeepsake(uid, point, habitatId) {
  const result = game.collectKeepsake(uid, habitatId);
  renderHud();
  if (result.ok) {
    playSound('reward');
    scene.celebrate('reward', point);
  }
  toast(result.message, result.ok ? 'success' : 'notice');
}

async function shareTank(action) {
  const state = game.state;
  if (action === 'copy-tank') {
    try {
      await navigator.clipboard.writeText(snapshotLink(state));
      toast('已複製魚缸參觀連結。');
    } catch {
      const field = byId('snapshot-copy');
      if (!field) return;
      field.hidden = false;
      const input = byId('snapshot-url');
      input.focus();
      input.select();
    }
    return;
  }
  const habitat = habitatsById.get(state.activeHabitat);
  try {
    await downloadTankCard(byId('tank-canvas'), habitat.name, habitat.id);
    toast('魚缸照片已準備下載。');
  } catch {
    toast('這次無法下載魚缸照片，請再試一次。', 'notice');
  }
}

function applyAction(action, id, value) {
  const previousLevel = game.state.level;
  let result;
  let effect;
  let afterMove;

  switch (action) {
    case 'feed': result = game.feed(); effect = 'feed'; break;
    case 'clean': result = game.clean(); effect = 'clean'; break;
    case 'collect': result = game.collect(); effect = 'collect'; break;
    case 'harvest': result = game.harvest(); effect = 'collect'; break;
    case 'start-nursery': result = game.startNursery(id); effect = 'equip'; break;
    case 'claim-fry': result = game.claimFry(); effect = 'fry'; break;
    case 'buy-fish': result = game.buyFish(id); effect = 'fish'; break;
    case 'move-fish': result = game.moveFish(view?.uid, id); afterMove = 'residents'; break;
    case 'hold-fish': result = game.holdFish(id); afterMove = 'residents'; break;
    case 'return-fish': result = game.returnFish(id); afterMove = 'holding'; break;
    case 'confirm-rehome': {
      const fromHolding = view?.id === 'holding';
      result = game.rehomeFish(id, fromHolding);
      afterMove = fromHolding ? 'holding' : 'residents';
      break;
    }
    case 'claim': result = game.claimQuest(id); effect = 'reward'; break;
    case 'unlock-habitat': result = game.unlockHabitat(id); effect = 'unlock'; break;
    case 'switch-habitat': result = game.switchHabitat(id); break;
    case 'buy-decoration': result = game.buyDecoration(id); effect = 'equip'; break;
    case 'equip-decoration': result = game.equipDecoration(id); effect = 'equip'; break;
    case 'place-decoration': result = game.placeDecoration(id, value); effect = 'equip'; break;
    case 'remove-decoration': result = game.removeDecoration(id); effect = 'equip'; break;
    case 'craft-decoration': result = game.craftDecoration(id); effect = 'reward'; break;
    case 'rename-fish': result = game.renameFish(id, value); break;
    case 'claim-collection': result = game.claimCollectionReward(id); effect = 'reward'; break;
    case 'claim-expedition': result = game.claimExpedition(id); effect = 'reward'; break;
    case 'claim-weekly-expedition': result = game.claimWeeklyExpedition(); effect = 'reward'; break;
    case 'claim-night-observation': result = game.claimNightObservation(); effect = 'reward'; break;
    case 'toggle-sound': result = game.toggleSound(); effect = 'feed'; break;
    default: return;
  }

  if (result.ok && action === 'unlock-habitat' && game.state.activeHabitat !== id) game.switchHabitat(id);
  if (result.ok && inRoom() && ['switch-habitat', 'unlock-habitat', 'buy-fish', 'place-decoration', 'claim-fry'].includes(action)) {
    displayAquarium('tank', true);
  }
  if (result.ok && afterMove) {
    selectedFishId = null;
    if (action !== 'confirm-rehome') effect = 'fish';
  }
  const state = game.state;
  renderHud(state);

  if (!result.ok) {
    toast(result.message, 'notice');
    if (dialog.open && action !== 'rename-fish') renderDialog(true);
    return;
  }

  if (afterMove && dialog.open) {
    openDialog(afterMove);
  } else if (['switch-habitat', 'unlock-habitat', 'buy-decoration', 'equip-decoration', 'claim-fry'].includes(action)) {
    if (dialog.open) dialog.close();
  } else if (dialog.open) {
    renderDialog(true);
  }

  if (effect) playSound(effect);
  if (effect === 'feed' && action === 'feed') scene.feed();
  else if (effect && action !== 'toggle-sound') scene.celebrate(effect);
  toast(result.message);

  announceLevel(previousLevel, state.level);
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action], button[data-panel]');
  if (!button || button.disabled) return;
  const { action, id, panel } = button.dataset;

  if (panel && Object.hasOwn(modalLabels, panel)) openDialog(panel, undefined, undefined, { trigger: button });
  else if (action === 'room') displayAquarium('room', true);
  else if (action === 'room-sound') applyAction('toggle-sound');
  else if (action === 'approach' || action === 'room-start' || action === 'room-feed') {
    const feed = action === 'room-feed' || button.dataset.feed === 'yes';
    displayAquarium('tank', true);
    if (feed) applyAction('feed');
  }
  else if (action === 'close-dialog') dialog.close();
  else if (action === 'filter-habitats' && view?.type === 'habitats' && habitatFilters.some(([filter]) => filter === id)) {
    view.habitatFilter = id;
    renderDialog(true);
  }
  else if (action === 'filter-fish' && view && fishFilters[view.type]?.some(([filter]) => filter === id)) {
    view.fishFilter = id;
    for (const filter of dialogContent.querySelectorAll('[data-action="filter-fish"]')) {
      const selected = filter === button;
      filter.setAttribute('aria-pressed', String(selected));
      filter.classList.toggle('button-primary', selected);
      filter.classList.toggle('button-quiet', !selected);
    }
    updateFishResults();
  }
  else if (action === 'starter-next' && !starterPath.hidden) useStarterStep();
  else if (action === 'starter-skip') dismissStarterPath();
  else if (action === 'inspect-fish') showResident(selectedFishId, button);
  else if (action === 'resident-details') showResident(id, button);
  else if (action === 'manage-fish') openDialog('manage-fish', '', id);
  else if (action === 'rehome-fish') openDialog('rehome', view?.type === 'holding' ? 'holding' : '', id);
  else if (action === 'cancel-rehome') {
    if (view?.id === 'holding') openDialog('holding');
    else openDialog('manage-fish', '', view?.uid);
  }
  else if (action === 'pet-fish') petResident(id);
  else if (action === 'copy-tank' || action === 'download-tank') shareTank(action);
  else if (action === 'visit-preview-feed') visitingScene?.feed();
  else if (action === 'fish-details') openDialog('fish', id, undefined, { returnView: view?.type === 'compendium' ? view : undefined });
  else if (action === 'back-to-fish-list' && view?.returnView) {
    const id = view.id;
    view = view.returnView;
    renderDialog();
    dialogContent.querySelector(`[data-action="fish-details"][data-id="${id}"]`)?.focus();
  }
  else if (['download-backup', 'restore-backup', 'cancel-backup', 'undo-backup'].includes(action)) handleBackupAction(action);
  else if (action.startsWith('social-')) runSocial(action, id);
  else if (Object.hasOwn(modalLabels, action)) openDialog(action, undefined, undefined, { trigger: button });
  else applyAction(action, id);
});

function searchFish(event) {
  if (event.target.id !== 'fish-search' || event.isComposing || view.fishQuery === event.target.value) return;
  view.fishQuery = event.target.value;
  updateFishResults();
}

dialogContent.addEventListener('input', searchFish);
dialogContent.addEventListener('compositionend', searchFish);

dialogContent.addEventListener('change', (event) => {
  if (event.target.id === 'backup-file') previewBackupFile(event.target.files?.[0]);
});

dialogContent.addEventListener('submit', (event) => {
  const { target: form } = event;
  if (form.id === 'fish-name-form') {
    event.preventDefault();
    applyAction('rename-fish', form.dataset.fishUid, new FormData(form).get('nickname'));
    byId('fish-nickname')?.focus({ preventScroll: true });
  } else if (form.classList.contains('decor-place-form')) {
    event.preventDefault();
    applyAction('place-decoration', form.dataset.decoration, new FormData(form).get('slot'));
  } else if (form.id === 'social-profile-form') {
    event.preventDefault();
    runSocial('social-publish', new FormData(form).get('name'));
  }
});

dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

dialog.addEventListener('close', () => {
  if (dialog.open) return;
  if (view?.type === 'backups') {
    backupReadId += 1;
    pendingBackup = null;
    backupFeedback = null;
    if (location.hash === '#backup') history.replaceState(null, '', location.pathname + location.search);
  }
  if (view?.type === 'visit') {
    visitRun += 1;
    visitingScene?.destroy();
    visitingScene = null;
    visitingTank = null;
    visitingProfile = null;
    if (/^#(?:visit|friend)=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  } else if (view?.type === 'friends' && location.hash === '#friends') {
    history.replaceState(null, '', location.pathname + location.search);
  }
  view = null;
  dialogToastRegion.replaceChildren();
  if (dialogTrigger instanceof HTMLElement && dialogTrigger !== document.body && dialogTrigger.isConnected) {
    dialogTrigger.focus({ preventScroll: true });
  } else if (dialogTrigger && emptyTank.contains(dialogTrigger)) {
    document.querySelector('.action-dock [data-action="shop"]')?.focus({ preventScroll: true });
  }
  dialogTrigger = null;
});

document.addEventListener('keydown', (event) => {
  if (dialog.open || event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  if (event.target.closest?.('input, select, textarea, [contenteditable]')) return;
  if (event.key.toLowerCase() === 'f') {
    event.preventDefault();
    if (inRoom()) displayAquarium('tank', true);
    applyAction('feed');
  }
});

function refresh() {
  if (document.hidden) return;
  game.tick();
  const state = game.state;
  renderHud(state);
  refreshNursery(state);
  if (view?.type === 'observations' && lastObservationKey !== observationKey(state)) renderDialog(true);
}

async function openDialogFromHash() {
  const run = ++visitRun;
  const destination = socialEnabled && connectedDestination();
  if (destination) history.replaceState(null, '', destination);
  const hash = location.hash;
  if (hash === '#tank' && inRoom()) displayAquarium('tank', true);
  if (hash === '#backup') {
    openDialog('backups');
    return;
  }
  if (hash === '#friends' && socialEnabled) {
    openDialog('friends');
    return;
  }
  if (!/^#(?:visit|friend)=/.test(hash)) {
    if (['visit', 'friends', 'backups'].includes(view?.type)) dialog.close();
    return;
  }
  visitingProfile = null;
  visitingTank = null;
  visitError = '';
  visitLoading = false;
  if (hash.startsWith('#visit=')) {
    visitingTank = readSnapshot(hash.slice(7));
    openDialog('visit');
    return;
  }
  const id = hash.slice(8);
  visitLoading = socialEnabled && /^[a-f0-9]{32}$/.test(id);
  openDialog('visit');
  if (!visitLoading) return;
  try {
    const profile = await socialRequest(`/visit/${id}`, { publicRead: true });
    if (run !== visitRun) return;
    visitingTank = validateSnapshot(profile.snapshot);
    if (visitingTank) visitingProfile = profile;
  } catch (error) {
    if (run !== visitRun) return;
    visitError = error.message;
  } finally {
    if (run === visitRun && view?.type === 'visit') {
      visitLoading = false;
      renderDialog(true);
    }
  }
}

byId('friends-button').hidden = !socialEnabled;
displayAquarium(/^#(tank$|backup$|friends$|visit=|friend=)/.test(location.hash) ? 'tank' : 'room');
renderHud();
openDialogFromHash();
window.setInterval(refresh, 1000);
window.addEventListener('hashchange', openDialogFromHash);
document.addEventListener('visibilitychange', refresh);
