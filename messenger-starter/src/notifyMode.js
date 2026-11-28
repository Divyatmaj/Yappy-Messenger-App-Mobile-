import { KEYS, load, save } from './storage';

/**
 * Which messages notify you: 'all', 'mentions' (only when you're
 * @mentioned) or 'off'. Saved on the device and also copied to this
 * device's push registration, so senders respect it for remote pushes.
 */
export const NOTIFY_MODES = ['all', 'mentions', 'off'];
export const DEFAULT_NOTIFY_MODE = 'all';

let mode = null;
const listeners = new Set();

export async function loadNotifyMode() {
  if (!mode) {
    const saved = await load(KEYS.notifyMode);
    mode = NOTIFY_MODES.includes(saved) ? saved : DEFAULT_NOTIFY_MODE;
  }
  return mode;
}

export function setNotifyMode(next) {
  if (!NOTIFY_MODES.includes(next) || next === mode) return;
  mode = next;
  save(KEYS.notifyMode, mode);
  listeners.forEach((listener) => listener(mode));
}

export function subscribeNotifyMode(listener) {
  listeners.add(listener);
  loadNotifyMode().then(listener);
  return () => listeners.delete(listener);
}

/** Whether a message should notify, given the mode and a mention. */
export function shouldNotify(currentMode, mentioned) {
  if (currentMode === 'off') return false;
  if (currentMode === 'mentions') return mentioned;
  return true;
}
