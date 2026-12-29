import { TimeRange } from '../types';

export interface GenerateSlotsParams {
  openTime: string; // 'HH:MM'
  closeTime: string; // 'HH:MM'
  durationMin: number;
  stepMin?: number;
  bookings: TimeRange[];
  isClosed?: boolean;
  nowTime?: string | null;
}

export function toMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const hours = Number(hStr);
  const minutes = Number(mStr);
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(`Invalid time format: ${hhmm}`);
  }
  return hours * 60 + minutes;
}

export function fromMinutes(totalMin: number): string {
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  const hh = hours < 10 ? `0${hours}` : `${hours}`;
  const mm = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${hh}:${mm}`;
}

export function generateSlots(params: GenerateSlotsParams): string[] {
  const {
    openTime,
    closeTime,
    durationMin,
    stepMin = 30,
    bookings,
    isClosed = false,
    nowTime = null,
  } = params;

  if (isClosed || durationMin <= 0 || stepMin <= 0) {
    return [];
  }

  const openMin = toMinutes(openTime);
  const closeMin = toMinutes(closeTime);
  const nowMin = nowTime ? toMinutes(nowTime) : null;

  const busyRanges = bookings.map((b) => ({
    start: toMinutes(b.start),
    end: toMinutes(b.end),
  }));

  const slots: string[] = [];

  for (let start = openMin; start + durationMin <= closeMin; start += stepMin) {
    if (nowMin !== null && start < nowMin) {
      continue;
    }

    const end = start + durationMin;
    const overlaps = busyRanges.some((b) => start < b.end && end > b.start);

    if (!overlaps) {
      slots.push(fromMinutes(start));
    }
  }

  return slots.sort();
}
