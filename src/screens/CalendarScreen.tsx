import { useState } from 'react';
import { Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Button, Page, theme } from '../ui';

export function CalendarScreen({ dates, autoSave, onChange, onBack }: {
  dates: string[];
  autoSave: boolean;
  onChange: (dates: string[]) => Promise<void>;
  onBack: () => void;
}) {
  const [picking, setPicking] = useState(false);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  async function updateDates(next: string[], feedback: string) {
    setSaving(true);
    try {
      await onChange(next);
      setMessage(autoSave ? feedback : 'Updated. Tap Save on the main screen after setting up your QR code.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save skipped dates.');
    } finally {
      setSaving(false);
    }
  }

  function addDate(date: Date) {
    setPicking(false);
    if (date.getMonth() === 11 && date.getDate() === 31) {
      setMessage('December 31 night is already skipped automatically.');
      return;
    }

    const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part) => String(part).padStart(2, '0')).join('-');
    if (dates.includes(day)) {
      setMessage('This date is already on the list.');
      return;
    }
    void updateDates([...dates, day].sort(), `Saved. Skipped ${day} (morning alarm & evening bedtime).`);
  }

  return (
    <Page>
      <Text accessibilityRole="header" style={theme.title}>SKIP DATES</Text>
      <Text style={theme.text}>Choose a date to skip that day's morning alarm(s) and evening bedtime.</Text>
      <Text style={theme.text}>December 31 night (and January 1 morning alarm) is skipped automatically every year.</Text>
      <Button label="ADD DATE" disabled={saving} onPress={() => { setMessage(''); setPicking(true); }} />
      {picking && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display="calendar"
          onValueChange={(_event, date) => addDate(date)}
          onDismiss={() => setPicking(false)}
        />
      )}
      {message !== '' && <Text accessibilityLiveRegion="polite" style={theme.text}>{message}</Text>}
      {dates.map((date) => (
        <View key={date} style={theme.row}>
          <Text style={theme.mono}>{date}</Text>
          <Button
            label={`REMOVE ${date}`}
            disabled={saving}
            onPress={() => void updateDates(dates.filter((day) => day !== date), `Removed ${date}.`)}
          />
        </View>
      ))}
      <Text style={theme.text}>
        {autoSave ? 'Changes are saved automatically.' : 'Tap Save on the main screen to apply your changes.'}
      </Text>
      <Button label="BACK" onPress={onBack} />
    </Page>
  );
}
