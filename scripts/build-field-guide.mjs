import { mkdir, writeFile } from 'node:fs/promises';
import { collections, expeditions, habitats, keepsakes, species, starterSpecies } from '../game-state.js';

const origin = 'https://aquarium.sectools.tw';
const siteName = '潮汐小境';
const aquarium = '/studio.html';
const root = new URL('../', import.meta.url);
const number = new Intl.NumberFormat('zh-TW');
const format = value => number.format(value);
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const fishPath = id => `/fish/${id}/`;
const habitatPath = id => `/habitats/${id}/`;
const fishById = new Map(species.map(entry => [entry.id, entry]));

const habitatNotes = {
  reef: {
    landscape: '恆春半島南端的船帆石到砂島一帶，珊瑚礁離岸寬度隨地點變化。海床上可見高起的礁石和礁石之間的砂溝。',
    artwork: '魚缸把礁石和珊瑚安排在兩側，讓日光沿著中間的砂地照進來。',
    alt: '遊戲中的墾丁珊瑚礁，透亮的海水下可見粉紅珊瑚和中央砂溝',
    sourceLabel: '墾丁國家公園管理處的珊瑚礁介紹',
  },
  grotto: {
    landscape: '綠島的石朗海域有環狀珊瑚礁，礁石上的淺水區與較深的礁坡形成不同的水下環境。',
    artwork: '魚缸以深色岩壁、幽藍洞穴和帶紫色微光的海扇，呈現東岸島嶼的岩礁景觀。',
    alt: '遊戲中的綠島岩礁，深藍洞穴兩側有青紫色光點',
    source: 'https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/Attractions/Detail/66',
    sourceLabel: '東部海岸國家風景區的石朗海域介紹',
  },
  moon: {
    landscape: '澎湖小門嶼的鯨魚洞是一座海蝕拱門。海浪長時間沖刷、穿透海崖，形成中央透空的輪廓。',
    artwork: '魚缸取材自澎湖岩岸的海蝕輪廓，以銀藍月光、淡紫海扇和砂地描繪夜間礁岸。',
    alt: '遊戲中的澎湖礁岸，月光落在深藍海水與淡紫砂地',
    source: 'https://www.penghu-nsa.gov.tw/TravelInformationSceneryDetailC001200.aspx?Cond=0823cde5-9899-4046-9135-474dd2df8df1&Language=1028',
    sourceLabel: '澎湖國家風景區的鯨魚洞介紹',
  },
  northeast: {
    landscape: '鼻頭角的沉積岩層和龍洞岬的四稜砂岩，是東北角海岸的重要地質景觀。可以在這一帶看到海蝕崖、平台與交錯的岩層。',
    artwork: '魚缸沿著砂岩紋理展開斜向岩脊，配上橄欖綠海藻和由上方斜照的日光。',
    alt: '遊戲中的東北角岩礁，日光照亮斜向砂岩層與綠色海藻',
    source: 'https://www.necoast-nsa.gov.tw/Articles.aspx?a=109&l=1',
    sourceLabel: '東北角及宜蘭海岸國家風景區的地質介紹',
  },
  liuqiu: {
    landscape: '小琉球東南岸的厚石裙礁位於大福漁港與海子口之間。海水侵蝕使礁岩間形成一道道溝槽，從上方看像百褶裙。',
    artwork: '魚缸採用明亮的藍綠海水，讓淺色珊瑚礁岩、平行礁溝和砂地在折射光中清楚可見。',
    alt: '遊戲中的小琉球裙礁，藍綠海水下可見平行的淺色礁脊',
    source: 'https://www.dbnsa.gov.tw/attraction/AttractionPage?a=238',
    sourceLabel: '大鵬灣國家風景區的厚石裙礁介紹',
  },
  taijiang: {
    landscape: '七股潟湖曾是台江內海的一部分。外側的沙洲削弱海浪，海水仍經由潮口進出潟湖。',
    artwork: '魚缸以橄欖綠的半鹹水呈現潟湖，中央沙地兩側可見紅樹林的水下根系。',
    alt: '遊戲中的台江潟湖，橄欖綠水色下有紅樹林根系和中央沙道',
    sourceLabel: '台江國家公園的潟湖介紹',
  },
  shitiping: {
    landscape: '花蓮石梯坪位在石梯灣南側。沿著階梯狀的海岸，可見長年受浪侵蝕的平台、海蝕溝與圓形壺穴。',
    artwork: '魚缸把白灰色的岩階和圓形壺穴畫到清澈水面下，礁石上點綴少量海藻。',
    alt: '遊戲中的花蓮石梯坪，清澈海水映照灰白岩階與圓形壺穴',
    sourceLabel: '東部海岸國家風景區的石梯坪介紹',
  },
  matsu: {
    landscape: '南竿以花崗岩類為主，莒光沿岸也可見火山岩。波浪長期侵蝕海岸，留下礁岩、海蝕溝和海蝕洞。',
    artwork: '魚缸以清晨藍灰色的海水、帶粉褐色礦物紋理的圓礫和疏落的褐藻，呈現馬祖礁灣的想像風景。',
    alt: '遊戲中的馬祖礁灣，清晨藍灰色海水下有粉褐色圓礫與褐藻',
    source: 'https://www.forest.gov.tw/0010007',
    sourceLabel: '林業及自然保育署的馬祖地質公園介紹',
  },
};

