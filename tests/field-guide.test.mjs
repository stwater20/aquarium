import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { habitats, species } from '../game-state.js';

const fishRoute = id => `/fish/${id}/`;
const habitatRoute = id => `/habitats/${id}/`;
const readPage = route => readFile(new URL(`..${route}index.html`, import.meta.url), 'utf8');
const origin = 'https://aquarium.sectools.tw';

function internalLinks(page, route) {
  const base = new URL(route, origin);
  const targets = Array.from(page.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/g), match => new URL(match[1], base));
  return new Set(targets.filter(url => url.origin === origin).map(url => url.pathname + url.hash));
}

test('Fish and habitat detail pages link back to the catalog and each other', async () => {
  const routes = [
    '/about/',
    ...species.map(({ id }) => fishRoute(id)),
    ...habitats.map(({ id }) => habitatRoute(id)),
  ];
  const pages = new Map(await Promise.all(routes.map(async route => [route, internalLinks(await readPage(route), route)])));
  const catalog = pages.get('/about/');
  for (const route of routes.slice(1)) {
    assert.ok(catalog.has(route), `Missing catalog link to ${route}`);
  }
  for (const fish of species) {
    assert.ok(pages.get(fishRoute(fish.id)).has('/about/#species'), `Missing catalog return for ${fish.id}`);
  }
  for (const habitat of habitats) {
    const route = habitatRoute(habitat.id);
    const page = pages.get(route);
    assert.ok(page.has('/about/#habitats'), `Missing catalog return for ${habitat.id}`);
    for (const id of habitat.featuredSpeciesIds) {
      const related = fishRoute(id);
      assert.ok(page.has(related), `${route} does not link to featured fish ${related}`);
      assert.ok(pages.get(related)?.has(route), `${related} does not link back to ${route}`);
    }
  }
});
