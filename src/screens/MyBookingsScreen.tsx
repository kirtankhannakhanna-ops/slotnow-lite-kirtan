import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useBookings } from '../context/BookingsContext';
import { Booking } from '../types';
import { BUSINESS_NAME, CURRENCY, SERVICES } from '../config';
import { formatLocalDate, formatTimeHHMM } from '../utils/dates';
import { Chip, PrimaryButton, StatusBadge } from '../components/ui';

function isUpcoming(booking: Booking, nowDate: string, nowTime: string): boolean {
  if (booking.status !== 'confirmed') return false;
  if (booking.date > nowDate) return true;
  if (booking.date < nowDate) return false;
  return booking.startTime >= nowTime;
}

export const MyBookingsScreen: React.FC = () => {
  const { bookings, cancelBooking, completeBooking } = useBookings();
  const navigation = useNavigation<any>();

  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [query, setQuery] = useState('');
  const [ownerMode, setOwnerMode] = useState(false);

  const now = new Date();
  const nowDate = formatLocalDate(now);
  const nowTime = formatTimeHHMM(now);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = bookings.filter((b) => {
      const matchesTab = tab === 'upcoming' ? isUpcoming(b, nowDate, nowTime) : !isUpcoming(b, nowDate, nowTime);
      const matchesQuery =
        !q ||
        b.serviceName.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });

    list.sort((a, b) => {
      const keyA = `${a.date} ${a.startTime}`;
      const keyB = `${b.date} ${b.startTime}`;
      return tab === 'upcoming' ? keyA.localeCompare(keyB) : keyB.localeCompare(keyA);
    });
    return list;
  }, [bookings, nowDate, nowTime, query, tab]);

  const handleCancel = (booking: Booking) => {
    Alert.alert(
      'Cancel Appointment?',
      `${booking.serviceName} on ${booking.date} at ${booking.startTime} will be cancelled.`,
      [
        { text: 'Keep', style: 'cancel' },
        { text: 'Cancel Booking', style: 'destructive', onPress: () => cancelBooking(booking.id) },
      ]
    );
  };

  const handleReschedule = (booking: Booking) => {
    const service = SERVICES.find((s) => s.id === booking.serviceId) ?? SERVICES[0];
    navigation.navigate('BookTab', {
      screen: 'SelectDateTime',
      params: { service, rescheduleBookingId: booking.id },
    });
  };

  const handleShare = async (booking: Booking) => {
    await Share.share({
      message: `${BUSINESS_NAME}\nService: ${booking.serviceName}\nDate: ${booking.date} (${booking.startTime}-${booking.endTime})\nStatus: ${booking.status.toUpperCase()}`,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Chip label="Upcoming" selected={tab === 'upcoming'} onPress={() => setTab('upcoming')} />
        <Chip label="Past" selected={tab === 'past'} onPress={() => setTab('past')} />
        <Chip
          label={ownerMode ? 'Owner: ON' : 'Owner View'}
          selected={ownerMode}
          onPress={() => setOwnerMode((v) => !v)}
        />
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search by service or customer name..."
        style={styles.search}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {tab === 'upcoming' ? 'No upcoming appointments yet.' : 'No past appointments found.'}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <Text style={styles.title}>{item.serviceName}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.meta}>
              {item.date} • {item.startTime}–{item.endTime} • {CURRENCY} {item.price}
            </Text>
            <Text style={styles.meta}>
              Customer: {item.customerName} ({item.phone})
            </Text>
            {item.note ? <Text style={styles.note}>Note: {item.note}</Text> : null}

            <View style={styles.actions}>
              {item.status === 'confirmed' && (
                <>
                  <PrimaryButton title="Reschedule" variant="secondary" onPress={() => handleReschedule(item)} />
                  <PrimaryButton title="Cancel" variant="danger" onPress={() => handleCancel(item)} />
                </>
              )}
              {ownerMode && item.status === 'confirmed' && (
                <PrimaryButton title="Mark Completed" onPress={() => completeBooking(item.id)} />
              )}
              <PrimaryButton title="Share" variant="secondary" onPress={() => handleShare(item)} />
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  search: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  list: { paddingBottom: 24 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: '#0f172a', flex: 1, marginRight: 8 },
  meta: { fontSize: 13, color: '#475569', marginTop: 4 },
  note: { fontSize: 13, color: '#0f172a', marginTop: 4, fontStyle: 'italic' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  empty: { textAlign: 'center', color: '#64748b', marginTop: 40, fontSize: 14 },
});
