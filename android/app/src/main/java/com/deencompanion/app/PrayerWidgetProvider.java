package com.deencompanion.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class PrayerWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        SharedPreferences p = WidgetData.prefs(context);
        String name = p.getString("prayerName", "");
        long at = p.getLong("prayerAt", 0);
        for (int id : ids) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_prayer);
            if (!name.isEmpty() && at > System.currentTimeMillis()) {
                v.setTextViewText(R.id.prayer_name, name);
                v.setTextViewText(R.id.prayer_time, android.text.format.DateFormat.getTimeFormat(context).format(new java.util.Date(at)));
                v.setTextViewText(R.id.prayer_next_all, p.getString("prayerArabic", ""));
            } else {
                v.setTextViewText(R.id.prayer_name, "Open app");
                v.setTextViewText(R.id.prayer_time, "to refresh prayer times");
                v.setTextViewText(R.id.prayer_next_all, "");
            }
            WidgetData.openApp(context, v);
            manager.updateAppWidget(id, v);
        }
    }
}
