const pad = (n) => String(n).padStart(2, '0');
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_MS = 24 * 60 * 60 * 1000;

/** Chat-list style time: "14:05", "Yesterday", "Mon" or "28/11/26". */
export function formatChatTime(millis, now = Date.now()) {
  if (!millis) return '';
  const date = new Date(millis);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const daysAgo = Math.round((today - startOfDay) / DAY_MS);

  if (daysAgo <= 0) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo < 7) return WEEKDAYS[date.getDay()];
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${String(
    date.getFullYear(),
  ).slice(-2)}`;
}

const LONG_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const startOfDay = (millis) => {
  const date = new Date(millis);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/** Time shown inside a bubble: "14:05". */
export function formatMessageTime(millis) {
  if (!millis) return '';
  const date = new Date(millis);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** True when both times fall on the same calendar day (local time). */
export function isSameDay(a, b) {
  return startOfDay(a) === startOfDay(b);
}

/**
 * Day separator label: "Today", "Yesterday", "Monday" (this week),
 * "24 Nov" (this year) or "24 Nov 2025".
 */
export function formatDayLabel(millis, now = Date.now()) {
  const date = new Date(millis);
  const daysAgo = Math.round((startOfDay(now) - startOfDay(millis)) / DAY_MS);
  if (daysAgo <= 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo < 7) return LONG_WEEKDAYS[date.getDay()];
  const dayMonth = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === new Date(now).getFullYear()
    ? dayMonth
    : `${dayMonth} ${date.getFullYear()}`;
}

/** Full timestamp for the message actions sheet: "Sat 29 Nov, 14:05". */
export function formatFullTime(millis) {
  if (!millis) return '';
  const date = new Date(millis);
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${
    MONTHS[date.getMonth()]
  } ${date.getFullYear()}, ${formatMessageTime(millis)}`;
}
