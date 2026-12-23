import { useCallback, useEffect, useState } from 'react';
import { Text, TextInput } from 'react-native';
import { Button, Page, Spacer, theme } from '../ui';
import { sleep } from '../utils/storage';

export function EmergencyCodeScreen({ onSuccess, onBack, forAlarm = false }: {
  onSuccess: () => void;
  onBack?: () => void;
  forAlarm?: boolean;
}) {
  const [code, setCode] = useState('');
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(forAlarm);

  const requestCode = useCallback(async () => {
    setBusy(true);
    setMessage('');
    try {
      setCode(await (forAlarm ? sleep.startAlarmChallenge() : sleep.startChallenge()));
    } catch {
      setMessage('Could not create an emergency code.');
    } finally {
      setBusy(false);
    }
  }, [forAlarm]);

  useEffect(() => {
    if (forAlarm) void requestCode();
  }, [forAlarm, requestCode]);

  async function submit() {
    setBusy(true);
    try {
      const accepted = await (forAlarm ? sleep.dismissAlarmWithCode(typed) : sleep.emergencyUnlock(typed));
      if (accepted) {
        onSuccess();
      } else {
        setCode('');
        setTyped('');
        setMessage('Request a new emergency code and try again.');
      }
    } catch {
      setMessage(forAlarm ? 'Could not stop the alarm.' : 'Could not unlock.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page avoidKeyboard>
      <Text accessibilityRole="header" style={theme.title}>
        {forAlarm ? 'EMERGENCY CODE' : 'LOCKED (BEDTIME)'}
      </Text>
      {code ? (
        <>
          <Text style={theme.text}>
            {forAlarm ? 'Type each character to stop the alarm.' : 'Type each character for a five-minute unlock.'}
          </Text>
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
          <Button
            label={forAlarm ? 'STOP ALARM' : 'UNLOCK FOR 5 MIN'}
            disabled={busy || typed !== code}
            onPress={() => void submit()}
          />
        </>
      ) : (
        <>
          <Spacer />
          <Button
            label={forAlarm ? 'GET EMERGENCY CODE' : 'EMERGENCY UNLOCK'}
            disabled={busy}
            onPress={() => void requestCode()}
          />
        </>
      )}
      {onBack && <Button label="BACK" onPress={onBack} />}
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
    </Page>
  );
}
