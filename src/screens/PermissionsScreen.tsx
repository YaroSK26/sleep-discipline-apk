import { useState } from 'react';
import { PermissionsAndroid, Text } from 'react-native';
import { Button, Page, theme } from '../ui';
import { sleep, type SettingsPage } from '../utils/storage';

export function PermissionsScreen({ onBack }: { onBack: () => void }) {
  const [message, setMessage] = useState('');

  function open(page: SettingsPage) {
    void sleep.openSettings(page).catch(() => setMessage('Open Android Settings and look under Apps → Sleep Discipline.'));
  }

  return (
    <Page>
      <Text accessibilityRole="header" style={theme.title}>HYPEROS PERMISSIONS</Text>
      <Text style={theme.text}>Open the app’s settings. Enable Autostart and Display pop-up windows while running in the background. Set Battery Saver to No restrictions.</Text>
      <Button label="OPEN APP SETTINGS" onPress={() => open('app')} />
      <Text style={theme.text}>Allow Sleep Discipline to display the bedtime screen over other apps.</Text>
      <Button label="DISPLAY OVER OTHER APPS" onPress={() => open('overlay')} />
      <Text style={theme.text}>Allow exact alarms so Android can start bedtime and wake alarms on schedule.</Text>
      <Button label="ALARMS & REMINDERS" onPress={() => open('exact')} />
      <Text style={theme.text}>Allow notifications and full-screen wake alarms. Leave the Wake alarm channel enabled.</Text>
      <Button label="NOTIFICATIONS" onPress={() => {
        void PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)
          .then(() => open('notifications'))
          .catch(() => open('notifications'));
      }} />
      <Button label="FULL-SCREEN ALARMS" onPress={() => open('fullscreen')} />
      <Text style={theme.text}>In Recent Apps, use the padlock option for Sleep Discipline if your HyperOS version offers it.</Text>
      <Button label="BACK" onPress={onBack} />
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
    </Page>
  );
}
