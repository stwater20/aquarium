export const keepsakes = [
  { id: 'clown', name: '海葵白紋', description: '把小丑魚的三道白帶收進一枚海葵形吊飾。', color: '#ed9673' },
  { id: 'jelly', name: '三帶黑白石', description: '卵石上的三道深紋像雀鯛游過珊瑚的身影。', color: '#a8b8c9' },
  { id: 'tang', name: '金尾浪紋', description: '一道金色尾影停在藍色浪紋上。', color: '#699edb' },
  { id: 'betta', name: '飛羽光片', description: '斑點和鰭紋映出飛魚展翅的模樣。', color: '#a8ca95' },
  { id: 'angel', name: '皇后金線', description: '藍釉上刻著一排排細金線。', color: '#eac576' },
  { id: 'seahorse', name: '海藻小結', description: '細細的葉片繞成海馬尾巴的弧度。', color: '#c99f69' },
  { id: 'ray', name: '星點海紗', description: '深色薄片留著一串像鷂鱝背紋的白點。', color: '#7e8cc3' },
  { id: 'lionfish', name: '紅褐扇影', description: '展開的條紋扇形像獅子魚的胸鰭。', color: '#de9290' },
  { id: 'knifejaw', name: '岩礁墨紋', description: '深淺相間的石紋讓人想起條石鯛。', color: '#9db6a0' },
  { id: 'puffer', name: '刺規圓石', description: '一枚畫著棕色斑點的圓石。', color: '#d3ba97' },
  { id: 'boxfish', name: '方盒點紋', description: '一塊黃色小方牌，黑點像幼年的箱魨。', color: '#f2c86c' },
  { id: 'idol', name: '角蝶絲帶', description: '細長的亮色飄帶取自角蝶魚的背鰭輪廓。', color: '#eddb8b' },
];

export const collections = [
  {
    id: 'shallow-friends', name: '四種淺礁信物', description: '從三位起始住民和斑鰭飛魚手中各收下一件信物。',
    speciesIds: ['clown', 'jelly', 'tang', 'betta'], coins: 380, pearls: 2, xp: 30,
  },
  {
    id: 'warm-current', name: '暖流訪客', description: '收齊條紋蓋刺魚、三斑海馬、眼斑鷂鱝與魔鬼簑鮋的信物。',
    speciesIds: ['angel', 'seahorse', 'ray', 'lionfish'], coins: 720, pearls: 5, xp: 55,
  },
  {
    id: 'northern-southern', name: '北岸與南島', description: '收齊條石鯛、六斑二齒魨、粒突箱魨與角蝶魚的信物。',
    speciesIds: ['knifejaw', 'puffer', 'boxfish', 'idol'], coins: 1100, pearls: 8, xp: 75,
  },
];

export const expeditions = [
  {
    id: 'reef-daily', habitatId: 'reef', name: '墾丁淺礁觀測',
    objectives: [{ activity: 'feed', label: '餵食魚群', target: 1 }, { activity: 'pet', label: '和魚兒互動', target: 2 }],
    coins: 140, pearls: 1, xp: 25,
  },
  {
    id: 'grotto-daily', habitatId: 'grotto', name: '綠島夜觀',
    objectives: [{ activity: 'decorations', label: '魚缸內有造景', target: 1 }, { activity: 'pet', label: '和魚兒互動', target: 2 }],
    coins: 180, pearls: 1, xp: 30,
  },
  {
    id: 'moon-daily', habitatId: 'moon', name: '澎湖月潮紀錄',
    objectives: [{ activity: 'coinsCollected', label: '收取貝幣', target: 90 }, { activity: 'shellsCollected', label: '採集彩貝', target: 2 }],
    coins: 210, pearls: 1, xp: 35,
  },
  {
    id: 'northeast-daily', habitatId: 'northeast', name: '東北角岩礁巡查',
    objectives: [{ activity: 'clean', label: '清潔魚缸', target: 1 }, { activity: 'pet', label: '和魚兒互動', target: 3 }],
    coins: 240, pearls: 2, xp: 40,
  },
  {
    id: 'liuqiu-daily', habitatId: 'liuqiu', name: '小琉球裙礁紀錄',
    objectives: [
      { activity: 'feed', label: '餵食魚群', target: 1 }, { activity: 'pet', label: '和魚兒互動', target: 2 },
      { activity: 'pearlsCollected', label: '採集珍珠', target: 1 },
    ],
    coins: 270, pearls: 2, xp: 45,
  },
];

export const weeklyExpedition = {
  id: 'weekly-coasts', name: '台灣礁岸週記', description: '本週領取三座不同棲地的觀察獎勵。',
  target: 3, coins: 640, pearls: 5, xp: 65,
};

export const nightObservation = {
  id: 'grotto-night-study', name: '綠島夜觀紀念', habitatId: 'grotto',
  description: '在綠島岩礁留下夜觀、觀魚與育幼紀錄。可以分幾天完成。',
  rewardDecorationId: 'night-fan',
  objectives: [
    { id: 'daily-grotto', label: '完成一次綠島夜觀的每日目標', target: 1 },
    { id: 'tang', label: '在綠島岩礁和擬刺尾鯛互動', target: 1 },
    { id: 'angel', label: '在綠島岩礁和條紋蓋刺魚互動', target: 1 },
    { id: 'grotto-fry', label: '在綠島岩礁接回一尾幼魚', target: 1 },
  ],
};
