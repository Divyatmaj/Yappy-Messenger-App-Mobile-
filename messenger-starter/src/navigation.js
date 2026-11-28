import { createNavigationContainerRef } from '@react-navigation/native';

/**
 * Lets code outside the screens (e.g. a tapped notification) navigate.
 * Requests made before the navigator is ready are kept and run from the
 * container's onReady.
 */
export const navigationRef = createNavigationContainerRef();

let pendingChatId = null;

/** Opens a chat now, or as soon as the navigator is ready. */
export function openChatScreen(chatId) {
  if (!chatId) return;
  if (!navigationRef.isReady()) {
    pendingChatId = chatId;
    return;
  }
  const current = navigationRef.getCurrentRoute();
  if (current?.name === 'Chat' && current.params?.chatId === chatId) return;
  // The Chat screen is keyed by chatId (getId in App.js), so this goes
  // back to that chat if it's already open underneath, else opens it.
  navigationRef.navigate('Chat', { chatId });
}

/** Called once the navigator is ready. */
export function flushPendingNavigation() {
  const chatId = pendingChatId;
  pendingChatId = null;
  if (chatId) openChatScreen(chatId);
}
