<div align="center">

<img src="messenger-starter/assets/icon.png" alt="Yappy icon" width="96" height="96" />

# Yappy Messenger

**Real-time chat for Android, built with Expo, React Native and Firebase.**<br/>
Direct messages and groups, photos, notifications and offline support, all without running a server.

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%2B%20FCM-FFCA28?logo=firebase&logoColor=black)
![React Navigation 7](https://img.shields.io/badge/React%20Navigation-7-6B52AE)
![Platform](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)

[Features](#-features) · [Getting started](#-getting-started) · [Firebase setup](#-firebase-setup) · [Push build](#-push-while-the-app-is-closed) · [Rubric checklist](#-course-rubric-checklist)

</div>

---

## 👀 At a glance

| | |
| --- | --- |
| 💬 **Chats** | DMs, groups and a public *Scalar* group, with search, pins and unread dots |
| ⚡ **Real-time** | Live Firestore listeners; messages go 🕓 sending → ✓ sent, with Retry if they fail |
| 📷 **Photos** | Camera or gallery, permission-aware, preview with caption before sending |
| 🔔 **Notifications** | In-app and push alerts that open the right chat, with an All / Mentions / Off setting |
| 📴 **Offline** | Cached chats and messages, queued sends, reopens on the screen you left |
| 🌗 **Themes** | Light, dark or follow the system |

## 📑 Contents

- [Features](#-features)
- [Tech stack](#-tech-stack)
- [Project structure](#-project-structure)
- [Getting started](#-getting-started)
- [Firebase setup](#-firebase-setup)
- [Saved on the device](#-saved-on-the-device)
- [How it works](#-how-it-works)
- [Course rubric checklist](#-course-rubric-checklist)
- [Push while the app is closed](#-push-while-the-app-is-closed)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

### 🗂️ Chats and navigation

- **Chats home screen** – a WhatsApp-style list of every conversation you're in, showing the last message, the time and an unread dot
- **Search chats** – filter the list by chat name, last message or sender, with highlighted matches
- **Pin chats** – long-press a chat to pin up to 3 to the top (📌), or to mark it as read or unread
- **Public group** – everyone automatically joins the **Scalar** group
- **Direct messages** – tap ＋ and pick anyone from the searchable people list. Each pair of people has exactly one chat
- **Groups** – ＋ → **New group**: pick members, name it, done. From a group's info you can add people, rename the group or leave it. Tap any member to message them directly
- **Real screens and navigation** – a React Navigation native stack (Chats → Chat / New chat). Data is passed through `route.params`. The Android back button and the back gesture work everywhere, and close the search or step back through group creation first
- **Comes back where you left off** – if Android closes the app in the background, it reopens on the same screen

### 💬 Messaging

- **Polished chat UI** – your messages on the right, others' on the left with per-user avatar colors, grouped consecutive messages and auto-scroll to the latest message
- **Timestamps and day separators** – each bubble shows its time, and *Today*, *Yesterday*, weekday or date labels separate days. Long-press a message to see the full date
- **Delivery status** – your messages show 🕓 while sending and ✓ once stored on the server. Offline they say *Waiting for connection…* and send by themselves when you're back online. Failed sends turn red with **Retry** and **Delete**
- **Photos** – 📷 → take a photo or choose one from the gallery, preview it, add a caption and send. Tap a photo to view it full screen
- **Message actions** – long-press any message to reply or copy it, with haptic feedback
- **Replies** – quoted replies show the original sender and snippet. Tap the quote to jump to the original message
- **@mentions** – type `@` to pick a member from suggestions. Mentions are highlighted, and messages that mention you get an accent outline
- **Rich text** – links are tappable and open in the browser. Messages of 1–3 emoji are shown large without a bubble
- Multiline input with a 2,000-character limit and counter

### 🔔 Staying up to date

- **Notifications** – get an alert when a message arrives in a chat you're not looking at, with a separate Android channel for @mentions. Tapping it opens that chat. There's no alert for the chat already on screen, and opening a chat clears its notifications
- **Unread tracking** – remembers the last message you saw. Next time, a *New messages* divider marks where you left off and the chat opens there
- **In-app alerts** – when a message arrives while you're scrolled up, a tappable toast shows who sent it. Mentions of you get their own alert that jumps straight to the message
- **Jump to latest** – a floating button with an unread counter (and an `@` badge if you were mentioned) when you've scrolled up
- **Search in a chat** – find messages or people, with highlighted matches and next/previous navigation
- **Real-time sync** – messages arrive instantly through Firestore listeners, with no polling
- **Connection awareness** – offline banner with manual retry, setup hints when Firebase isn't configured, loading and empty states

### 🎨 Personalization and device

- **Remembers you** – your display name, theme, chat list, pins, open screen and the latest 200 messages of each chat are saved on the device, so the app opens instantly and works offline
- **Dark mode** – follow the system theme or force light or dark from Settings (⚙︎ on the Chats screen)
- **Chat info** – tap the chat header to see the members, ranked by message count, plus stats
- **Battery friendly** – Firestore listeners pause while the app is in the background and resume as soon as you return
- Keyboard-aware, safe-area-aware layout on iOS and Android

## 🧰 Tech stack

- [Expo](https://expo.dev/) SDK 58
- [React Native](https://reactnative.dev/) 0.88 with React 19
- [Firebase](https://firebase.google.com/) JS SDK – Cloud Firestore for chats and messages, Anonymous Authentication
- [React Navigation](https://reactnavigation.org/) 7 – `@react-navigation/native`, `@react-navigation/native-stack`, `react-native-screens`
- `expo-image-picker` – camera and photo library, with permissions
- `expo-image-manipulator` – resizing and compressing photos before sending
- `expo-notifications` – notification permission, Android channels, alerts and tap handling
- `@react-native-async-storage/async-storage` – on-device persistence
- `react-native-safe-area-context`, `expo-status-bar`, `expo-clipboard`, `expo-haptics`

Everything above works in **Expo Go**. Only *remote* push notifications, which arrive while the app is closed, need an EAS build (see [Push while the app is closed](#-push-while-the-app-is-closed)). Those also use `expo-device` and `expo-constants`.

## 📁 Project structure

<details>
<summary><b>Show the file tree</b></summary>

```text
Messenger/
├── README.md
├── firestore.rules                    # Firestore security rules (paste into the console)
└── messenger-starter/
    ├── App.js                         # Root: sign-in, NavigationContainer + stack, deep links, notifications
    ├── app.json                       # Expo config (name, IDs, scheme, permission texts, plugins)
    ├── eas.json                       # EAS build profiles (preview APK, production)
    ├── google-services.json           # Firebase Android app config (for EAS builds)
    ├── index.js                       # Expo entry point
    ├── package.json                   # Dependencies and scripts
    └── src/
        ├── api.js                     # Firestore: a chat's messages (subscribe, post text/photo)
        ├── chats.js                   # Firestore: users, chats, DMs, groups, public group
        ├── firebase.js                # Firebase app, anonymous auth, Firestore, error hints
        ├── firebaseConfig.js          # Firebase web app config
        ├── haptics.js                 # Safe haptic feedback helpers
        ├── media.js                   # Photo permissions, picking, resizing; local vs saved image
        ├── navigation.js              # Navigation ref: open a chat from outside a screen
        ├── notifications.js           # Permission, channels, show/suppress/clear alerts, taps
        ├── notifyMode.js              # All / Mentions / Off setting
        ├── pins.js                    # Pinned chats (saved on the device)
        ├── push.js                    # Remote push: register device, send to members
        ├── readMarks.js               # Per-chat "last seen" times for unread dots
        ├── session.js                 # Current user (name, uid, sign-in problem) context
        ├── storage.js                 # AsyncStorage wrapper (JSON) and persisted keys
        ├── theme.js                   # Light/dark palettes, ThemeProvider, avatar colors
        ├── hooks/
        │   ├── useAppActive.js        # Foreground/background state
        │   ├── useChats.js            # Your chat list and a single chat, live
        │   ├── useIncomingMessages.js # Detects newly arrived messages from others
        │   ├── useMessageAlerts.js    # Raises notifications for new messages in other chats
        │   ├── useMessages.js         # Listener, cache, optimistic send (text/photo), retry, connection
        │   ├── useNotificationPermission.js # Permission state, re-checked on foreground
        │   ├── useReadState.js        # Last-read position and New messages divider
        │   └── useUsers.js            # People directory provider
        ├── screens/
        │   ├── ChatScreen.js          # One conversation: messages, photos, search, actions
        │   ├── ChatsScreen.js         # Home: search, pins, notification prompt, ＋ button
        │   ├── NewChatScreen.js       # Start a DM or create a group
        │   └── WelcomeScreen.js       # Display-name picker
        ├── utils/
        │   ├── reply.js               # Encode/parse quoted replies, message snippets
        │   ├── richText.js            # Links, @mentions, emoji-only detection
        │   └── time.js                # Chat-list times, bubble times, day labels
        └── components/
            ├── AttachSheet.js         # Camera / gallery choice with reasons
            ├── Avatar.js
            ├── ChatActionsSheet.js    # Long-press menu on a chat (pin, read/unread)
            ├── ChatHeader.js          # Back button, chat avatar, title
            ├── ChatListItem.js        # One row of the chat list
            ├── ChatPlaceholder.js     # Loading / empty states
            ├── Composer.js            # Message input, 📷 button, reply bar, mention suggestions
            ├── ConnectionBanner.js    # Offline notice
            ├── DayDivider.js          # Today / Yesterday / date label
            ├── GroupInfoSheet.js      # Members and stats; add people, rename, leave
            ├── HighlightedText.js     # Search-match highlighting
            ├── JumpToLatestButton.js
            ├── MentionSuggestions.js  # @mention autocomplete list
            ├── MessageActionsSheet.js # Long-press menu on a message
            ├── MessageBubble.js       # Text/photo bubble, time, 🕓/✓ status
            ├── NewMessagesDivider.js
            ├── NotificationsPrompt.js # "Turn on notifications" / "Open Settings" card
            ├── PeoplePicker.js        # Searchable people list (single or multi-select)
            ├── PhotoPreview.js        # Check a photo and add a caption before sending
            ├── PhotoViewer.js         # Full-screen photo
            ├── RichText.js            # Links, mentions and search highlights
            ├── SearchBar.js
            ├── SettingsSheet.js       # Profile, theme, change name
            └── Toast.js               # Floating notices and message alerts
```

</details>

## ✅ Prerequisites

- Node.js and npm
- Expo CLI through the project scripts
- Expo Go on a physical device, or an Android/iOS emulator

## 🚀 Getting started

From the project directory:

```bash
cd messenger-starter
npm install
npm start
```

After Expo starts, use the displayed QR code or choose a platform:

```bash
npm run android
npm run ios
npm run web
```

> [!TIP]
> Scan the QR code with **Expo Go** to try everything except push notifications that arrive while the app is closed. Those need the [Android build](#-push-while-the-app-is-closed).

`npm run ios` requires macOS with Xcode configured. The Android command requires an Android emulator or a connected device. On web, the camera and notifications aren't available; choosing a photo from files still works.

## 🔥 Firebase setup

Chats and messages are stored in **Cloud Firestore**, and every device signs in with **Firebase Anonymous Authentication**. Everything runs on the free **Spark** plan, with no server to run.

1. In the [Firebase console](https://console.firebase.google.com/), create a project (Google Analytics is optional).
2. **Firestore:** *Build → Firestore Database → Create database*. Pick a location near you and start in **production mode**.
3. **Rules:** open the *Rules* tab, replace everything with the contents of [`firestore.rules`](firestore.rules), and click **Publish**.
4. **Anonymous sign-in:** *Build → Authentication → Get started → Sign-in method → Anonymous → Enable*.
5. **Web app config:** *Project settings → General → Your apps → Add app → Web (`</>`)*. Register it (Firebase Hosting isn't needed), copy the `firebaseConfig` values into `messenger-starter/src/firebaseConfig.js`, then restart Expo.

Until steps 2–5 are done, the app shows a *Setup needed* message saying what is missing.

### 🗃️ Data model

| Path | Fields |
| --- | --- |
| `users/{uid}` | `name`, `nameLower`, `updatedAt`: the people directory |
| `chats/{chatId}` | `type` (`group` / `direct`), `name` (groups), `members` (uids), `public`, `createdBy`, `createdAt`, `updatedAt`, `lastMessage` (`text`, `user`, `uid`, `createdAt`) |
| `chats/{chatId}/messages/{id}` | `user`, `text`, `uid`, `createdAt`, optional `image` (`data`, `width`, `height`) |
| `devices/{expoPushToken}` | `token`, `uid`, `user`, `mode` (`all` / `mentions` / `off`), `muted`, `platform`, `updatedAt`: where to send remote push |

- The built-in public group has the id `scalar`. Every user joins it on first launch.
- One-to-one chats have the id `dm_<uidA>_<uidB>` (uids sorted), so each pair of people has exactly one chat.
- Sending writes the message and the chat's `lastMessage` in one atomic batch. That's what keeps the chat list up to date. A photo's preview text is `📷 Photo` or `📷 <caption>`.
- Your identity is the anonymous Firebase **uid** of the device. Messages are shown as yours by uid, and the display name is just a label.

The app loads your chats plus the latest 200 messages of the open chat. On the Spark plan, Firestore allows 50,000 document reads per day, which is plenty for a class.

[`firestore.rules`](firestore.rules) only lets members read and post in a chat:
- Anyone can join the public group. Members can rename private groups, add or remove members, or leave.
- Messages can't be edited or deleted, and timestamps must come from the server.
- A photo must be a base64 string of at most 300,000 characters with whole-number dimensions.

> [!IMPORTANT]
> After changing the rules file, paste it into the console again and click **Publish**.

### 🖼️ Photos: local file vs. what is saved

Firebase Storage requires the paid Blaze plan, so photos are stored **inside the message** in Firestore. `src/media.js` keeps two kinds of reference apart:

| Reference | Where it lives | Used for |
| --- | --- | --- |
| `uri` (`file://…`) | A **temporary** copy on this phone, made by the camera or picker. The OS may delete it | The preview and your own *Sending…* bubble |
| `image.data` | A resized JPEG (max 1280 px, smaller if needed) as base64, **saved in Firestore** | What everyone in the chat sees, on any device |

Photos are resized until they fit under the limit, and the shrunk version is kept, so **Retry** doesn't process the photo again. They're left out of the on-device message cache to keep AsyncStorage small. Offline, a cached photo shows *Photo loads when online*.

### 🔐 Permissions

| Feature | When it's asked | If you say no |
| --- | --- | --- |
| Camera / photos | Only after you tap 📷 and choose *Take photo* or *Choose from gallery*. The sheet first says what will be accessed | An explanation, and you can keep sending text. If it's blocked (*Don't ask again*, or turned off later in Settings), an alert offers **Open Settings**. Access is checked every time, so revoking it is handled |
| Notifications | When you tap **Turn on** on the card at the top of the Chats list, which explains why | The card stays and you can ask again. If it's blocked, it changes to *Notifications are off* with **Open Settings**. It's re-checked whenever the app returns to the foreground |

The texts Android shows are set in `app.json`, via the `expo-image-picker` plugin. They're used in EAS builds; Expo Go shows its own wording.

### ✍️ Text conventions

Each message stores its content in `text`, so replies and mentions are written into the text in a form that still reads naturally anywhere:

| Feature | Format in `text` |
| --- | --- |
| Reply | First line `> Alex: original message snippet`, then the reply on the next line |
| Mention | `@` followed by a member's display name, e.g. `@Alex Smith` |
| Link | Any `https://…`, `http://…` or `www.…` address |

## 💾 Saved on the device

Everything is stored with AsyncStorage as JSON under the `@yappy/` prefix (see `src/storage.js`):

| Key | Contents |
| --- | --- |
| `displayName` | Your chosen display name |
| `themeMode` | `system`, `light` or `dark` |
| `chatList` | Your chats, shown instantly on launch |
| `messageCache/{chatId}` | The latest 200 messages of each chat you've opened (without photo data) |
| `lastRead/{chatId}` | The last message you've seen in a chat, used for the *New messages* divider |
| `readMarks` | Per chat, the time of the newest message you've seen, used for unread dots |
| `pinnedChats` | Ids of pinned chats, most recently pinned first |
| `navigationState` | The open screens, restored if Android closed the app |
| `notificationPrompt` | Which notification card you dismissed with *Not now* |
| `notifyMode` | `all`, `mentions` or `off` (Settings → Notifications) |

Tapping **Change** next to your name, or **Change display name** in Settings, returns to the welcome screen. The saved name is replaced only when you join with a new one.

## ⚙️ How it works

1. **Welcome:** on first launch you choose a display name. The app signs in anonymously, saves your profile to the people directory and joins you to the Scalar group. Until you have a name, the navigator only contains the Welcome screen. After that, it contains **Chats**, **Chat** and **New chat**.
2. **Navigation:**
   - Tapping a chat calls `navigation.navigate('Chat', { chatId, chat })`. The list's copy of the chat shows instantly while the live one loads.
   - Each chat has its own screen (`getId`), so opening a chat that's already in the stack goes back to it.
   - `yappy://chat/<chatId>` deep links and notification taps open a chat directly.
3. **Live messages:** saved messages from the last visit appear immediately, then a Firestore listener takes over. This is push, not polling: the server sends changes over an open connection. Listeners pause while the app is in the background.
4. **Sending:**
   - A message appears right away with 🕓 and *Sending…* (or *Waiting for connection…* offline), and is written to Firestore.
   - Once the server confirms it, it shows ✓. While offline, Firestore queues the write and sends it when the connection returns.
   - If the write is rejected, the message turns red with **Retry** and **Delete**.
5. **Photos:** 📷 → camera or gallery → permission check → full-screen preview with caption → send. The photo is resized on the phone, then sent like any other message.
6. **Notifications:**
   - While the app is open, the chat-list listener sees new messages in every chat.
   - For a message from someone else, in a chat you haven't read and aren't viewing, the app shows a local notification. It uses the *Mentions* channel if you were @mentioned.
   - Each message is announced once, and nothing is announced for messages from before you opened the app.
   - Tapping a notification navigates to that chat, even when the tap launches the app. Opening a chat clears its notifications.
7. **Reading:** your messages (matched by uid) appear on the right. If you've scrolled up, new messages don't move the list; the jump-to-latest button shows how many arrived. Unread messages from others start below a *New messages* divider on your next visit.
8. **Message tools:** long-press a message to reply or copy it. Type `@` to mention a member. In a chat, tap 🔍 to search or the header for chat info. On the Chats screen, search, long-press a chat to pin it, or tap ⚙︎ for Settings.

## 🎓 Course rubric checklist

Where to find the evidence for each criterion:

| Criterion | Evidence |
| --- | --- |
| ✅ 1. Native UI and app state | All UI uses `View` / `Text` / `Image` / `Pressable` / `TextInput`. `useAppActive` pauses listeners in the background. The `navigationState` restore reopens the same screen after Android closes the app |
| ✅ 2. Navigation | `App.js` (native stack, `getId`, linking). `navigation.navigate` / `push` / `replace` with `route.params` in the screens. `usePreventRemove` for back handling in `ChatScreen` and `NewChatScreen` |
| ✅ 3. Data layer | Firestore listeners with loading and error states (`useMessages`, `useChats`). `FlatList` for chats, messages and people. JSON AsyncStorage in `storage.js` (see [Saved on the device](#-saved-on-the-device)) |
| ✅ 4. Real-time UX | Sent/received alignment, bubbles at most 78% wide, input kept above the keyboard. 🕓 sending → ✓ sent → failed + Retry. Push vs. polling is explained in `notifications.js` and in step 3 above |
| ✅ 5. Permissions and media | `media.js` (ask at the moment of use; granted, denied, blocked and revoked are all handled), `PhotoPreview.js` (preview before sending), local `uri` vs. saved `image.data` |
| ✅ 6. Notifications and failures | `notifications.js`, `useMessageAlerts.js`, `NotificationsPrompt.js`. Tapping opens the right chat, and there's no alert for the chat you're viewing. Failure handling: Retry, offline banner and queue, cache, duplicate-free alerts |

## 📲 Push while the app is closed

Local notifications only work while Yappy is open. For alerts when it's **closed**, Yappy uses remote push through **Expo Notifications**. Expo hands the push to **Firebase Cloud Messaging (FCM)**, and the app is built with **EAS**. There's still no server of our own (`src/push.js`):

1. Once notification permission is granted, each phone saves its Expo push token in `devices/{token}`, with its uid, display name and notification setting.
2. After a message is stored, the **sender's** app reads the other members' devices and sends one push per device through Expo's push service. It skips devices set to *Off*, and devices set to *Mentions* unless they were @mentioned.
3. Tokens that Expo reports as `DeviceNotRegistered` (app uninstalled) are deleted.
4. On the receiving phone, tapping the push opens that chat. While the app is open, pushes are hidden, because the live listeners already show local alerts. So there are no duplicates.

**Settings → Notifications** (*All*, *Mentions*, *Off*) applies to both local and remote alerts.

### 🏗️ Making the Android build (one time)

Expo Go can't receive remote push on Android, so install your own build:

1. **FCM key:** in Firebase Console → *Project settings → Service accounts → Generate new private key*. Keep the downloaded JSON **out of the repo**; `.gitignore` already blocks common key filenames.
2. Upload it to EAS. Run this in your own Terminal, because it asks questions:
   ```bash
   cd messenger-starter
   npx eas-cli@latest credentials
   ```
   Choose *Android → preview → Google Service Account → Manage your Google Service Account Key for Push Notifications (FCM V1) → Set up → Upload a new service account key*, and pick the JSON file.
3. Build an installable APK in the cloud (about 10–20 minutes):
   ```bash
   npx eas-cli@latest build --profile preview --platform android
   ```
4. Open the link EAS prints on your Android phone, install the APK, open Yappy and tap **Turn on** for notifications.

> [!IMPORTANT]
> `google-services.json` (the Firebase Android app config) is committed and linked in `app.json`. It isn't secret. The **service-account key is**: never commit it.

> [!NOTE]
> **Security note:** any signed-in user can read push tokens, because senders need them. That's fine for a class project. A production app would send pushes from a trusted server (e.g. Cloud Functions on the Blaze plan) instead.

## 🛠️ Troubleshooting

- **"Setup needed" in the app:** the message says which Firebase step is missing (config, Anonymous sign-in or rules). See [Firebase setup](#-firebase-setup).
- **"Offline · showing saved messages" never goes away:** the device can't reach Firestore. Check its internet connection and tap **Retry now**.
- **Messages or photos show *Not sent*:** Firestore rejected the write. Make sure the latest `firestore.rules` is published (photo messages need the current version) and the display name is 1–40 characters.
- **No notifications:** check that notifications are allowed for Expo Go or Yappy in Android Settings, and that you're not viewing that chat. In Expo Go, a warning that remote push isn't supported is expected; local notifications still work.
- **Camera or gallery won't open:** allow access in Settings. The app offers a shortcut when access is blocked.
- **Start fresh:** clear the app's data (or Expo Go's data) to remove the saved name, theme, cache, pins and read position. The next launch signs in as a new anonymous user.
- **iOS build issues:** run CocoaPods installation from `messenger-starter/ios` if the native build setup requires it.

## 📄 License

This project does not currently declare a license.

---

<div align="center">
<sub>Made with Expo, React Native and Firebase for the Mobile Application Development course.</sub>
</div>
