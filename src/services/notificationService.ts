// Browser Notification Service - works when converted to native app

export interface NotificationSchedule {
  morningAzkar: boolean;
  eveningAzkar: boolean;
  quranReminder: boolean;
  morningTime: string; // HH:mm format
  eveningTime: string;
  quranTime: string;
}

const DEFAULT_SCHEDULE: NotificationSchedule = {
  morningAzkar: true,
  eveningAzkar: true,
  quranReminder: true,
  morningTime: '06:00',
  eveningTime: '18:00',
  quranTime: '20:00',
};

export const getNotificationSchedule = (): NotificationSchedule => {
  const saved = localStorage.getItem('notification-schedule');
  return saved ? JSON.parse(saved) : DEFAULT_SCHEDULE;
};

export const saveNotificationSchedule = (schedule: NotificationSchedule) => {
  localStorage.setItem('notification-schedule', JSON.stringify(schedule));
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

export const showNotification = (title: string, body: string, icon?: string) => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: icon || '/favicon.ico',
      tag: title.toLowerCase().replace(/\s/g, '-'),
    });
  }
};

// Check and trigger notifications based on current time
export const checkScheduledNotifications = (schedule: NotificationSchedule) => {
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  const lastNotified = localStorage.getItem('last-notification-date');
  const today = now.toDateString();
  
  // Reset notification tracking for new day
  if (lastNotified !== today) {
    localStorage.removeItem('notified-morning');
    localStorage.removeItem('notified-evening');
    localStorage.removeItem('notified-quran');
    localStorage.setItem('last-notification-date', today);
  }

  // Morning Azkar notification
  if (schedule.morningAzkar && currentTime === schedule.morningTime && !localStorage.getItem('notified-morning')) {
    showNotification(
      '☀️ Morning Azkar Time',
      'Start your day with morning remembrance of Allah',
    );
    localStorage.setItem('notified-morning', 'true');
  }

  // Evening Azkar notification
  if (schedule.eveningAzkar && currentTime === schedule.eveningTime && !localStorage.getItem('notified-evening')) {
    showNotification(
      '🌙 Evening Azkar Time',
      'End your day with evening remembrance of Allah',
    );
    localStorage.setItem('notified-evening', 'true');
  }

  // Quran reminder
  if (schedule.quranReminder && currentTime === schedule.quranTime && !localStorage.getItem('notified-quran')) {
    showNotification(
      '📖 Quran Reading Time',
      'Take a moment to read and reflect on the Holy Quran',
    );
    localStorage.setItem('notified-quran', 'true');
  }
};

// Start notification scheduler
let notificationInterval: number | null = null;

export const startNotificationScheduler = () => {
  if (notificationInterval) return;
  
  const schedule = getNotificationSchedule();
  
  // Check immediately
  checkScheduledNotifications(schedule);
  
  // Check every minute
  notificationInterval = window.setInterval(() => {
    const currentSchedule = getNotificationSchedule();
    checkScheduledNotifications(currentSchedule);
  }, 60000);
};

export const stopNotificationScheduler = () => {
  if (notificationInterval) {
    clearInterval(notificationInterval);
    notificationInterval = null;
  }
};
