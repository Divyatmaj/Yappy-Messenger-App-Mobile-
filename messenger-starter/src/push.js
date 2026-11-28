import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { CHANNELS } from './notifications';
import { mentionsUser } from './utils/richText';

/**
 * Remote push: notifications that arrive while Yappy is closed.
 *
 * There is no server of our own. Each phone saves its Expo push token in
 * Firestore (devices/{token}); after a message is stored, the SENDER's app
 * looks up the other members' devices and asks Expo's push service to
 * deliver, which hands the notification to Firebase Cloud Messaging.
 *
 * Remote push needs a real Android device running an EAS build: Expo Go
 * on Android can't receive it (local notifications still work there).
 */
const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const PUSH_BATCH = 100; // Expo accepts up to 100 messages per request.
const IN_QUERY_LIMIT = 30; // Firestore "in" filters take up to 30 values.

const isExpoGo = Constants.executionEnvironment === 'storeClient';
const projectId =
  Constants.expoConfig?.extra?.eas?.projectId ??
  Constants.easConfig?.projectId;

/** Whether this install can receive remote push at all. */
export const canReceivePush =
  Platform.OS === 'android' && Device.isDevice && !isExpoGo && !!projectId;

let registeredToken = null;

/**
 * Saves this device's push token with your uid, name and notify mode.
 * Call only after notification permission is granted. Returns the token,
 * or null when push isn't available here.
 */
export async function registerDevice({ uid, me, mode }) {
  if (!canReceivePush || !uid || !me) return null;
  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({
      projectId,
    });
    const ref = doc(db, 'devices', token);
    const data = {
      token,
      uid,
      user: me,
      mode,
      muted: [],
      platform: Platform.OS,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(ref, data);
    } catch (error) {
      // The token was registered by a previous sign-in on this phone
      // (e.g. after clearing app data): replace that registration.
      if (error?.code !== 'permission-denied') throw error;
      await deleteDoc(ref);
      await setDoc(ref, data);
    }
    registeredToken = token;
    return token;
  } catch (error) {
    console.log('Push registration failed:', error?.message ?? error);
    return null;
  }
}

/** Removes this device's registration (e.g. when notifications are off). */
export async function unregisterDevice() {
  const token = registeredToken;
  registeredToken = null;
  if (!token) return;
  try {
    await deleteDoc(doc(db, 'devices', token));
  } catch (error) {
    console.log('Push unregister failed:', error?.message ?? error);
  }
}

async function devicesOf(uids) {
  const devices = [];
  for (let i = 0; i < uids.length; i += IN_QUERY_LIMIT) {
    const chunk = uids.slice(i, i + IN_QUERY_LIMIT);
    const snapshot = await getDocs(
      query(collection(db, 'devices'), where('uid', 'in', chunk)),
    );
    snapshot.forEach((d) => devices.push(d.data()));
  }
  return devices;
}

/**
 * Sends a push about a stored message to every other member's devices,
 * respecting each device's mode (all / mentions / off) and muted chats.
 * Best effort: problems are logged and never affect the sent message.
 * Tokens that Expo reports as no longer registered are deleted.
 */
export async function notifyChatMembers({
  chatId,
  messageId,
  senderUid,
  senderName,
  text,
  preview,
}) {
  try {
    const chatSnap = await getDoc(doc(db, 'chats', chatId));
    if (!chatSnap.exists()) return;
    const chat = chatSnap.data();
    const others = (chat.members ?? []).filter((id) => id !== senderUid);
    if (others.length === 0) return;

    const seen = new Set();
    const messages = [];
    for (const device of await devicesOf(others)) {
      if (!device.token || seen.has(device.token)) continue;
      seen.add(device.token);
      if (device.mode === 'off') continue;
      if ((device.muted ?? []).includes(chatId)) continue;
      const mention = mentionsUser(text ?? '', device.user);
      if (device.mode === 'mentions' && !mention) continue;

      const where = chat.type === 'group' ? ` in ${chat.name}` : '';
      messages.push({
        to: device.token,
        title: mention
          ? `${senderName} mentioned you${where}`
          : `${senderName}${where}`,
        body: preview || 'New message',
        data: { chatId, messageId, url: `yappy://chat/${chatId}` },
        channelId: mention ? CHANNELS.mentions : CHANNELS.messages,
        sound: 'default',
        priority: 'high',
      });
    }

    for (let i = 0; i < messages.length; i += PUSH_BATCH) {
      const batch = messages.slice(i, i + PUSH_BATCH);
      const response = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(batch),
      });
      const result = await response.json().catch(() => null);
      const tickets = result?.data ?? [];
      await Promise.all(
        tickets.map((ticket, index) =>
          ticket?.status === 'error' &&
          ticket.details?.error === 'DeviceNotRegistered'
            ? deleteDoc(doc(db, 'devices', batch[index].to)).catch(() => {})
            : null,
        ),
      );
    }
  } catch (error) {
    console.log('Push send failed:', error?.message ?? error);
  }
}
