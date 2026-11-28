import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemedStyles } from '../theme';

const OPTIONS = [
  {
    kind: 'camera',
    icon: '📷',
    label: 'Take photo',
    hint: 'Uses the camera, only now',
  },
  {
    kind: 'library',
    icon: '🖼️',
    label: 'Choose from gallery',
    hint: 'Pick one photo to send',
  },
];

/**
 * "Send a photo" sheet. Says what each option will access before the
 * system permission prompt appears. `onPick(kind)` gets 'camera' or
 * 'library'.
 */
export default function AttachSheet({ visible, onPick, onClose }) {
  const { styles } = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close"
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 10 }]}>
          <Text style={styles.title}>Send a photo</Text>
          {OPTIONS.map((option) => (
            <Pressable
              key={option.kind}
              style={({ pressed }) => [
                styles.option,
                pressed && styles.optionPressed,
              ]}
              onPress={() => {
                onClose();
                onPick(option.kind);
              }}
              accessibilityRole="button"
              accessibilityHint={option.hint}
            >
              <Text style={styles.icon}>{option.icon}</Text>
              <View style={styles.optionText}>
                <Text style={styles.label}>{option.label}</Text>
                <Text style={styles.hint}>{option.hint}</Text>
              </View>
            </Pressable>
          ))}
          <Text style={styles.note}>
            Photos are shrunk before sending and everyone in this chat can
            see them.
          </Text>
          <Pressable onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: colors.overlay,
    },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 12,
      paddingTop: 16,
    },
    title: {
      color: colors.textStrong,
      fontSize: 17,
      fontWeight: 'bold',
      marginHorizontal: 12,
      marginBottom: 6,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
    },
    optionPressed: {
      backgroundColor: colors.surfaceMuted,
    },
    icon: {
      width: 36,
      fontSize: 22,
    },
    optionText: {
      flex: 1,
    },
    label: {
      color: colors.textStrong,
      fontSize: 16,
      fontWeight: '500',
    },
    hint: {
      color: colors.textMuted,
      fontSize: 13,
      marginTop: 2,
    },
    note: {
      color: colors.textMuted,
      fontSize: 12,
      marginHorizontal: 12,
      marginTop: 8,
      lineHeight: 17,
    },
    cancel: {
      alignItems: 'center',
      paddingVertical: 14,
      marginTop: 4,
    },
    cancelText: {
      color: colors.textMuted,
      fontSize: 15,
      fontWeight: '600',
    },
  });
