import { StyleSheet, Text, View } from 'react-native';
import { useThemedStyles } from '../theme';

/** Centered "Today" / "Yesterday" / "24 Nov" pill between days. */
export default function DayDivider({ label }) {
  const { styles } = useThemedStyles(makeStyles);
  return (
    <View style={styles.row} accessibilityRole="header">
      <View style={styles.pill}>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    row: {
      alignItems: 'center',
      marginTop: 16,
      marginBottom: 2,
    },
    pill: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 12,
      paddingVertical: 4,
    },
    label: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
    },
  });