const taijiangFishSource = ['台江國家公園的魚類紀錄', 'https://www.tjnp.gov.tw/ch/sglarticle/cetaceans-and-fish'];
const matsuFishSource = ['海洋保育署的馬祖魚類紀錄', 'https://www.oca.gov.tw/filedownload?dsid=ebook&file=ebook%2F202206300836211.pdf&filedisplay=海洋漫波12.pdf&flag=ebook#page=25'];
const localFishSources = {
  milkfish: taijiangFishSource,
  mullet: taijiangFishSource,
  sergeant: ['海洋保育署的海域調查，石梯坪樣點', 'https://mpa.oca.gov.tw/Files/Knowledge/cc77a63f78844267acfbe5c0bc784328.pdf#page=103'],
  butterfly: ['海洋保育署的東部海域魚類調查', 'https://www.oca.gov.tw/filedownload?file=research%2F202101151128210.pdf&filedisplay=report.pdf&flag=doc#page=144'],
  blackporgy: matsuFishSource,
  seabass: matsuFishSource,
};

function details(rows) {
  return `<dl class="field-facts">
${rows.map(([key, value]) => `      <div><dt>${escape(key)}</dt><dd>${escape(value)}</dd></div>`).join('\n')}
    </dl>`;
}

function links(items) {
  return items.map(([label, href]) => `<li><a class="intro-button secondary-link" href="${escape(href)}">${escape(label)}</a></li>`).join('\n      ');
}

function cost(entry) {
  return [`${format(entry.price)} 枚貝幣`, entry.pearlPrice && `${format(entry.pearlPrice)} 顆珍珠`]
    .filter(Boolean).join('、');
}

function imageMarkup({ path, alt, width, height }) {
  return `<img src="${escape(path)}" alt="${escape(alt)}" width="${width}" height="${height}" fetchpriority="high">`;
}

function layout({ name, category, index, path, description, image, content }) {
  const url = origin + path;
  const title = `${name}｜${category}・台灣水族箱`;
  const breadcrumb = [
    { name: '台灣水族箱', item: origin + aquarium },
    { name: category, item: origin + index },
    { name, item: url },
  ];
  const structured = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': url + '#page', name: title, url, description,
        inLanguage: 'zh-Hant-TW', isPartOf: { '@id': origin + '/#website' }, about: { '@id': origin + aquarium + '#game' },
        breadcrumb: { '@id': url + '#breadcrumbs' },
        primaryImageOfPage: { '@type': 'ImageObject', url: origin + image.path },
      },
      {
        '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs',
        itemListElement: breadcrumb.map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })),
      },
    ],
  };

  return `<!doctype html>
<!-- Generated by scripts/build-field-guide.mjs. -->
<html lang="zh-Hant-TW">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#e1f7f8">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${url}">
  <link rel="icon" href="/assets/tidelight.png" type="image/png">
  <link rel="stylesheet" href="/about.css?v=12">
  <link rel="stylesheet" href="/field-guide.css?v=9">
  <meta property="og:site_name" content="${siteName}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="zh_TW">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:image" content="${origin + escape(image.path)}">
  <meta property="og:image:type" content="image/webp">
  <meta property="og:image:width" content="${image.width}">
  <meta property="og:image:height" content="${image.height}">
  <meta property="og:image:alt" content="${escape(image.alt)}">
  <meta name="twitter:card" content="${image.width > 400 ? 'summary_large_image' : 'summary'}">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(description)}">
  <meta name="twitter:image" content="${origin + escape(image.path)}">
  <meta name="twitter:image:alt" content="${escape(image.alt)}">
  <script type="application/ld+json">
${JSON.stringify(structured, null, 2).replaceAll('<', '\\u003c')}
  </script>
</head>
<body>
  <a class="skip-link" href="#main">跳至頁面內容</a>
  <header class="intro-header">
    <div class="wrap intro-header-inner">
      <a href="/" class="intro-brand">
        <img src="/assets/tidelight.png" alt="" width="40" height="40">
        <span>台灣水族箱<small>潮汐小境</small></span>
      </a>
      <nav class="intro-nav" aria-label="主要導覽">
        <a href="/about/#species">台灣魚種</a>
        <a href="/about/#habitats">海域棲地</a>
        <a class="intro-button nav-play" href="${aquarium}">開始養魚</a>
      </nav>
    </div>
  </header>
  <main id="main" class="wrap field-guide">
    <nav class="field-breadcrumb" aria-label="目前位置">
      <ol><li><a href="${aquarium}">台灣水族箱</a></li><li><a href="${index}">${category}</a></li><li aria-current="page">${escape(name)}</li></ol>
    </nav>
${content}
  </main>
  <footer class="intro-footer">
    <div class="wrap intro-footer-inner">
      <span>${siteName}</span>
      <nav aria-label="頁尾導覽"><a href="/about/">遊戲介紹</a><a href="/guide/">新手攻略</a><a href="/">遊戲首頁</a></nav>
    </div>
  </footer>
</body>
</html>
`;
}

