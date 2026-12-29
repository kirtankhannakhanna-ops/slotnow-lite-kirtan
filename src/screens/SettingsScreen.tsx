import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { BUSINESS_NAME } from '../config';
import { useBookings } from '../context/BookingsContext';
import { PrimaryButton } from '../components/ui';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const SettingsScreen: React.FC = () => {
  const { workingHours, updateDayHours } = useBookings();
  const [drafts, setDrafts] = useState(workingHours);

  const handleSaveDay = async (weekday: number) => {
    const day = drafts.find((d) => d.weekday === weekday);
    if (!day) return;
    if (!day.isClosed && day.closeTime <= day.openTime) {
      Alert.alert('Invalid Hours', 'Closing time must be later than opening time.');
      return;
    }
    await updateDayHours(day);
    Alert.alert('Saved', `${WEEKDAYS[weekday]} hours updated.`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>{BUSINESS_NAME}</Text>
      <Text style={styles.sub}>Working Hours Editor (HH:MM format)</Text>

      {drafts.map((day) => (
        <View key={day.weekday} style={styles.card}>
          <View style={styles.top}>
            <Text style={styles.day}>{WEEKDAYS[day.weekday]}</Text>
            <View style={styles.switchRow}>
              <Text style={styles.label}>{day.isClosed ? 'Closed' : 'Open'}</Text>
              <Switch
                value={!day.isClosed}
                onValueChange={(open) =>
                  setDrafts((prev) =>
                    prev.map((item) =>
                      item.weekday === day.weekday ? { ...item, isClosed: !open } : item
                    )
                  )
                }
              />
            </View>
          </View>

          {!day.isClosed && (
            <View style={styles.inputs}>
              <TextInput
                value={day.openTime}
                onChangeText={(val) =>
                  setDrafts((prev) =>
                    prev.map((item) =>
                      item.weekday === day.weekday ? { ...item, openTime: val } : item
                    )
                  )
                }
                style={styles.input}
                placeholder="10:00"
              />
              <Text style={styles.dash}>to</Text>
              <TextInput
                value={day.closeTime}
                onChangeText={(val) =>
                  setDrafts((prev) =>
                    prev.map((item) =>
                      item.weekday === day.weekday ? { ...item, closeTime: val } : item
                    )
                  )
                }
                style={styles.input}
                placeholder="18:00"
              />
            </View>
          )}

          <View style={styles.saveWrap}>
            <PrimaryButton title="Save Day" onPress={() => handleSaveDay(day.weekday)} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  content: { padding: 16, paddingBottom: 32 },
  header: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  sub: { fontSize: 13, color: '#475569', marginTop: 4, marginBottom: 14 },
  card: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  day: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 13, color: '#475569' },
  inputs: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  dash: { color: '#475569' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#f8fafc',
  },
  saveWrap: { marginTop: 10 },
});
