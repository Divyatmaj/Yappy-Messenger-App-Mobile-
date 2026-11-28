import { AppState, Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

/**
 * Notifications: permission, Android channels, showing an alert for a new
 * message, hiding alerts for the chat you're already looking at, and
 * clearing a chat's alerts once you open it.
 *
 * Pull vs push: while the app is open, the Firestore listeners already
 * receive new messages (push from the server over a socket), so alerts for
 * other chats are raised locally from that data. When the app is closed
 * the listeners stop, which is what remote push via EAS/FCM is for.
 */

export const isSupported = Platform.OS !== 'web';

export const CHANNELS = {
  messages: 'messages',
  mentions: 'mentions',
};

// The chat on screen right now (null on other screens).
let activeChatId = null;

/** ChatScreen reports which chat is visible so its alerts are skipped. */
export function setActiveChat(chatId) {
  activeChatId = chatId;
}

/** True if this chat is on screen and the app is in the foreground. */
export function isViewingChat(chatId) {
  return (
    !!chatId && chatId === activeChatId && AppState.currentState === 'active'
  );
}

const safely = async (fn, fallback = null) => {
  if (!isSupported) return fallback;
  try {
    return await fn();
  } catch (error) {
    console.log('Notifications error:', error?.message ?? error);
    return fallback;
  }
};

/** One-time setup: foreground behaviour and Android channels. */
export function setUpNotifications() {
  if (!isSupported) return;
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const chatId = notification.request.content.data?.chatId;
      // While the app is open, the live listeners already raise local
      // alerts, so a remote push for the same message would be a duplicate.
      const remoteWhileOpen =
        notification.request.trigger?.type === 'push' &&
        AppState.currentState === 'active';
      // No duplicate alert for the conversation you're reading either.
      const show = !remoteWhileOpen && !isViewingChat(chatId);
      return {
        shouldShowBanner: show,
        shouldShowList: show,
        shouldPlaySound: show,
        shouldSetBadge: false,
      };
    },
  });

  if (Platform.OS === 'android') {
    safely(() =>
      Notifications.setNotificationChannelAsync(CHANNELS.messages, {
        name: 'Messages',
        description: 'New messages in your chats',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 120, 200],
      }),
    );
    safely(() =>
      Notifications.setNotificationChannelAsync(CHANNELS.mentions, {
        name: 'Mentions',
        description: 'When someone @mentions you',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 300, 150, 300],
      }),
    );
  }
}

// ---- Permission --------------------------------------------------------

/**
 * Current permission as { status, canAskAgain }, where status is
 * 'granted' | 'denied' | 'undetermined'. Checked again whenever the app
 * returns to the foreground, since it can be revoked in Settings.
 */
export async function getPermission() {
  return safely(
    async () => {
      const { status, canAskAgain } =
        await Notifications.getPermissionsAsync();
      return { status, canAskAgain };
    },
    { status: 'unsupported', canAskAgain: false },
  );
}

/** Shows the system prompt (Android 13+ / iOS). Returns the new state. */
export async function requestPermission() {
  return safely(
    async () => {
      const { status, canAskAgain } =
        await Notifications.requestPermissionsAsync();
      return { status, canAskAgain };
    },
    { status: 'unsupported', canAskAgain: false },
  );
}

export const openSystemSettings = () => Linking.openSettings();

// ---- Showing and clearing alerts -----------------------------------------

/** Shows an alert for a new message unless that chat is on screen. */
export async function showMessageNotification({
  chatId,
  title,
  body,
  mention = false,
}) {
  if (isViewingChat(chatId)) return;
  const { status } = await getPermission();
  if (status !== 'granted') return;
  await safely(() =>
    Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { chatId, url: `yappy://chat/${chatId}` },
      },
      trigger:
        Platform.OS === 'android'
          ? { channelId: mention ? CHANNELS.mentions : CHANNELS.messages }
          : null,
    }),
  );
}

/** Removes a chat's alerts from the notification shade once it's read. */
export async function dismissChatNotifications(chatId) {
  const presented = await safely(
    () => Notifications.getPresentedNotificationsAsync(),
    [],
  );
  await Promise.all(
    presented
      .filter((n) => n.request.content.data?.chatId === chatId)
      .map((n) =>
        safely(() =>
          Notifications.dismissNotificationAsync(n.request.identifier),
        ),
      ),
  );
}

/**
 * Calls `onOpen(chatId)` when a notification is tapped, including the one
 * that launched the app. Returns an unsubscribe function.
 */
export function onNotificationOpened(onOpen) {
  if (!isSupported) return () => {};
  const handle = (response) => {
    const chatId = response?.notification.request.content.data?.chatId;
    if (chatId) onOpen(chatId);
  };
  safely(async () => {
    const launch = await Notifications.getLastNotificationResponseAsync();
    if (launch) {
      handle(launch);
      await Notifications.clearLastNotificationResponseAsync();
    }
  });
  let subscription = null;
  try {
    subscription =
      Notifications.addNotificationResponseReceivedListener(handle);
  } catch (error) {
    console.log('Notifications error:', error?.message ?? error);
  }
  return () => subscription?.remove();
}
