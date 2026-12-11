const loopback = ['127.0.0.1', 'localhost'].includes(location.hostname);
const deployedService = '';
const connectionKey = 'tidelight-friend-session';
const pendingKey = 'tidelight-friend-connect';
const deviceKey = 'tidelight-friend-device';
const devKey = 'tidelight-friend-dev-origin';
const localService = /^http:\/\/(?:localhost|127\.0\.0\.1):\d{1,5}$/;
const publicTankHash = /^#friend=[a-f0-9]{32}$/;
let development;
if (loopback) {
  try {
    const requested = new URL(location.href).searchParams.get('social');
    if (localService.test(requested ?? '')) sessionStorage.setItem(devKey, requested);
    development = sessionStorage.getItem(devKey);
  } catch {
    // The main aquarium can still run when the browser blocks session storage.
  }
}
const base = localService.test(development ?? '') ? development : deployedService;
const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
const session = () => {
  try {
    return localStorage.getItem(connectionKey);
  } catch {
    return null;
  }
};

export const socialEnabled = Boolean(base);
export const hasSocialSession = () => Boolean(session());

function deviceId() {
  try {
    const current = localStorage.getItem(deviceKey);
    if (/^[a-f0-9]{32}$/.test(current ?? '')) return current;
    const id = hex(crypto.getRandomValues(new Uint8Array(16)));
    localStorage.setItem(deviceKey, id);
    const stored = localStorage.getItem(deviceKey);
    if (/^[a-f0-9]{32}$/.test(stored ?? '')) return stored;
  } catch {
    // A stable device ID is required to resume a gift claim safely.
  }
  throw new Error('這個瀏覽器無法儲存魚友連線資料，請確認已允許這個網站儲存資料。');
}

export async function connectFriends() {
  deviceId();
  const verifier = hex(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const destination = publicTankHash.test(location.hash) ? location.hash : '#friends';
  try {
    sessionStorage.setItem(pendingKey, JSON.stringify({ verifier, challenge, destination }));
  } catch {
    throw new Error('這個瀏覽器無法暫存登入進度，請確認已允許這個網站儲存資料。');
  }
  location.assign(`${base}/connect?challenge=${challenge}`);
}

export function connectedDestination() {
  if (!location.hash.startsWith('#connected=')) return null;
  try {
    const pending = JSON.parse(sessionStorage.getItem(pendingKey));
    if (pending?.challenge === location.hash.slice('#connected='.length) && /^[a-f0-9]{64}$/.test(pending.verifier)) {
      localStorage.setItem(connectionKey, pending.verifier);
      sessionStorage.removeItem(pendingKey);
      return publicTankHash.test(pending.destination) ? pending.destination : '#friends';
    }
  } catch {
    // A missing or blocked local session can be connected again from the aquarium.
  }
  return '#friends';
}

export async function socialRequest(path, { method = 'GET', body, publicRead = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (!publicRead) {
    const token = session();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (path === '/me' || path === '/aid/claim' || path === '/aid/ack') headers['X-Tidelight-Device'] = deviceId();
  }
  let response;
  try {
    response = await fetch(`${base}/api${path}`, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error('魚友服務暫時無法連線，請稍後再試。');
  }
  if (response.status === 204) return null;
  const result = await response.json().catch(() => null);
  if (response.ok && result) return result;
  if (response.status === 401 && !publicRead) {
    try {
      localStorage.removeItem(connectionKey);
    } catch {
      // The authentication message still reaches the caller.
    }
  }
  const error = new Error(result?.message || '這次操作未完成，請稍後再試。');
  error.status = response.status;
  throw error;
}

export async function disconnectFriends() {
  await socialRequest('/session', { method: 'DELETE' });
  localStorage.removeItem(connectionKey);
}

export function publishedTankLink(id) {
  const url = new URL('./', import.meta.url);
  if (loopback && localService.test(development ?? '')) url.searchParams.set('social', development);
  url.hash = `friend=${id}`;
  return url.href;
}
