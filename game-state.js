import { collections, expeditions, keepsakes, nightObservation, weeklyExpedition } from './aquarium-activities.js?v=15';

export { collections, expeditions, keepsakes, nightObservation, weeklyExpedition };

// Keep catalog IDs stable so existing fish and discoveries retain their progress.
export const species = [
  {
    id: 'clown', name: '克氏雙鋸魚', alias: '小丑魚', scientificName: 'Amphiprion clarkii',
    description: '從黃褐到近黑色的體側都有三道白帶，常在海葵的觸手間活動。',
    distribution: '臺灣各地礁區，包括澎湖、小琉球、綠島及蘭嶼',
    sourceUrl: 'https://fishdb.sinica.edu.tw/mobi/species.php?science=Amphiprion+clarkii',
    rarity: '常見', price: 220, pearlPrice: 0, level: 1, rate: 186,
  },
  {
    id: 'jelly', name: '三帶圓雀鯛', alias: '三間雀', scientificName: 'Dascyllus aruanus',
    description: '白色魚身上有三道黑帶，常成群游在鹿角珊瑚上方。',
    distribution: '臺灣南部與澎湖的沿岸礁區',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/382360-fishdb',
    rarity: '常見', price: 320, pearlPrice: 0, level: 1, rate: 204,
  },
  {
    id: 'tang', name: '擬刺尾鯛', alias: '藍倒吊', scientificName: 'Paracanthurus hepatus',
    description: '鮮藍體側有深色斑紋，黃尾在有水流的礁區格外醒目。',
    distribution: '臺灣南部、綠島及蘭嶼海域',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/381292-fishdb',
    rarity: '常見', price: 400, pearlPrice: 0, level: 1, rate: 232,
  },
  {
    id: 'betta', name: '斑鰭飛魚', alias: '飛烏', scientificName: 'Cypselurus poecilopterus',
    description: '把帶褐斑的長胸鰭展開，就能從海面躍起滑翔一段距離。',
    distribution: '臺灣北部與東南部近海',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/380878-fishdb',
    rarity: '常見', price: 360, pearlPrice: 0, level: 1, rate: 300,
  },
  {
    id: 'angel', name: '條紋蓋刺魚', alias: '皇后神仙', scientificName: 'Pomacanthus imperator',
    description: '幼魚帶著白色弧紋，長成後體側逐漸轉為一排排金線。',
    distribution: '臺灣東部與南部的岩礁及珊瑚礁',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/382302-fishdb',
    rarity: '稀有', price: 530, pearlPrice: 0, level: 2, rate: 370,
  },
  {
    id: 'seahorse', name: '三斑海馬', alias: '海馬', scientificName: 'Hippocampus trimaculatus',
    description: '常在有海藻的礁石間活動，背側有時可見三處黑斑。',
    distribution: '臺灣北部、西部、南部、東北部及澎湖、小琉球附近岩礁',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/381120-fishdb',
    rarity: '稀有', price: 680, pearlPrice: 2, level: 3, rate: 450,
  },
  {
    id: 'ray', name: '眼斑鷂鱝', alias: '燕仔魟', scientificName: 'Aetobatus ocellatus',
    description: '擺動翼形胸鰭掠過海床，會在砂泥中尋找貝類。',
    distribution: '臺灣各地沿海',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/395639-fishdb',
    rarity: '珍奇', price: 960, pearlPrice: 6, level: 4, rate: 620,
  },
  {
    id: 'lionfish', name: '魔鬼簑鮋', alias: '獅子魚', scientificName: 'Pterois volitans',
    description: '張開寬大的條紋胸鰭便像一把扇子，背鰭的硬棘有毒腺。',
    distribution: '臺灣各地海域，包括澎湖、小琉球、綠島及蘭嶼',
    sourceUrl: 'https://fishdb.sinica.edu.tw/chi/species.php?id=382867',
    rarity: '珍奇', price: 1420, pearlPrice: 10, level: 5, rate: 820,
  },
  {
    id: 'knifejaw', name: '條石鯛', alias: '海膽鯛', scientificName: 'Oplegnathus fasciatus',
    description: '深色條帶從眼部排到尾柄，成魚在岩礁間覓食，能用利齒咬開海膽和貝殼。',
    distribution: '臺灣北部、東北部、東部、南部及離島沿岸礁區',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/382221-fishdb',
    rarity: '稀有', price: 1250, pearlPrice: 0, level: 5, rate: 625,
  },
  {
    id: 'puffer', name: '六斑二齒魨', alias: '刺規', scientificName: 'Diodon holocanthus',
    description: '灰褐色背部散布深色斑塊。牠常在夜間到礁石或砂地間找尋螃蟹、海膽等食物。',
    distribution: '臺灣各地近海，北部較常見',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/382979-fishdb',
    rarity: '稀有', price: 1550, pearlPrice: 4, level: 6, rate: 720,
  },
  {
    id: 'boxfish', name: '粒突箱魨', alias: '木瓜', scientificName: 'Ostracion cubicum',
    description: '硬質體甲勾勒出方形輪廓。幼魚鮮黃帶黑點，長大後體色轉深，常在有遮蔽的珊瑚礁出沒。',
    distribution: '臺灣各地海域，包括小琉球、澎湖、綠島及蘭嶼',
    sourceUrl: 'https://fishdb.sinica.edu.tw/chi/species.php?gen=Ostracion&spe=cubicus',
    rarity: '珍奇', price: 1700, pearlPrice: 6, level: 6, rate: 880,
  },
  {
    id: 'idol', name: '角蝶魚', alias: '角蝶', scientificName: 'Zanclus cornutus',
    description: '黑、白、黃三色襯著側扁的魚身，背鰭拉出一條長絲，隨水流擺動。',
    distribution: '臺灣各地沿岸礁區，包括小琉球、綠島及蘭嶼',
    sourceUrl: 'https://fishdb.sinica.edu.tw/chi/species.php?id=382693',
    rarity: '珍奇', price: 2100, pearlPrice: 8, level: 7, rate: 980,
  },
  {
    id: 'milkfish', name: '虱目魚', alias: '安平魚', scientificName: 'Chanos chanos',
    description: '細長的魚身泛著銀光，深叉尾鰭推動魚群穿過淺水。幼魚也會利用河口和潟湖。',
    distribution: '臺灣沿岸，南部較常見，台江一帶亦有紀錄',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/381130-fishdb',
    rarity: '常見', price: 1500, pearlPrice: 0, level: 7, rate: 930,
  },
  {
    id: 'mullet', name: '鯔', alias: '烏魚', scientificName: 'Mugil cephalus',
    description: '銀灰色的身體有幾道細縱紋，背部有兩枚分開的背鰭。常在沿岸淺水成群活動。',
    distribution: '臺灣各地近海、河口和潟湖，包括臺南七股潟湖',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/381182-fishdb',
    rarity: '常見', price: 1780, pearlPrice: 3, level: 8, rate: 1000,
  },
  {
    id: 'sergeant', name: '條紋豆娘魚', alias: '五線雀鯛', scientificName: 'Abudefduf vaigiensis',
    description: '五道深色橫帶由魚背延伸到體側，成魚背部常帶著一抹黃色。',
    distribution: '臺灣各地沿岸礁區，包括花蓮石梯坪',
    sourceUrl: 'https://fishdb.sinica.edu.tw/chi/species.php?id=382312',
    rarity: '稀有', price: 1950, pearlPrice: 3, level: 8, rate: 1080,
  },
  {
    id: 'butterfly', name: '鏡斑蝴蝶魚', alias: '黃一點', scientificName: 'Chaetodon speculum',
    description: '明黃魚身上有一大片黑色鏡斑，另有一道黑帶經過眼睛。',
    distribution: '臺灣本島與離島的礁區，包括花蓮石梯坪',
    sourceUrl: 'https://fishdb.sinica.edu.tw/chi/species.php?gen=Chaetodon&spe=speculum',
    rarity: '珍奇', price: 2400, pearlPrice: 7, level: 9, rate: 1250,
  },
  {
    id: 'blackporgy', name: '黑棘鯛', alias: '黑鯛', scientificName: 'Acanthopagrus schlegelii',
    description: '灰黑的背部漸變成銀白腹面，魚身有時可見幾道深色窄帶，常在淺水覓食。',
    distribution: '臺灣沿岸、金門、澎湖及馬祖等地的河口和近岸海域',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/382635-fishdb',
    rarity: '稀有', price: 2350, pearlPrice: 5, level: 9, rate: 1200,
  },
  {
    id: 'seabass', name: '日本花鱸', alias: '七星鱸', scientificName: 'Lateolabrax japonicus',
    description: '銀灰魚身狹長、嘴大，幼魚的背部及體側可見深色小斑點。',
    distribution: '臺灣北部、西部與馬祖周邊近海及河口',
    sourceUrl: 'https://fishdb.sinica.edu.tw/taxon/382233-fishdb',
    rarity: '珍奇', price: 2850, pearlPrice: 9, level: 10, rate: 1400,
  },
];

