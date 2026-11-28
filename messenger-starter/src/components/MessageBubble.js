import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from './Avatar';
import HighlightedText from './HighlightedText';
import RichText from './RichText';
import { parseReply } from '../utils/reply';
import { isEmojiOnly, mentionsUser } from '../utils/richText';
import { formatMessageTime } from '../utils/time';
import { photoSource } from '../media';
import { useThemedStyles, colorForUser, radius } from '../theme';

const AVATAR_SIZE = 32;
const PHOTO_WIDTH = 220;

/** On-screen size of a photo: fixed width, height from its shape. */
function photoSize(image) {
  const ratio =
    image?.width && image?.height ? image.height / image.width : 0.75;
  return {
    width: PHOTO_WIDTH,
    height: Math.round(Math.min(300, Math.max(90, PHOTO_WIDTH * ratio))),
  };
}

/**
 * isFirstInGroup / isLastInGroup describe a run of consecutive messages
 * from the same sender. The sender name shows on the first bubble of a
 * run and the avatar on the last, like most chat apps.
 */
export default function MessageBubble({
  message,
  me,
  members,
  isMine,
  isFirstInGroup,
  isLastInGroup,
  onRetry,
  onDiscard,
  onLongPress,
  onQuotePress,
  onPhotoPress,
  offline = false,
  query = '',
  isActiveMatch = false,
}) {
  const { styles, isDark } = useThemedStyles(makeStyles);
  const { status } = message;
  const failed = status === 'failed';
  const { quote, body } = parseReply(message.text);
  // A short all-emoji message is shown large, without a bubble.
  const image = message.image;
  const bigEmoji = !image && !quote && !failed && isEmojiOnly(body);
  const photo = photoSource(image);
  const mentionsMe = !isMine && mentionsUser(body, me);
  // Pending messages use the time you pressed send until the server's.
  const time = failed
    ? ''
    : formatMessageTime(message.createdAt ?? message.sentAt);
  // Your messages show their delivery state: 🕓 sending, ✓ sent (stored
  // on the server). Failed ones turn red with Retry below.
  const sending = status === 'sending';
  const tick = isMine && !failed ? (sending ? '🕓' : '✓') : null;

  return (
    <View>
      <View
        style={[
          styles.row,
          isMine ? styles.myRow : styles.otherRow,
          isFirstInGroup ? styles.groupStart : styles.groupContinue,
        ]}
      >
        {!isMine &&
          (isLastInGroup ? (
            <View style={styles.avatarSlot}>
              <Avatar name={message.user} size={AVATAR_SIZE} />
            </View>
          ) : (
            <View style={styles.avatarSlot} />
          ))}

        <Pressable
          onLongPress={onLongPress}
          delayLongPress={280}
          accessibilityHint="Long press for reply and copy"
          style={({ pressed }) => [
            styles.bubble,
            isMine ? styles.mine : styles.others,
            isMine && !isLastInGroup && styles.mineContinued,
            status === 'sending' && styles.sending,
            failed && styles.failed,
            !isMine && !isLastInGroup && styles.othersContinued,
            mentionsMe && styles.mentioned,
            bigEmoji && styles.emojiBubble,
            isActiveMatch && styles.activeMatch,
            pressed && styles.pressed,
          ]}
        >
          {!isMine && isFirstInGroup && (
            <HighlightedText
              text={message.user}
              query={query}
              style={[
                styles.sender,
                { color: colorForUser(message.user, isDark).fg },
              ]}
              highlightStyle={styles.highlight}
            />
          )}

          {quote && (
            <Pressable
              onPress={onQuotePress}
              style={[
                styles.quote,
                isMine ? styles.myQuote : styles.otherQuote,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Reply to ${quote.user}. Show original`}
            >
              <Text
                style={[
                  styles.quoteUser,
                  isMine
                    ? styles.myText
                    : { color: colorForUser(quote.user, isDark).fg },
                ]}
                numberOfLines={1}
              >
                {quote.user}
              </Text>
              <Text
                style={[styles.quoteText, isMine && styles.myQuoteText]}
                numberOfLines={2}
              >
                {quote.snippet}
              </Text>
            </Pressable>
          )}

          {image && (
            <Pressable
              onPress={photo ? onPhotoPress : undefined}
              onLongPress={onLongPress}
              delayLongPress={280}
              accessibilityRole="imagebutton"
              accessibilityLabel={
                body
                  ? `Photo: ${body}. Open full screen`
                  : 'Photo. Open full screen'
              }
              style={[
                styles.photo,
                photoSize(image),
                !!body && styles.photoWithText,
              ]}
            >
              {photo ? (
                <Image source={photo} style={styles.photoImage} />
              ) : (
                <View style={styles.photoMissing}>
                  <Text style={styles.photoMissingIcon}>📷</Text>
                  <Text style={styles.photoMissingText}>
                    Photo loads when online
                  </Text>
                </View>
              )}
            </Pressable>
          )}

          {!!body && (
            <RichText
              text={body}
              members={members}
              me={me}
              query={query}
              style={[
                styles.text,
                isMine && styles.myText,
                bigEmoji && styles.emojiText,
              ]}
              linkStyle={isMine ? styles.myLink : styles.link}
              mentionStyle={isMine ? styles.myMention : styles.mention}
              mentionMeStyle={styles.mentionMe}
              highlightStyle={styles.highlight}
            />
          )}
          {!!time && (
            <View
              style={[styles.meta, bigEmoji && styles.emojiMeta]}
              accessible
              accessibilityLabel={`${time}${
                tick ? (sending ? ', sending' : ', sent') : ''
              }`}
            >
              <Text
                style={[styles.time, isMine && !bigEmoji && styles.myTime]}
              >
                {time}
              </Text>
              {tick && (
                <Text
                  style={[
                    styles.tick,
                    sending ? styles.tickSending : styles.tickSent,
                    !bigEmoji && styles.myTime,
                  ]}
                >
                  {tick}
                </Text>
              )}
            </View>
          )}
        </Pressable>
      </View>

      {sending && (
        <Text style={styles.statusText}>
          {offline ? 'Waiting for connection…' : 'Sending…'}
        </Text>
      )}
      {failed && (
        <View style={styles.failedRow}>
          <Text style={[styles.statusText, styles.failedText]}>
            Not sent ·{' '}
          </Text>
          <Pressable onPress={onRetry} hitSlop={6}>
            <Text style={[styles.statusText, styles.action]}>Retry</Text>
          </Pressable>
          <Text style={styles.statusText}> · </Text>
          <Pressable onPress={onDiscard} hitSlop={6}>
            <Text style={[styles.statusText, styles.action]}>Delete</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-end',
    },
    myRow: {
      justifyContent: 'flex-end',
    },
    otherRow: {
      justifyContent: 'flex-start',
    },
    groupStart: {
      marginTop: 10,
    },
    groupContinue: {
      marginTop: 2,
    },
    avatarSlot: {
      width: AVATAR_SIZE,
      marginRight: 8,
    },
    bubble: {
      maxWidth: '78%',
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: radius.bubble,
    },
    mine: {
      backgroundColor: colors.primary,
      borderBottomRightRadius: radius.tail,
    },
    mineContinued: {
      borderBottomRightRadius: radius.bubble,
    },
    others: {
      backgroundColor: colors.surface,
      borderBottomLeftRadius: radius.tail,
      borderWidth: 1,
      borderColor: colors.border,
    },
    othersContinued: {
      borderBottomLeftRadius: radius.bubble,
    },
    activeMatch: {
      borderWidth: 2,
      borderColor: colors.activeMatch,
    },
    pressed: {
      opacity: 0.85,
    },
    mentioned: {
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    emojiBubble: {
      backgroundColor: 'transparent',
      borderWidth: 0,
      paddingHorizontal: 2,
      paddingVertical: 0,
    },
    emojiText: {
      fontSize: 42,
      lineHeight: 52,
    },
    link: {
      color: colors.primary,
      textDecorationLine: 'underline',
    },
    myLink: {
      color: colors.onPrimary,
      textDecorationLine: 'underline',
      fontWeight: '600',
    },
    mention: {
      color: colors.primary,
      fontWeight: 'bold',
    },
    myMention: {
      color: colors.onPrimary,
      fontWeight: 'bold',
    },
    mentionMe: {
      backgroundColor: colors.mentionBg,
      color: colors.mentionText,
    },
    quote: {
      borderLeftWidth: 3,
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 5,
      marginBottom: 6,
      marginTop: 2,
    },
    myQuote: {
      backgroundColor: 'rgba(255,255,255,0.16)',
      borderLeftColor: 'rgba(255,255,255,0.7)',
    },
    otherQuote: {
      backgroundColor: colors.surfaceMuted,
      borderLeftColor: colors.primary,
    },
    quoteUser: {
      fontSize: 12,
      fontWeight: 'bold',
    },
    quoteText: {
      color: colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
      marginTop: 1,
    },
    myQuoteText: {
      color: 'rgba(255,255,255,0.85)',
    },
    highlight: {
      backgroundColor: colors.highlight,
      color: colors.onHighlight,
    },
    sending: {
      opacity: 0.6,
    },
    failed: {
      backgroundColor: colors.danger,
    },
    statusText: {
      alignSelf: 'flex-end',
      color: colors.textMuted,
      fontSize: 11,
      marginTop: 3,
      marginRight: 4,
    },
    failedRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginRight: 4,
    },
    failedText: {
      color: colors.danger,
      marginRight: 0,
    },
    action: {
      color: colors.primary,
      fontWeight: 'bold',
      marginRight: 0,
    },
    sender: {
      fontSize: 12,
      fontWeight: 'bold',
      marginBottom: 3,
    },
    text: {
      color: colors.text,
      fontSize: 15,
      lineHeight: 21,
    },
    myText: {
      color: colors.onPrimary,
    },
    photo: {
      borderRadius: 14,
      overflow: 'hidden',
      marginHorizontal: -8,
      marginTop: -3,
      backgroundColor: colors.surfaceMuted,
    },
    photoWithText: {
      marginBottom: 6,
    },
    photoImage: {
      width: '100%',
      height: '100%',
    },
    photoMissing: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    photoMissingIcon: {
      fontSize: 26,
    },
    photoMissingText: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 4,
    },
    meta: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-end',
      marginTop: 2,
      marginBottom: -3,
      marginRight: -4,
    },
    emojiMeta: {
      marginRight: 0,
      marginBottom: 0,
    },
    time: {
      color: colors.textMuted,
      fontSize: 10.5,
    },
    myTime: {
      color: 'rgba(255,255,255,0.75)',
    },
    tick: {
      color: colors.textMuted,
      marginLeft: 4,
    },
    tickSent: {
      fontSize: 11,
      fontWeight: 'bold',
    },
    tickSending: {
      fontSize: 9,
    },
  });
