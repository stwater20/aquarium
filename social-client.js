const loopback = ['127.0.0.1', 'localhost'].includes(location.hostname);
const development = loopback ? new URL(location.href).searchParams.get('social') : null;
const deployedService = '';
const base = /^http:\/\/(?:localhost|127\.0\.0\.1):\d{1,5}$/.test(development ?? '') ? development : deployedService;
const connectionKey = 'tidelight-friend-session';
const returnKey = 'tidelight-friend-return';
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

export async function connectFriends() {
  const verifier = hex(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  localStorage.setItem(connectionKey, verifier);
  if (location.hash.startsWith('#friend=')) sessionStorage.setItem(returnKey, location.hash);
  else sessionStorage.removeItem(returnKey);
  location.assign(`${base}/connect?challenge=${challenge}`);
}

export function connectedDestination() {
  if (!location.hash.startsWith('#connected=')) return null;
  const previous = sessionStorage.getItem(returnKey);
  sessionStorage.removeItem(returnKey);
  return previous || '#friends';
}

export async function socialRequest(path, { method = 'GET', body, publicRead = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (!publicRead) {
    const token = session();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let response;
  try {
    response = await fetch(`${base}/api${path}`, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error('魚友服務暫時無法連線，請稍後再試。');
  }
  if (response.status === 204) return null;
  const result = await response.json().catch(() => null);
  if (response.ok && result) return result;
  if (response.status === 401 && !publicRead) localStorage.removeItem(connectionKey);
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
  url.hash = `friend=${id}`;
  return url.href;
}
