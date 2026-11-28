import { KEYS, load, save } from './storage';

/**
 * Chats pinned to the top of the chat list. Pins are saved on this
 * device only (like read marks); listeners hear about every change.
 */
export const MAX_PINS = 3;

let pins = null;
const listeners = new Set();

async function loadPins() {
  if (!pins) pins = (await load(KEYS.pinnedChats, [])) ?? [];
  return pins;
}

function update(next) {
  pins = next;
  save(KEYS.pinnedChats, pins);
  listeners.forEach((listener) => listener(pins));
}

export function subscribePins(listener) {
  listeners.add(listener);
  loadPins().then(listener);
  return () => listeners.delete(listener);
}

/** Pins or unpins a chat. Returns false if the pin limit was reached. */
export function togglePin(chatId) {
  if (!pins) return false;
  if (pins.includes(chatId)) {
    update(pins.filter((id) => id !== chatId));
    return true;
  }
  if (pins.length >= MAX_PINS) return false;
  update([chatId, ...pins]);
  return true;
}

/** Pinned chats first (most recently pinned on top), then the rest. */
export function sortWithPins(chats, pinned) {
  if (!pinned?.length) return chats;
  const rank = new Map(pinned.map((id, i) => [id, i]));
  const top = chats
    .filter((chat) => rank.has(chat.id))
    .sort((a, b) => rank.get(a.id) - rank.get(b.id));
  return [...top, ...chats.filter((chat) => !rank.has(chat.id))];
}
