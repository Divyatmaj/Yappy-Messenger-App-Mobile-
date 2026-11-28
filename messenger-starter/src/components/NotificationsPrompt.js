import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import useNotificationPermission from '../hooks/useNotificationPermission';
import { isSupported, openSystemSettings } from '../notifications';
import { KEYS, load, save } from '../storage';
import { useThemedStyles } from '../theme';

/**
 * Card at the top of the chat list asking to turn notifications on, with
 * the reason, before the system prompt appears. If notifications are
 * blocked (denied for good, or turned off later in Settings) it offers a
 * shortcut to Settings instead. "Not now" hides it for that situation.
 */
export default function NotificationsPrompt() {
  const { styles } = useThemedStyles(makeStyles);
  const { permission, request } = useNotificationPermission();
  const [dismissed, setDismissed] = useState(undefined);

  useEffect(() => {
    load(KEYS.notificationPrompt).then((value) => setDismissed(value ?? null));
  }, []);

  if (!isSupported || !permission || dismissed === undefined) return null;
  if (permission.status === 'granted' || permission.status === 'unsupported') {
    return null;
  }

  const blocked = permission.status === 'denied' && !permission.canAskAgain;
  const kind = blocked ? 'blocked' : 'ask';
  if (dismissed === kind) return null;

  const dismiss = () => {
    setDismissed(kind);
    save(KEYS.notificationPrompt, kind);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.icon}>{blocked ? '🔕' : '🔔'}</Text>
      <View style={styles.body}>
        <Text style={styles.title}>
          {blocked ? 'Notifications are off' : 'Know when people reply'}
        </Text>
        <Text style={styles.text}>
          {blocked
            ? "You won't be alerted about new messages. You can turn notifications on for Yappy in Settings."
            : 'Get an alert when a message arrives in a chat you’re not looking at.'}
        </Text>
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
            onPress={blocked ? openSystemSettings : request}
            accessibilityRole="button"
          >
            <Text style={styles.primaryText}>
              {blocked ? 'Open Settings' : 'Turn on'}
            </Text>
          </Pressable>
          <Pressable
            style={styles.secondary}
            onPress={dismiss}
            hitSlop={6}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryText}>Not now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginHorizontal: 16,
      marginTop: 10,
      marginBottom: 4,
      padding: 14,
    },
    icon: {
      fontSize: 22,
      marginRight: 12,
      marginTop: 1,
    },
    body: {
      flex: 1,
    },
    title: {
      color: colors.textStrong,
      fontSize: 15,
      fontWeight: 'bold',
    },
    text: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
      marginTop: 3,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 10,
    },
    primary: {
      backgroundColor: colors.primary,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 7,
    },
    pressed: {
      opacity: 0.85,
    },
    primaryText: {
      color: colors.onPrimary,
      fontSize: 13,
      fontWeight: 'bold',
    },
    secondary: {
      paddingHorizontal: 14,
      paddingVertical: 7,
    },
    secondaryText: {
      color: colors.textMuted,
      fontSize: 13,
      fontWeight: '600',
    },
  });