export const habitats = [
  {
    id: 'reef', name: '墾丁珊瑚礁', region: '屏東縣恆春半島',
    description: '日光穿過清澈的水面，照亮南臺灣淺礁上的珊瑚。',
    featuredSpeciesIds: ['clown', 'jelly', 'tang'],
    sourceUrl: 'https://www.ktnp.gov.tw/cp.aspx?n=74963f5f05bdb4fb&s=E5C0F6A40A13E849',
    level: 1, capacity: 8, price: 0, pearlPrice: 0, incomeBonus: 1,
  },
  {
    id: 'grotto', name: '綠島岩礁', region: '臺東縣綠島鄉',
    description: '以綠島礁石為靈感，沿著幽藍岩壁一路探入洞穴。',
    featuredSpeciesIds: ['tang', 'angel', 'lionfish'],
    sourceUrl: 'https://www.eastcoast-nsa.gov.tw/zh-tw/travel/waters/diving/',
    level: 3, capacity: 10, price: 1100, pearlPrice: 5, incomeBonus: 1.2,
  },
  {
    id: 'moon', name: '澎湖礁岸', region: '澎湖群島',
    description: '沿著澎湖海蝕地形的輪廓，月光灑在岩拱和砂地上。',
    featuredSpeciesIds: ['clown', 'jelly', 'seahorse'],
    sourceUrl: 'https://www.penghu.gov.tw/farm/home.jsp?id=162',
    level: 5, capacity: 12, price: 2400, pearlPrice: 12, incomeBonus: 1.4,
  },
  {
    id: 'northeast', name: '東北角岩礁', region: '新北市鼻頭角至龍洞',
    description: '砂岩在海床上疊成交錯的岩脊，海藻隨浪擺動，珊瑚散布在岩石之間。',
    featuredSpeciesIds: ['knifejaw', 'puffer'],
    sourceUrl: 'https://www.necoast-nsa.gov.tw/Articles.aspx?a=110&l=1',
    level: 6, capacity: 14, price: 3300, pearlPrice: 14, incomeBonus: 1.6,
  },
  {
    id: 'liuqiu', name: '小琉球裙礁', region: '屏東縣琉球鄉',
    description: '淺海的珊瑚礁沿島岸向外延伸，越過礁台邊緣便是向深處傾斜的礁坡。',
    featuredSpeciesIds: ['boxfish', 'idol'],
    sourceUrl: 'https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?Sn=35&id=kVsq7hIIvoI%3D',
    level: 7, capacity: 16, price: 4600, pearlPrice: 18, incomeBonus: 1.8,
  },
  {
    id: 'taijiang', name: '台江潟湖', region: '臺南市七股潟湖與溪口',
    description: '沙洲護住平緩的淺水，潮汐沿著水道進出，岸邊的紅樹林倒映在水面。',
    featuredSpeciesIds: ['milkfish', 'mullet'],
    sourceUrl: 'https://www.tjnp.gov.tw/ch/sglarticle/lagoon',
    level: 8, capacity: 18, price: 5400, pearlPrice: 16, incomeBonus: 2,
  },
  {
    id: 'shitiping', name: '花蓮石梯坪', region: '花蓮縣豐濱鄉石梯灣南側',
    description: '海浪沖刷過的岩台一路向海延伸，退潮時，大小不一的石臼裡仍留著海水。',
    featuredSpeciesIds: ['sergeant', 'butterfly'],
    sourceUrl: 'https://www.eastcoast-nsa.gov.tw/zh-tw/attractions/detail/12/',
    level: 9, capacity: 20, price: 6600, pearlPrice: 18, incomeBonus: 2.2,
  },
  {
    id: 'matsu', name: '馬祖礁灣', region: '連江縣南竿與莒光沿岸',
    description: '岩礁與小片砂岸沿著島嶼交錯，潮水漲落時，礁灣的輪廓跟著改變。',
    featuredSpeciesIds: ['blackporgy', 'seabass'],
    sourceUrl: 'https://www.matsu-nsa.gov.tw/geology-travel/beautiful_matsu_ecology3.html',
    level: 10, capacity: 22, price: 7800, pearlPrice: 22, incomeBonus: 2.4,
  },
];

export const decorations = [
  { id: 'driftwood', name: '沉木珊瑚', description: '珊瑚攀附在沉木上，給小魚留出一條窄窄的通道。', level: 1, price: 0, pearlPrice: 0 },
  { id: 'lantern', name: '潮汐燈', description: '一盞黃銅提燈，透出柔和的暖光。', level: 1, price: 260, pearlPrice: 0 },
  { id: 'geode', name: '螢石晶簇', description: '深海晶簇在光線變暗時泛起青色光澤。', level: 2, price: 430, pearlPrice: 0 },
  { id: 'garden', name: '絨海花園', description: '粉紫色的海葵在海流裡一開一合。', level: 3, price: 620, pearlPrice: 3 },
  { id: 'gate', name: '月門遺跡', description: '一座覆著海藻的石門，拱頂仍看得到月牙刻紋。', level: 5, price: 980, pearlPrice: 5 },
  {
    id: 'shell-mobile', name: '裙礁貝殼風鈴', description: '三枚小巧的礁岸吊飾，圍著珠光風鈴隨水流擺動。',
    level: 1, price: 0, pearlPrice: 0, recipe: [{ id: 'clown', amount: 1 }, { id: 'jelly', amount: 1 }, { id: 'tang', amount: 1 }],
  },
  {
    id: nightObservation.rewardDecorationId, name: '夜光海扇', description: '青紫色微光沿著扇形枝條流動，像綠島入夜後的海水。',
    level: 1, price: 0, pearlPrice: 0, rewardOnly: true,
  },
];

const firstCatalogIds = ['clown', 'jelly', 'tang', 'betta', 'angel', 'seahorse', 'ray', 'lionfish'];
const expeditionCatalogIds = ['knifejaw', 'puffer', 'boxfish', 'idol'];
const coastalCatalogIds = ['milkfish', 'mullet', 'sergeant', 'butterfly', 'blackporgy', 'seabass'];

export const quests = [
  { id: 'first-feed', name: '第一口點心', description: '餵食魚群 1 次。', activity: 'feed', target: 1, coins: 160, pearls: 0, xp: 45, daily: false },
  { id: 'first-fish', name: '新來的夥伴', description: '在魚種商店迎接 1 位魚缸新成員。', activity: 'buyFish', target: 1, coins: 250, pearls: 0, xp: 50, daily: false },
  { id: 'first-collect', name: '潮水帶來的禮物', description: '收取 1 次魚群累積的貝幣。', activity: 'collect', target: 1, coins: 130, pearls: 0, xp: 35, daily: false },
  { id: 'first-clean', name: '透亮水面', description: '清潔魚缸 1 次，讓水質恢復。', activity: 'clean', target: 1, coins: 100, pearls: 0, xp: 30, daily: false },
  { id: 'first-decoration', name: '親手佈置的家', description: '為任一魚缸擺放 1 件裝飾。', activity: 'decorate', target: 1, coins: 220, pearls: 2, xp: 45, daily: false },
  { id: 'deeper-water', name: '綠島探礁', description: '解鎖綠島岩礁。', activity: 'unlockHabitat', habitatIds: ['grotto'], target: 1, coins: 500, pearls: 4, xp: 80, daily: false },
  { id: 'discover-six', name: '海洋觀察家', description: '在圖鑑記錄 6 種魚。', activity: 'discovered', target: 6, coins: 620, pearls: 5, xp: 100, daily: false },
  { id: 'moonward', name: '澎湖月夜', description: '解鎖綠島岩礁及澎湖礁岸。', activity: 'unlockHabitat', habitatIds: ['grotto', 'moon'], target: 2, coins: 960, pearls: 8, xp: 160, daily: false },
  { id: 'discover-all', name: '臺灣海魚圖鑑', description: '在圖鑑登錄首批 8 種海魚。', activity: 'discovered', speciesIds: firstCatalogIds, target: 8, coins: 1350, pearls: 12, xp: 180, daily: false },
  { id: 'expedition-north', name: '東北角踏查', description: '解鎖東北角岩礁。', activity: 'unlockHabitat', habitatIds: ['northeast'], target: 1, coins: 850, pearls: 6, xp: 105, daily: false },
  { id: 'expedition-coasts', name: '沿礁向南', description: '解鎖東北角岩礁及小琉球裙礁。', activity: 'unlockHabitat', habitatIds: ['northeast', 'liuqiu'], target: 2, coins: 1450, pearls: 8, xp: 150, daily: false },
  { id: 'expedition-fish', name: '北岸與南島', description: '在圖鑑登錄條石鯛、六斑二齒魨、粒突箱魨及角蝶魚。', activity: 'discovered', speciesIds: expeditionCatalogIds, target: 4, coins: 1450, pearls: 12, xp: 130, daily: false },
  { id: 'discover-twelve', name: '島嶼水族誌', description: '在圖鑑登錄首批 12 種臺灣海魚。', activity: 'discovered', speciesIds: [...firstCatalogIds, ...expeditionCatalogIds], target: 12, coins: 2400, pearls: 18, xp: 260, daily: false },
  { id: 'new-shores-west', name: '台江潮口', description: '解鎖台江潟湖。', activity: 'unlockHabitat', habitatIds: ['taijiang'], target: 1, coins: 1400, pearls: 6, xp: 140, daily: false },
  { id: 'new-shores-east', name: '石梯坪潮路', description: '解鎖花蓮石梯坪。', activity: 'unlockHabitat', habitatIds: ['shitiping'], target: 1, coins: 1900, pearls: 8, xp: 170, daily: false },
  { id: 'new-shores-finish', name: '海岸巡遊', description: '解鎖台江潟湖、花蓮石梯坪及馬祖礁灣。', activity: 'unlockHabitat', habitatIds: ['taijiang', 'shitiping', 'matsu'], target: 3, coins: 3000, pearls: 12, xp: 235, daily: false },
  { id: 'discover-eighteen', name: '臺灣海岸圖鑑', description: '在圖鑑登錄共 18 種臺灣海魚。', activity: 'discovered', speciesIds: [...firstCatalogIds, ...expeditionCatalogIds, ...coastalCatalogIds], target: 18, coins: 3500, pearls: 18, xp: 300, daily: false },
  { id: 'daily-feed', name: '今日用餐時間', description: '今天餵食魚群 3 次。', activity: 'feed', target: 3, coins: 180, pearls: 1, xp: 35, daily: true },
  { id: 'daily-collect', name: '今日的潮汐收成', description: '今天從魚群收取 120 枚貝幣。', activity: 'coinsCollected', target: 120, coins: 200, pearls: 1, xp: 40, daily: true },
  { id: 'daily-clean', name: '今日水質保養', description: '今天清潔魚缸 1 次。', activity: 'clean', target: 1, coins: 130, pearls: 1, xp: 30, daily: true },
];

export const nurseryShellCost = 4;
export const nurseryDurationSeconds = 75;
export const holdingCapacity = 24;
export const decorationSlots = ['left', 'center', 'right'];

