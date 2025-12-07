import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from './api';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export interface NotificationData {
    type: 'person_detected' | 'low_moisture' | 'pump_status' | 'system_alert';
    title: string;
    body: string;
    data?: any;
}

/**
 * Register device for push notifications and get Expo Push Token
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
    let token: string | null = null;

    if (Platform.OS === 'android') {
        // Set notification channel for Android
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
            sound: 'default',
        });

        // Add additional channel for critical alerts
        await Notifications.setNotificationChannelAsync('critical', {
            name: 'Critical Alerts',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 500, 250, 500],
            lightColor: '#FF0000',
            sound: 'default',
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') {
            console.log('❌ Failed to get push notification permissions!');
            return null;
        }

        try {
            // Get Expo Push Token
            token = (await Notifications.getExpoPushTokenAsync({
                projectId: 'your-project-id', // Will be auto-detected from app.json
            })).data;

            console.log('✅ Push Token:', token);

            // Save token locally
            await AsyncStorage.setItem('expoPushToken', token);

            // Send token to backend
            await sendTokenToBackend(token);

        } catch (error) {
            console.error('Error getting push token:', error);
        }
    } else {
        console.log('❌ Must use physical device for Push Notifications');
    }

    return token;
}

/**
 * Send push token to backend server
 */
async function sendTokenToBackend(token: string) {
    try {
        const userId = await AsyncStorage.getItem('userId');
        
        await axios.post(`${API_URL}/notifications/register`, {
            token,
            userId: userId || 'unknown',
            deviceType: Platform.OS,
            deviceName: Device.deviceName,
        });

        console.log('✅ Token registered with backend');
    } catch (error) {
        console.error('❌ Error registering token with backend:', error);
    }
}

/**
 * Get stored push token
 */
export async function getStoredPushToken(): Promise<string | null> {
    try {
        return await AsyncStorage.getItem('expoPushToken');
    } catch (error) {
        console.error('Error getting stored token:', error);
        return null;
    }
}

/**
 * Schedule a local notification (for testing or offline use)
 */
export async function scheduleLocalNotification(
    title: string,
    body: string,
    data?: any,
    seconds: number = 1
) {
    await Notifications.scheduleNotificationAsync({
        content: {
            title,
            body,
            data,
            sound: 'default',
            priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: { seconds },
    });
}

/**
 * Send immediate local notification
 */
export async function sendLocalNotification(
    title: string,
    body: string,
    data?: any
) {
    await Notifications.scheduleNotificationAsync({
        content: {
            title,
            body,
            data,
            sound: 'default',
            priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Send immediately
    });
}

/**
 * Clear all notifications
 */
export async function clearAllNotifications() {
    await Notifications.dismissAllNotificationsAsync();
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllScheduledNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Set up notification listeners
 */
export function setupNotificationListeners(
    onNotificationReceived?: (notification: Notifications.Notification) => void,
    onNotificationResponse?: (response: Notifications.NotificationResponse) => void
) {
    // Listener for notifications received while app is in foreground
    const receivedListener = Notifications.addNotificationReceivedListener(notification => {
        console.log('📨 Notification received:', notification);
        if (onNotificationReceived) {
            onNotificationReceived(notification);
        }
    });

    // Listener for when user taps on notification
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
        console.log('👆 Notification tapped:', response);
        if (onNotificationResponse) {
            onNotificationResponse(response);
        }
    });

    // Return cleanup function
    return () => {
        Notifications.removeNotificationSubscription(receivedListener);
        Notifications.removeNotificationSubscription(responseListener);
    };
}

/**
 * Get notification badge count
 */
export async function getBadgeCount(): Promise<number> {
    return await Notifications.getBadgeCountAsync();
}

/**
 * Set notification badge count
 */
export async function setBadgeCount(count: number) {
    await Notifications.setBadgeCountAsync(count);
}

/**
 * Clear notification badge
 */
export async function clearBadge() {
    await Notifications.setBadgeCountAsync(0);
}
