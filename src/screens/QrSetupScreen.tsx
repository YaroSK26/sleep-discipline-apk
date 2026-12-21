import { useState } from 'react';
import QRCode from 'react-native-qrcode-svg';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { QrScanner } from './AlarmScreen';
import { Button, Page, theme } from '../ui';
import { generateQrToken, sleep } from '../utils/storage';

export function QrSetupScreen({ token, onUpdate, onBack }: {
  token: string | null;
  onUpdate: () => void;
  onBack: () => void;
}) {
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState('');

  async function generate() {
    try {
      await sleep.saveToken(generateQrToken());
      onUpdate();
      setMessage('');
    } catch {
      setMessage('Could not save the QR code.');
    }
  }

  if (scanning) {
    return <QrScanner onBack={() => setScanning(false)} onScan={async (data) => {
      if (data !== token) return false;
      setScanning(false);
      setMessage('Wake QR code verified.');
      return true;
    }} />;
  }

  return (
    <Page>
      <Text accessibilityRole="header" style={theme.title}>WAKE QR CODE</Text>
      {token && (
        <>
          <View style={styles.card}>
            <QRCode value={token} size={208} color="#000" backgroundColor="#fff" />
          </View>
          <Text style={theme.text}>Take a screenshot and print it or display it on another device. Put the code where you want to get up.</Text>
        </>
      )}
      <Button label={token ? 'REGENERATE' : 'GENERATE'} onPress={() => {
        if (!token) {
          void generate();
          return;
        }
        Alert.alert('Replace the wake QR code?', 'Print or display the new code before the next alarm.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Replace', style: 'destructive', onPress: () => void generate() },
        ]);
      }} />
      {token && <Button label="TEST SCANNING" onPress={() => setScanning(true)} />}
      <Button label="BACK" onPress={onBack} />
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
    </Page>
  );
}

const styles = StyleSheet.create({ card: { alignSelf: 'center', backgroundColor: '#fff', padding: 28 } });