const speciesById = new Map(species.map(entry => [entry.id, entry]));
const habitatsById = new Map(habitats.map(entry => [entry.id, entry]));
const decorationsById = new Map(decorations.map(entry => [entry.id, entry]));
const questsById = new Map(quests.map(entry => [entry.id, entry]));
const keepsakesById = new Map(keepsakes.map(entry => [entry.id, entry]));
const collectionsById = new Map(collections.map(entry => [entry.id, entry]));
const expeditionsById = new Map(expeditions.map(entry => [entry.id, entry]));
const expeditionForHabitat = new Map(expeditions.map(entry => [entry.habitatId, entry]));
const nightObjectiveIds = new Set(nightObservation.objectives.map(objective => objective.id));
const xpThresholds = [0, 95, 220, 380, 580, 830, 1130, 1480, 1880, 2340];
const activities = ['feed', 'buyFish', 'collect', 'coinsCollected', 'clean', 'decorate', 'unlockHabitat'];

const STORAGE_KEY = 'tidelight-aquarium-v3';
const PREVIOUS_STORAGE_KEY = 'tidelight-aquarium-v2';
const LEGACY_STORAGE_KEY = 'tidelight-aquarium-v1';
const HOUR = 60 * 60 * 1000;
const OFFLINE_LIMIT = 8 * HOUR;
const SAVE_INTERVAL = 15 * 1000;
const FEED_COOLDOWN = 10 * 1000;
const CLEAN_COOLDOWN = 15 * 1000;
const PET_COOLDOWN = 30 * 1000;
const MAX_FRIENDSHIP = 100;
const KEEPSAKE_FRIENDSHIP = 30;
const MAX_FRIEND_AID_IDS = 512;
const MAX_FRIEND_AID_BATCH = 100;
const INCUBATION_DURATION = nurseryDurationSeconds * 1000;
const JUVENILE_DURATION = 10 * 60 * 1000;
const HAPPINESS_DECAY = 3;
const FRESHNESS_DECAY = 4.5;
const MAX_PENDING_COINS = 25000;
const MAX_PENDING_SHELLS = 1000;
const MAX_PENDING_PEARLS = 60;
const STARTER_HARVEST = { pendingShells: 6, pendingPearls: 1 };
const MAX_BALANCE = 99999999;
const MAX_FISH_ID = 999999999;
const MAX_SAVE_LENGTH = 180000;
const MAX_SAVE_TIMESTAMP = 8640000000000000;
const MAX_XP = xpThresholds[xpThresholds.length - 1];
const COINS_PER_XP = 30;
const MAX_COLLECT_XP = 45;
const MAX_PICKUP_QUANTITY = 100;
const pickupItems = {
  coin: { balanceKey: 'coins', pendingKey: 'pendingCoins', unit: '枚貝幣' },
  shell: { balanceKey: 'shells', pendingKey: 'pendingShells', unit: '枚彩貝' },
  pearl: { balanceKey: 'pearls', pendingKey: 'pendingPearls', unit: '顆珍珠' },
};
export const starterSpecies = ['clown', 'jelly', 'tang'];

const within = (value, min, max) => Math.min(max, Math.max(min, value));
const number = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const balance = value => Math.floor(within(number(value), 0, MAX_BALANCE));
const format = value => value.toLocaleString('zh-TW');
const success = (message, details) => ({ ok: true, message, ...details });
const failure = (message, details) => ({ ok: false, message, ...details });

function localDay(timestamp) {
  const date = new Date(timestamp);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function localWeek(timestamp) {
  const date = new Date(timestamp);
  date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  return localDay(date.getTime());
}

function newDaily(date) {
  return { date, progress: {}, claimed: [], expeditionProgress: {}, expeditionClaims: [] };
}

function newWeekly(week) {
  return { week, completed: [], claimed: false };
}

function normalizedNickname(value) {
  if (typeof value !== 'string' || value.length > 48) return null;
  const nickname = value.normalize('NFC').trim();
  const forbidden = /[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/;
  return [...nickname].length <= 12 && !forbidden.test(nickname) ? nickname : null;
}

function newTank(fish = []) {
  return {
    fish, happiness: 74, freshness: 86, decorations: [], feedUntil: 0, cleanUntil: 0,
    pendingShells: 0, pendingPearls: 0, nursery: null,
  };
}

function newSave(timestamp) {
  return {
    version: 3,
    coins: 1280,
    pearls: 24,
    shells: 0,
    xp: 0,
    pendingCoins: 120,
    coinXpRemainder: 0,
    activeHabitat: 'reef',
    holding: [],
    habitats: {
      reef: {
        ...newTank(starterSpecies.map((speciesId, i) => ({ uid: `f${i + 1}`, speciesId }))),
        ...STARTER_HARVEST,
      },
    },
    ownedDecorationIds: ['driftwood'],
    discoveredSpeciesIds: [...starterSpecies],
    keepsakes: Object.fromEntries(keepsakes.map(({ id }) => [id, 0])),
    discoveredKeepsakeIds: [],
    claimedCollections: [],
    nightObservationDone: [],
    friendAidIds: [],
    nextFishId: 4,
    progress: {},
    claimed: [],
    daily: newDaily(localDay(timestamp)),
    weekly: newWeekly(localWeek(timestamp)),
    sound: false,
    updatedAt: timestamp,
  };
}

function restoreProgress(input) {
  return Object.fromEntries(activities.map(activity => [activity, balance(input?.[activity])]));
}

function restoreClaims(input, daily) {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter(id => questsById.get(id)?.daily === daily))];
}

function restoreIds(input, catalog) {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter(id => catalog.has(id)))];
}

function aidId(value) {
  return typeof value === 'string' && /^[a-z0-9:_-]{1,100}$/i.test(value);
}

function restoreDecorations(saved, owned) {
  if (!Array.isArray(saved.decorations)) {
    return owned.includes(saved.decorationId) ? [{ id: saved.decorationId, slot: 'center' }] : [];
  }
  const placed = [];
  for (const item of saved.decorations) {
    if (!owned.includes(item?.id) || !decorationSlots.includes(item?.slot)) continue;
    if (placed.some(existing => existing.id === item.id || existing.slot === item.slot)) continue;
    placed.push({ id: item.id, slot: item.slot });
  }
  return placed;
}

function restoreExpeditionProgress(input) {
  return Object.fromEntries(expeditions.map(expedition => [
    expedition.habitatId,
    Object.fromEntries(expedition.objectives
      .filter(objective => objective.activity !== 'decorations')
      .map(({ activity, target }) => [activity, Math.min(balance(input?.[expedition.habitatId]?.[activity]), target)])),
  ]));
}

function isJuvenile(fish, timestamp) {
  return (fish.adultAt ?? 0) > timestamp;
}

function countAdults(fish, speciesId, timestamp) {
  return fish.filter(entry => entry.speciesId === speciesId && !isJuvenile(entry, timestamp)).length;
}

function needsNurseryParent(tank, fish, timestamp) {
  return tank.nursery?.speciesId === fish.speciesId && !isJuvenile(fish, timestamp)
    && countAdults(tank.fish, fish.speciesId, timestamp) <= 2;
}

function tankSpaceProblem(tank, habitatId) {
  const capacity = habitatsById.get(habitatId).capacity;
  if (tank.fish.length >= capacity) return '這座魚缸已經住滿了。';
  if (tank.nursery && tank.fish.length === capacity - 1) return '魚缸的最後一個空位已留給育成中的小魚。';
  return '';
}

function decodeSave(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (![1, 2, 3].includes(data?.version) || !Array.isArray(data.habitats?.reef?.fish)) return null;
  return data;
}

function restoreSave(raw, timestamp) {
  const data = decodeSave(raw);
  return data ? restoreSaveData(data, timestamp) : null;
}

