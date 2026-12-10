import { createGame, decorations, habitats, nurseryDurationSeconds, nurseryShellCost, quests, species } from './game-state.js?v=9';
import { createScene, drawDecorationPortrait, drawPortrait } from './fish-scene.js?v=9';
import { createTankPickups } from './tank-pickups.js?v=7';

const game = createGame();
const number = new Intl.NumberFormat('zh-TW');
const byId = (id) => document.getElementById(id);
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
const amount = (value) => number.format(Math.floor(value));
const speciesById = new Map(species.map((entry) => [entry.id, entry]));
const habitatsById = new Map(habitats.map((entry) => [entry.id, entry]));
const dailyQuests = quests.filter((quest) => quest.daily).slice(0, 3);
const rarityTypes = { 常見: 'common', 稀有: 'rare', 珍奇: 'epic' };
const stage = byId('tank-stage');
const emptyTank = document.createElement('div');
emptyTank.className = 'tank-empty';
emptyTank.innerHTML = `<p>這座魚缸還沒有住民</p><button type="button" class="button button-primary" data-action="shop">${icon('fish')}魚種商店</button>`;
const dialog = byId('game-dialog');
const dialogContent = byId('dialog-content');
const toastRegion = byId('toast-region');
const harvestButton = byId('harvest-button');
const nurseryButton = document.querySelector('[data-action="nursery"]');
const nurseryStatus = byId('nursery-status');
const dialogToastRegion = document.createElement('div');
dialogToastRegion.className = 'toast-region dialog-toast-region';
dialogToastRegion.setAttribute('role', 'status');
dialogToastRegion.setAttribute('aria-live', 'polite');
dialogToastRegion.setAttribute('aria-atomic', 'false');
dialog.append(dialogToastRegion);
const scene = createScene(byId('tank-canvas'), {
  onFishClick: (fish) => openDialog('fish', fish.speciesId, fish.uid),
});
const tankPickups = createTankPickups(byId('tank-pickups'), {
  fishPositions: () => scene.getFishPositions(),
  onTake: collectTankPickup,
});

