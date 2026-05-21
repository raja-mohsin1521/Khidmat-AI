import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { TouchableOpacity, Text, View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// Context & Store
import { LanguageProvider, useLanguage } from './src/context/LanguageContext';
import { useAuthStore } from './src/store/authStore';
import { COLORS } from './src/theme';

// Screens
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProvidersScreen from './src/screens/ProvidersScreen';
import BookingScreen from './src/screens/BookingScreen';
import ConversationalBookingScreen from './src/screens/ConversationalBookingScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import FeedbackScreen from './src/screens/FeedbackScreen';
import DisputeScreen from './src/screens/DisputeScreen';
import ChatScreen from './src/screens/ChatScreen';
import ProfileScreen from './src/screens/ProfileScreen';

// Worker Screens
import WorkerHomeScreen from './src/screens/worker/WorkerHomeScreen';
import WorkerEarningsScreen from './src/screens/worker/WorkerEarningsScreen';
import WorkerJobDetailScreen from './src/screens/worker/WorkerJobDetailScreen';

// Auth Screens
import WelcomeScreen from './src/screens/auth/WelcomeScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import CustomerSignupScreen from './src/screens/auth/CustomerSignupScreen';
import WorkerSignupScreen from './src/screens/auth/WorkerSignupScreen';

const Stack = createStackNavigator();

const HeaderRight = () => {
  const { lang, toggle } = useLanguage();
  const { logout } = useAuthStore();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 15 }}>
      <TouchableOpacity 
        onPress={toggle}
        style={{ 
          backgroundColor: COLORS.primaryLight, 
          paddingHorizontal: 12, 
          paddingVertical: 6, 
          borderRadius: 12,
          borderWidth: 1,
          borderColor: COLORS.primary
        }}
      >
        <Text style={{ color: COLORS.primary, fontWeight: '800', fontSize: 12 }}>
          {lang === 'ur' ? 'English' : 'اردو'}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={logout}>
        <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
      </TouchableOpacity>
    </View>
  );
};

function RootStack() {
  const { user, token, role, isLoading, checkAuth } = useAuthStore();
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('onboarding_completed').then(value => {
      setIsFirstLaunch(value === null);
    });
    checkAuth();
  }, []);

  if (isLoading || isFirstLaunch === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator 
      screenOptions={{
        headerStyle: { backgroundColor: '#fff', elevation: 0, shadowOpacity: 0 },
        headerTintColor: COLORS.primary,
        headerTitleStyle: { fontWeight: '900', fontSize: 20 },
        headerRight: () => <HeaderRight />,
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
    >
      {!token ? (
        <>
          {isFirstLaunch && (
            <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
          )}
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Login' }} />
          <Stack.Screen name="CustomerSignup" component={CustomerSignupScreen} options={{ title: 'Signup' }} />
          <Stack.Screen name="WorkerSignup" component={WorkerSignupScreen} options={{ headerShown: false }} />
        </>
      ) : role === 'customer' ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Khidmat Ai' }} />
          <Stack.Screen name="Providers" component={ProvidersScreen} options={{ title: 'Providers' }} />
          <Stack.Screen name="ConversationalBooking" component={ConversationalBookingScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Booking" component={BookingScreen} options={{ title: 'Booking' }} />
          <Stack.Screen name="Tracking" component={TrackingScreen} options={{ title: 'Track Order' }} />
          <Stack.Screen name="Feedback" component={FeedbackScreen} options={{ title: 'Feedback' }} />
          <Stack.Screen name="Dispute" component={DisputeScreen} options={{ title: 'Report Issue' }} />
        </>
      ) : (
        <>
          {user?.is_verified ? (
            <>
              <Stack.Screen name="WorkerHome" component={WorkerHomeScreen} options={{ title: 'Dashboard' }} />
              <Stack.Screen name="WorkerEarnings" component={WorkerEarningsScreen} options={{ title: 'Earnings' }} />
              <Stack.Screen name="WorkerJobDetail" component={WorkerJobDetailScreen} options={{ title: 'Job Details' }} />
            </>
          ) : (
            <Stack.Screen name="PendingApproval" component={WorkerSignupScreen} options={{ headerShown: false }} />
          )}
        </>
      )}
      
      {/* Unconditional/Shared Screens registered outside of auth blocks to prevent any state-restoration or notification deep-link crashes */}
      <Stack.Screen name="Chat" component={ChatScreen} options={{ title: 'Chat' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <NavigationContainer>
        <RootStack />
      </NavigationContainer>
    </LanguageProvider>
  );
}
