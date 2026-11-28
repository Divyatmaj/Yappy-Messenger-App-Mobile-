import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ChatScreen from './src/screens/ChatScreen';
import ChatsScreen from './src/screens/ChatsScreen';
import NewChatScreen from './src/screens/NewChatScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { joinPublicGroup, saveProfile } from './src/chats';
import { describeFirebaseError, ensureSignedIn } from './src/firebase';
import { useMyChats } from './src/hooks/useChats';
import useMessageAlerts from './src/hooks/useMessageAlerts';
import { UsersProvider, useUsers } from './src/hooks/useUsers';
import {
  flushPendingNavigation,
  navigationRef,
  openChatScreen,
} from './src/navigation';
import useNotificationPermission from './src/hooks/useNotificationPermission';
import { onNotificationOpened, setUpNotifications } from './src/notifications';
import { subscribeNotifyMode } from './src/notifyMode';
import { registerDevice } from './src/push';
import { SessionContext, useSession } from './src/session';
import { KEYS, load, save } from './src/storage';
import { ThemeProvider, useTheme } from './src/theme';

/**
 * Screens, and the params each one receives through `route.params`:
 *   Welcome  – pick a display name (shown until you have one)
 *   Chats    – list of your conversations
 *   Chat     – { chatId, chat? }  one conversation; `chat` is the list's
 *              copy, shown instantly while the live one loads
 *   NewChat  – start a direct message or create a group
 */
const Stack = createNativeStackNavigator();

setUpNotifications();

// yappy://chat/<chatId> opens a chat directly (used by notifications).
const linking = {
  prefixes: ['yappy://'],
  config: {
    initialRouteName: 'Chats',
    screens: {
      Chats: 'chats',
      Chat: 'chat/:chatId',
      NewChat: 'new',
    },
  },
};

/**
 * Watches your chats for new messages to alert about, opens the right
 * chat when a notification is tapped, and keeps this phone registered for
 * remote push (with your name and notification setting). Renders nothing.
 */
function NotificationsBridge() {
  const { me, uid } = useSession();
  const { usersById } = useUsers();
  const { chats } = useMyChats(uid);
  const { permission } = useNotificationPermission();
  const [notifyMode, setNotifyMode] = useState(null);

  useMessageAlerts(chats, uid, me, usersById);
  useEffect(() => onNotificationOpened(openChatScreen), []);
  useEffect(() => subscribeNotifyMode(setNotifyMode), []);

  const granted = permission?.status === 'granted';
  useEffect(() => {
    if (granted && uid && me && notifyMode) {
      registerDevice({ uid, me, mode: notifyMode });
    }
  }, [granted, uid, me, notifyMode]);

  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function Root() {
  const { colors, isDark, ready: themeReady } = useTheme();
  // undefined = still reading storage, null = no name chosen yet.
  const [me, setMe] = useState(undefined);
  const [lastName, setLastName] = useState('');
  const [uid, setUid] = useState(null);
  const [problem, setProblem] = useState(null);
  // The screen stack from last time, so reopening the app after Android
  // closed it in the background brings you back to the same chat.
  const [navState, setNavState] = useState(undefined);
  const [navReady, setNavReady] = useState(false);

  useEffect(() => {
    Promise.all([load(KEYS.displayName), load(KEYS.navigationState)]).then(
      ([saved, savedNav]) => {
        setMe(saved || null);
        if (saved) setLastName(saved);
        setNavState(savedNav ?? undefined);
        setNavReady(true);
      },
    );
  }, []);

  // Sign in, publish your profile and join the public group.
  useEffect(() => {
    if (!me) return;
    let cancelled = false;
    ensureSignedIn()
      .then(async (user) => {
        if (cancelled) return;
        setUid(user.uid);
        setProblem(null);
        await saveProfile(user.uid, me);
        await joinPublicGroup(user.uid);
      })
      .catch((error) => {
        console.log('Error signing in:', error);
        if (!cancelled) {
          setProblem(describeFirebaseError(error) ?? "Couldn't connect.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [me]);

  const join = useCallback((name) => {
    setMe(name);
    setLastName(name);
    save(KEYS.displayName, name);
  }, []);

  // The saved name is kept until a new one is chosen, so closing the app
  // on the welcome screen still brings you back as before.
  const changeName = useCallback(() => setMe(null), []);

  const session = useMemo(
    () => ({ me, uid, problem, changeName }),
    [me, uid, problem, changeName],
  );

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.header,
        text: colors.textStrong,
        border: colors.border,
      },
    };
  }, [isDark, colors]);

  if (me === undefined || !navReady || !themeReady) {
    // Brief blank frame in the header color while storage is read.
    return <View style={{ flex: 1, backgroundColor: colors.header }} />;
  }

  return (
    <SessionContext.Provider value={session}>
      <UsersProvider enabled={!!uid}>
        {me && <NotificationsBridge />}
        <NavigationContainer
          ref={navigationRef}
          onReady={flushPendingNavigation}
          theme={navTheme}
          linking={linking}
          initialState={me ? navState : undefined}
          onStateChange={(state) => save(KEYS.navigationState, state)}
        >
          <Stack.Navigator
            screenOptions={{
              // Each screen draws its own header in the app's style.
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            {me ? (
              <>
                <Stack.Screen name="Chats" component={ChatsScreen} />
                <Stack.Screen
                  name="Chat"
                  component={ChatScreen}
                  // One screen per chat: opening a chat that's already in
                  // the stack goes back to it instead of stacking a copy.
                  getId={({ params }) => params?.chatId}
                />
                <Stack.Screen name="NewChat" component={NewChatScreen} />
              </>
            ) : (
              <Stack.Screen name="Welcome">
                {() => <WelcomeScreen initialName={lastName} onJoin={join} />}
              </Stack.Screen>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </UsersProvider>
    </SessionContext.Provider>
  );
}