function restoreSaveData(data, timestamp) {
  const recordedAt = Math.max(0, number(data.updatedAt, timestamp));
  const clockShift = Math.max(0, recordedAt - timestamp);
  const deadline = (value, duration) => within(number(value) - clockShift, 0, timestamp + duration);
  const model = newSave(timestamp);
  model.habitats = {};
  model.ownedDecorationIds = ['driftwood', ...restoreIds(data.ownedDecorationIds, decorationsById).filter(id => id !== 'driftwood')];
  model.discoveredSpeciesIds = [...new Set([...starterSpecies, ...restoreIds(data.discoveredSpeciesIds, speciesById)])];
  model.keepsakes = Object.fromEntries(keepsakes.map(({ id }) => [id, balance(data.keepsakes?.[id])]));
  model.discoveredKeepsakeIds = [...new Set([
    ...restoreIds(data.discoveredKeepsakeIds, keepsakesById), ...keepsakes.filter(({ id }) => model.keepsakes[id] > 0).map(({ id }) => id),
  ])];
  model.claimedCollections = restoreIds(data.claimedCollections, collectionsById);
  model.nightObservationDone = restoreIds(data.nightObservationDone, nightObjectiveIds);
  if (Number.isSafeInteger(data.nextFishId)) model.nextFishId = within(data.nextFishId, model.nextFishId, MAX_FISH_ID + 1);
  if (Array.isArray(data.friendAidIds)) model.friendAidIds = [...new Set(data.friendAidIds.filter(aidId))].slice(-MAX_FRIEND_AID_IDS);

  const fishIds = new Set();
  function restoreFishList(input, capacity) {
    const fish = [];
    if (!Array.isArray(input)) return fish;
    for (const entry of input) {
      if (fish.length >= capacity) break;
      if (typeof entry?.uid !== 'string' || !/^f[1-9]\d{0,8}$/.test(entry.uid) || fishIds.has(entry.uid) || !speciesById.has(entry.speciesId)) continue;
      fishIds.add(entry.uid);
      const restoredFish = {
        uid: entry.uid, speciesId: entry.speciesId, nickname: normalizedNickname(entry.nickname) ?? '',
        friendship: Math.min(MAX_FRIENDSHIP, balance(entry.friendship)), petUntil: deadline(entry.petUntil, PET_COOLDOWN),
        keepsakeReady: entry.keepsakeReady === true,
        lastKeepsakeDay: typeof entry.lastKeepsakeDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.lastKeepsakeDay)
          ? entry.lastKeepsakeDay : '',
      };
      const adultAt = deadline(entry.adultAt, JUVENILE_DURATION);
      if (adultAt > timestamp) restoredFish.adultAt = adultAt;
      fish.push(restoredFish);
      if (!model.discoveredSpeciesIds.includes(entry.speciesId)) model.discoveredSpeciesIds.push(entry.speciesId);
      model.nextFishId = Math.max(model.nextFishId, Number(entry.uid.slice(1)) + 1);
    }
    return fish;
  }

  for (const habitat of habitats) {
    const saved = data.habitats[habitat.id];
    if (!Array.isArray(saved?.fish)) continue;

    const fish = restoreFishList(saved.fish, habitat.capacity);
    const starterHarvest = habitat.id === 'reef' && fish.length ? STARTER_HARVEST : {};
    const tank = {
      fish,
      happiness: within(number(saved.happiness, 74), 0, 100),
      freshness: within(number(saved.freshness, 86), 0, 100),
      decorations: restoreDecorations(saved, model.ownedDecorationIds),
      feedUntil: deadline(saved.feedUntil, FEED_COOLDOWN),
      cleanUntil: deadline(saved.cleanUntil, CLEAN_COOLDOWN),
      pendingShells: within(number(saved.pendingShells, starterHarvest.pendingShells ?? 0), 0, MAX_PENDING_SHELLS),
      pendingPearls: within(number(saved.pendingPearls, starterHarvest.pendingPearls ?? 0), 0, MAX_PENDING_PEARLS),
      nursery: null,
    };
    const nursery = saved.nursery;
    if (Number.isFinite(nursery?.readyAt) && nursery.readyAt >= 0 && speciesById.has(nursery.speciesId)
      && fish.length < habitat.capacity && countAdults(fish, nursery.speciesId, timestamp) >= 2) {
      tank.nursery = { speciesId: nursery.speciesId, readyAt: deadline(nursery.readyAt, INCUBATION_DURATION) };
    }
    model.habitats[habitat.id] = tank;
  }
  if (data.version === 3) model.holding = restoreFishList(data.holding, holdingCapacity);

  if (habitatsById.has(data.activeHabitat) && Object.hasOwn(model.habitats, data.activeHabitat)) {
    model.activeHabitat = data.activeHabitat;
  }
  model.coins = balance(number(data.coins, model.coins));
  model.pearls = balance(number(data.pearls, model.pearls));
  model.shells = balance(data.shells);
  model.xp = Math.floor(within(number(data.xp), 0, MAX_XP));
  model.pendingCoins = within(number(data.pendingCoins), 0, MAX_PENDING_COINS);
  model.coinXpRemainder = within(balance(data.coinXpRemainder), 0, COINS_PER_XP - 1);
  model.sound = data.sound === true;
  model.updatedAt = Math.min(recordedAt, timestamp);
  model.progress = restoreProgress(data.progress);
  model.claimed = restoreClaims(data.claimed, false);
  if (data.daily?.date === model.daily.date) {
    model.daily.progress = restoreProgress(data.daily.progress);
    model.daily.claimed = restoreClaims(data.daily.claimed, true);
    model.daily.expeditionProgress = restoreExpeditionProgress(data.daily.expeditionProgress);
    model.daily.expeditionClaims = restoreIds(data.daily.expeditionClaims, expeditionsById);
  }
  if (data.weekly?.week === model.weekly.week) {
    model.weekly.completed = restoreIds(data.weekly.completed, expeditionsById);
    model.weekly.claimed = data.weekly.claimed === true;
  }
  const nightHabitat = model.habitats[nightObservation.habitatId];
  if (nightHabitat) {
    // Older v3 saves may still hold the records for these milestones.
    if (restoreIds(data.daily?.expeditionClaims, expeditionsById).includes('grotto-daily')
      || restoreIds(data.weekly?.completed, expeditionsById).includes('grotto-daily')) {
      completeNightObjective(model, 'daily-grotto');
    }
    if (!Array.isArray(data.nightObservationDone) && data.holding === undefined) {
      const knownNightFish = data.habitats[nightObservation.habitatId].fish.filter(entry =>
        nightHabitat.fish.some(fish => fish.uid === entry?.uid && fish.speciesId === entry.speciesId));
      for (const fish of knownNightFish) {
        if (number(fish.petUntil) > 0 && nightObjectiveIds.has(fish.speciesId)) completeNightObjective(model, fish.speciesId);
        if (number(fish.adultAt) > 0) completeNightObjective(model, 'grotto-fry');
      }
    }
    trackGrottoDailyCompletion(model);
  }
  return model;
}

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const inRange = (value, max) => Number.isFinite(value) && value >= 0 && value <= max;
const isCount = (value, max = MAX_BALANCE) => Number.isSafeInteger(value) && inRange(value, max);
const isSaveTimestamp = value => isCount(value, MAX_SAVE_TIMESTAMP);
const isDayKey = value => typeof value === 'string' && /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/.test(value);

function validIdList(list, validId) {
  return Array.isArray(list) && new Set(list).size === list.length && list.every(validId);
}

function validCounts(values, allowedKey) {
  return isRecord(values) && Object.entries(values).every(([key, value]) => allowedKey(key) && isCount(value));
}

function validBackupFish(fish, uids) {
  if (!isRecord(fish) || typeof fish.uid !== 'string' || !/^f[1-9]\d{0,8}$/.test(fish.uid)
    || uids.has(fish.uid) || !speciesById.has(fish.speciesId)) return false;
  if (fish.adultAt !== undefined && !isSaveTimestamp(fish.adultAt)) return false;
  if (fish.nickname !== undefined && normalizedNickname(fish.nickname) === null) return false;
  if (fish.friendship !== undefined && !isCount(fish.friendship, MAX_FRIENDSHIP)) return false;
  if (fish.petUntil !== undefined && !isSaveTimestamp(fish.petUntil)) return false;
  if (fish.keepsakeReady !== undefined && typeof fish.keepsakeReady !== 'boolean') return false;
  if (fish.lastKeepsakeDay !== undefined && fish.lastKeepsakeDay !== '' && !isDayKey(fish.lastKeepsakeDay)) return false;
  uids.add(fish.uid);
  return true;
}

function validBackupTank(tank, habitat, data, uids) {
  if (!isRecord(tank) || !Array.isArray(tank.fish) || tank.fish.length > habitat.capacity
    || !tank.fish.every(fish => validBackupFish(fish, uids))) return false;
  if (![tank.happiness, tank.freshness].every(value => inRange(value, 100))
    || ![tank.feedUntil, tank.cleanUntil].every(isSaveTimestamp)) return false;

  const owned = data.ownedDecorationIds;
  if (data.version === 3) {
    if (!Array.isArray(tank.decorations) || tank.decorations.length > decorationSlots.length
      || tank.decorations.some(item => !isRecord(item) || !owned.includes(item.id) || !decorationSlots.includes(item.slot))
      || new Set(tank.decorations.map(item => item.slot)).size !== tank.decorations.length
      || new Set(tank.decorations.map(item => item.id)).size !== tank.decorations.length) return false;
  } else if (tank.decorationId !== null && !owned.includes(tank.decorationId)) return false;

  if (data.version > 1 || tank.pendingShells !== undefined || tank.pendingPearls !== undefined) {
    if (!inRange(tank.pendingShells, MAX_PENDING_SHELLS) || !inRange(tank.pendingPearls, MAX_PENDING_PEARLS)) return false;
  }
  const nursery = tank.nursery;
  if (nursery === null || (data.version === 1 && nursery === undefined)) return true;
  return isRecord(nursery) && speciesById.has(nursery.speciesId) && isSaveTimestamp(nursery.readyAt)
    && tank.fish.length < habitat.capacity && countAdults(tank.fish, nursery.speciesId, data.updatedAt) >= 2;
}

function validBackupProgress(data) {
  const daily = data.daily;
  if (!validCounts(data.progress, key => activities.includes(key))
    || !validIdList(data.claimed, id => questsById.get(id)?.daily === false)
    || !isRecord(daily) || !isDayKey(daily.date) || !validCounts(daily.progress, key => activities.includes(key))
    || !validIdList(daily.claimed, id => questsById.get(id)?.daily === true)) return false;
  if (data.version < 3) return true;

  const weekly = data.weekly;
  return isRecord(daily.expeditionProgress)
    && Object.entries(daily.expeditionProgress).every(([habitatId, counts]) => {
      const expedition = expeditionForHabitat.get(habitatId);
      return Boolean(expedition) && validCounts(counts, key => expedition.objectives.some(item => item.activity === key && key !== 'decorations'));
    })
    && validIdList(daily.expeditionClaims, id => expeditionsById.has(id))
    && isRecord(weekly) && isDayKey(weekly.week)
    && typeof weekly.claimed === 'boolean' && validIdList(weekly.completed, id => expeditionsById.has(id))
    && validCounts(data.keepsakes, id => keepsakesById.has(id))
    && validIdList(data.discoveredKeepsakeIds, id => keepsakesById.has(id))
    && validIdList(data.claimedCollections, id => collectionsById.has(id))
    && validIdList(data.friendAidIds, aidId) && data.friendAidIds.length <= MAX_FRIEND_AID_IDS
    && (data.nightObservationDone === undefined || validIdList(data.nightObservationDone, id => nightObjectiveIds.has(id)));
}

