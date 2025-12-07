import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { Colors } from '../../constants/theme';

function TabsHeaderProfile() {
    const router = useRouter();
    return (
        <TouchableOpacity onPress={() => router.push('/profile')} style={{ marginRight: 12 }}>
            <Ionicons name="person-circle-outline" size={28} color={Colors.text} />
        </TouchableOpacity>
    );
}

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.textSecondary,
                tabBarShowLabel: false, // hide text labels under icons
                tabBarStyle: {
                    backgroundColor: Colors.cardBackground,
                    borderTopColor: Colors.surface,
                    borderTopWidth: 1,
                    paddingBottom: 5,
                    paddingTop: 5,
                    height: 60,
                },
                headerStyle: {
                    backgroundColor: Colors.background,
                },
                headerTintColor: Colors.text,
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Dashboard',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="speedometer" size={size} color={color} />
                    ),
                    headerRight: () => (
                        <TabsHeaderProfile />
                    ),
                }}
            />
            <Tabs.Screen
                name="scan"
                options={{
                    title: 'Scan',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="scan-circle" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="control"
                options={{
                    title: 'Control',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="water" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="weather"
                options={{
                    title: 'Weather',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="partly-sunny" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="camera"
                options={{
                    title: 'Camera',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="videocam" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="assistant"
                options={{
                    title: 'Assistant',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="chatbubbles" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}
