/**
 * AppNavigator.tsx
 *
 * Stack navigator for the HealthKit Dashboard.
 * Dark theme applied to all screens.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import StepsDetailScreen from '../screens/StepsDetailScreen';
import HeartRateScreen from '../screens/HeartRateScreen';
import MindfulnessScreen from '../screens/MindfulnessScreen';

export type RootStackParamList = {
  Dashboard: undefined;
  StepsDetail: undefined;
  HeartRate: undefined;
  Mindfulness: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: '#0A0E1A' },
  headerTintColor: '#FFFFFF',
  headerTitleStyle: { fontWeight: '700' as const },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: '#0A0E1A' },
};

const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="StepsDetail"
        component={StepsDetailScreen}
        options={{ title: 'Steps' }}
      />
      <Stack.Screen
        name="HeartRate"
        component={HeartRateScreen}
        options={{ title: 'Heart Rate' }}
      />
      <Stack.Screen
        name="Mindfulness"
        component={MindfulnessScreen}
        options={{ title: 'Mindfulness' }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
