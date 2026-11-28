import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Avatar from './Avatar';
import { useThemedStyles } from '../theme';

/**
 * Bottom sheet shown when a chat in the list is long-pressed.
 * `actions` is a list of { key, icon, label, onPress }.
 */
export default function ChatActionsSheet({ chat, title, actions, onClose }) {
  const { styles } = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={!!chat}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close chat actions"
        />

        {chat && (
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 10 }]}>
            <View style={styles.preview}>
              <Avatar name={title} size={34} group={chat.type === 'group'} />
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            </View>

            {actions.map((action) => (
              <Pressable
                key={action.key}
                style={({ pressed }) => [
                  styles.action,
                  pressed && styles.actionPressed,
                ]}
                onPress={() => {
                  onClose();
                  action.onPress();
                }}
                accessibilityRole="button"
              >
                <Text style={styles.actionIcon}>{action.icon}</Text>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </Pressable>
            ))}

            <Pressable onPress={onClose} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        )}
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
      paddingTop: 14,
    },
    preview: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceMuted,
      borderRadius: 16,
      padding: 12,
      marginBottom: 8,
    },
    title: {
      flex: 1,
      color: colors.textStrong,
      fontSize: 16,
      fontWeight: 'bold',
      marginLeft: 12,
    },
    action: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 12,
    },
    actionPressed: {
      backgroundColor: colors.surfaceMuted,
    },
    actionIcon: {
      width: 30,
      fontSize: 18,
    },
    actionLabel: {
      color: colors.textStrong,
      fontSize: 16,
      fontWeight: '500',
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
