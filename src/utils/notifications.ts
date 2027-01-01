import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { ONE_DAY_MS, Plant } from '../types/plant';

// Configure how notifications appear when the app is open
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    const existing = await Notifications.getPermissionsAsync();
    if (existing.granted) {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  } catch (error) {
    console.error('Failed to request notification permission:', error);
    return false;
  }
}

export async function schedulePlantReminder(plant: Plant): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await cancelPlantReminder(plant.id);

    const nextWateringMs = plant.lastWatered + plant.everyDays * ONE_DAY_MS;
    const remainingSeconds = Math.ceil((nextWateringMs - Date.now()) / 1000);
    const seconds = Math.max(60, remainingSeconds);

    await Notifications.scheduleNotificationAsync({
      identifier: `water-${plant.id}`,
      content: {
        title: `Time to water ${plant.name}`,
        body: `Your plant in ${plant.place} needs water today.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
      },
    });
  } catch (error) {
    console.error('Failed to schedule watering reminder:', error);
  }
}

export async function cancelPlantReminder(plantId: string): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(`water-${plantId}`);
  } catch (error) {
    console.error('Failed to cancel watering reminder:', error);
  }
}

export async function cancelAllReminders(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to cancel all reminders:', error);
  }
}

export async function sendTestReminder(plantName?: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  const granted = await requestNotificationPermission();
  if (!granted) {
    return false;
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Plant Diary reminder',
        body: plantName
          ? `Don't forget to check ${plantName} today!`
          : 'Your watering reminders are working.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
      },
    });
    return true;
  } catch (error) {
    console.error('Failed to send test reminder:', error);
    return false;
  }
}
