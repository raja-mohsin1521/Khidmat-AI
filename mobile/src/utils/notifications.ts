import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Optional: you would import your API client here to send the token to the backend.
// import api from '../services/api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Request permission on app start
export const registerForPushNotifications = async (uid: string) => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.log('Failed to get push token for push notification!');
    return;
  }

  try {
    const token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("FCM Token:", token);
    
    // Save to backend
    // await api.post('/auth/fcm-token', { fcm_token: token });
  } catch (e) {
    console.log("Error getting push token:", e);
  }
};

// Handle notification tap -> navigate to correct screen
export const setupNotificationHandlers = (navigation: any) => {
  // Listener for when a user taps on a notification
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data;
    const type = data.type;
    const booking_id = data.booking_id;

    switch (type) {
      case 'booking_confirmed':
        navigation.navigate('Tracking', { booking_id });
        break;
      case 'worker_en_route':
        navigation.navigate('Tracking', { booking_id });
        break;
      case 'service_completed':
        navigation.navigate('Feedback', { booking_id });
        break;
      case 'dispute_resolved':
        navigation.navigate('Dispute', { booking_id });
        break;
      case 'new_message':
        navigation.navigate('Chat', { booking_id });
        break;
      case 'loyalty_milestone':
        navigation.navigate('Profile');
        break;
      default:
        break;
    }
  });

  return () => subscription.remove();
};
