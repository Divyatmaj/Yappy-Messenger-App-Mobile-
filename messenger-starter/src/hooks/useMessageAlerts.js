import { useEffect, useRef } from 'react';
import { chatTitle } from '../chats';
import { loadReadMarks, isChatUnread } from '../readMarks';
import { showMessageNotification } from '../notifications';
import { loadNotifyMode, shouldNotify } from '../notifyMode';
import { mentionsUser } from '../utils/richText';

/**
 * Raises a notification when a new message arrives in one of your chats
 * while the app is open on a different screen or chat.
 *
 * Avoids duplicates and noise: each message is announced at most once,
 * nothing is announced for messages older than this app session (e.g. the
 * cached list or catching up after launch), your own messages are
 * skipped, and so are chats you've already read. Your notification
 * setting (all / mentions / off) applies. The chat on screen is
 * filtered out by the notification handler.
 */
export default function useMessageAlerts(chats, uid, me, usersById) {
  const startedAt = useRef(Date.now());
  const announced = useRef(new Map()); // chatId → createdAt announced

  useEffect(() => {
    if (!chats || !uid) return;
    let cancelled = false;

    Promise.all([loadReadMarks(), loadNotifyMode()]).then(
      ([readMarks, mode]) => {
        if (cancelled) return;
        for (const chat of chats) {
          const last = chat.lastMessage;
          if (!last?.createdAt || last.createdAt <= startedAt.current) continue;
          if ((announced.current.get(chat.id) ?? 0) >= last.createdAt) continue;
          announced.current.set(chat.id, last.createdAt);
          if (last.uid === uid || !isChatUnread(chat, uid, readMarks)) continue;

          const title = chatTitle(chat, uid, usersById);
          const isGroup = chat.type === 'group';
          const mention = mentionsUser(last.text ?? '', me);
          if (!shouldNotify(mode, mention)) continue;
          const where = isGroup ? ` in ${title}` : '';
          showMessageNotification({
            chatId: chat.id,
            title: mention
              ? `${last.user} mentioned you${where}`
              : `${last.user}${where}`,
            body: last.text || 'New message',
            mention,
          });
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [chats, uid, me, usersById]);
}
