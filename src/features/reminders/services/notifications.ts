import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, SchedulableTriggerInputTypes } from 'expo-notifications';

import type { ReminderDraft } from '../data/remindersRepository';

const REMINDER_CHANNEL = 'mylife-reminders';

function firstRecurringDate(rule: Exclude<ReminderDraft['repeat_rule'], 'once' | null>, source: Date) {
  const now = new Date();
  const next = new Date(now);
  next.setSeconds(0, 0);
  next.setHours(source.getHours(), source.getMinutes(), 0, 0);
  if (rule === 'daily') {
    if (next <= now) next.setDate(next.getDate() + 1);
    return next;
  }
  if (rule === 'weekly') {
    const weekday = source.getDay();
    next.setDate(next.getDate() + ((weekday - next.getDay() + 7) % 7));
    if (next <= now) next.setDate(next.getDate() + 7);
    return next;
  }
  const day = source.getDate();
  next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
  if (next <= now) {
    next.setMonth(next.getMonth() + 1, 1);
    next.setDate(Math.min(day, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
  }
  return next;
}

async function ensurePermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, {
      name: 'MyLife reminders',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 200, 250],
      lightColor: '#4F46E5',
    });
  }
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleReminderNotification(draft: ReminderDraft) {
  const allowed = await ensurePermission();
  if (!allowed) return null;

  const date = new Date(draft.due_at);
  if (date.getTime() <= Date.now()) throw new Error('Choose a reminder time in the future.');
  if (draft.repeat_rule && draft.repeat_rule !== 'once') {
    if (draft.repeat_rule === 'monthly' && date.getDate() > 28) {
      throw new Error('Choose a day from 1 to 28 for a monthly reminder so it can repeat every month.');
    }
    const firstDate = firstRecurringDate(draft.repeat_rule, date);
    if (firstDate.getTime() !== date.getTime()) {
      throw new Error('Repeating notifications begin at the next matching day and time. Choose that first occurrence or use “Does not repeat.”');
    }
  }
  const channel = Platform.OS === 'android' ? { channelId: REMINDER_CHANNEL } : {};
  let trigger: Notifications.NotificationTriggerInput;
  switch (draft.repeat_rule) {
    case 'daily':
      trigger = { type: SchedulableTriggerInputTypes.DAILY, hour: date.getHours(), minute: date.getMinutes(), ...channel };
      break;
    case 'weekly':
      trigger = { type: SchedulableTriggerInputTypes.WEEKLY, weekday: date.getDay() + 1, hour: date.getHours(), minute: date.getMinutes(), ...channel };
      break;
    case 'monthly':
      trigger = { type: SchedulableTriggerInputTypes.MONTHLY, day: date.getDate(), hour: date.getHours(), minute: date.getMinutes(), ...channel };
      break;
    default:
      trigger = { type: SchedulableTriggerInputTypes.DATE, date, ...channel };
  }

  return Notifications.scheduleNotificationAsync({
    content: { title: draft.title.trim(), body: draft.notes.trim() || 'You have a reminder.', data: { screen: 'reminders' } },
    trigger,
  });
}

export async function cancelReminderNotification(identifier: string | null) {
  if (identifier) await Notifications.cancelScheduledNotificationAsync(identifier);
}