function readBackup(raw, timestamp) {
  if (typeof raw !== 'string' || raw.length > MAX_SAVE_LENGTH) return null;
  const data = decodeSave(raw);
  // Import is stricter than autosave recovery. Partial files must never replace a game.
  if (!data || !isSaveTimestamp(data.updatedAt) || !isCount(data.coins) || !isCount(data.pearls)
    || !isCount(data.xp, MAX_XP) || !inRange(data.pendingCoins, MAX_PENDING_COINS)
    || !isCount(data.nextFishId, MAX_FISH_ID + 1) || data.nextFishId === 0 || typeof data.sound !== 'boolean'
    || !validIdList(data.ownedDecorationIds, id => decorationsById.has(id))
    || !validIdList(data.discoveredSpeciesIds, id => speciesById.has(id))
    || !isRecord(data.habitats) || !habitatsById.has(data.activeHabitat) || !Object.hasOwn(data.habitats, data.activeHabitat)
    || !validBackupProgress(data)) return null;
  if ((data.version > 1 || data.shells !== undefined) && !isCount(data.shells)) return null;
  if (data.coinXpRemainder !== undefined && !isCount(data.coinXpRemainder, COINS_PER_XP - 1)) return null;

  const uids = new Set();
  const tanks = Object.entries(data.habitats);
  for (const [id, tank] of tanks) {
    const habitat = habitatsById.get(id);
    if (!habitat || !validBackupTank(tank, habitat, data, uids)) return null;
  }
  const residentFishCount = uids.size;
  if (data.holding !== undefined && (data.version !== 3 || !Array.isArray(data.holding)
    || data.holding.length > holdingCapacity || !data.holding.every(fish => validBackupFish(fish, uids)))) return null;
  if (uids.size === 0 || [...uids].some(uid => Number(uid.slice(1)) >= data.nextFishId)) return null;
  const model = restoreSaveData(data, timestamp);
  const summary = {
    version: data.version, updatedAt: data.updatedAt, activeHabitat: model.activeHabitat,
    habitatCount: tanks.length, fishCount: uids.size, holdingCount: uids.size - residentFishCount,
    coins: model.coins, pearls: model.pearls, shells: model.shells, xp: model.xp,
    level: levelStats(model.xp).level,
  };
  return { model, summary };
}

function getStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

function levelStats(xp) {
  const next = xpThresholds.findIndex(threshold => threshold > xp);
  if (next === -1) return { level: xpThresholds.length, xpInLevel: 0, xpToNext: 0 };
  return { level: next, xpInLevel: xp - xpThresholds[next - 1], xpToNext: xpThresholds[next] - xpThresholds[next - 1] };
}

function tankBaseIncome(habitatId, tank) {
  return tank.fish.reduce((sum, fish) => sum + speciesById.get(fish.speciesId).rate, 0) * habitatsById.get(habitatId).incomeBonus;
}

function harvestRates(tank) {
  const production = tank.fish.length * (tank.decorations.length ? 1.25 : 1);
  return { shellsPerHour: production * 8, pearlsPerHour: production / 2 };
}

function wholeProduction(amount) {
  // Absorb rounding noise after many short accrual steps.
  return Math.floor(amount + 1e-9);
}

function incomeMultiplier(happiness, freshness) {
  return 0.58 + happiness * 0.0026 + freshness * 0.0016;
}

function averageCondition(before, after, decay, hours) {
  if (after > 0) return (before + after) / 2;
  return (before / 2) * (before / (decay * hours));
}

function updateTime(model, timestamp) {
  const day = localDay(timestamp);
  const week = localWeek(timestamp);
  if (day > model.daily.date) model.daily = newDaily(day);
  if (week > model.weekly.week) model.weekly = newWeekly(week);

  const hours = Math.min(timestamp - model.updatedAt, OFFLINE_LIMIT) / HOUR;
  if (hours <= 0) return;

  let accrued = 0;
  for (const [id, tank] of Object.entries(model.habitats)) {
    if (!tank.fish.length) continue;
    const { shellsPerHour, pearlsPerHour } = harvestRates(tank);
    tank.pendingShells = Math.min(MAX_PENDING_SHELLS, tank.pendingShells + shellsPerHour * hours);
    tank.pendingPearls = Math.min(MAX_PENDING_PEARLS, tank.pendingPearls + pearlsPerHour * hours);
    const happiness = Math.max(0, tank.happiness - hours * HAPPINESS_DECAY);
    const freshness = Math.max(0, tank.freshness - hours * FRESHNESS_DECAY);
    const averageHappiness = averageCondition(tank.happiness, happiness, HAPPINESS_DECAY, hours);
    const averageFreshness = averageCondition(tank.freshness, freshness, FRESHNESS_DECAY, hours);
    accrued += tankBaseIncome(id, tank) * incomeMultiplier(averageHappiness, averageFreshness) * hours;
    tank.happiness = happiness;
    tank.freshness = freshness;
  }
  model.pendingCoins = Math.min(MAX_PENDING_COINS, model.pendingCoins + accrued);
  model.updatedAt = timestamp;
}

function advanceModelTime(model, timestamp) {
  const rolledBack = timestamp < model.updatedAt;
  if (rolledBack) {
    const difference = model.updatedAt - timestamp;
    const shiftDeadline = value => Math.max(0, value - difference);
    const tanks = Object.values(model.habitats);
    for (const tank of tanks) {
      tank.feedUntil = shiftDeadline(tank.feedUntil);
      tank.cleanUntil = shiftDeadline(tank.cleanUntil);
      if (tank.nursery) tank.nursery.readyAt = shiftDeadline(tank.nursery.readyAt);
    }
    for (const fish of [...model.holding, ...tanks.flatMap(tank => tank.fish)]) {
      if (fish.adultAt) fish.adultAt = shiftDeadline(fish.adultAt);
      if (fish.petUntil) fish.petUntil = shiftDeadline(fish.petUntil);
    }
    model.updatedAt = timestamp;
  }
  updateTime(model, timestamp);
  return rolledBack;
}

function getQuestProgress(model, quest) {
  const tracker = quest.daily ? model.daily : model;
  let total = tracker.progress[quest.activity] ?? 0;
  if (quest.habitatIds) {
    total = quest.habitatIds.filter(id => Object.hasOwn(model.habitats, id)).length;
  } else if (quest.activity === 'discovered') {
    total = quest.speciesIds
      ? quest.speciesIds.filter(id => model.discoveredSpeciesIds.includes(id)).length
      : model.discoveredSpeciesIds.length;
  }
  return progressStatus(total, quest.target, tracker.claimed.includes(quest.id));
}

function progressStatus(total, target, claimed) {
  return { count: Math.min(total, target), target, claimed, complete: total >= target };
}

function getCollectionProgress(model, collection) {
  const total = collection.speciesIds.filter(id => model.discoveredKeepsakeIds.includes(id)).length;
  return progressStatus(total, collection.speciesIds.length, model.claimedCollections.includes(collection.id));
}

function getExpeditionProgress(model, expedition) {
  const tank = model.habitats[expedition.habitatId];
  const tracker = model.daily.expeditionProgress[expedition.habitatId];
  const claimed = model.daily.expeditionClaims.includes(expedition.id);
  const objectives = expedition.objectives.map(objective => {
    const total = objective.activity === 'decorations' ? tank?.decorations.length ?? 0 : tracker?.[objective.activity] ?? 0;
    const count = claimed ? objective.target : Math.min(total, objective.target);
    return { ...objective, count, complete: count >= objective.target };
  });
  return { objectives, complete: Boolean(tank) && objectives.every(objective => objective.complete), claimed };
}

function getWeeklyExpeditionProgress(model) {
  return progressStatus(model.weekly.completed.length, weeklyExpedition.target, model.weekly.claimed);
}

function completeNightObjective(model, id) {
  if (!model.nightObservationDone.includes(id)) model.nightObservationDone.push(id);
}

function trackGrottoDailyCompletion(model) {
  if (model.nightObservationDone.includes('daily-grotto')) return;
  const daily = expeditionsById.get('grotto-daily');
  if (getExpeditionProgress(model, daily).complete) completeNightObjective(model, 'daily-grotto');
}

function getNightObservationProgress(model) {
  const objectives = nightObservation.objectives.map(objective => {
    const complete = model.nightObservationDone.includes(objective.id);
    return { ...objective, count: Number(complete), complete };
  });
  return {
    objectives,
    complete: objectives.every(objective => objective.complete),
    claimed: model.ownedDecorationIds.includes(nightObservation.rewardDecorationId),
  };
}

function fishSnapshot(fish, timestamp, timeLeft) {
  return {
    uid: fish.uid,
    speciesId: fish.speciesId,
    juvenile: isJuvenile(fish, timestamp),
    nickname: fish.nickname ?? '',
    friendship: fish.friendship ?? 0,
    petCooldownSeconds: timeLeft(fish.petUntil ?? 0),
    keepsakeReady: fish.keepsakeReady === true,
  };
}

function snapshot(model) {
  const tanks = Object.entries(model.habitats);
  const timeLeft = until => Math.max(0, Math.ceil((until - model.updatedAt) / 1000));
  const describeFish = fish => fishSnapshot(fish, model.updatedAt, timeLeft);
  const coinsPerHour = tanks.reduce((sum, [id, tank]) => sum + tankBaseIncome(id, tank) * incomeMultiplier(tank.happiness, tank.freshness), 0);
  return {
    coins: model.coins,
    pearls: model.pearls,
    shells: model.shells,
    xp: model.xp,
    xpRemaining: MAX_XP - model.xp,
    ...levelStats(model.xp),
    maxLevel: xpThresholds.length,
    activeHabitat: model.activeHabitat,
    holding: model.holding.map(describeFish),
    holdingCapacity,
    habitats: Object.fromEntries(tanks.map(([id, tank]) => {
      const nursery = tank.nursery;
      return [id, {
        fish: tank.fish.map(describeFish),
        happiness: Math.round(tank.happiness),
        freshness: Math.round(tank.freshness),
        decorationId: tank.decorations.find(item => item.slot === 'center')?.id ?? tank.decorations[0]?.id ?? null,
        decorations: tank.decorations.map(item => ({ ...item })),
        feedCooldownSeconds: timeLeft(tank.feedUntil),
        cleanCooldownSeconds: timeLeft(tank.cleanUntil),
        pendingShells: wholeProduction(tank.pendingShells),
        pendingPearls: wholeProduction(tank.pendingPearls),
        ...harvestRates(tank),
        nursery: nursery && {
          speciesId: nursery.speciesId,
          remainingSeconds: timeLeft(nursery.readyAt),
          ready: nursery.readyAt <= model.updatedAt,
        },
      }];
    })),
    availableHabitatIds: tanks.map(([id]) => id),
    ownedDecorationIds: [...model.ownedDecorationIds],
    discoveredSpeciesIds: [...model.discoveredSpeciesIds],
    keepsakes: { ...model.keepsakes },
    discoveredKeepsakeIds: [...model.discoveredKeepsakeIds],
    pendingCoins: wholeProduction(model.pendingCoins),
    pendingCoinsLimit: MAX_PENDING_COINS,
    coinsPerHour: Math.round(coinsPerHour),
    sound: model.sound,
    questProgress: Object.fromEntries(quests.map(quest => [quest.id, getQuestProgress(model, quest)])),
    collectionProgress: Object.fromEntries(collections.map(entry => [entry.id, getCollectionProgress(model, entry)])),
    expeditionProgress: Object.fromEntries(expeditions.map(entry => [entry.id, getExpeditionProgress(model, entry)])),
    weeklyExpeditionProgress: getWeeklyExpeditionProgress(model),
    nightObservationProgress: getNightObservationProgress(model),
  };
}

