import AsyncStorage from '@react-native-async-storage/async-storage';
import { Booking, DayHours } from '../types';
import { DEFAULT_WORKING_HOURS } from '../config';

const BOOKINGS_KEY = '@slotnow_lite_bookings_v1';
const HOURS_KEY = '@slotnow_lite_hours_v1';

export async function loadBookings(): Promise<Booking[]> {
  try {
    const raw = await AsyncStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Booking =>
        item &&
        typeof item.id === 'string' &&
        typeof item.date === 'string' &&
        typeof item.startTime === 'string' &&
        typeof item.endTime === 'string' &&
        typeof item.status === 'string'
    );
  } catch {
    return [];
  }
}

export async function saveBookings(bookings: Booking[]): Promise<void> {
  try {
    await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // Keep UI resilient if storage write fails
  }
}

export async function loadWorkingHours(): Promise<DayHours[]> {
  try {
    const raw = await AsyncStorage.getItem(HOURS_KEY);
    if (!raw) return DEFAULT_WORKING_HOURS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== 7) return DEFAULT_WORKING_HOURS;
    return parsed;
  } catch {
    return DEFAULT_WORKING_HOURS;
  }
}

export async function saveWorkingHours(hours: DayHours[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HOURS_KEY, JSON.stringify(hours));
  } catch {
    // Keep UI resilient if storage write fails
  }
}
