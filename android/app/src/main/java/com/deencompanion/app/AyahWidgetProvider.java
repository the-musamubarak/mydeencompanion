package com.deencompanion.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class AyahWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        SharedPreferences p = WidgetData.prefs(context);
        for (int id : ids) {
            RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_ayah);
            String ar = p.getString("ayahArabic", "");
            if (!ar.isEmpty()) {
                v.setTextViewText(R.id.ayah_arabic, ar);
                v.setTextViewText(R.id.ayah_translation, p.getString("ayahTranslation", ""));
                v.setTextViewText(R.id.ayah_ref, p.getString("ayahRef", ""));
            }
            WidgetData.openApp(context, v);
            manager.updateAppWidget(id, v);
        }
    }
}
