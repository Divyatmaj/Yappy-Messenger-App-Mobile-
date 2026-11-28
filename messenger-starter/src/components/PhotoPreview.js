import { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemedStyles, radius } from '../theme';

const MAX_CAPTION = 500;

/**
 * Full-screen check of a picked photo before it is sent, with an
 * optional caption. Nothing leaves the phone until you tap Send.
 */
export default function PhotoPreview({ photo, chatTitle, onSend, onCancel }) {
  const { styles, colors } = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const [caption, setCaption] = useState('');

  // Start with an empty caption for each new photo.
  useEffect(() => setCaption(''), [photo?.uri]);

  return (
    <Modal
      visible={!!photo}
      animationType="slide"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
          <Pressable
            onPress={onCancel}
            hitSlop={10}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel="Cancel, don't send"
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
          <Text style={styles.title} numberOfLines={1}>
            Send to {chatTitle}
          </Text>
        </View>

        <View style={styles.imageWrap}>
          {photo && (
            <Image
              source={{ uri: photo.uri }}
              style={styles.image}
              resizeMode="contain"
              accessibilityLabel="Photo to send"
            />
          )}
        </View>

        <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
          <TextInput
            style={styles.caption}
            value={caption}
            onChangeText={setCaption}
            placeholder="Add a caption…"
            placeholderTextColor="rgba(255,255,255,0.55)"
            maxLength={MAX_CAPTION}
            multiline
          />
          <Pressable
            style={({ pressed }) => [styles.send, pressed && styles.pressed]}
            onPress={() => onSend(caption)}
            accessibilityRole="button"
            accessibilityLabel="Send photo"
          >
            <Text style={[styles.sendText, { color: colors.onPrimary }]}>
              ↑
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000',
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingBottom: 8,
    },
    close: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeText: {
      color: '#fff',
      fontSize: 20,
    },
    title: {
      flex: 1,
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 6,
    },
    imageWrap: {
      flex: 1,
    },
    image: {
      flex: 1,
      width: '100%',
    },
    bottom: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingHorizontal: 12,
      paddingTop: 10,
    },
    caption: {
      flex: 1,
      maxHeight: 110,
      backgroundColor: 'rgba(255,255,255,0.12)',
      borderRadius: radius.pill,
      color: '#fff',
      fontSize: 15,
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 10,
    },
    send: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 8,
    },
    pressed: {
      opacity: 0.85,
    },
    sendText: {
      fontSize: 22,
      fontWeight: 'bold',
    },
  });
