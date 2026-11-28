import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { photoSource } from '../media';

/** Full-screen view of a photo message. Tap anywhere or back to close. */
export default function PhotoViewer({ message, onClose }) {
  const insets = useSafeAreaInsets();
  const source = photoSource(message?.image);

  return (
    <Modal
      visible={!!source}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable
        style={styles.container}
        onPress={onClose}
        accessibilityLabel="Close photo"
      >
        {source && (
          <Image source={source} style={styles.image} resizeMode="contain" />
        )}
        {message && (
          <View style={[styles.info, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={styles.sender}>{message.user}</Text>
            {!!message.text && (
              <Text style={styles.caption}>{message.text}</Text>
            )}
          </View>
        )}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
  },
  image: {
    flex: 1,
    width: '100%',
  },
  info: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sender: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  caption: {
    color: '#fff',
    fontSize: 15,
    marginTop: 4,
    lineHeight: 21,
  },
});
