const gameOrigin = 'https://aquarium.sectools.tw';
const digestPattern = /^[0-9a-f]{64}$/;
const publicIdPattern = /^[0-9a-f]{32}$/;
const devOriginPattern = /^http:\/\/(?:localhost|127\.0\.0\.1):\d{1,5}$/;
const species = new Set(['clown', 'jelly', 'tang', 'betta', 'angel', 'seahorse', 'ray', 'lionfish',
  'knifejaw', 'boxfish', 'puffer', 'idol']);
const habitats = new Map([['reef', 8], ['grotto', 10], ['moon', 12], ['northeast', 14], ['liuqiu', 16]]);
const decorationIds = new Set(['driftwood', 'lantern', 'geode', 'garden', 'gate', 'shell-mobile', 'night-fan']);
const slots = new Set(['left', 'center', 'right']);
const aidKinds = new Set(['shell', 'feed']);
const encoder = new TextEncoder();
const dailyAidLimit = 10;
const aidBatchLimit = 100;
const accountRoutes = new Set(['/api/me', '/api/profile', '/api/session', '/api/aid/claim', '/api/aid/ack']);

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const problem = (status, code, message) => new HttpError(status, code, message);
const missingVisit = () => problem(404, 'tank_not_published', '找不到這座已分享的魚缸。');
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const hex = bytes => [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
const randomId = () => hex(crypto.getRandomValues(new Uint8Array(16)));
const digest = async token => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(token))));
const taipeiDay = now => new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
const configuredDevOrigin = env => devOriginPattern.test(env.DEV_ORIGIN ?? '') ? env.DEV_ORIGIN : null;

function corsHeaders(request, env) {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
    Vary: 'Origin',
  });
  const origin = request.headers.get('Origin');
  if (origin && (origin === gameOrigin || origin === configuredDevOrigin(env))) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Tidelight-Device');
  }
  return headers;
}

function json(data, status, headers) {
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(data), { status, headers });
}

