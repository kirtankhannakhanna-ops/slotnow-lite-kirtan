export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';

export interface Service {
  id: string;
  name: string;
  price: number;
  durationMin: number;
}

export interface DayHours {
  weekday: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  isClosed: boolean;
  openTime: string; // 'HH:MM'
  closeTime: string; // 'HH:MM'
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  price: number;
  date: string; // 'YYYY-MM-DD' (local)
  startTime: string; // 'HH:MM'
  endTime: string; // 'HH:MM'
  customerName: string;
  phone: string;
  note?: string;
  status: BookingStatus;
  createdAt: string; // ISO string
}

export interface TimeRange {
  start: string; // 'HH:MM'
  end: string; // 'HH:MM'
}
