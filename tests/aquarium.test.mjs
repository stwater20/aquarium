import assert from 'node:assert/strict';
import test from 'node:test';
import { collections, createGame, expeditions, habitats, keepsakes, species } from '../game-state.js';
import { readRollbackBackup, restoreLocalBackup } from '../save-transfer.js';

const minute = 60 * 1000;
const start = new Date(2026, 7, 3, 8).getTime();
const coastalHabitats = ['taijiang', 'shitiping', 'matsu'];
const coastalSpecies = ['milkfish', 'mullet', 'sergeant', 'butterfly', 'blackporgy', 'seabass'];

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) {
      if (this.rejectWrites) throw new Error('Storage full');
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); },
  };
}

function succeed(result) {
  assert.equal(result.ok, true, result.message);
  return result;
}

function scenario(xp) {
  let time = start;
  const now = () => time;
  const storage = memoryStorage();
  const game = createGame({ storage, now });
  const veteran = { ...JSON.parse(game.exportSave()), xp, coins: 60000, pearls: 180 };
  succeed(game.restoreBackup(JSON.stringify(veteran)));
  return {
    game,
    now,
    advance(minutes) {
      time += minutes * minute;
      game.tick();
    },
  };
}

function buyFish(game, id) {
  succeed(game.buyFish(id));
  return game.state.habitats[game.state.activeHabitat].fish.at(-1);
}

function receiveKeepsake(game, fish) {
  assert.equal(succeed(game.petFish(fish.uid)).newKeepsake, true);
  assert.equal(succeed(game.collectKeepsake(fish.uid)).keepsakeId, fish.speciesId);
  assert.equal(game.collectKeepsake(fish.uid).ok, false);
}

test('Eight habitats progress through new observations, fish, and collections', () => {
  const { game, advance } = scenario(1480);
  assert.equal(habitats.length, 8);
  assert.equal(species.length, 18);
  assert.deepEqual(habitats.map(({ id }) => id), expeditions.map(({ habitatId }) => habitatId));
  assert.deepEqual(new Set(species.map(({ id }) => id)), new Set(keepsakes.map(({ id }) => id)));
  assert.equal(game.state.level, 8);
  for (const id of ['grotto', 'moon', 'northeast', 'liuqiu']) succeed(game.unlockHabitat(id));
  assert.equal(game.unlockHabitat('shitiping').ok, false);
  assert.equal(game.buyFish('butterfly').ok, false);
  assert.equal(game.claimExpedition('taijiang-daily').ok, false);

  succeed(game.unlockHabitat('taijiang'));
  assert.equal(game.feed().ok, false);
  for (const id of coastalSpecies.slice(0, 2)) receiveKeepsake(game, buyFish(game, id));
  succeed(game.claimQuest('new-shores-west'));
  succeed(game.feed());
  advance(15);
  succeed(game.feed());
  assert.equal(succeed(game.collectPickup('shell', 3, 'taijiang')).amount, 3);
  succeed(game.claimExpedition('taijiang-daily'));
  assert.equal(game.claimExpedition('taijiang-daily').ok, false);
  assert.equal(game.state.level, 9);
  assert.equal(game.unlockHabitat('matsu').ok, false);

  succeed(game.unlockHabitat('shitiping'));
  for (const id of coastalSpecies.slice(2, 4)) receiveKeepsake(game, buyFish(game, id));
  succeed(game.placeDecoration('driftwood', 'left'));
  advance(10);
  succeed(game.petFish(game.state.habitats.shitiping.fish[0].uid));
  assert.ok(succeed(game.harvest()).shells >= 2);
  succeed(game.claimExpedition('shitiping-daily'));
  succeed(game.claimQuest('new-shores-east'));
  succeed(game.claimCollectionReward('lagoon-memories'));
  succeed(game.claimCollectionReward('tidepool-memories'));
  assert.equal(game.state.level, 10);

  succeed(game.unlockHabitat('matsu'));
  for (const id of coastalSpecies.slice(4)) receiveKeepsake(game, buyFish(game, id));
  succeed(game.clean());
  advance(60);
  assert.ok(succeed(game.collect()).amount >= 180);
  assert.ok(succeed(game.harvest()).pearls >= 1);
  succeed(game.claimExpedition('matsu-daily'));
  succeed(game.claimWeeklyExpedition());
  succeed(game.claimCollectionReward('matsu-tide'));
  assert.equal(game.claimCollectionReward('matsu-tide').ok, false);
  assert.deepEqual(game.state.availableHabitatIds.slice(-3), coastalHabitats);
  assert.equal(game.state.availableHabitatIds.length, 8);
  assert.equal(collections.length, 6);
  succeed(game.claimQuest('new-shores-finish'));
  assert.equal(game.claimQuest('discover-eighteen').ok, false);
  for (const { id } of species) {
    if (!game.state.discoveredSpeciesIds.includes(id)) buyFish(game, id);
  }
  succeed(game.claimQuest('discover-eighteen'));

  advance(24 * 60);
  assert.equal(game.state.expeditionProgress['matsu-daily'].claimed, false);
  assert.equal(game.state.expeditionProgress['matsu-daily'].complete, false);
  assert.equal(game.state.weeklyExpeditionProgress.claimed, true);
  assert.equal(game.state.collectionProgress['matsu-tide'].claimed, true);
});

