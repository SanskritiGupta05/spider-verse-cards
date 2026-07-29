import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.spiderverse.cards',
  appName: 'Spider-Verse Cards',
  webDir: 'out',
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
  },
  ios: {
    contentInset: 'never',
    preferredContentMode: 'mobile',
    backgroundColor: '#060101',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: '#060101',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#060101',
    },
  },
}

export default config