function fishPage(entry) {
  const starter = starterSpecies.includes(entry.id);
  const keepsake = keepsakes.find(item => item.id === entry.id);
  const collectionNames = collections.filter(group => group.speciesIds.includes(entry.id)).map(group => group.name);
  const localSource = localFishSources[entry.id];
  const image = {
    path: `/assets/fish/${entry.id}.webp?v=${localSource ? 12 : 9}`,
    alt: `${entry.name}的 Q 版側面立繪`, width: 384, height: 222,
  };
  const relatedHabitats = habitats.filter(habitat => habitat.featuredSpeciesIds.includes(entry.id));
  const relatedLinks = relatedHabitats.length
    ? relatedHabitats.map(habitat => [habitat.name, habitatPath(habitat.id)])
    : [['查看所有海域棲地', '/about/#habitats']];
  return layout({
    ...entry, image, path: fishPath(entry.id), category: '台灣魚種圖鑑', index: '/about/#species',
    description: `${entry.name}（${entry.scientificName}）又稱${entry.alias}。查看台灣分布與 Q 版立繪，以及《潮汐小境》的魚種解鎖條件與信物收藏。`,
    content: `    <article aria-labelledby="field-title">
      <header class="field-hero field-hero-fish">
        <div class="field-title">
          <h1 id="field-title">${escape(entry.name)}</h1>
          <p class="field-latin"><i lang="la">${escape(entry.scientificName)}</i></p>
          <p class="field-lead">${escape(entry.description)}</p>
        </div>
        <figure class="field-picture" data-fish="${entry.id}">${imageMarkup(image)}</figure>
      </header>
      <div class="field-grid">
        <section class="field-card" aria-labelledby="wild-heading">
          <h2 id="wild-heading">在台灣哪裡看得到</h2>
          ${details([['俗名', entry.alias], ['分布紀錄', entry.distribution]])}
          <p><a href="${escape(entry.sourceUrl)}">中央研究院臺灣魚類資料庫</a></p>${localSource ? `
          <p><a href="${escape(localSource[1])}">${escape(localSource[0])}</a></p>` : ''}
        </section>
        <section class="field-card" aria-labelledby="game-heading">
          <h2 id="game-heading">怎麼讓牠住進魚缸</h2>
          <p>${starter ? '開局即有一隻在墾丁珊瑚礁，也可前往魚種商店迎接新住民。' : '達到所需等級後，可到魚種商店購買並放入目前有空位的魚缸。'}</p>
          ${details([
            ['商店開放', `${entry.level} 級`], ['購買費用', cost(entry)], ['圖鑑稀有度', entry.rarity],
            ['基礎收益', `每小時 ${format(entry.rate)} 枚貝幣`],
            ['魚兒信物', keepsake.name], ['收藏組合', collectionNames.join('、')],
          ])}
          <p>魚兒入缸後，可以<a href="/guide/#fish-care">替牠取名並互動</a>，再把信物收入收藏。</p>
        </section>
      </div>
      <nav class="field-related" aria-label="延伸閱讀"><ul>
        ${links([...relatedLinks, ['信物與收藏攻略', '/guide/#treasures'], ['返回魚種圖鑑', '/about/#species']])}
      </ul></nav>
    </article>`,
  });
}