test('Coin collection reopens earning when pending coins have reached the limit', () => {
  const { game, advance } = scenario(2340);
  for (let i = 0; i < 4; i++) buyFish(game, 'seabass');
  const limit = game.state.pendingCoinsLimit;
  assert.equal(limit, 25000);
  advance(8 * 60);
  assert.equal(game.state.pendingCoins, limit);
  advance(60);
  assert.equal(game.state.pendingCoins, limit);

  assert.equal(succeed(game.collectPickup('coin', 100, 'reef')).amount, 100);
  assert.equal(game.state.pendingCoins, limit - 100);
  advance(5);
  assert.equal(game.state.pendingCoins, limit);

  const before = game.state.coins;
  assert.equal(succeed(game.collect()).amount, limit);
  assert.equal(game.state.coins - before, limit);
  assert.equal(game.state.pendingCoins, 0);
  advance(5);
  assert.ok(game.state.pendingCoins > 0 && game.state.pendingCoins < limit);

  const save = JSON.parse(game.exportSave());
  assert.equal(Object.hasOwn(save, 'pendingCoinsLimit'), false);
  assert.equal(Object.hasOwn(save, 'xpRemaining'), false);
});

test('Rewards still grant their currency when XP is capped', () => {
  const { game } = scenario(2329);
  assert.equal(game.state.xpRemaining, 11);
  succeed(game.feed());
  assert.equal(game.state.xpRemaining, 4);

  const beforeMax = game.state.coins;
  assert.equal(succeed(game.claimQuest('first-feed')).xpGained, 4);
  assert.equal(game.state.coins - beforeMax, 160);
  assert.equal(game.state.xpRemaining, 0);
  assert.equal(game.state.level, game.state.maxLevel);

  succeed(game.clean());
  const atMax = game.state.coins;
  assert.equal(succeed(game.claimQuest('first-clean')).xpGained, 0);
  assert.equal(game.state.coins - atMax, 100);
  assert.equal(game.state.xpRemaining, 0);
});

test('New fish survive preview, restore, holding, and a conflicting undo', async t => {
  const { game, now } = scenario(2340);
  succeed(game.unlockHabitat('matsu'));
  const fish = buyFish(game, 'seabass');
  succeed(game.renameFish(fish.uid, '晚潮'));
  succeed(game.petFish(fish.uid));
  succeed(game.holdFish(fish.uid));
  const backup = game.exportSave();
  const storage = memoryStorage();
  const localStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (localStorage) Object.defineProperty(globalThis, 'localStorage', localStorage);
    else delete globalThis.localStorage;
  });

  const target = createGame({ storage, now });
  const original = target.exportSave();
  const preview = succeed(target.inspectBackup(backup)).summary;
  assert.equal(preview.activeHabitat, 'matsu');
  assert.equal(preview.holdingCount, 1);
  assert.equal(preview.fishCount, 4);
  assert.equal(target.exportSave(), original);
  assert.equal(readRollbackBackup(target), null);
  storage.rejectWrites = true;
  assert.equal(target.restoreBackup(backup).ok, false);
  assert.equal(target.state.activeHabitat, 'reef');
  storage.rejectWrites = false;

  succeed(await restoreLocalBackup(target, backup));
  const firstUndo = readRollbackBackup(target);
  assert.equal(firstUndo.text, original);
  const secondTab = createGame({ storage, now });
  const held = secondTab.state.holding[0];
  assert.equal(held.nickname, '晚潮');
  assert.equal(held.speciesId, 'seabass');
  assert.equal(held.friendship, 10);
  assert.equal(held.keepsakeReady, true);
  succeed(secondTab.returnFish(held.uid));
  assert.equal(succeed(secondTab.collectKeepsake(held.uid)).keepsakeId, 'seabass');
  target.tick();
  assert.equal(target.state.holding.length, 0);
  assert.equal(target.state.keepsakes.seabass, 1);

  succeed(await restoreLocalBackup(secondTab, backup));
  assert.equal((await restoreLocalBackup(target, firstUndo.text, { undo: true })).ok, false);
  assert.equal(secondTab.state.holding.length, 1);
  const latestUndo = readRollbackBackup(secondTab);
  succeed(await restoreLocalBackup(secondTab, latestUndo.text, { undo: true }));
  const reopened = createGame({ storage, now });
  assert.equal(reopened.state.habitats.matsu.fish[0].nickname, '晚潮');
  assert.equal(reopened.state.keepsakes.seabass, 1);
  assert.equal(readRollbackBackup(reopened), null);
});
