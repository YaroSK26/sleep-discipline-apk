import { useRef, useState } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Button, Page, Spacer, theme } from '../ui';
import { sleep } from '../utils/storage';

export function QrScanner({ onScan, onBack }: { onScan: (data: string) => Promise<boolean>; onBack: () => void }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [message, setMessage] = useState('');
  const [torchEnabled, setTorchEnabled] = useState(false);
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
              enableTorch={torchEnabled}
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
          <Button
            label={torchEnabled ? 'TURN OFF LIGHT' : 'TURN ON LIGHT'}
            onPress={() => setTorchEnabled((enabled) => !enabled)}
          />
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
      <Button label="BACK" onPress={onBack} />
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
    </Page>
  );
}

export function AlarmScreen({ onDismiss }: { onDismiss: () => void }) {
  const [scanning, setScanning] = useState(false);
  if (scanning) {
    return (
      <QrScanner
        onBack={() => setScanning(false)}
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
      <Spacer />
      <Button label="SCAN QR CODE" onPress={() => setScanning(true)} />
    </Page>
  );
}

const styles = StyleSheet.create({ camera: { height: 320, borderWidth: 1, borderColor: '#fff' } });
