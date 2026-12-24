import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Button, Page, theme } from '../ui';
import { timeInMinutes, validateSchedule, type Schedule } from '../utils/scheduler';
import { sleep } from '../utils/storage';

type TimeField = 'bedtime' | 'wakeTime';

export function HomeScreen({
  draft, onChange, enabled, exactAlarms, hasQr, goodMorning, onToggleEnabled, onQr, onPermissions, onCalendar,
}: {
  draft: Schedule;
  onChange: (draft: Schedule) => void;
  enabled: boolean;
  exactAlarms: boolean;
  hasQr: boolean;
  goodMorning: boolean;
  onToggleEnabled: (enabled: boolean) => Promise<void>;
  onQr: () => void;
  onPermissions: () => void;
  onCalendar: () => void;
}) {
  const [picker, setPicker] = useState<TimeField | null>(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const offset = draft.secondaryOffset;

  async function toggleEnabled() {
    setToggling(true);
    try {
      await onToggleEnabled(!enabled);
      setMessage(!enabled ? 'Schedule enabled.' : 'Schedule disabled.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not update schedule state.');
    } finally {
      setToggling(false);
    }
  }

  async function save() {
    const problem = validateSchedule(draft);
    if (problem || !hasQr) {
      setMessage(problem ?? 'Generate a QR code before saving.');
      return;
    }

    setSaving(true);
    try {
      await sleep.saveSchedule(draft);
      setMessage('Schedule saved.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save your schedule.');
    } finally {
      setSaving(false);
    }
  }

  const selectedTime = new Date();
  if (picker) {
    const minutes = timeInMinutes(draft[picker]);
    selectedTime.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  }

  return (
    <Page>
      <Text accessibilityRole="header" style={theme.title}>SLEEP DISCIPLINE</Text>
      <Text style={theme.mono}>
        {!enabled ? 'SCHEDULE OFF' : goodMorning ? 'AWAKE · GOOD MORNING' : 'AWAKE'}
      </Text>
      <Button
        label={enabled ? 'DISABLE SCHEDULE' : 'ENABLE SCHEDULE'}
        onPress={() => void toggleEnabled()}
        disabled={toggling}
      />
      {!enabled && <Text style={theme.text}>Bedtime lock and wake alarms are paused until enabled.</Text>}
      <View style={theme.row}>
        <Text style={theme.text}>Bedtime</Text>
        <Button label={draft.bedtime} onPress={() => setPicker('bedtime')} />
      </View>
      <View style={theme.row}>
        <Text style={theme.text}>Wake-up</Text>
        <Button label={draft.wakeTime} onPress={() => setPicker('wakeTime')} />
      </View>
      {picker && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          is24Hour
          onValueChange={(_event, date) => {
            const time = [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':');
            onChange({ ...draft, [picker]: time });
            setPicker(null);
          }}
          onDismiss={() => setPicker(null)}
        />
      )}
      <Text style={theme.text}>Secondary alarm</Text>
      <View style={theme.row}>
        <Button label="−1 MIN" disabled={offset <= -5} onPress={() => onChange({ ...draft, secondaryOffset: offset - 1 })} />
        <Text style={theme.mono}>{offset === 0 ? 'OFF' : `${Math.abs(offset)} min ${offset < 0 ? 'before' : 'after'}`}</Text>
        <Button label="+1 MIN" disabled={offset >= 5} onPress={() => onChange({ ...draft, secondaryOffset: offset + 1 })} />
      </View>
      <Text style={theme.text}>Emergency code length (50–100)</Text>
      <TextInput
        accessibilityLabel="Emergency code length"
        style={theme.input}
        keyboardType="number-pad"
        cursorColor="#fff"
        selectionColor="#fff"
        maxLength={3}
        value={draft.challengeLength ? String(draft.challengeLength) : ''}
        onChangeText={(text) => onChange({ ...draft, challengeLength: Number(text.replace(/\D/g, '')) })}
      />
      <Button label="SKIP DATES" onPress={onCalendar} />
      <Button label={hasQr ? 'QR CODE SETUP' : 'SET UP WAKE QR CODE'} onPress={onQr} />
      <Button label="PERMISSIONS" onPress={onPermissions} />
      {!exactAlarms && <Text style={theme.text}>Allow exact alarms in Permissions to activate the schedule.</Text>}
      <Button label="SAVE" onPress={() => void save()} disabled={saving} />
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
    </Page>
  );
}
