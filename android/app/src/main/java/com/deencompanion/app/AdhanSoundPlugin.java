package com.deencompanion.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * A notification channel whose sound counts as an alarm. Android plays alarms at the alarm volume, so the adhan is
 * heard when the ringer is on silent or vibrate, and in Do Not Disturb unless the person has blocked alarms there.
 * (The local-notifications plugin can only make channels that follow the ringer.)
 */
@CapacitorPlugin(name = "AdhanSound")
public class AdhanSoundPlugin extends Plugin {
    @PluginMethod
    public void createAlarmChannel(PluginCall call) {
        String id = call.getString("id");
        String name = call.getString("name");
        String sound = call.getString("sound"); // a file in res/raw, without its extension
        if (id == null || name == null || sound == null) {
            call.reject("id, name and sound are required");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(id, name, NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Plays at the alarm volume, even when the phone is on silent");
            channel.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
            channel.enableVibration(true);
            channel.setSound(
                Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + getContext().getPackageName() + "/raw/" + sound),
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
            );
            getContext().getSystemService(NotificationManager.class).createNotificationChannel(channel);
        }
        call.resolve();
    }

    /** The alarm volume from 0 to 1, so the app can say when it is turned all the way down. */
    @PluginMethod
    public void alarmVolume(PluginCall call) {
        AudioManager audio = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        JSObject result = new JSObject();
        result.put("value", (double) audio.getStreamVolume(AudioManager.STREAM_ALARM) / audio.getStreamMaxVolume(AudioManager.STREAM_ALARM));
        call.resolve(result);
    }
}
