const rollbackKey = 'tidelight-aquarium-before-import';
const failure = message => ({ ok: false, message });

export const maxBackupBytes = 180000;

export function downloadBackup(game) {
  const save = game.exportSave();
  const date = new Date();
  const pad = value => String(value).padStart(2, '0');
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(pad).join('-');
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join('-');
  const blob = new Blob([save], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `台灣水族箱存檔-${day}-${time}.json`;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  }
}

export function readRollbackBackup(game) {
  try {
    const text = localStorage.getItem(rollbackKey);
    const inspection = game.inspectBackup(text);
    return inspection.ok ? { text, summary: inspection.summary } : null;
  } catch {
    return null;
  }
}

function changeSave(game, backup, undo) {
  let storage;
  let previous;
  try {
    storage = globalThis.localStorage;
    previous = storage.getItem(rollbackKey);
  } catch {
    return failure('此瀏覽器無法讀取網站儲存空間。請用一般瀏覽視窗開啟遊戲，再重新選取備份。');
  }

  if (undo && previous !== backup) {
    return failure('匯入前的備份已有變更，請重新選擇要復原的進度。');
  }
  if (!undo) {
    const current = game.exportSave();
    try {
      storage.setItem(rollbackKey, current);
    } catch {
      return failure('瀏覽器無法保留匯入前的進度。請先下載存檔，再確認此網站可儲存資料。');
    }
  }

  const result = game.restoreBackup(backup);
  try {
    if (undo && result.ok) storage.removeItem(rollbackKey);
    if (!undo && !result.ok) {
      if (previous == null) storage.removeItem(rollbackKey);
      else storage.setItem(rollbackKey, previous);
    }
  } catch {
    // The exported checkpoint still contains a usable save if cleanup is blocked.
  }
  return result;
}

export function restoreLocalBackup(game, backup, { undo = false } = {}) {
  const apply = () => changeSave(game, backup, undo);
  // Avoid simultaneous restores from two tabs on browsers with Web Locks.
  return navigator.locks?.request ? navigator.locks.request('tidelight-aquarium-restore', apply) : Promise.resolve(apply());
}
