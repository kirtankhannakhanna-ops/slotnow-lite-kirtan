import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Booking, BookingStatus, DayHours, Service } from '../types';
import { DEFAULT_WORKING_HOURS } from '../config';
import { loadBookings, loadWorkingHours, saveBookings, saveWorkingHours } from '../storage/bookingStorage';
import { toMinutes } from '../utils/slots';

interface CreateBookingInput {
  service: Service;
  date: string;
  startTime: string;
  endTime: string;
  customerName: string;
  phone: string;
  note?: string;
}

interface BookingsContextValue {
  bookings: Booking[];
  workingHours: DayHours[];
  isLoading: boolean;
  createBooking: (input: CreateBookingInput) => Promise<{ ok: boolean; error?: string }>;
  cancelBooking: (id: string) => Promise<void>;
  completeBooking: (id: string) => Promise<void>;
  rescheduleBooking: (
    id: string,
    date: string,
    startTime: string,
    endTime: string
  ) => Promise<{ ok: boolean; error?: string }>;
  updateDayHours: (updated: DayHours) => Promise<void>;
}

const BookingsContext = createContext<BookingsContextValue | undefined>(undefined);

function hasOverlap(
  bookings: Booking[],
  date: string,
  startTime: string,
  endTime: string,
  ignoreBookingId?: string
): boolean {
  const newStart = toMinutes(startTime);
  const newEnd = toMinutes(endTime);

  return bookings.some((b) => {
    if (b.id === ignoreBookingId) return false;
    if (b.status !== 'confirmed') return false;
    if (b.date !== date) return false;
    const bStart = toMinutes(b.startTime);
    const bEnd = toMinutes(b.endTime);
    return newStart < bEnd && newEnd > bStart;
  });
}

export const BookingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [workingHours, setWorkingHours] = useState<DayHours[]>(DEFAULT_WORKING_HOURS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const [loadedBookings, loadedHours] = await Promise.all([loadBookings(), loadWorkingHours()]);
      if (!active) return;
      setBookings(loadedBookings);
      setWorkingHours(loadedHours);
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const createBooking = useCallback(
    async (input: CreateBookingInput): Promise<{ ok: boolean; error?: string }> => {
      if (hasOverlap(bookings, input.date, input.startTime, input.endTime)) {
        return { ok: false, error: 'This time slot is no longer available. Please pick another slot.' };
      }

      const newBooking: Booking = {
        id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        serviceId: input.service.id,
        serviceName: input.service.name,
        price: input.service.price,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        customerName: input.customerName.trim(),
        phone: input.phone.trim(),
        note: input.note?.trim() ? input.note.trim() : undefined,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      const next = [newBooking, ...bookings];
      setBookings(next);
      await saveBookings(next);
      return { ok: true };
    },
    [bookings]
  );

  const updateStatus = useCallback(
    async (id: string, status: BookingStatus) => {
      const next = bookings.map((b) => (b.id === id ? { ...b, status } : b));
      setBookings(next);
      await saveBookings(next);
    },
    [bookings]
  );

  const cancelBooking = useCallback(
    async (id: string) => {
      await updateStatus(id, 'cancelled');
    },
    [updateStatus]
  );

  const completeBooking = useCallback(
    async (id: string) => {
      await updateStatus(id, 'completed');
    },
    [updateStatus]
  );

  const rescheduleBooking = useCallback(
    async (
      id: string,
      date: string,
      startTime: string,
      endTime: string
    ): Promise<{ ok: boolean; error?: string }> => {
      if (hasOverlap(bookings, date, startTime, endTime, id)) {
        return { ok: false, error: 'That slot overlaps with another confirmed booking.' };
      }
      const next = bookings.map((b) =>
        b.id === id ? { ...b, date, startTime, endTime, status: 'confirmed' as const } : b
      );
      setBookings(next);
      await saveBookings(next);
      return { ok: true };
    },
    [bookings]
  );

  const updateDayHours = useCallback(
    async (updated: DayHours) => {
      const next = workingHours.map((h) => (h.weekday === updated.weekday ? updated : h));
      setWorkingHours(next);
      await saveWorkingHours(next);
    },
    [workingHours]
  );

  const value = useMemo(
    () => ({
      bookings,
      workingHours,
      isLoading,
      createBooking,
      cancelBooking,
      completeBooking,
      rescheduleBooking,
      updateDayHours,
    }),
    [
      bookings,
      workingHours,
      isLoading,
      createBooking,
      cancelBooking,
      completeBooking,
      rescheduleBooking,
      updateDayHours,
    ]
  );

  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>;
};

export function useBookings(): BookingsContextValue {
  const ctx = useContext(BookingsContext);
  if (!ctx) {
    throw new Error('useBookings must be used inside BookingsProvider');
  }
  return ctx;
}