const modalLabels = {
  shop: ['潮間市集', '魚種商店'],
  compendium: ['海洋紀錄', '台灣魚類圖鑑'],
  decorate: ['水下造景', '佈置魚缸'],
  journal: ['航行紀錄', '航海日誌'],
  settings: ['遊戲選項', '設定'],
  habitats: ['潮汐海圖', '選擇魚缸'],
  fish: ['生物觀察', '魚種資訊'],
  nursery: ['魚缸日常', '育幼所'],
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

function rewardMarkup({ coins = 0, pearls = 0, xp = 0 }) {
  const items = [];
  if (coins) items.push(`<span>${icon('coin')}${amount(coins)}<span class="sr-only"> 貝幣</span></span>`);
  if (pearls) items.push(`<span>${icon('pearl')}${amount(pearls)}<span class="sr-only"> 珍珠</span></span>`);
  if (xp) items.push(`<span>${icon('spark')}${amount(xp)} XP</span>`);
  return items.join('');
}

function costMarkup(entry) {
  return rewardMarkup({ coins: entry.price, pearls: entry.pearlPrice });
}

function buttonMarkup(label, action, id = '', options = {}) {
  const { disabled = false, quiet = false, pressed, symbol, accessibleLabel } = options;
  return `<button type="button" class="button ${quiet ? 'button-quiet' : 'button-primary'}" data-action="${action}"${id ? ` data-id="${id}"` : ''}${disabled ? ' disabled' : ''}${typeof pressed === 'boolean' ? ` aria-pressed="${pressed}"` : ''}${accessibleLabel ? ` aria-label="${accessibleLabel}"` : ''}>${symbol ? icon(symbol) : ''}${label}</button>`;
}

function rarityBadge(entry) {
  return `<span class="dialog-badge" data-rarity="${rarityTypes[entry.rarity]}">${entry.rarity}</span>`;
}

function portraitMarkup(id, discovered = true) {
  return `<div class="dialog-card-art${discovered ? '' : ' is-undiscovered'}" data-species="${id}"><canvas width="256" height="148" data-portrait="${id}" aria-hidden="true"></canvas></div>`;
}

function drawPortraits() {
  for (const canvas of dialogContent.querySelectorAll('[data-portrait]')) {
    drawPortrait(canvas, canvas.dataset.portrait);
  }
  for (const canvas of dialogContent.querySelectorAll('[data-decoration-portrait]')) {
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
  setText('freshness-value', `${freshness}%`);
  setText('happiness-value', tank.fish.length ? `${happiness}%` : '—');
  setProgress('freshness-fill', freshness);
  setProgress('happiness-fill', tank.fish.length ? happiness : 0);
  setText('pending-count', amount(state.pendingCoins));
  setText('rate-count', `${amount(state.coinsPerHour)} / 小時`);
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
  setText('nursery-status', tank.nursery?.ready ? '可接回' : '育幼中');
  setCooldown('feed', tank.feedCooldownSeconds);
  setCooldown('clean', tank.cleanCooldownSeconds);
  renderQuests(state);

  const tankKey = `${state.activeHabitat}:${tank.decorationId}:${tank.fish.map((fish) => `${fish.uid}-${fish.juvenile}`).join(',')}`;
  if (tankKey !== lastTankKey) {
    lastTankKey = tankKey;
    stage.dataset.habitat = state.activeHabitat;
    stage.dataset.decoration = tank.decorationId ?? '';
    scene.setHabitat(state.activeHabitat);
    scene.setDecoration(tank.decorationId);
    scene.setFish(tank.fish);
    if (tank.fish.length) emptyTank.remove();
    else if (!emptyTank.isConnected) stage.append(emptyTank);
  }
  tankPickups.sync(state);
}

function blockedPurchase(entry, state) {
  if (state.level < entry.level) return `Lv. ${entry.level} 解鎖`;
  if (state.coins < entry.price) return '貝幣不足';
  if (state.pearls < entry.pearlPrice) return '珍珠不足';
  return '';
}

function fishCard(entry, state, shop) {
  const tank = state.habitats[state.activeHabitat];
  const habitat = habitatsById.get(state.activeHabitat);
  const discovered = state.discoveredSpeciesIds.includes(entry.id);
  const full = tank.fish.length + Number(Boolean(tank.nursery)) >= habitat.capacity;
  const roomLabel = tank.nursery && tank.fish.length < habitat.capacity ? '已預留幼魚空位' : '魚缸已滿';
  const disabledLabel = blockedPurchase(entry, state) || (full ? roomLabel : '');
  const label = shop ? entry.name : discovered ? entry.name : '未發現的魚種';
  const description = shop || discovered ? entry.description : `於 Lv. ${entry.level} 解鎖。將牠迎進魚缸後，即可登錄圖鑑。`;

  return `<article class="dialog-card" data-species="${entry.id}">
    ${portraitMarkup(entry.id, shop || discovered)}
    <div class="dialog-card-body">
      <div class="dialog-card-heading"><h3>${label}</h3>${rarityBadge(entry)}</div>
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

function renderFishList(state, shop) {
  const tank = state.habitats[state.activeHabitat];
  const habitat = habitatsById.get(state.activeHabitat);
  const caption = shop
    ? `${habitat.name} · 魚群 ${tank.fish.length} / ${habitat.capacity}`
    : `已登錄 ${state.discoveredSpeciesIds.length} / ${species.length} 種台灣海魚`;

  return `<p class="dialog-intro">${caption}</p><div class="dialog-grid">${species.map((entry) => fishCard(entry, state, shop)).join('')}</div>`;
}

function renderFish(entry, state, uid) {
  const tank = state.habitats[state.activeHabitat];
  const residents = tank.fish.filter((fish) => fish.speciesId === entry.id);
  const fryCount = residents.filter((fish) => fish.juvenile).length;
  const selectedFry = residents.some((fish) => fish.uid === uid && fish.juvenile);

  return `<article class="dialog-card dialog-fish-detail" data-species="${entry.id}">
    ${portraitMarkup(entry.id)}
    <div class="dialog-card-body">
      <div class="dialog-card-heading"><i class="species-latin" lang="la">${entry.scientificName}</i>${selectedFry ? '<span class="dialog-badge">幼魚</span>' : rarityBadge(entry)}</div>
      <p>${entry.description}</p>
      <dl class="species-facts">
        ${entry.alias ? `<div><dt>俗名</dt><dd>${entry.alias}</dd></div>` : ''}
        <div><dt>台灣分布</dt><dd>${entry.distribution}</dd></div>
        <div><dt>基礎收益</dt><dd>${amount(entry.rate)} 貝幣 / 小時</dd></div>
        <div><dt>目前魚缸</dt><dd>${residents.length} 隻${fryCount ? `（${fryCount} 隻幼魚）` : ''}</dd></div>
      </dl>
      <div class="dialog-card-foot">
        <div class="dialog-reference-links">
          <a class="species-source" href="./fish/${entry.id}/">${entry.name}介紹</a>
          <a class="species-source" href="${entry.sourceUrl}" target="_blank" rel="noopener">臺灣魚類資料庫</a>
        </div>
        ${buttonMarkup('魚類圖鑑', 'compendium', '', { quiet: true, symbol: 'book' })}
      </div>
    </div>
  </article>`;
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

function renderHabitats(state) {
  const cards = habitats.map((habitat) => {
    const unlocked = state.availableHabitatIds.includes(habitat.id);
    const active = state.activeHabitat === habitat.id;
    const reason = unlocked ? '' : blockedPurchase(habitat, state);
    let control = buttonMarkup(reason || '解鎖', 'unlock-habitat', habitat.id, { disabled: Boolean(reason) });
    if (active) control = buttonMarkup('目前魚缸', 'switch-habitat', habitat.id, { quiet: true, disabled: true });
    else if (unlocked) control = buttonMarkup('前往', 'switch-habitat', habitat.id);

    return `<article class="dialog-card" data-habitat="${habitat.id}">
      <div class="dialog-card-art dialog-habitat-art" data-habitat="${habitat.id}" aria-hidden="true">${icon('compass')}</div>
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${habitat.name}</h3>${active ? '<span class="dialog-badge">所在位置</span>' : ''}</div>
        <p>${habitat.description}</p>
        <div class="dialog-card-meta">${icon('fish')} 可容納 ${habitat.capacity} 隻</div>
        <a class="species-source habitat-detail-link" href="./habitats/${habitat.id}/" aria-label="${habitat.name}棲地介紹">棲地介紹</a>
        <div class="dialog-card-foot"><div class="dialog-cost">${unlocked ? '' : costMarkup(habitat)}</div>${control}</div>
      </div>
    </article>`;
  });

  return `<div class="dialog-grid">${cards.join('')}</div>`;
}

function renderDecorations(state) {
  const tank = state.habitats[state.activeHabitat];
  const cards = decorations.map((entry) => {
    const owned = state.ownedDecorationIds.includes(entry.id);
    const equipped = tank.decorationId === entry.id;
    const reason = owned ? '' : blockedPurchase(entry, state);
    const control = owned
      ? buttonMarkup(equipped ? '收起' : '擺放', 'equip-decoration', entry.id, { quiet: equipped })
      : buttonMarkup(reason || '購入', 'buy-decoration', entry.id, { disabled: Boolean(reason) });

    return `<article class="dialog-card" data-decoration="${entry.id}">
      <div class="dialog-card-art dialog-decoration-art" data-decoration="${entry.id}" aria-hidden="true"><canvas width="256" height="148" data-decoration-portrait="${entry.id}"></canvas></div>
      <div class="dialog-card-body">
        <div class="dialog-card-heading"><h3>${entry.name}</h3>${owned ? `<span class="dialog-badge">${equipped ? '已擺放' : '已收藏'}</span>` : ''}</div>
        <p>${entry.description}</p>
        <div class="dialog-card-foot"><div class="dialog-cost">${owned ? '' : costMarkup(entry)}</div>${control}</div>
      </div>
    </article>`;
  });

  return `<p class="dialog-intro">魚缸佈置 · ${habitatsById.get(state.activeHabitat).name}</p><div class="dialog-grid">${cards.join('')}</div>`;
}

function journalQuest(quest, progress) {
  const status = progress.claimed ? '已領取' : `${progress.count} / ${progress.target}`;
  return `<article class="dialog-card">
    <div class="dialog-card-body">
      <div class="dialog-card-heading"><h3>${quest.name}</h3><span class="dialog-badge">${status}</span></div>
      <p>${quest.description}</p>
      <div class="dialog-card-foot">
        <div class="dialog-cost">${rewardMarkup(quest)}</div>
        ${progress.complete && !progress.claimed ? buttonMarkup('領取', 'claim', quest.id, { symbol: 'gift' }) : ''}
      </div>
    </div>
  </article>`;
}

function renderJournal(state) {
  const groups = [[true, '每日委託'], [false, '探索里程碑']];
  return groups.map(([daily, label]) => {
    const cards = quests.filter((quest) => quest.daily === daily).map((quest) => journalQuest(quest, state.questProgress[quest.id]));
    return cards.length ? `<section class="dialog-section"><h3 class="dialog-intro">${label}</h3><div class="dialog-grid">${cards.join('')}</div></section>` : '';
  }).join('');
}

function renderSettings(state) {
  return `<div class="settings-row">
    <div><h3>遊戲音效</h3><p>餵食、收取與探索的互動音效。</p></div>
    ${buttonMarkup(state.sound ? '已開啟' : '已關閉', 'toggle-sound', '', { quiet: !state.sound, pressed: state.sound, symbol: state.sound ? 'sound' : 'mute', accessibleLabel: '遊戲音效' })}
  </div>
  <div class="settings-row">
    <div><h3>操作方式</h3><p>點魚可以看資料，點魚缸裡的掉落物可以收取。使用「餵食」按鈕或 F 鍵餵魚。</p></div>
    ${icon('info')}
  </div>
  <div class="settings-row">
    <div><h3>遊戲進度</h3><p>魚缸進度會自動保存在目前使用的瀏覽器。</p></div>
    ${icon('book')}
  </div>`;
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
  byId('dialog-kicker').textContent = kicker;
  byId('dialog-title').textContent = entry?.name ?? title;
  dialog.dataset.view = view.type;

  const renderers = {
    shop: () => renderFishList(state, true),
    compendium: () => renderFishList(state, false),
    decorate: () => renderDecorations(state),
    journal: () => renderJournal(state),
    settings: () => renderSettings(state),
    habitats: () => renderHabitats(state),
    fish: () => renderFish(entry, state, view.uid),
    nursery: () => renderNursery(state),
  };
  dialogContent.innerHTML = renderers[view.type]();
  drawPortraits();
  dialogContent.scrollTop = scroll;

  if (active && preservePosition) {
    const matching = [...dialogContent.querySelectorAll('[data-action]:enabled')].find((button) => button.dataset.action === savedAction && button.dataset.id === savedId);
    (matching || dialog.querySelector('[data-action="close-dialog"]'))?.focus({ preventScroll: true });
  }
}

function openDialog(type, id, uid) {
  if (type === 'fish' && !speciesById.has(id)) return;
  const alreadyOpen = dialog.open;
  if (!alreadyOpen) dialogTrigger = document.activeElement;
  view = { type, id, uid };
  renderDialog();
  if (!alreadyOpen) dialog.showModal();
  dialog.querySelector('[data-action="close-dialog"]')?.focus({ preventScroll: true });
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

function applyAction(action, id) {
  const previousLevel = game.state.level;
  let result;
  let effect;

  switch (action) {
    case 'feed': result = game.feed(); effect = 'feed'; break;
    case 'clean': result = game.clean(); effect = 'clean'; break;
    case 'collect': result = game.collect(); effect = 'collect'; break;
    case 'harvest': result = game.harvest(); effect = 'collect'; break;
    case 'start-nursery': result = game.startNursery(id); effect = 'equip'; break;
    case 'claim-fry': result = game.claimFry(); effect = 'fry'; break;
    case 'buy-fish': result = game.buyFish(id); effect = 'fish'; break;
    case 'claim': result = game.claimQuest(id); effect = 'reward'; break;
    case 'unlock-habitat': result = game.unlockHabitat(id); effect = 'unlock'; break;
    case 'switch-habitat': result = game.switchHabitat(id); break;
    case 'buy-decoration': result = game.buyDecoration(id); effect = 'equip'; break;
    case 'equip-decoration': result = game.equipDecoration(id); effect = 'equip'; break;
    case 'toggle-sound': result = game.toggleSound(); effect = 'feed'; break;
    default: return;
  }

  if (result.ok && action === 'unlock-habitat' && game.state.activeHabitat !== id) game.switchHabitat(id);
  const state = game.state;
  renderHud(state);

  if (!result.ok) {
    toast(result.message, 'notice');
    if (dialog.open) renderDialog(true);
    return;
  }

  if (['switch-habitat', 'unlock-habitat', 'buy-decoration', 'equip-decoration', 'claim-fry'].includes(action)) {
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
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { action, id } = button.dataset;

  if (action === 'close-dialog') dialog.close();
  else if (action === 'fish-details') openDialog('fish', id);
  else if (Object.hasOwn(modalLabels, action)) openDialog(action);
  else applyAction(action, id);
});

dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

dialog.addEventListener('close', () => {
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
    applyAction('feed');
  }
});

function refresh() {
  if (document.hidden) return;
  game.tick();
  const state = game.state;
  renderHud(state);
  refreshNursery(state);
}

renderHud();
window.setInterval(refresh, 1000);
document.addEventListener('visibilitychange', refresh);
