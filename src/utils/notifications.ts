export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
};

export const scheduleNotification = (type: 'morning' | 'night') => {
  const now = new Date();
  const scheduledTime = new Date();

  if (type === 'morning') {
    scheduledTime.setHours(9, 0, 0, 0);
  } else {
    scheduledTime.setHours(20, 0, 0, 0);
  }

  // If the scheduled time has passed for today, schedule for tomorrow
  if (now > scheduledTime) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }

  const timeUntilNotification = scheduledTime.getTime() - now.getTime();

  setTimeout(() => {
    if (Notification.permission === 'granted') {
      new Notification('Tiffin Reminder', {
        body: `Time to record your ${type} tiffin!`,
        icon: '/vite.svg', // You can replace this with your own icon
      });
    }
    // Schedule the next notification for tomorrow
    scheduleNotification(type);
  }, timeUntilNotification);
};

export const setupReminders = async (
  morningEnabled: boolean,
  nightEnabled: boolean
) => {
  const hasPermission = await requestNotificationPermission();
  if (!hasPermission) return;

  if (morningEnabled) {
    scheduleNotification('morning');
  }
  if (nightEnabled) {
    scheduleNotification('night');
  }

  // Save preferences
  localStorage.setItem(
    'reminderPreferences',
    JSON.stringify({ morning: morningEnabled, night: nightEnabled })
  );
};