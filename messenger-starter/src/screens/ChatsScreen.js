import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ChatActionsSheet from '../components/ChatActionsSheet';
import ChatListItem from '../components/ChatListItem';
import NotificationsPrompt from '../components/NotificationsPrompt';
import SettingsSheet from '../components/SettingsSheet';
import Toast from '../components/Toast';
import { chatTitle } from '../chats';
import { longPressFeedback } from '../haptics';
import { useMyChats } from '../hooks/useChats';
import { useUsers } from '../hooks/useUsers';
import { MAX_PINS, sortWithPins, subscribePins, togglePin } from '../pins';
import {
  isChatUnread,
  markChatRead,
  markChatUnread,
  subscribeReadMarks,
} from '../readMarks';
import { useSession } from '../session';
import { useThemedStyles } from '../theme';

let toastCounter = 0;

/**
 * Home screen: every conversation you're in, pinned chats first, then
 * most recent first. Search filters by chat name and last message.
 */
export default function ChatsScreen({ navigation }) {
  const { styles, colors } = useThemedStyles(makeStyles);
  const { me, uid, problem: sessionProblem } = useSession();
  const { usersById } = useUsers();
  const { chats, problem: chatsProblem } = useMyChats(uid);
  const [readMarks, setReadMarks] = useState(null);
  const [pinned, setPinned] = useState([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [actionsFor, setActionsFor] = useState(null);
  const [toast, setToast] = useState(null);
  const insets = useSafeAreaInsets();
  const problem = sessionProblem ?? chatsProblem;
  const query = search.trim().toLowerCase();

  useEffect(() => subscribeReadMarks(setReadMarks), []);
  useEffect(() => subscribePins(setPinned), []);

  const visibleChats = useMemo(() => {
    if (!chats) return null;
    const rows = sortWithPins(chats, pinned).map((chat) => ({
      chat,
      title: chatTitle(chat, uid, usersById),
    }));
    if (!query) return rows;
    return rows.filter(
      ({ chat, title }) =>
        title.toLowerCase().includes(query) ||
        chat.lastMessage?.text?.toLowerCase().includes(query) ||
        chat.lastMessage?.user?.toLowerCase().includes(query),
    );
  }, [chats, pinned, uid, usersById, query]);

  // The list's copy of the chat goes along so the chat opens instantly.
  const onOpenChat = (chat) =>
    navigation.navigate('Chat', { chatId: chat.id, chat });
  const onNewChat = () => navigation.navigate('NewChat');

  const showToast = (text) => setToast({ id: ++toastCounter, text });

  const openActions = (row) => {
    longPressFeedback();
    setActionsFor(row);
  };

  const actions = (() => {
    if (!actionsFor) return [];
    const { chat } = actionsFor;
    const isPinned = pinned.includes(chat.id);
    const list = [
      {
        key: 'pin',
        icon: '📌',
        label: isPinned ? 'Unpin chat' : 'Pin chat',
        onPress: () => {
          if (!togglePin(chat.id)) {
            showToast(`You can pin up to ${MAX_PINS} chats`);
          }
        },
      },
    ];
    const last = chat.lastMessage;
    if (last?.createdAt && last.uid !== uid) {
      list.push(
        isChatUnread(chat, uid, readMarks)
          ? {
              key: 'read',
              icon: '✓',
              label: 'Mark as read',
              onPress: () => markChatRead(chat.id, last.createdAt),
            }
          : {
              key: 'unread',
              icon: '●',
              label: 'Mark as unread',
              onPress: () => markChatUnread(chat),
            },
      );
    }
    return list;
  })();

  const unreadCount = (chats ?? []).filter((chat) =>
    isChatUnread(chat, uid, readMarks),
  ).length;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Chats</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {unreadCount > 0
              ? `${unreadCount} unread · ${me}`
              : `Chatting as ${me}`}
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          onPress={() => setSettingsOpen(true)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Settings"
        >
          <Text style={styles.actionText}>⚙︎</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        {problem && !chats?.length ? (
          <View style={styles.center}>
            <Text style={styles.emoji}>🛠️</Text>
            <Text style={styles.emptyTitle}>Setup needed</Text>
            <Text style={styles.emptyBody}>{problem}</Text>
          </View>
        ) : visibleChats === null ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.emptyBody}>Loading chats…</Text>
          </View>
        ) : (
          <FlatList
            data={visibleChats}
            keyExtractor={(row) => row.chat.id}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <>
                <NotificationsPrompt />
                {chats.length > 0 && (
                  <View style={styles.searchWrap}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                      style={styles.search}
                      value={search}
                      onChangeText={setSearch}
                      placeholder="Search chats"
                      placeholderTextColor={colors.textMuted}
                      autoCorrect={false}
                      returnKeyType="search"
                    />
                    {search.length > 0 && (
                      <Pressable
                        onPress={() => setSearch('')}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Clear search"
                      >
                        <Text style={styles.clear}>✕</Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </>
            }
            renderItem={({ item }) => (
              <ChatListItem
                chat={item.chat}
                title={item.title}
                uid={uid}
                unread={isChatUnread(item.chat, uid, readMarks)}
                pinned={pinned.includes(item.chat.id)}
                query={query}
                onPress={() => onOpenChat(item.chat)}
                onLongPress={() => openActions(item)}
              />
            )}
            ListEmptyComponent={
              query ? (
                <View style={styles.center}>
                  <Text style={styles.emoji}>🔎</Text>
                  <Text style={styles.emptyBody}>
                    No chats match “{search.trim()}”.
                  </Text>
                </View>
              ) : (
                <View style={styles.center}>
                  <Text style={styles.emoji}>💬</Text>
                  <Text style={styles.emptyTitle}>No chats yet</Text>
                  <Text style={styles.emptyBody}>
                    Tap ＋ to start a chat or create a group.
                  </Text>
                </View>
              )
            }
            contentContainerStyle={styles.listContent}
          />
        )}

        {uid && (
          <Pressable
            style={({ pressed }) => [
              styles.fab,
              { bottom: insets.bottom + 20 },
              pressed && styles.fabPressed,
            ]}
            onPress={onNewChat}
            accessibilityRole="button"
            accessibilityLabel="New chat"
          >
            <Text style={styles.fabText}>＋</Text>
          </Pressable>
        )}
      </View>

      <Toast toast={toast} onHide={() => setToast(null)} />

      <ChatActionsSheet
        chat={actionsFor?.chat}
        title={actionsFor?.title}
        actions={actions}
        onClose={() => setActionsFor(null)}
      />

      <SettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.header,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      backgroundColor: colors.header,
    },
    headerText: {
      flex: 1,
    },
    title: {
      color: colors.onPrimary,
      fontSize: 26,
      fontWeight: 'bold',
      letterSpacing: 0.3,
    },
    subtitle: {
      color: colors.headerSubtle,
      fontSize: 13,
      marginTop: 2,
    },
    action: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      backgroundColor: 'rgba(255,255,255,0.12)',
    },
    actionText: {
      color: colors.onPrimary,
      fontSize: 22,
    },
    body: {
      flex: 1,
      backgroundColor: colors.background,
    },
    listContent: {
      flexGrow: 1,
      paddingTop: 6,
      paddingBottom: 100,
    },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surfaceMuted,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      marginHorizontal: 16,
      marginTop: 6,
      marginBottom: 6,
      paddingHorizontal: 12,
      height: 42,
    },
    searchIcon: {
      fontSize: 14,
      marginRight: 8,
    },
    search: {
      flex: 1,
      color: colors.textStrong,
      fontSize: 15,
      paddingVertical: 0,
    },
    clear: {
      color: colors.textMuted,
      fontSize: 14,
      paddingLeft: 8,
    },
    fab: {
      position: 'absolute',
      right: 20,
      width: 58,
      height: 58,
      borderRadius: 20,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 6,
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
    },
    fabPressed: {
      transform: [{ scale: 0.94 }],
    },
    fabText: {
      color: colors.onPrimary,
      fontSize: 28,
      fontWeight: 'bold',
      marginTop: -2,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 40,
      paddingVertical: 60,
    },
    emoji: {
      fontSize: 44,
    },
    emptyTitle: {
      color: colors.textStrong,
      fontSize: 17,
      fontWeight: 'bold',
      marginTop: 14,
    },
    emptyBody: {
      color: colors.textMuted,
      fontSize: 14,
      textAlign: 'center',
      marginTop: 6,
      lineHeight: 20,
    },
  });