function earnXp(model, amount) {
  const before = model.xp;
  model.xp = Math.min(MAX_XP, model.xp + amount);
  return model.xp - before;
}

function grantReward(model, reward) {
  model.coins = balance(model.coins + reward.coins);
  model.pearls = balance(model.pearls + reward.pearls);
  return earnXp(model, reward.xp);
}

function record(model, activity, amount = 1) {
  for (const tracker of [model, model.daily]) {
    tracker.progress[activity] = balance((tracker.progress[activity] ?? 0) + amount);
  }
}

function recordExpedition(model, activity, amount = 1) {
  const habitatId = model.activeHabitat;
  const objective = expeditionForHabitat.get(habitatId)?.objectives.find(item => item.activity === activity);
  if (!objective || amount < 1) return;
  const tracker = model.daily.expeditionProgress[habitatId] ??= {};
  tracker[activity] = Math.min(objective.target, (tracker[activity] ?? 0) + amount);
}

function buildFriendship(fish, amount) {
  const previous = fish.friendship ?? 0;
  fish.friendship = Math.min(MAX_FRIENDSHIP, previous + amount);
  return fish.friendship - previous;
}

function fishName(fish) {
  return fish.nickname || speciesById.get(fish.speciesId).name;
}

function offerKeepsake(model, fish) {
  if (fish.keepsakeReady || fish.lastKeepsakeDay >= model.daily.date) return false;
  const collected = model.discoveredKeepsakeIds.includes(fish.speciesId);
  if (collected && fish.friendship < KEEPSAKE_FRIENDSHIP) return false;
  const samePendingGift = other => other.speciesId === fish.speciesId && other.keepsakeReady;
  if (!collected && (model.holding.some(samePendingGift)
    || Object.values(model.habitats).some(tank => tank.fish.some(samePendingGift)))) return false;
  fish.keepsakeReady = true;
  fish.lastKeepsakeDay = model.daily.date;
  return true;
}

function nextDecorationSlot(tank) {
  return ['center', 'left', 'right'].find(slot => !tank.decorations.some(item => item.slot === slot));
}

function placeTankDecoration(model, tank, id, slot) {
  const current = tank.decorations.find(item => item.id === id);
  if (current?.slot === slot) return;
  const occupying = tank.decorations.find(item => item.slot === slot);
  if (current) {
    if (occupying) occupying.slot = current.slot;
    current.slot = slot;
  } else {
    if (occupying) tank.decorations = tank.decorations.filter(item => item !== occupying);
    tank.decorations.push({ id, slot });
  }
  record(model, 'decorate');
}

function transferProduction(model, source, { balanceKey, pendingKey }, limit = Infinity) {
  const amount = Math.min(wholeProduction(source[pendingKey]), MAX_BALANCE - model[balanceKey], limit);
  source[pendingKey] = Math.max(0, source[pendingKey] - amount);
  model[balanceKey] += amount;
  return amount;
}

function collectCoins(model, limit) {
  const amount = transferProduction(model, model, pickupItems.coin, limit);
  if (!amount) {
    const message = model.coins >= MAX_BALANCE ? '貝幣的庫存已滿。' : '魚群正在累積貝幣，過一會再來收取。';
    return failure(message, { amount });
  }
  record(model, 'collect');
  record(model, 'coinsCollected', amount);
  if (model.habitats[model.activeHabitat].fish.length) recordExpedition(model, 'coinsCollected', amount);
  const coinsTowardXp = model.coinXpRemainder + amount;
  model.coinXpRemainder = coinsTowardXp % COINS_PER_XP;
  const xpGained = earnXp(model, Math.min(MAX_COLLECT_XP, Math.floor(coinsTowardXp / COINS_PER_XP)));
  return success(`收取了 ${format(amount)} 枚貝幣。`, { amount, xpGained });
}

function purchaseProblem(model, entry) {
  if (levelStats(model.xp).level < entry.level) return `升到 ${entry.level} 級後即可解鎖。`;
  if (model.coins < entry.price) return `還需要 ${format(entry.price - model.coins)} 枚貝幣。`;
  if (model.pearls < entry.pearlPrice) return `還需要 ${format(entry.pearlPrice - model.pearls)} 顆珍珠。`;
  return '';
}

function spend(model, entry) {
  model.coins -= entry.price;
  model.pearls -= entry.pearlPrice;
}

function canReadFriendAid(deliveries) {
  return Array.isArray(deliveries) && deliveries.length <= MAX_FRIEND_AID_BATCH;
}

function friendAidFailure(message) {
  return failure(message, { appliedIds: [], shells: 0, feeds: 0 });
}

function grantFriendAid(model, deliveries) {
  const processed = new Set(model.friendAidIds);
  const applied = new Set();
  let shells = 0;
  let feeds = 0;
  for (const delivery of deliveries) {
    if (!aidId(delivery?.id) || !['shell', 'feed'].includes(delivery.kind)) continue;
    if (!processed.has(delivery.id)) {
      if (delivery.kind === 'shell') {
        if (model.shells > MAX_BALANCE - 2) continue;
        model.shells += 2;
        shells += 2;
      } else {
        const habitatId = delivery.habitatId ?? model.activeHabitat;
        if (!habitatsById.has(habitatId) || !model.habitats[habitatId]?.fish.length) continue;
        const target = model.habitats[habitatId];
        target.happiness = Math.min(100, target.happiness + 4);
        feeds += 1;
      }
      processed.add(delivery.id);
    }
    applied.add(delivery.id);
  }
  if (!applied.size) return friendAidFailure('目前沒有可接收的互助。');
  model.friendAidIds = [...processed].slice(-MAX_FRIEND_AID_IDS);
  return success(shells || feeds ? '已接收魚友的互助。' : '這批互助已接收。', {
    appliedIds: [...applied], shells, feeds,
  });
}

/**
 * Create a local aquarium. Read a detached UI snapshot from state after every
 * action and call tick periodically to accrue idle income and update timers.
 * Storage and the clock can be supplied independently for deterministic tests.
 */
