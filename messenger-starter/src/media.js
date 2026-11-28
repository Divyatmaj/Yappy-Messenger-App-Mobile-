import { Alert, Linking, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Photos: picking, permissions and shrinking.
 *
 * Two kinds of image reference are kept apart on purpose:
 *  - `uri` (file://…) is a TEMPORARY local copy made by the picker or the
 *    camera. It only exists on this phone and may be cleaned up by the OS,
 *    so it is used only for the preview and for our own "Sending…" bubble.
 *  - `data` is the shrunk JPEG as base64, which is what actually gets
 *    saved in the Firestore message and seen by everyone in the chat.
 *    (Firebase Storage needs the paid Blaze plan, so photos are stored
 *    inside the message, which is why they are resized to stay small.)
 */

// Firestore documents are capped at 1 MiB; stay well below it.
export const MAX_IMAGE_CHARS = 300_000;
// Longest side and JPEG quality, tried in order until the photo fits.
const ATTEMPTS = [
  { side: 1280, compress: 0.6 },
  { side: 1024, compress: 0.5 },
  { side: 800, compress: 0.4 },
  { side: 640, compress: 0.3 },
];

const SOURCES = {
  camera: {
    label: 'camera',
    why: 'Yappy uses the camera only when you choose to take a photo to send in a chat.',
    get: ImagePicker.getCameraPermissionsAsync,
    request: ImagePicker.requestCameraPermissionsAsync,
    launch: ImagePicker.launchCameraAsync,
  },
  library: {
    label: 'photos',
    why: 'Yappy opens your photos only when you choose one to send in a chat.',
    get: () => ImagePicker.getMediaLibraryPermissionsAsync(),
    request: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
    launch: ImagePicker.launchImageLibraryAsync,
  },
};

function explainBlocked(source) {
  Alert.alert(
    `Allow access to your ${source.label}`,
    `${source.why}\n\nAccess is turned off for Yappy. You can turn it on in Settings.`,
    [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open Settings', onPress: () => Linking.openSettings() },
    ],
  );
}

/**
 * Makes sure we may use the camera / photo library, asking if needed.
 * Checked every time, because access can be revoked in Settings while
 * the app is in the background. Returns true when allowed.
 */
export async function ensurePermission(kind) {
  const source = SOURCES[kind];
  let status = await source.get();
  if (status.granted) return true;

  if (status.canAskAgain) {
    status = await source.request();
    if (status.granted) return true;
    // Denied just now: say what still works instead of failing silently.
    if (status.canAskAgain) {
      Alert.alert(
        `No access to your ${source.label}`,
        `${source.why} You can still send text messages, or try again any time.`,
      );
      return false;
    }
  }
  // "Don't ask again" (or denied twice): only Settings can change it now.
  explainBlocked(source);
  return false;
}

/**
 * Lets you take or choose one photo. Resolves to
 * `{ uri, width, height }` (a temporary local file), or null if you
 * cancelled or access was denied.
 */
export async function pickPhoto(kind) {
  if (Platform.OS === 'web' && kind === 'camera') {
    Alert.alert('Camera not available', 'Choose a photo instead.');
    return null;
  }
  if (!(await ensurePermission(kind))) return null;

  const result = await SOURCES[kind].launch({
    mediaTypes: ['images'],
    quality: 1,
    allowsEditing: false,
  });
  if (result.canceled || !result.assets?.length) return null;
  const { uri, width, height } = result.assets[0];
  return { uri, width, height };
}

/**
 * Shrinks a picked photo into the small JPEG that is actually sent:
 * `{ data, width, height }` with `data` as base64 (no data: prefix).
 * Throws if even the smallest size is too big.
 */
export async function preparePhoto({ uri, width, height }) {
  for (const { side, compress } of ATTEMPTS) {
    const scale = Math.min(1, side / Math.max(width || side, height || side));
    const size =
      (width || side) >= (height || side)
        ? { width: Math.round((width || side) * scale) }
        : { height: Math.round((height || side) * scale) };
    const image = await ImageManipulator.manipulate(uri)
      .resize(size)
      .renderAsync();
    const saved = await image.saveAsync({
      compress,
      format: SaveFormat.JPEG,
      base64: true,
    });
    if (saved.base64 && saved.base64.length <= MAX_IMAGE_CHARS) {
      return { data: saved.base64, width: saved.width, height: saved.height };
    }
  }
  throw new Error('Photo is too large to send.');
}

/** Image source for a message photo: the saved data, or the local file. */
export function photoSource(image) {
  if (image?.data) return { uri: `data:image/jpeg;base64,${image.data}` };
  if (image?.uri) return { uri: image.uri };
  return null;
}
