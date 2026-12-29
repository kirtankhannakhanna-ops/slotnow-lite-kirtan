import { DayHours, Service } from './types';

export const BUSINESS_NAME = 'Shamma Men\'s Grooming & Studio';
export const CURRENCY = 'PKR';

export const SERVICES: Service[] = [
  { id: 'svc-1', name: 'Express Haircut', price: 800, durationMin: 15 },
  { id: 'svc-2', name: 'Beard Trim & Styling', price: 1000, durationMin: 30 },
  { id: 'svc-3', name: 'Classic Facials & Scrub', price: 2200, durationMin: 45 },
  { id: 'svc-4', name: 'Hair Spa & Steam', price: 3200, durationMin: 60 },
  { id: 'svc-5', name: 'Groom Complete Package', price: 5000, durationMin: 90 },
];

export const DEFAULT_WORKING_HOURS: DayHours[] = [
  { weekday: 0, isClosed: true, openTime: '10:00', closeTime: '18:00' },
  { weekday: 1, isClosed: false, openTime: '10:00', closeTime: '18:00' },
  { weekday: 2, isClosed: false, openTime: '10:00', closeTime: '18:00' },
  { weekday: 3, isClosed: false, openTime: '10:00', closeTime: '18:00' },
  { weekday: 4, isClosed: false, openTime: '10:00', closeTime: '18:00' },
  { weekday: 5, isClosed: false, openTime: '10:00', closeTime: '18:00' },
  { weekday: 6, isClosed: false, openTime: '10:00', closeTime: '18:00' },
];
