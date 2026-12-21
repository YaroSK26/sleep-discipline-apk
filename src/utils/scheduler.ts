export interface Schedule {
  bedtime: string;
  wakeTime: string;
  secondaryOffset: number;
  challengeLength: number;
  skippedDates: string[];
}

export const DEFAULT_SCHEDULE: Schedule = {
  bedtime: '22:00',
  wakeTime: '06:30',
  secondaryOffset: 0,
  challengeLength: 80,
  skippedDates: [],
};

export function timeInMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function validateSchedule(schedule: Schedule): string | null {
  const duration = (timeInMinutes(schedule.wakeTime) - timeInMinutes(schedule.bedtime) + 1440) % 1440;
  if (duration === 0) return 'Choose different bedtime and wake-up times.';
  if (duration + schedule.secondaryOffset <= 0 || duration + schedule.secondaryOffset >= 1440) {
    return 'Choose a secondary alarm between bedtime and the following bedtime.';
  }
  if (!Number.isInteger(schedule.challengeLength) || schedule.challengeLength < 50 || schedule.challengeLength > 100) {
    return 'Choose an emergency code length from 50 to 100.';
  }
  return null;
}
