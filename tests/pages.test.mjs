import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';
import { habitats, species } from '../game-state.js';

const origin = 'https://aquarium.sectools.tw';
const games = new Map([['/studio.html', '台灣水族箱'], ['/fish-eat-fish.html', '大魚吃小魚']]);
const read = path => readFile(new URL('..' + path, import.meta.url), 'utf8');
const page = path => read(path.endsWith('/') ? path + 'index.html' : path);
const structured = html => JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);

test('The homepage links to both games without loading either game engine', async () => {
  const home = await page('/');
  assert.doesNotMatch(home, /<canvas|<script[^>]+src="[^"]*(?:arena\/main|game)\.js/);
  const links = Array.from(home.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g),
    ([, href, body]) => [new URL(href, origin).href, body]);
  const graph = structured(home)['@graph'];
  const site = graph.find(node => node['@type'] === 'WebSite');
  assert.equal(site.url, origin + '/');
  const list = graph.find(node => node['@type'] === 'CollectionPage').mainEntity.itemListElement;
  assert.equal(list.length, games.size);
  for (const [path, name] of games) {
    const url = origin + path;
    assert.ok(links.some(([href, body]) => href === url && body.includes(name)), name);
    const entry = list.find(({ item }) => item.url === url).item;
    const html = await page(path);
    assert.match(html, /<a\b[^>]*href="\.\/"[^>]*>/);
    const game = structured(html);
    assert.equal(game['@type'], 'VideoGame');
    assert.equal(game.name, name);
    assert.equal(entry.name, name);
    assert.equal(game.url, url);
    assert.equal(game['@id'], entry['@id']);
    assert.equal(game.isPartOf['@id'], site['@id']);
  }
});

test('Sitemap, canonical URLs, search metadata and social previews agree', async () => {
  const sitemap = await read('/sitemap.xml');
  const paths = ['/', ...games.keys(), '/guide/', '/about/',
    ...species.map(({ id }) => '/fish/' + id + '/'),
    ...habitats.map(({ id }) => '/habitats/' + id + '/')];
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(urls.sort(), paths.map(path => origin + path).sort());
  const titles = new Set();
  for (const path of paths) {
    const html = await page(path);
    const url = origin + path;
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'), path);
    assert.ok(html.includes('<meta property="og:url" content="' + url + '">'), path);
    assert.doesNotMatch(html, /<meta name="robots"[^>]*(?:noindex|nofollow)/i, path);
    assert.match(html, /<meta name="description" content="[^"]+">/, path);
    assert.equal(html.match(/<h1\b/g)?.length, 1, path);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && !titles.has(title), path);
    titles.add(title);
    const preview = new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
    assert.equal(preview.origin, origin);
    assert.ok((await stat(new URL('..' + preview.pathname, import.meta.url))).size, path);
    if (!games.has(path) && path !== '/') {
      const json = structured(html);
      const detail = json['@graph']?.[0] ?? json;
      assert.equal(detail.about['@id'], origin + '/studio.html#game', path);
    }
  }
});
