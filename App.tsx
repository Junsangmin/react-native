import React, { useEffect, useState } from 'react';
import { StatusBar, Text, Platform, PermissionsAndroid, AppState } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initDatabase } from './src/storage/database';
import { colors, fontSize } from './src/theme/colors';
import CallOverlay from './src/components/CallOverlay';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import CustomersScreen from './src/screens/CustomersScreen';
import CustomerDetailScreen from './src/screens/CustomerDetailScreen';
import CustomerNewScreen from './src/screens/CustomerNewScreen';
import ReminderNewScreen from './src/screens/ReminderNewScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CustomersStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CustomersList" component={CustomersScreen} />
      <Stack.Screen name="CustomerDetail" component={CustomerDetailScreen} />
      <Stack.Screen name="CustomerNew" component={CustomerNewScreen} />
      <Stack.Screen name="ReminderNew" component={ReminderNewScreen} />
    </Stack.Navigator>
  );
}

function TabIcon({ icon, color }: { icon: string; color: string }) {
  return <Text style={{ fontSize: 24 }}>{icon}</Text>;
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgSecondary,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: fontSize.xs,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: '리마인더',
          tabBarIcon: ({ color }) => <TabIcon icon="⏰" color={color} />,
        }}
      />
      <Tab.Screen
        name="Customers"
        component={CustomersStack}
        options={{
          tabBarLabel: '고객',
          tabBarIcon: ({ color }) => <TabIcon icon="👤" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [callOverlayVisible, setCallOverlayVisible] = useState(false);
  const [incomingNumber, setIncomingNumber] = useState<string | null>(null);

  useEffect(() => {
    initDatabase();

    // Request permissions on Android
    if (Platform.OS === 'android') {
      requestAndroidPermissions();
    }

    // Listen for incoming calls (simplified - in production use native module)
    // For demo purposes, you can trigger this manually
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      // Handle app state changes
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  const requestAndroidPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
          PermissionsAndroid.PERMISSIONS.READ_CALL_LOG,
        ]);
      } catch (err) {
        console.warn(err);
      }
    }
  };

  // Function to show overlay (can be triggered by native module or for testing)
  const showCallOverlay = (phoneNumber: string) => {
    setIncomingNumber(phoneNumber);
    setCallOverlayVisible(true);
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            primary: colors.primary,
            background: colors.bg,
            card: colors.bgSecondary,
            text: colors.text,
            border: colors.border,
            notification: colors.error,
          },
        }}
      >
        <MainTabs />
      </NavigationContainer>

      <CallOverlay
        phoneNumber={incomingNumber}
        visible={callOverlayVisible}
        onClose={() => setCallOverlayVisible(false)}
      />
    </SafeAreaProvider>
  );
}
