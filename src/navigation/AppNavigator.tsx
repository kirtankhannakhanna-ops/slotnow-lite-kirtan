import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Service } from '../types';
import { ServicesScreen } from '../screens/ServicesScreen';
import { SelectDateTimeScreen } from '../screens/SelectDateTimeScreen';
import { ConfirmBookingScreen } from '../screens/ConfirmBookingScreen';
import { MyBookingsScreen } from '../screens/MyBookingsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

export type BookStackParamList = {
  Services: undefined;
  SelectDateTime: { service: Service; rescheduleBookingId?: string };
  ConfirmBooking: {
    service: Service;
    date: string;
    startTime: string;
    endTime: string;
    rescheduleBookingId?: string;
  };
};

export type RootTabParamList = {
  BookTab: undefined;
  MyBookingsTab: undefined;
  SettingsTab: undefined;
};

const Stack = createNativeStackNavigator<BookStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

const BookStackNavigator: React.FC = () => (
  <Stack.Navigator>
    <Stack.Screen name="Services" component={ServicesScreen} options={{ title: 'Services' }} />
    <Stack.Screen
      name="SelectDateTime"
      component={SelectDateTimeScreen}
      options={{ title: 'Select Date & Time' }}
    />
    <Stack.Screen
      name="ConfirmBooking"
      component={ConfirmBookingScreen}
      options={{ title: 'Confirm Booking' }}
    />
  </Stack.Navigator>
);

export const AppNavigator: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: '#0f172a',
      tabBarInactiveTintColor: '#64748b',
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap = 'calendar-outline';
        if (route.name === 'BookTab') {
          iconName = focused ? 'calendar' : 'calendar-outline';
        } else if (route.name === 'MyBookingsTab') {
          iconName = focused ? 'list' : 'list-outline';
        } else if (route.name === 'SettingsTab') {
          iconName = focused ? 'settings' : 'settings-outline';
        }
        return <Ionicons name={iconName} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="BookTab" component={BookStackNavigator} options={{ title: 'Book' }} />
    <Tab.Screen
      name="MyBookingsTab"
      component={MyBookingsScreen}
      options={{ headerShown: true, title: 'My Bookings' }}
    />
    <Tab.Screen
      name="SettingsTab"
      component={SettingsScreen}
      options={{ headerShown: true, title: 'Settings' }}
    />
  </Tab.Navigator>
);
