import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'com.royalbroker.app',
  appName: 'Royal Broker',
  webDir: 'www',
  android: { allowMixedContent: false },
  server: { androidScheme: 'https', cleartext: false }
};
export default config;
