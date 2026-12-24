import { useCallback, useEffect, useState } from 'react';
import { AppState, BackHandler, StatusBar, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlarmScreen } from './screens/AlarmScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { HomeScreen } from './screens/HomeScreen';
import { EmergencyCodeScreen } from './screens/EmergencyCodeScreen';
import { PermissionsScreen } from './screens/PermissionsScreen';
import { QrSetupScreen } from './screens/QrSetupScreen';
import { Page, theme } from './ui';
import { DEFAULT_SCHEDULE } from './utils/scheduler';
import { sleep } from './utils/storage';

type Route = 'home' | 'qr' | 'permissions' | 'calendar';

export default function App() {
  const [state, setState] = useState(() => sleep.getState());
  const [draft, setDraft] = useState(() => state.schedule ?? DEFAULT_SCHEDULE);
  const [route, setRoute] = useState<Route>('home');
  const [goodMorning, setGoodMorning] = useState(false);
  const refresh = useCallback(() => setState(sleep.getState()), []);
  const restricted = state.mode === 'locked' || state.mode === 'ringing';

  useEffect(() => {
    const native = sleep.addListener('onStateChanged', refresh);
    const app = AppState.addEventListener('change', (status) => {
      if (status === 'active') void sleep.resume().then(refresh).catch(refresh);
    });
    refresh();
    void sleep.resume().then(refresh).catch(refresh);
    return () => {
      native.remove();
      app.remove();
    };
  }, [refresh]);

  useEffect(() => {
    void sleep.setSecureScreen().catch(() => undefined);
    if (restricted) {
      setRoute('home');
      setGoodMorning(false);
    }
    if (state.mode === 'ringing') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (restricted) return true;
      if (route === 'home') return false;
      setRoute('home');
      return true;
    });
    return () => back.remove();
  }, [restricted, state.mode, route]);

  let screen;
  if (state.mode === 'ringing') {
    screen = (
      <AlarmScreen
        alarmVolume={state.alarmVolume}
        minAlarmVolume={state.minAlarmVolume}
        onDismiss={() => { setGoodMorning(true); refresh(); }}
      />
    );
  } else if (state.mode === 'locked') {
    screen = <EmergencyCodeScreen onSuccess={refresh} />;
  } else if (state.mode === 'paused') {
    screen = (
      <Page>
        <Text accessibilityRole="header" style={theme.title}>TEMPORARILY UNLOCKED</Text>
        <Text style={theme.text}>Bedtime lock returns five minutes after unlocking.</Text>
      </Page>
    );
  } else if (route === 'permissions') {
    screen = <PermissionsScreen onBack={() => setRoute('home')} />;
  } else if (route === 'qr') {
    screen = <QrSetupScreen token={state.token} onUpdate={refresh} onBack={() => setRoute('home')} />;
  } else if (route === 'calendar') {
    screen = (
      <CalendarScreen
        dates={draft.skippedDates}
        autoSave={Boolean(state.schedule && state.token)}
        onChange={async (skippedDates) => {
          if (state.schedule && state.token) {
            await sleep.saveSkippedDates(skippedDates);
            refresh();
          }
          setDraft((current) => ({ ...current, skippedDates }));
        }}
        onBack={() => setRoute('home')}
      />
    );
  } else {
    screen = (
      <HomeScreen
        draft={draft}
        onChange={setDraft}
        enabled={state.enabled}
        exactAlarms={state.exactAlarms}
        hasQr={Boolean(state.token)}
        goodMorning={goodMorning}
        onToggleEnabled={async (enabled) => {
          await sleep.setEnabled(enabled);
          refresh();
        }}
        onQr={() => setRoute('qr')}
        onPermissions={() => setRoute('permissions')}
        onCalendar={() => setRoute('calendar')}
      />
    );
  }

  return (
    <SafeAreaProvider style={{ backgroundColor: '#000' }}>
      <StatusBar barStyle="light-content" hidden={restricted} />
      {screen}
    </SafeAreaProvider>
  );
}
