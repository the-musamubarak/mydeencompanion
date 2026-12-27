// Keeps the adhan audible when the phone is on silent.
// Recent Android plays an alarm channel as an ordinary, silenceable sound unless the notification is also marked as an
// alarm, and @capacitor/local-notifications has no way to do that. This adds it to the installed plugin.
// Runs by itself after `npm install` and before `npx cap sync`; running it again changes nothing.
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL(
  '../node_modules/@capacitor/local-notifications/android/src/main/kotlin/com/capacitorjs/plugins/localnotifications/LocalNotificationManager.kt',
  import.meta.url
);
const after = '        mBuilder.setOnlyAlertOnce(true)\n';
const code = `        // My Deen Companion (scripts/patch-notifications.mjs): a notification on an alarm channel is an alarm
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = context.getSystemService(android.app.NotificationManager::class.java).getNotificationChannel(channelId)
            if (channel?.audioAttributes?.usage == AudioAttributes.USAGE_ALARM) mBuilder.setCategory(Notification.CATEGORY_ALARM)
        }
`;

const source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
if (!source.includes('setCategory(Notification.CATEGORY_ALARM)')) {
  if (source.split(after).length !== 2) {
    console.error('patch-notifications: the notifications plugin has changed. Update scripts/patch-notifications.mjs, or the adhan will not play on silent.');
    process.exit(1);
  }
  writeFileSync(file, source.replace(after, after + code));
  console.log('patch-notifications: the adhan can play on silent');
}
