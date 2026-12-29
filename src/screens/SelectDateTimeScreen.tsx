import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BookStackParamList } from '../navigation/AppNavigator';
import { useBookings } from '../context/BookingsContext';
import { formatLocalDate, formatTimeHHMM, getNextDays } from '../utils/dates';
import { generateSlots, fromMinutes, toMinutes } from '../utils/slots';
import { Chip, PrimaryButton } from '../components/ui';
import { CURRENCY } from '../config';

type Props = NativeStackScreenProps<BookStackParamList, 'SelectDateTime'>;

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const SelectDateTimeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { service, rescheduleBookingId } = route.params;
  const { bookings, workingHours } = useBookings();

  const days = useMemo(() => getNextDays(7), []);
  const todayStr = formatLocalDate(days[0]);

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSlot(null);
  }, [selectedDate]);

  const selectedDayObj = days.find((d) => formatLocalDate(d) === selectedDate) ?? days[0];
  const weekday = selectedDayObj.getDay();
  const dayHours = workingHours.find((h) => h.weekday === weekday) ?? {
    weekday,
    isClosed: true,
    openTime: '10:00',
    closeTime: '18:00',
  };

  const freeSlots = useMemo(() => {
    if (dayHours.isClosed) return [];
    const dayBookings = bookings
      .filter(
        (b) =>
          b.date === selectedDate &&
          b.status === 'confirmed' &&
          b.id !== rescheduleBookingId
      )
      .map((b) => ({ start: b.startTime, end: b.endTime }));

    const nowTime = selectedDate === todayStr ? formatTimeHHMM(new Date()) : null;

    return generateSlots({
      openTime: dayHours.openTime,
      closeTime: dayHours.closeTime,
      durationMin: service.durationMin,
      stepMin: 30,
      bookings: dayBookings,
      isClosed: dayHours.isClosed,
      nowTime,
    });
  }, [bookings, dayHours, rescheduleBookingId, selectedDate, service.durationMin, todayStr]);

  const handleContinue = () => {
    if (!selectedSlot) return;
    const endTime = fromMinutes(toMinutes(selectedSlot) + service.durationMin);
    navigation.navigate('ConfirmBooking', {
      service,
      date: selectedDate,
      startTime: selectedSlot,
      endTime,
      rescheduleBookingId,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.serviceTitle}>{service.name}</Text>
      <Text style={styles.meta}>
        {service.durationMin} min • {CURRENCY} {service.price}
      </Text>

      <Text style={styles.section}>1. Choose a date (next 7 days)</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip}>
        {days.map((d) => {
          const iso = formatLocalDate(d);
          const wd = d.getDay();
          const hours = workingHours.find((h) => h.weekday === wd);
          const closed = Boolean(hours?.isClosed);
          const label = `${WEEKDAY_SHORT[wd]} ${iso.slice(5)}${closed ? ' (Closed)' : ''}`;
          return (
            <Chip
              key={iso}
              label={label}
              selected={iso === selectedDate}
              disabled={closed}
              onPress={() => setSelectedDate(iso)}
            />
          );
        })}
      </ScrollView>

      <Text style={styles.section}>2. Choose a start time</Text>
      {dayHours.isClosed ? (
        <Text style={styles.empty}>Business is closed on this day.</Text>
      ) : freeSlots.length === 0 ? (
        <Text style={styles.empty}>No free slots available for this date and service.</Text>
      ) : (
        <View style={styles.wrap}>
          {freeSlots.map((slot) => (
            <Chip
              key={slot}
              label={slot}
              selected={slot === selectedSlot}
              onPress={() => setSelectedSlot(slot)}
            />
          ))}
        </View>
      )}

      <View style={styles.footer}>
        <PrimaryButton
          title={rescheduleBookingId ? 'Review New Time' : 'Continue'}
          onPress={handleContinue}
          disabled={!selectedDate || !selectedSlot}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 32 },
  serviceTitle: { fontSize: 19, fontWeight: '800', color: '#0f172a' },
  meta: { fontSize: 13, color: '#475569', marginTop: 4 },
  section: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginTop: 20, marginBottom: 10 },
  strip: { flexDirection: 'row' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  empty: { fontSize: 14, color: '#64748b', fontStyle: 'italic' },
  footer: { marginTop: 28 },
});
