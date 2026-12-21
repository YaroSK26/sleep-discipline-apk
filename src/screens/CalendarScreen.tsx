import { useState } from 'react';
import { Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Button, Page, theme } from '../ui';

export function CalendarScreen({ dates, onChange, onBack }: {
  dates: string[];
  onChange: (dates: string[]) => void;
  onBack: () => void;
}) {
  const [picking, setPicking] = useState(false);
  const [message, setMessage] = useState('');

  function addDate(date: Date) {
    setPicking(false);
    if (date.getMonth() === 11 && date.getDate() === 31) {
      setMessage('December 31 is already skipped automatically.');
      return;
    }

    const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map((part) => String(part).padStart(2, '0')).join('-');
    if (dates.includes(day)) {
      setMessage('This date is already on the list.');
      return;
    }
    onChange([...dates, day].sort());
  }

  return (
    <Page>
      <Text accessibilityRole="header" style={theme.title}>SKIP DATES</Text>
      <Text style={theme.text}>Choose the date of the bedtime to skip. Both wake alarms for that night are skipped too.</Text>
      <Text style={theme.text}>December 31 is skipped automatically every year.</Text>
      <Button label="ADD DATE" onPress={() => { setMessage(''); setPicking(true); }} />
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
          <Button label={`REMOVE ${date}`} onPress={() => onChange(dates.filter((day) => day !== date))} />
        </View>
      ))}
      <Text style={theme.text}>Tap Save on the main screen to apply your changes.</Text>
      <Button label="BACK" onPress={onBack} />
    </Page>
  );
}