function html(content, status = 200, formReturnOrigin = '') {
  const formAction = formReturnOrigin ? `'self' ${formReturnOrigin}` : "'self'";
  return new Response(content, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; form-action ${formAction}; base-uri 'none'; frame-ancestors 'none'`,
      'Referrer-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function connectionPage(title, content) {
  return `<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}｜潮汐小境</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#e8f8f5;color:#164653;font:1rem/1.65 system-ui,sans-serif}main{width:min(calc(100% - 2rem),31rem);padding:1.5rem 2rem;border:1px solid #c8e2dc;border-radius:1.2rem;background:#fffefa;box-shadow:0 .5rem 2rem #2e6c7122}h1{margin:0 0 .7rem;font-size:1.5rem}p{margin:0 0 1rem}form{margin:0}button,a{display:inline-block;border:1px solid #a7d6cb;border-radius:.7rem;padding:.55rem .9rem;background:#d9f3eb;color:#145b5c;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}a:focus-visible,button:focus-visible{outline:2px solid #146a69;outline-offset:3px}</style>
<main><h1>${title}</h1>${content}</main></html>`;
}

function trustedUser(request, env, url) {
  // The platform strips and supplies visitor identity headers at managed Sites ingress.
  const managed = url.protocol === 'https:' && url.hostname.endsWith('.chatgpt.site');
  const local = Boolean(configuredDevOrigin(env)) && devOriginPattern.test(url.origin);
  if (!managed && !local) return null;
  const id = request.headers.get('oai-authenticated-user-id');
  return id && id.length <= 256 ? id : null;
}

async function bodyText(request, type, maximum) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== type) {
    throw problem(415, 'unsupported_media_type', '無法讀取這個要求的格式。');
  }
  if (Number(request.headers.get('Content-Length')) > maximum) {
    throw problem(413, 'body_too_large', '這個要求超過大小限制。');
  }
  if (!request.body) return '';
  const pieces = [];
  const reader = request.body.getReader();
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maximum) {
      await reader.cancel();
      throw problem(413, 'body_too_large', '這個要求超過大小限制。');
    }
    pieces.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const piece of pieces) {
    bytes.set(piece, offset);
    offset += piece.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

async function readJson(request, maximum = 4096) {
  const text = await bodyText(request, 'application/json', maximum);
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw problem(400, 'invalid_json', '無法讀取這個要求的內容。');
  }
  if (!isRecord(data)) throw problem(400, 'invalid_json', '無法讀取這個要求的內容。');
  return data;
}

async function connect(request, env, url) {
  const userId = trustedUser(request, env, url);
  if (request.method === 'GET') {
    const challenge = url.searchParams.get('challenge');
    if (!digestPattern.test(challenge ?? '')) {
      return html(connectionPage('連結已失效', '<p>請從《台灣水族箱》重新開啟連結。</p>'), 400);
    }
    if (!userId) {
      const returnTo = encodeURIComponent(`/connect?challenge=${challenge}`);
      return html(connectionPage('登入潮汐小境', `<p>登入後即可連結這個瀏覽器，分享魚缸、拜訪魚友和互相餵魚送禮。</p><a target="_top" href="/signin-with-chatgpt?return_to=${returnTo}">使用 ChatGPT 帳號登入</a>`));
    }
    const consent = connectionPage('連結這個瀏覽器', `<p>確認後，這個瀏覽器可以使用你的魚友互助功能。養魚進度保留在原本使用的瀏覽器。</p><form method="post" action="/connect"><input type="hidden" name="challenge" value="${challenge}"><button type="submit">連結水族箱</button></form>`);
    return html(consent, 200, configuredDevOrigin(env) ?? gameOrigin);
  }

  if (request.method !== 'POST') throw problem(405, 'method_not_allowed', '無法用這個方式連結。');
  if (request.headers.get('Origin') !== url.origin || !userId) {
    throw problem(403, 'connect_not_authorized', '請登入後，從連結頁確認這個瀏覽器。');
  }
  const fields = await bodyText(request, 'application/x-www-form-urlencoded', 512);
  const challenge = new URLSearchParams(fields).get('challenge');
  if (!digestPattern.test(challenge ?? '')) {
    throw problem(400, 'invalid_challenge', '無法讀取這個連結，請回到遊戲重試。');
  }

  const now = Date.now();
  const results = await env.DB.batch([
    env.DB.prepare('INSERT INTO social_users (user_id, profile_id) VALUES (?, ?) ON CONFLICT(user_id) DO NOTHING')
      .bind(userId, randomId()),
    env.DB.prepare('INSERT INTO social_sessions (challenge, user_id, created_at) VALUES (?, ?, ?) ON CONFLICT(challenge) DO NOTHING')
      .bind(challenge, userId, now),
    env.DB.prepare('SELECT user_id, revoked_at FROM social_sessions WHERE challenge = ?').bind(challenge),
  ]);
  const saved = results[2].results[0];
  if (saved?.user_id !== userId || saved.revoked_at !== null) {
    throw problem(409, 'challenge_used', '這個連結已用過，請回到遊戲重新連結。');
  }
  const returnTo = new URL('/', configuredDevOrigin(env) ?? gameOrigin);
  returnTo.hash = `connected=${challenge}`;
  return new Response(null, { status: 303, headers: { Location: returnTo.href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
}

async function readSession(db, request) {
  const header = request.headers.get('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!digestPattern.test(token)) throw problem(401, 'sign_in_required', '請先連結魚友功能。');
  const challenge = await digest(token);
  const session = await db.prepare('SELECT user_id FROM social_sessions WHERE challenge = ? AND revoked_at IS NULL')
    .bind(challenge).first();
  if (!session) throw problem(401, 'sign_in_required', '請重新連結魚友功能。');
  return { userId: session.user_id, challenge };
}

function cleanText(value, limit, { optional = false } = {}) {
  if (value == null && optional) return '';
  if (typeof value !== 'string' || /[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(value)) return null;
  const normalized = value.normalize('NFC').trim();
  if ((!optional && !normalized) || [...normalized].length > limit) return null;
  return normalized;
}

function publishedProfile(body) {
  const name = cleanText(body.name, 30);
  const { snapshot } = body;
  if (name === null || !isRecord(snapshot) || !habitats.has(snapshot.habitatId)
    || !Array.isArray(snapshot.fish) || snapshot.fish.length > habitats.get(snapshot.habitatId)
    || !Array.isArray(snapshot.decorations) || snapshot.decorations.length > slots.size) {
    throw problem(400, 'invalid_profile', '請確認魚缸名稱與分享資料後再試。');
  }
  const fish = snapshot.fish.map((entry) => {
    if (!isRecord(entry) || !species.has(entry.speciesId) || typeof entry.juvenile !== 'boolean') {
      throw problem(400, 'invalid_fish', '分享魚缸包含無法顯示的住民。');
    }
    const nickname = cleanText(entry.nickname, 18, { optional: true });
    if (nickname === null) throw problem(400, 'invalid_fish', '分享魚缸的魚兒名字格式不符。');
    return { speciesId: entry.speciesId, nickname, juvenile: entry.juvenile };
  });
  const installedSlots = new Set();
  const installedDecorations = new Set();
  const decorations = snapshot.decorations.map((entry) => {
    if (!isRecord(entry) || !slots.has(entry.slot) || installedSlots.has(entry.slot)
      || !decorationIds.has(entry.id) || installedDecorations.has(entry.id)) {
      throw problem(400, 'invalid_decoration', '分享魚缸包含無法顯示的造景。');
    }
    installedSlots.add(entry.slot);
    installedDecorations.add(entry.id);
    return { id: entry.id, slot: entry.slot };
  });
  return { name, snapshot: { habitatId: snapshot.habitatId, fish, decorations } };
}

function readDevice(request) {
  const device = request.headers.get('X-Tidelight-Device');
  if (!publicIdPattern.test(device ?? '')) {
    throw problem(400, 'invalid_device', '請用原本連結的瀏覽器開啟魚友功能。');
  }
  return device;
}

async function readMe(db, userId, device) {
  const account = await db.prepare('SELECT profile_id, public_name, public_snapshot FROM social_users WHERE user_id = ?')
    .bind(userId).first();
  const deliveries = await db.prepare(`
    SELECT aid.id, aid.kind, aid.habitat_id AS habitatId, COALESCE(sender.public_name, '魚友') AS fromName
    FROM social_deliveries AS aid
    JOIN social_users AS sender ON sender.user_id = aid.sender_id
    WHERE aid.receiver_id = ? AND aid.acknowledged_at IS NULL AND (aid.claimant IS NULL OR aid.claimant = ?)
    ORDER BY aid.created_at, aid.id LIMIT ?`).bind(userId, device, aidBatchLimit).all();
  return {
    id: account.profile_id,
    profile: account.public_snapshot ? { name: account.public_name, snapshot: JSON.parse(account.public_snapshot) } : null,
    deliveries: deliveries.results,
  };
}

async function readVisit(db, id) {
  const result = await db.prepare(`
    SELECT public_name, public_snapshot,
      (SELECT count(*) FROM social_deliveries AS aid WHERE aid.receiver_id = owner.user_id AND aid.kind = 'feed') AS feeds
    FROM social_users AS owner
    WHERE profile_id = ? AND public_snapshot IS NOT NULL`).bind(id).first();
  if (!result) throw missingVisit();
  return { id, name: result.public_name, snapshot: JSON.parse(result.public_snapshot), feeds: Number(result.feeds) };
}

async function leaveAid(db, id, senderId, body) {
  const { kind } = body;
  if (!aidKinds.has(kind)) throw problem(400, 'invalid_aid', '請選擇送彩貝或幫忙餵食。');
  const publishedTank = () => db.prepare(`
    SELECT user_id, json_array_length(public_snapshot, '$.fish') AS resident_count
    FROM social_users WHERE profile_id = ? AND public_snapshot IS NOT NULL`).bind(id).first();
  const target = await publishedTank();
  if (!target) throw missingVisit();
  if (target.user_id === senderId) throw problem(400, 'self_aid', '只能幫其他魚友的魚缸。');
  const emptyTank = () => problem(409, 'empty_tank', '這座魚缸目前沒有可餵食的住民。');
  if (kind === 'feed' && !target.resident_count) throw emptyTank();

  const now = Date.now();
  const day = taipeiDay(now);
  const result = await db.prepare(`
    INSERT INTO social_deliveries (id, sender_id, receiver_id, kind, habitat_id, aid_day, created_at)
    SELECT ?1, ?2, owner.user_id, ?3, json_extract(owner.public_snapshot, '$.habitatId'), ?4, ?5
    FROM social_users AS owner
    WHERE owner.user_id = ?6 AND owner.public_snapshot IS NOT NULL
      AND (?3 = 'shell' OR json_array_length(owner.public_snapshot, '$.fish') > 0)
      AND (SELECT count(*) FROM social_deliveries WHERE sender_id = ?2 AND aid_day = ?4) < ?7
    ON CONFLICT(sender_id, receiver_id, kind, aid_day) DO NOTHING`)
    .bind(randomId(), senderId, kind, day, now, target.user_id, dailyAidLimit).run();
  if (result.meta.changes) return { ok: true };

  const previous = await db.prepare(
    'SELECT 1 AS delivered FROM social_deliveries WHERE sender_id = ? AND receiver_id = ? AND kind = ? AND aid_day = ?',
  ).bind(senderId, target.user_id, kind, day).first();
  if (previous) throw problem(409, 'already_aided', '今天已經送過這項互助，明天再來吧。');
  const latest = await publishedTank();
  if (!latest) throw missingVisit();
  if (kind === 'feed' && !latest.resident_count) throw emptyTank();
  throw problem(429, 'daily_limit', '今天可以送的 10 次互助已用完。');
}

function readAidIds({ ids }) {
  if (!Array.isArray(ids) || ids.length > aidBatchLimit || ids.some(id => typeof id !== 'string' || !publicIdPattern.test(id))) {
    throw problem(400, 'invalid_aid_ids', '無法讀取這批互助紀錄，請重新整理魚友資料。');
  }
  return JSON.stringify([...new Set(ids)]);
}

async function claimAid(db, userId, device, ids) {
  // Reserving and reading in one transaction gives a delivery to just one browser.
  const [, claimed] = await db.batch([
    db.prepare(`UPDATE social_deliveries SET claimant = ?
      WHERE receiver_id = ? AND claimant IS NULL AND acknowledged_at IS NULL
        AND id IN (SELECT value FROM json_each(?))`).bind(device, userId, ids),
    db.prepare(`SELECT aid.id, aid.kind, aid.habitat_id AS habitatId, COALESCE(sender.public_name, '魚友') AS fromName
      FROM social_deliveries AS aid JOIN social_users AS sender ON sender.user_id = aid.sender_id
      WHERE aid.receiver_id = ? AND aid.claimant = ? AND aid.acknowledged_at IS NULL
        AND aid.id IN (SELECT value FROM json_each(?))
      ORDER BY aid.created_at, aid.id`).bind(userId, device, ids),
  ]);
  return { deliveries: claimed.results };
}

async function acknowledgeAid(db, userId, device, ids) {
  await db.prepare(`UPDATE social_deliveries SET acknowledged_at = ?
    WHERE receiver_id = ? AND claimant = ? AND acknowledged_at IS NULL
      AND id IN (SELECT value FROM json_each(?))`).bind(Date.now(), userId, device, ids).run();
  return { ok: true };
}

async function api(request, env, url, headers) {
  const origin = request.headers.get('Origin');
  if (origin && !headers.has('Access-Control-Allow-Origin')) {
    throw problem(403, 'origin_not_allowed', '請從《台灣水族箱》使用這個服務。');
  }
  const { pathname } = url;
  const visit = pathname.match(/^\/api\/visit\/([0-9a-f]{32})(\/aid)?$/u);
  if (!accountRoutes.has(pathname) && !visit) throw problem(404, 'not_found', '找不到這項魚友功能。');
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  const db = env.DB;
  if (request.method === 'GET' && visit && !visit[2]) {
    return json(await readVisit(db, visit[1]), 200, headers);
  }

  const { userId, challenge } = await readSession(db, request);
  if (pathname === '/api/me' && request.method === 'GET') {
    return json(await readMe(db, userId, readDevice(request)), 200, headers);
  }
  if (pathname === '/api/profile' && request.method === 'PUT') {
    const profile = publishedProfile(await readJson(request, 16 * 1024));
    await db.prepare('UPDATE social_users SET public_name = ?, public_snapshot = ? WHERE user_id = ?')
      .bind(profile.name, JSON.stringify(profile.snapshot), userId).run();
    const account = await db.prepare('SELECT profile_id FROM social_users WHERE user_id = ?').bind(userId).first();
    return json({ id: account.profile_id, profile }, 200, headers);
  }
  if (pathname === '/api/profile' && request.method === 'DELETE') {
    await db.prepare('UPDATE social_users SET public_name = NULL, public_snapshot = NULL WHERE user_id = ?')
      .bind(userId).run();
    return new Response(null, { status: 204, headers });
  }
  if (request.method === 'POST' && (pathname === '/api/aid/claim' || pathname === '/api/aid/ack')) {
    const device = readDevice(request);
    const ids = readAidIds(await readJson(request));
    const changeAid = pathname === '/api/aid/claim' ? claimAid : acknowledgeAid;
    return json(await changeAid(db, userId, device, ids), 200, headers);
  }
  if (pathname === '/api/session' && request.method === 'DELETE') {
    await db.prepare('UPDATE social_sessions SET revoked_at = ? WHERE challenge = ? AND revoked_at IS NULL')
      .bind(Date.now(), challenge).run();
    return new Response(null, { status: 204, headers });
  }
  if (visit?.[2] && request.method === 'POST') {
    return json(await leaveAid(db, visit[1], userId, await readJson(request)), 200, headers);
  }
  throw problem(405, 'method_not_allowed', '無法用這個方式操作魚友功能。');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = corsHeaders(request, env);
    try {
      if (url.pathname === '/connect') return await connect(request, env, url);
      if (url.pathname.startsWith('/api/')) return await api(request, env, url, headers);
      if (url.pathname === '/health' && request.method === 'GET') {
        const initialized = await env.DB?.prepare(`SELECT 1
          WHERE (SELECT count(*) FROM sqlite_schema WHERE type = 'table'
            AND name IN ('social_users', 'social_sessions', 'social_deliveries')) = 3
          AND EXISTS (SELECT 1 FROM pragma_table_info('social_deliveries') WHERE name = 'claimant')`).first();
        return json({ ok: Boolean(initialized) }, initialized ? 200 : 503, headers);
      }
      throw problem(404, 'not_found', '找不到這項魚友功能。');
    } catch (error) {
      const failure = error instanceof HttpError
        ? error : problem(503, 'service_unavailable', '魚友服務暫時無法連線，請稍後再試。');
      if (!(error instanceof HttpError)) console.error('Aquarium social request failed', error?.name);
      if (url.pathname === '/connect') {
        return html(connectionPage('暫時無法連結', `<p>${failure.message}</p>`), failure.status);
      }
      return json({ error: failure.code, message: failure.message }, failure.status, headers);
    }
  },
};
