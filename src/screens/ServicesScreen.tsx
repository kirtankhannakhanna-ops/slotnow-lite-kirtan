import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BUSINESS_NAME, CURRENCY, SERVICES } from '../config';
import { Service } from '../types';
import { BookStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<BookStackParamList, 'Services'>;

export const ServicesScreen: React.FC<Props> = ({ navigation }) => {
  const renderItem = ({ item }: { item: Service }) => (
    <Pressable
      onPress={() => navigation.navigate('SelectDateTime', { service: item })}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.row}>
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.price}>
          {CURRENCY} {item.price}
        </Text>
      </View>
      <Text style={styles.meta}>{item.durationMin} minutes • Tap to choose date & time</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{BUSINESS_NAME}</Text>
      <Text style={styles.sub}>Select a service to book your appointment</Text>
      <FlatList
        data={SERVICES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  header: { fontSize: 20, fontWeight: '800', color: '#0f172a' },
  sub: { fontSize: 13, color: '#475569', marginTop: 4, marginBottom: 14 },
  list: { paddingBottom: 24 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardPressed: { backgroundColor: '#f1f5f9' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '700', color: '#0f172a', flex: 1, marginRight: 8 },
  price: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  meta: { fontSize: 13, color: '#64748b', marginTop: 6 },
});
