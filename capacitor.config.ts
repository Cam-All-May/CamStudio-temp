import type { CapacitorConfig } from '@capacitor/cli';

// The Android app wraps the same Vite build that Cloudflare serves (dist/).
// appId is permanent once an APK is installed or published: changing it later
// installs a second, separate app and strands local recordings in the old one.
const config: CapacitorConfig = {
  appId: 'com.camleinad.camstudio',
  appName: 'CAM Studio',
  webDir: 'dist',
  backgroundColor: '#101216',
  server: { androidScheme: 'https' },
  android: { allowMixedContent: false },
};

export default config;
