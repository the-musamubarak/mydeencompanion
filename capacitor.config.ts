import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.deencompanion.app',
  appName: 'My Deen Companion',
  webDir: 'dist',
  // For production: no server block = app uses bundled assets from dist/
  // For development hot-reload, uncomment:
  // server: {
  //   url: 'https://4b2c8a02-7ad5-4bb5-b6e7-494056179d1a.lovableproject.com?forceHideBadge=true',
  //   cleartext: true
  // },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon',
      iconColor: '#047857',
    },
  },
  ios: {
    contentInset: 'automatic'
  },
  android: {
    backgroundColor: '#0D5C4D'
  }
};

export default config;
