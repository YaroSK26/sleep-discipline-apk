import { useEffect, useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { BackHandler, Linking, StyleSheet, Text, View } from 'react-native';
import { EmergencyCodeScreen } from './EmergencyCodeScreen';
import { Button, Page, Spacer, theme } from '../ui';
import { sleep } from '../utils/storage';

export function QrScanner({ onScan, onBack, onEmergencyCode }: {
  onScan: (data: string) => Promise<boolean>;
  onBack: () => void;
  onEmergencyCode?: () => void;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [message, setMessage] = useState('');
  const reading = useRef(false);

  return (
    <Page>
      <Text accessibilityRole="header" style={theme.title}>SCAN WAKE QR CODE</Text>
      {permission?.granted ? (
        <>
          <View style={styles.camera}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={false}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onMountError={() => setMessage('Could not open the camera.')}
              onBarcodeScanned={async ({ data }) => {
                if (reading.current) return;
                reading.current = true;
                try {
                  if (await onScan(data)) return;
                  setMessage('This QR code does not match your wake code.');
                } catch {
                  setMessage('Could not verify the QR code.');
                }
                reading.current = false;
              }}
            />
          </View>
        </>
      ) : (
        <Button
          label={permission?.canAskAgain === false ? 'OPEN APP SETTINGS' : 'ALLOW CAMERA'}
          onPress={() => {
            const action = permission?.canAskAgain === false ? Linking.openSettings() : requestPermission();
            void action.catch(() => setMessage('Could not request camera access.'));
          }}
        />
      )}
      {onEmergencyCode && <Button label="USE EMERGENCY CODE" onPress={onEmergencyCode} />}
      <Button label="BACK" onPress={onBack} />
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
    </Page>
  );
}

export function AlarmScreen({ alarmVolume, minAlarmVolume, onDismiss }: {
  alarmVolume: number;
  minAlarmVolume: number;
  onDismiss: () => void;
}) {
  const [screen, setScreen] = useState<'alarm' | 'scanner' | 'code'>('alarm');
  const [volume, setVolume] = useState(alarmVolume);
  const backToAlarm = () => setScreen('alarm');
  const openCode = () => setScreen('code');

  useEffect(() => {
    setVolume(alarmVolume);
  }, [alarmVolume]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setScreen('alarm');
      return true;
    });
    return () => subscription.remove();
  }, []);

  async function changeVolume(direction: number) {
    try {
      const next = await sleep.adjustAlarmVolume(direction);
      setVolume(next);
    } catch {
      // Keep current displayed volume if adjustment fails.
    }
  }

  if (screen === 'code') {
    return <EmergencyCodeScreen forAlarm onBack={backToAlarm} onSuccess={onDismiss} />;
  }
  if (screen === 'scanner') {
    return (
      <QrScanner
        onBack={backToAlarm}
        onEmergencyCode={openCode}
        onScan={async (data) => {
          const dismissed = await sleep.dismissAlarm(data);
          if (dismissed) onDismiss();
          return dismissed;
        }}
      />
    );
  }

  return (
    <Page>
      <Text accessibilityRole="header" style={theme.title}>ALARM RINGING</Text>
      <View style={theme.row}>
        <Button label="−" disabled={volume <= minAlarmVolume} onPress={() => void changeVolume(-1)} />
        <Text style={theme.mono}>VOLUME {volume}%</Text>
        <Button label="+" disabled={volume >= 100} onPress={() => void changeVolume(1)} />
      </View>
      <Spacer />
      <Button label="SCAN QR CODE" onPress={() => setScreen('scanner')} />
      <Button label="USE EMERGENCY CODE" onPress={openCode} />
    </Page>
  );
}

const styles = StyleSheet.create({ camera: { height: 320, borderWidth: 1, borderColor: '#fff' } });