function habitatPage(entry) {
  const notes = habitatNotes[entry.id];
  const image = { path: `/assets/${entry.id}.webp`, alt: notes.alt, width: 1536, height: 1024 };
  const notStarter = entry.price > 0;
  const daily = expeditions.find(observation => observation.habitatId === entry.id);
  const memorial = entry.id === 'grotto' ? `
          <h3>綠島夜觀紀念</h3>
          <p>在綠島岩礁完成一次每日「綠島夜觀」的兩項目標，分別逗<a href="/fish/tang/">擬刺尾鯛</a>及<a href="/fish/angel/">條紋蓋刺魚</a>各一次，並從綠島育幼所接回任一魚種的幼魚。這些條件可以跨日累積，順序不限。</p>
          <p>完成後在「海域觀察」按「領取夜光海扇」，可取得一次性紀念造景。<a href="/guide/#grotto-keepsake">查看綠島夜觀紀念攻略</a></p>` : '';
  return layout({
    ...entry, image, path: habitatPath(entry.id), category: '海域棲地', index: '/about/#habitats',
    description: `${entry.name}取材自${entry.region}。查看海岸地景，以及《潮汐小境》的解鎖方式、魚缸容量與每日海域觀察。`,
    content: `    <article aria-labelledby="field-title">
      <header class="field-hero field-hero-habitat">
        <div class="field-title">
          <p class="field-region">${escape(entry.region)}</p>
          <h1 id="field-title">${escape(entry.name)}</h1>
          <p class="field-lead">${escape(entry.description)}</p>
        </div>
        <figure class="field-picture">${imageMarkup(image)}</figure>
      </header>
      <div class="field-grid">
        <section class="field-card" aria-labelledby="landscape-heading">
          <h2 id="landscape-heading">海岸地景與魚缸場景</h2>
          <p>${escape(notes.landscape)}</p>
          <p>${escape(notes.artwork)}</p>
          <p><a href="${escape(notes.source || entry.sourceUrl)}">${escape(notes.sourceLabel)}</a></p>
        </section>
        <section class="field-card" aria-labelledby="unlock-heading">
          <h2 id="unlock-heading">遊戲中的棲地</h2>
          <p>${notStarter ? '達到所需等級和資源後，按下遊戲的「切換棲地」，即可解鎖並前往。' : '開局即可在這裡養魚，魚缸裡已經有三位住民。'}</p>
          ${details([
            ['解鎖等級', notStarter ? `${entry.level} 級` : '開局即可使用'],
            ['解鎖費用', notStarter ? cost(entry) : '免費'],
            ['魚缸容量', `${entry.capacity} 隻`], ['貝幣收益倍率', `×${entry.incomeBonus}`],
            ['每日海域觀察', daily.name],
            ['觀察目標', daily.objectives.map(step => `${step.label} ×${step.target}`).join('、')],
            ['觀察獎勵', `${format(daily.coins)} 枚貝幣、${format(daily.pearls)} 顆珍珠、${format(daily.xp)} XP`],
          ])}
          <p>查看<a href="/guide/#observations">一起完成每日觀察與週記的方式</a>。</p>${memorial}
        </section>
      </div>
      <section class="field-related" aria-labelledby="fish-heading">
        <h2 id="fish-heading">這座魚缸的參考魚種</h2>
        <ul>
          ${links(entry.featuredSpeciesIds.map(id => [fishById.get(id).name, fishPath(id)]))}
        </ul>
        <p><a href="/about/#habitats">返回海域棲地一覽</a></p>
      </section>
    </article>`,
  });
}

const pages = [
  ...species.map(entry => [fishPath(entry.id), fishPage(entry)]),
  ...habitats.map(entry => [habitatPath(entry.id), habitatPage(entry)]),
];
await Promise.all(pages.map(async ([path, html]) => {
  const directory = new URL('.' + path, root);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html);
}));

const allPaths = ['/', aquarium, '/fish-eat-fish.html', '/about/', '/guide/', ...pages.map(([path]) => path)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPaths.map(path => `  <url>\n    <loc>${origin + path}</loc>\n  </url>`).join('\n')}
</urlset>
`;
await writeFile(new URL('sitemap.xml', root), sitemap);
