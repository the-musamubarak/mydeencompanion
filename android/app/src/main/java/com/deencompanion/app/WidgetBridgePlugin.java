package com.deencompanion.app;

import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Lets the web app push next-prayer and ayah-of-the-day data to the home-screen widgets. */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        SharedPreferences.Editor e = WidgetData.prefs(getContext()).edit();
        JSObject d = call.getData();
        if (d.has("prayerName")) e.putString("prayerName", d.optString("prayerName"));
        if (d.has("prayerArabic")) e.putString("prayerArabic", d.optString("prayerArabic"));
        if (d.has("prayerAt")) e.putLong("prayerAt", d.optLong("prayerAt", 0));
        if (d.has("ayahArabic")) e.putString("ayahArabic", d.optString("ayahArabic"));
        if (d.has("ayahTranslation")) e.putString("ayahTranslation", d.optString("ayahTranslation"));
        if (d.has("ayahRef")) e.putString("ayahRef", d.optString("ayahRef"));
        e.apply();
        WidgetData.refreshAll(getContext());
        call.resolve();
    }
}