export function createGame({ storage = getStorage(), now = Date.now } = {}) {
  function read(key = STORAGE_KEY) {
    try {
      return storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  let timestamp = now();
  let knownSave = read();
  let lastSavedAt = timestamp;
  // Keep old tabs on their own save slot so they cannot overwrite newer progress.
  let model = restoreSave(knownSave, timestamp)
    ?? restoreSave(read(PREVIOUS_STORAGE_KEY), timestamp)
    ?? restoreSave(read(LEGACY_STORAGE_KEY), timestamp)
    ?? newSave(timestamp);

  function save() {
    if (!storage) return;
    try {
      const serialized = JSON.stringify(model);
      storage.setItem(STORAGE_KEY, serialized);
      knownSave = serialized;
    } catch {
      // The in-memory aquarium remains available if browser storage is blocked.
    }
    lastSavedAt = timestamp;
  }

  function applyBackup(restored, restoredAt) {
    if (!storage) return false;
    updateTime(restored, restoredAt);
    const serialized = JSON.stringify(restored);
    let previous;
    try {
      previous = storage.getItem(STORAGE_KEY);
      // A failed Web Storage write leaves the previous value intact.
      storage.setItem(STORAGE_KEY, serialized);
    } catch {
      return false;
    }
    try {
      if (storage.getItem(STORAGE_KEY) !== serialized) return false;
    } catch {
      // The write succeeded but could not be confirmed. Restore the previous value where possible.
      try {
        if (previous == null) storage.removeItem(STORAGE_KEY);
        else storage.setItem(STORAGE_KEY, previous);
      } catch {
        // The active game still holds its original model if storage became unavailable.
      }
      return false;
    }

    model = restored;
    timestamp = restoredAt;
    knownSave = serialized;
    lastSavedAt = restoredAt;
    return true;
  }

  function advance() {
    timestamp = now();
    const stored = read();
    if (stored && stored !== knownSave) {
      model = restoreSave(stored, timestamp) ?? model;
      knownSave = stored;
    }
    if (advanceModelTime(model, timestamp)) {
      lastSavedAt = timestamp;
    }
  }

  function isolatedCurrentModel(at) {
    const stored = read();
    const latest = stored && stored !== knownSave ? restoreSave(stored, at) : null;
    const candidate = latest ?? structuredClone(model);
    advanceModelTime(candidate, at);
    return candidate;
  }

  function act(handler) {
    advance();
    const outcome = handler(model.habitats[model.activeHabitat]);
    if (outcome.ok) {
      if (model.activeHabitat === nightObservation.habitatId) trackGrottoDailyCompletion(model);
      save();
    }
    return outcome;
  }

  updateTime(model, timestamp);
  save();

  return {
    get state() {
      return snapshot(model);
    },
    tick() {
      advance();
      if (timestamp - lastSavedAt >= SAVE_INTERVAL) save();
    },
    exportSave() {
      advance();
      save();
      return JSON.stringify(model);
    },
    inspectBackup(text) {
      const backup = readBackup(text, now());
      if (!backup) return failure('無法讀取這份備份。請選擇完整的台灣水族箱存檔。');
      return success('備份檔案已驗證。', { summary: backup.summary });
    },
    restoreBackup(text) {
      const restoredAt = now();
      const backup = readBackup(text, restoredAt);
      if (!backup) return failure('無法讀取這份備份。請選擇完整的台灣水族箱存檔。');
      if (!applyBackup(backup.model, restoredAt)) return failure('無法寫入瀏覽器存檔，目前的水族箱沒有變更。');
      return success('已從備份還原水族箱。', { summary: backup.summary });
    },
    previewFriendAid(deliveries) {
      if (!canReadFriendAid(deliveries)) return friendAidFailure('互助紀錄無法讀取。');
      return grantFriendAid(isolatedCurrentModel(now()), deliveries);
    },
    claimFriendAid(deliveries, options) {
      if (!canReadFriendAid(deliveries)) return friendAidFailure('互助紀錄無法讀取。');
      if (options?.durable !== true) return act(() => grantFriendAid(model, deliveries));
      const at = now();
      const candidate = isolatedCurrentModel(at);
      const result = grantFriendAid(candidate, deliveries);
      if (!result.ok) return result;
      if (!applyBackup(candidate, at)) return friendAidFailure('這個瀏覽器無法儲存互助，請稍後再領取。');
      return result;
    },
    feed() {
      return act(tank => {
        if (!tank.fish.length) return failure('先為這座魚缸迎接一位新成員。');
        if (tank.feedUntil > timestamp) return failure('魚群正在吃點心，請稍等一下。');
        tank.happiness = Math.min(100, tank.happiness + 11);
        tank.freshness = Math.max(0, tank.freshness - 3);
        tank.feedUntil = timestamp + FEED_COOLDOWN;
        tank.fish.forEach(fish => buildFriendship(fish, 2));
        record(model, 'feed');
        recordExpedition(model, 'feed');
        return success('魚群游過來吃點心了。', { xpGained: earnXp(model, 7) });
      });
    },
    clean() {
      return act(tank => {
        if (tank.cleanUntil > timestamp) return failure('水流正在過濾中，請稍等一下。');
        if (tank.freshness >= 99.5) return failure('水質清澈，目前不需要清潔。');
        tank.freshness = Math.min(100, tank.freshness + 25);
        tank.happiness = Math.min(100, tank.happiness + 3);
        tank.cleanUntil = timestamp + CLEAN_COOLDOWN;
        tank.fish.forEach(fish => buildFriendship(fish, 1));
        record(model, 'clean');
        if (tank.fish.length) recordExpedition(model, 'clean');
        return success('水質恢復，魚群在清澈的水中游動。', { xpGained: earnXp(model, 8) });
      });
    },
    collect() {
      return act(() => collectCoins(model));
    },
    collectPickup(kind, quantity, habitatId) {
      if (typeof kind !== 'string' || !Object.hasOwn(pickupItems, kind)) {
        return failure('找不到這項可收取的資源。', { amount: 0 });
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_PICKUP_QUANTITY) {
        return failure('這次收取的數量無效。', { amount: 0 });
      }
      return act(tank => {
        if (habitatId !== undefined && habitatId !== model.activeHabitat) {
          return failure('已切換棲地，請在目前的魚缸收取資源。', { amount: 0 });
        }
        if (!tank.fish.length) return failure('先為這座魚缸迎接一位新成員。', { amount: 0 });
        if (kind === 'coin') return collectCoins(model, quantity);
        const item = pickupItems[kind];
        const amount = transferProduction(model, tank, item, quantity);
        if (!amount) {
          const message = model[item.balanceKey] >= MAX_BALANCE ? '資源的庫存已滿。' : '這項資源已被收取。';
          return failure(message, { amount });
        }
        recordExpedition(model, `${item.balanceKey}Collected`, amount);
        return success(`採集了 ${format(amount)} ${item.unit}。`, { amount });
      });
    },
    harvest() {
      return act(tank => {
        const pendingShells = wholeProduction(tank.pendingShells);
        const pendingPearls = wholeProduction(tank.pendingPearls);
        if (!pendingShells && !pendingPearls) return failure('這座魚缸還沒有可採收的彩貝或珍珠。');
        const shells = transferProduction(model, tank, pickupItems.shell);
        const pearls = transferProduction(model, tank, pickupItems.pearl);
        if (!shells && !pearls) return failure('彩貝或珍珠的庫存已滿。');
        recordExpedition(model, 'shellsCollected', shells);
        recordExpedition(model, 'pearlsCollected', pearls);

        const rewards = [];
        if (shells) rewards.push(`${format(shells)} 枚彩貝`);
        if (pearls) rewards.push(`${format(pearls)} 顆珍珠`);
        return success(`採集了 ${rewards.join('、')}。`, { shells, pearls });
      });
    },
    renameFish(uid, name) {
      const nickname = normalizedNickname(name);
      if (nickname === null) return failure('暱稱最多 12 個字，請使用單行文字。');
      return act(tank => {
        const fish = tank.fish.find(entry => entry.uid === uid);
        if (!fish) return failure('這座魚缸裡找不到這尾魚。');
        fish.nickname = nickname;
        return success(nickname ? `這尾魚有了新名字「${nickname}」。` : '已恢復魚種名稱。');
      });
    },
    petFish(uid) {
      return act(tank => {
        const fish = tank.fish.find(entry => entry.uid === uid);
        if (!fish) return failure('這座魚缸裡找不到這尾魚。');
        if (fish.petUntil > timestamp) return failure('牠正在休息，稍後再來打招呼。');
        const friendshipGained = buildFriendship(fish, 10);
        fish.petUntil = timestamp + PET_COOLDOWN;
        const newKeepsake = offerKeepsake(model, fish);
        recordExpedition(model, 'pet');
        if (model.activeHabitat === nightObservation.habitatId && nightObjectiveIds.has(fish.speciesId)) {
          completeNightObjective(model, fish.speciesId);
        }
        const name = fishName(fish);
        const message = newKeepsake ? `${name}帶來了一件信物。` : `${name}游過來打招呼了。`;
        return success(message, { friendshipGained, newKeepsake, keepsakeReady: fish.keepsakeReady === true });
      });
    },
    collectKeepsake(uid, habitatId) {
      return act(tank => {
        if (habitatId !== undefined && habitatId !== model.activeHabitat) return failure('已切換棲地，請在目前的魚缸收取信物。');
        const fish = tank.fish.find(entry => entry.uid === uid);
        if (!fish?.keepsakeReady) return failure('這件信物已被收取。');
        const id = fish.speciesId;
        if (model.keepsakes[id] >= MAX_BALANCE) return failure('信物庫存已滿。');
        const firstDiscovery = !model.discoveredKeepsakeIds.includes(id);
        fish.keepsakeReady = false;
        model.keepsakes[id] += 1;
        if (firstDiscovery) model.discoveredKeepsakeIds.push(id);
        return success(`收下了「${keepsakesById.get(id).name}」。`, { amount: 1, keepsakeId: id, firstDiscovery });
      });
    },
    buyFish(id) {
      return act(tank => {
        const fish = speciesById.get(id);
        if (!fish) return failure('目前找不到這個魚種。');
        const spaceProblem = tankSpaceProblem(tank, model.activeHabitat);
        if (spaceProblem) return failure(spaceProblem);
        if (model.nextFishId > MAX_FISH_ID) return failure('目前無法加入更多魚兒。');
        const problem = purchaseProblem(model, fish);
        if (problem) return failure(problem);
        spend(model, fish);
        tank.fish.push({ uid: `f${model.nextFishId++}`, speciesId: id });
        const isNew = !model.discoveredSpeciesIds.includes(id);
        if (isNew) model.discoveredSpeciesIds.push(id);
        record(model, 'buyFish');
        return success(`${fish.name}加入了${habitatsById.get(model.activeHabitat).name}。`, { xpGained: earnXp(model, isNew ? 25 : 13) });
      });
    },
    moveFish(uid, destinationHabitatId) {
      return act(tank => {
        const index = tank.fish.findIndex(fish => fish.uid === uid);
        if (index < 0) return failure('這座魚缸裡找不到這尾魚。');
        if (destinationHabitatId === model.activeHabitat) return failure('請選一座其他的魚缸。');
        if (!habitatsById.has(destinationHabitatId) || !Object.hasOwn(model.habitats, destinationHabitatId)) {
          return failure('請先解鎖要移入的魚缸。');
        }
        const destination = model.habitats[destinationHabitatId];
        const spaceProblem = tankSpaceProblem(destination, destinationHabitatId);
        if (spaceProblem) return failure(spaceProblem);
        const fish = tank.fish[index];
        if (needsNurseryParent(tank, fish, timestamp)) return failure('牠正在育幼所照顧小魚，接回幼魚後就能移動。');
        destination.fish.push(...tank.fish.splice(index, 1));
        return success(`${fishName(fish)}搬到了${habitatsById.get(destinationHabitatId).name}。`, {
          uid, speciesId: fish.speciesId, habitatId: destinationHabitatId,
        });
      });
    },
    holdFish(uid) {
      return act(tank => {
        const index = tank.fish.findIndex(fish => fish.uid === uid);
        if (index < 0) return failure('這座魚缸裡找不到這尾魚。');
        if (model.holding.length >= holdingCapacity) return failure('暫養池已滿，請先接回一尾魚。');
        const fish = tank.fish[index];
        if (needsNurseryParent(tank, fish, timestamp)) return failure('牠正在育幼所照顧小魚，接回幼魚後就能移動。');
        model.holding.push(...tank.fish.splice(index, 1));
        return success(`${fishName(fish)}已搬到暫養池。`, { uid, speciesId: fish.speciesId });
      });
    },
    returnFish(uid) {
      return act(tank => {
        const index = model.holding.findIndex(fish => fish.uid === uid);
        if (index < 0) return failure('暫養池裡找不到這尾魚。');
        const spaceProblem = tankSpaceProblem(tank, model.activeHabitat);
        if (spaceProblem) return failure(spaceProblem);
        const fish = model.holding[index];
        tank.fish.push(...model.holding.splice(index, 1));
        return success(`${fishName(fish)}回到了${habitatsById.get(model.activeHabitat).name}。`, {
          uid, speciesId: fish.speciesId, habitatId: model.activeHabitat,
        });
      });
    },
    rehomeFish(uid, fromHolding = false) {
      if (typeof fromHolding !== 'boolean') return failure('請選擇要送養的魚。');
      return act(tank => {
        const stock = fromHolding ? model.holding : tank.fish;
        const index = stock.findIndex(fish => fish.uid === uid);
        if (index < 0) return failure('找不到這尾要送養的魚。');
        const total = Object.values(model.habitats).reduce((count, habitat) => count + habitat.fish.length, model.holding.length);
        if (total <= 1) return failure('這是你唯一的一尾魚，請先迎接另一尾魚再送養。');
        const fish = stock[index];
        if (!fromHolding && needsNurseryParent(tank, fish, timestamp)) {
          return failure('牠正在育幼所照顧小魚，接回幼魚後就能送養。');
        }
        stock.splice(index, 1);
        return success(`已為${fishName(fish)}安排新家。`, { uid, speciesId: fish.speciesId });
      });
    },
    startNursery(speciesId) {
      return act(tank => {
        const fish = speciesById.get(speciesId);
        if (!fish) return failure('目前找不到這個魚種。');
        if (tank.nursery) return failure('這座魚缸已有一尾小魚在育成區。');
        if (tank.fish.length >= habitatsById.get(model.activeHabitat).capacity) return failure('這座魚缸已經住滿了。');
        if (model.nextFishId > MAX_FISH_ID) return failure('目前無法加入更多魚兒。');
        if (countAdults(tank.fish, speciesId, timestamp) < 2) return failure(`魚缸內需要至少兩尾成年的${fish.name}。`);
        if (model.shells < nurseryShellCost) return failure(`還需要 ${nurseryShellCost - model.shells} 枚彩貝。`);
        model.shells -= nurseryShellCost;
        tank.nursery = { speciesId, readyAt: timestamp + INCUBATION_DURATION };
        return success(`開始培育${fish.name}，準備迎接新的小魚。`);
      });
    },
    claimFry() {
      return act(tank => {
        const nursery = tank.nursery;
        if (!nursery) return failure('這座魚缸目前沒有小魚在育成。');
        if (nursery.readyAt > timestamp) return failure('小魚還在育成中，請再等一會。');
        if (tank.fish.length >= habitatsById.get(model.activeHabitat).capacity) return failure('這座魚缸已經住滿了。');
        if (model.nextFishId > MAX_FISH_ID) return failure('目前無法加入更多魚兒。');
        const { speciesId } = nursery;
        const uid = `f${model.nextFishId++}`;
        tank.fish.push({ uid, speciesId, adultAt: timestamp + JUVENILE_DURATION });
        tank.nursery = null;
        if (model.activeHabitat === nightObservation.habitatId) completeNightObjective(model, 'grotto-fry');
        return success(`${speciesById.get(speciesId).name}的小魚加入魚缸了！`, { uid, speciesId, xpGained: earnXp(model, 18) });
      });
    },
    unlockHabitat(id) {
      return act(() => {
        const habitat = habitatsById.get(id);
        if (!habitat) return failure('目前找不到這座魚缸。');
        if (model.habitats[id]) return failure('這座魚缸已解鎖。');
        const problem = purchaseProblem(model, habitat);
        if (problem) return failure(problem);
        spend(model, habitat);
        model.habitats[id] = newTank();
        model.activeHabitat = id;
        record(model, 'unlockHabitat');
        return success(`解鎖了${habitat.name}。`, { xpGained: earnXp(model, 55) });
      });
    },
    switchHabitat(id) {
      return act(() => {
        if (!habitatsById.has(id) || !Object.hasOwn(model.habitats, id)) return failure('請先解鎖這座魚缸。');
        model.activeHabitat = id;
        return success(`來到${habitatsById.get(id).name}。`);
      });
    },
    buyDecoration(id) {
      return act(tank => {
        const decoration = decorationsById.get(id);
        if (!decoration) return failure('目前找不到這件裝飾。');
        if (model.ownedDecorationIds.includes(id)) return failure('你已經擁有這件裝飾。');
        if (decoration.recipe) return failure('這件造景可用信物製作。');
        if (decoration.rewardOnly) return failure(`${decoration.name}是${nightObservation.name}的獎勵。`);
        const problem = purchaseProblem(model, decoration);
        if (problem) return failure(problem);
        spend(model, decoration);
        model.ownedDecorationIds.push(id);
        const slot = nextDecorationSlot(tank);
        if (slot) placeTankDecoration(model, tank, id, slot);
        return success(slot ? `已在魚缸擺放${decoration.name}。` : `已取得${decoration.name}，可在佈置魚缸時擺放。`, { xpGained: earnXp(model, 18) });
      });
    },
    craftDecoration(id) {
      return act(tank => {
        const decoration = decorationsById.get(id);
        if (!decoration?.recipe) return failure('目前找不到這件造景的配方。');
        if (model.ownedDecorationIds.includes(id)) return failure('你已經擁有這件裝飾。');
        if (decoration.recipe.some(item => model.keepsakes[item.id] < item.amount)) return failure('信物不足，請先收集配方需要的信物。');
        for (const item of decoration.recipe) model.keepsakes[item.id] -= item.amount;
        model.ownedDecorationIds.push(id);
        const slot = nextDecorationSlot(tank);
        if (slot) placeTankDecoration(model, tank, id, slot);
        return success(`製作了${decoration.name}。`, { xpGained: earnXp(model, 24) });
      });
    },
    equipDecoration(id) {
      return act(tank => {
        if (!model.ownedDecorationIds.includes(id)) return failure('請先取得這件裝飾。');
        if (tank.decorations.some(item => item.id === id)) {
          tank.decorations = tank.decorations.filter(item => item.id !== id);
          return success(`已收起${decorationsById.get(id).name}。`);
        }
        const slot = nextDecorationSlot(tank);
        if (!slot) return failure('三個造景位置都已使用，可在佈置魚缸時替換。');
        placeTankDecoration(model, tank, id, slot);
        return success(`已在魚缸擺放${decorationsById.get(id).name}。`);
      });
    },
    placeDecoration(id, slot) {
      return act(tank => {
        if (!model.ownedDecorationIds.includes(id)) return failure('請先取得這件裝飾。');
        if (!decorationSlots.includes(slot)) return failure('請選擇左側、中央或右側的造景位置。');
        placeTankDecoration(model, tank, id, slot);
        return success(`已擺放${decorationsById.get(id).name}。`);
      });
    },
    removeDecoration(id) {
      return act(tank => {
        if (!tank.decorations.some(item => item.id === id)) return failure('這件裝飾目前沒有擺放。');
        tank.decorations = tank.decorations.filter(item => item.id !== id);
        return success(`已收起${decorationsById.get(id).name}。`);
      });
    },
    claimQuest(id) {
      return act(() => {
        const quest = questsById.get(id);
        if (!quest) return failure('目前找不到這項任務。');
        const progress = getQuestProgress(model, quest);
        if (progress.claimed) return failure('這項任務的獎勵已領取。');
        if (!progress.complete) return failure('完成任務後即可領取獎勵。');
        const tracker = quest.daily ? model.daily : model;
        tracker.claimed.push(id);
        return success(`已領取「${quest.name}」的獎勵。`, { xpGained: grantReward(model, quest) });
      });
    },
    claimCollectionReward(id) {
      return act(() => {
        const collection = collectionsById.get(id);
        if (!collection) return failure('目前找不到這組收藏。');
        const progress = getCollectionProgress(model, collection);
        if (progress.claimed) return failure('這組收藏的獎勵已領取。');
        if (!progress.complete) return failure('首次收齊整組信物後即可領取獎勵。');
        model.claimedCollections.push(id);
        return success(`已領取「${collection.name}」的獎勵。`, { xpGained: grantReward(model, collection) });
      });
    },
    claimExpedition(id) {
      return act(() => {
        const expedition = expeditionsById.get(id);
        if (!expedition || !model.habitats[expedition.habitatId]) return failure('請先解鎖這座觀察棲地。');
        const progress = getExpeditionProgress(model, expedition);
        if (progress.claimed) return failure('今天已領取這座棲地的觀察獎勵。');
        if (!progress.complete) return failure('完成這座棲地的觀察目標後即可領取獎勵。');
        model.daily.expeditionClaims.push(id);
        if (!model.weekly.completed.includes(id)) model.weekly.completed.push(id);
        if (id === 'grotto-daily') completeNightObjective(model, 'daily-grotto');
        return success(`已記錄「${expedition.name}」並領取獎勵。`, { xpGained: grantReward(model, expedition) });
      });
    },
    claimWeeklyExpedition() {
      return act(() => {
        const progress = getWeeklyExpeditionProgress(model);
        if (progress.claimed) return failure('本週的觀察獎勵已領取。');
        if (!progress.complete) return failure('請先領取三座不同棲地的觀察獎勵。');
        model.weekly.claimed = true;
        return success(`已領取「${weeklyExpedition.name}」的獎勵。`, { xpGained: grantReward(model, weeklyExpedition) });
      });
    },
    claimNightObservation() {
      return act(() => {
        const progress = getNightObservationProgress(model);
        if (progress.claimed) return failure(`已領取${nightObservation.name}的獎勵。`);
        if (!progress.complete) return failure('完成四項綠島夜觀紀錄後即可領取獎勵。');
        const decorationId = nightObservation.rewardDecorationId;
        model.ownedDecorationIds.push(decorationId);
        return success('已取得「夜光海扇」，可在佈置魚缸時擺放。', { decorationId });
      });
    },
    toggleSound() {
      return act(() => {
        model.sound = !model.sound;
        return success(model.sound ? '已開啟音效。' : '已關閉音效。', { enabled: model.sound });
      });
    },
  };
}
