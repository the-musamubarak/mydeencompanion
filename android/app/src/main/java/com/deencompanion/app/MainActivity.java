package com.deencompanion.app;

import android.os.Bundle;
import android.util.TypedValue;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {
    // The in-app splash holds for about this long after the page loads (SplashScreen.tsx)
    private static final long SPLASH_MS = 2000;
    private boolean launched = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetBridgePlugin.class);
        registerPlugin(AdhanSoundPlugin.class);
        registerPlugin(CompassPlugin.class);
        bridgeBuilder.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView webView) {
                if (launched) return;
                launched = true;
                webView.postDelayed(() -> useRunningTheme(), SPLASH_MS);
            }
        });
        super.onCreate(savedInstanceState);
    }

    /** Swaps the violet launch window for the normal light/dark one once the splash is over. */
    private void useRunningTheme() {
        if (isFinishing() || isDestroyed()) return;
        setTheme(R.style.AppTheme_NoActionBar_Running);
        TypedValue background = new TypedValue();
        if (getTheme().resolveAttribute(android.R.attr.colorBackground, background, true)) {
            getWindow().getDecorView().setBackgroundColor(background.data);
        }
    }
}
