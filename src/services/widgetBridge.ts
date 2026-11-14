import { Capacitor, registerPlugin } from '@capacitor/core';

interface WidgetBridgePlugin {
  update(data: {
    prayerName?: string;
    prayerArabic?: string;
    prayerAt?: number;
    ayahArabic?: string;
    ayahTranslation?: string;
    ayahRef?: string;
  }): Promise<void>;
}

const WidgetBridge = registerPlugin<WidgetBridgePlugin>('WidgetBridge');

/** Push data to the Android home-screen widgets. No-op on the web / iOS. */
export function updateWidgets(data: Parameters<WidgetBridgePlugin['update']>[0]) {
  if (Capacitor.getPlatform() !== 'android') return;
  WidgetBridge.update(data).catch(() => {
    /* widgets are best-effort */
  });
}
