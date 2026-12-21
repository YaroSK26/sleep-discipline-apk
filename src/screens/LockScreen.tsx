import { useState } from 'react';
import { Text, TextInput } from 'react-native';
import { Button, Page, Spacer, theme } from '../ui';
import { sleep } from '../utils/storage';

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState('');
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function unlock() {
    setBusy(true);
    try {
      if (await sleep.emergencyUnlock(typed)) onUnlock();
      else setMessage('Request a new emergency code and try again.');
    } catch {
      setMessage('Could not unlock.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page avoidKeyboard>
      <Text accessibilityRole="header" style={theme.title}>LOCKED (BEDTIME)</Text>
      {code ? (
        <>
          <Text style={theme.text}>Type each character for a five-minute unlock.</Text>
          <Text selectable={false} style={theme.mono}>{code}</Text>
          <TextInput
            accessibilityLabel="Emergency code"
            style={theme.input}
            cursorColor="#fff"
            selectionColor="#fff"
            autoCapitalize="none"
            autoCorrect={false}
            contextMenuHidden
            selectTextOnFocus={false}
            importantForAutofill="no"
            maxLength={code.length}
            value={typed}
            onChangeText={(value) => {
              if (!value.startsWith(typed) || value.length !== typed.length + 1) {
                if (typed.startsWith(value)) setTyped(value);
                else setMessage('Enter one character at a time.');
                return;
              }
              setTyped(value);
              setMessage(code.startsWith(value) ? '' : 'Character mismatch. Delete the error and keep typing.');
            }}
          />
          <Text style={theme.text}>{typed.length} / {code.length}</Text>
          <Button label="UNLOCK FOR 5 MIN" disabled={busy || typed !== code} onPress={() => void unlock()} />
        </>
      ) : (
        <>
          <Spacer />
          <Button label="EMERGENCY UNLOCK" onPress={() => {
            void sleep.startChallenge().then(setCode).catch(() => setMessage('Could not create an emergency code.'));
          }} />
        </>
      )}
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
    </Page>
  );
}
