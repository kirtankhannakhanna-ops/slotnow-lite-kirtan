import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BookStackParamList } from '../navigation/AppNavigator';
import { BUSINESS_NAME, CURRENCY } from '../config';
import { useBookings } from '../context/BookingsContext';
import { PrimaryButton } from '../components/ui';

type Props = NativeStackScreenProps<BookStackParamList, 'ConfirmBooking'>;

export const ConfirmBookingScreen: React.FC<Props> = ({ route, navigation }) => {
  const { service, date, startTime, endTime, rescheduleBookingId } = route.params;
  const { createBooking, rescheduleBooking } = useBookings();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): string | null => {
    if (!rescheduleBookingId) {
      if (!customerName.trim()) return 'Please enter your name.';
      const cleanPhone = phone.trim();
      if (!/^\+?\d{10,15}$/.test(cleanPhone)) {
        return 'Phone must be 10 to 15 digits (optional + at start).';
      }
    }
    if (note.length > 100) return 'Note cannot exceed 100 characters.';
    return null;
  };

  const handleConfirm = async () => {
    if (submitting) return;
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    setError(null);
    setSubmitting(true);

    if (rescheduleBookingId) {
      const res = await rescheduleBooking(rescheduleBookingId, date, startTime, endTime);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error ?? 'Could not reschedule.');
        return;
      }
      Alert.alert('Rescheduled', 'Your appointment has been moved to the new slot.');
    } else {
      const res = await createBooking({
        service,
        date,
        startTime,
        endTime,
        customerName,
        phone,
        note,
      });
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error ?? 'Could not confirm booking.');
        return;
      }
      Alert.alert('Booked', 'Your appointment is confirmed.');
    }

    navigation.popToTop();
    navigation.getParent()?.navigate('MyBookingsTab' as never);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Booking Summary</Text>
        <Text style={styles.line}>Business: {BUSINESS_NAME}</Text>
        <Text style={styles.line}>Service: {service.name}</Text>
        <Text style={styles.line}>Price: {CURRENCY} {service.price}</Text>
        <Text style={styles.line}>Date: {date}</Text>
        <Text style={styles.line}>Time: {startTime} – {endTime}</Text>
      </View>

      {!rescheduleBookingId && (
        <>
          <Text style={styles.label}>Customer Name *</Text>
          <TextInput
            value={customerName}
            onChangeText={setCustomerName}
            placeholder="e.g. Ali Raza"
            style={styles.input}
          />

          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+923001234567"
            keyboardType="phone-pad"
            style={styles.input}
          />
        </>
      )}

      <Text style={styles.label}>Note (optional, max 100 chars)</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Any special request..."
        maxLength={100}
        style={styles.input}
      />
      <Text style={styles.counter}>{note.length}/100</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.footer}>
        <PrimaryButton
          title={submitting ? 'Saving...' : rescheduleBookingId ? 'Confirm New Time' : 'Confirm Booking'}
          onPress={handleConfirm}
          disabled={submitting}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 32 },
  summary: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
  },
  summaryTitle: { fontSize: 16, fontWeight: '800', color: '#0f172a', marginBottom: 6 },
  line: { fontSize: 14, color: '#334155', marginBottom: 3 },
  label: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginTop: 10, marginBottom: 6 },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  counter: { fontSize: 12, color: '#64748b', textAlign: 'right', marginTop: 4 },
  error: { color: '#b91c1c', fontWeight: '600', marginTop: 10 },
  footer: { marginTop: 20 },
});
