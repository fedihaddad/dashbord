import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, FontWeights, BorderRadius } from '../constants/theme';
import { 
    getBadgeCount, 
    clearBadge,
    sendLocalNotification,
    getStoredPushToken 
} from '../services/notifications';
import axios from 'axios';
import { API_URL } from '../services/api';

export default function NotificationsScreen() {
    const [settings, setSettings] = useState({
        personDetection: true,
        lowMoisture: true,
        pumpStatus: true,
        highTemperature: true,
        systemAlerts: true,
    });
    const [pushToken, setPushToken] = useState<string | null>(null);
    const [badgeCount, setBadgeCount] = useState(0);

    useEffect(() => {
        loadSettings();
        loadBadgeCount();
    }, []);

    async function loadSettings() {
        const token = await getStoredPushToken();
        setPushToken(token);
    }

    async function loadBadgeCount() {
        const count = await getBadgeCount();
        setBadgeCount(count);
    }

    const toggleSetting = (key: keyof typeof settings) => {
        setSettings(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const sendTestNotification = async () => {
        try {
            // Send local test notification
            await sendLocalNotification(
                '🧪 Test Notification',
                'This is a test notification from your Smart Irrigation system!',
                { test: true }
            );

            // Also try backend test
            await axios.post(`${API_URL}/notifications/test`);

            Alert.alert('Success', 'Test notification sent!');
        } catch (error) {
            console.error('Test notification error:', error);
            Alert.alert('Note', 'Local test notification sent. Check backend connection for remote notifications.');
        }
    };

    const clearAllBadges = async () => {
        await clearBadge();
        await loadBadgeCount();
        Alert.alert('Success', 'All notification badges cleared!');
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Ionicons name="notifications" size={32} color={Colors.primary} />
                <Text style={styles.headerTitle}>Notifications</Text>
            </View>

            {/* Push Token Info */}
            {pushToken && (
                <View style={styles.infoCard}>
                    <View style={styles.infoHeader}>
                        <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                        <Text style={styles.infoTitle}>Push Notifications Enabled</Text>
                    </View>
                    <Text style={styles.infoText}>
                        Your device is registered to receive notifications
                    </Text>
                    {badgeCount > 0 && (
                        <View style={styles.badgeInfo}>
                            <Text style={styles.badgeText}>{badgeCount} unread notifications</Text>
                            <TouchableOpacity onPress={clearAllBadges}>
                                <Text style={styles.clearText}>Clear</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            )}

            {!pushToken && (
                <View style={[styles.infoCard, styles.warningCard]}>
                    <View style={styles.infoHeader}>
                        <Ionicons name="warning" size={24} color={Colors.warning} />
                        <Text style={styles.infoTitle}>Notifications Disabled</Text>
                    </View>
                    <Text style={styles.infoText}>
                        Please enable notifications in your device settings to receive alerts
                    </Text>
                </View>
            )}

            {/* Notification Settings */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Alert Types</Text>

                <View style={styles.settingCard}>
                    <View style={styles.settingRow}>
                        <View style={styles.settingInfo}>
                            <View style={[styles.iconContainer, { backgroundColor: Colors.error + '15' }]}>
                                <Ionicons name="person-circle-outline" size={28} color={Colors.error} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={styles.settingLabel}>Person Detection</Text>
                                <Text style={styles.settingDescription}>
                                    Alert when someone is detected
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={settings.personDetection}
                            onValueChange={() => toggleSetting('personDetection')}
                            trackColor={{ false: Colors.surface, true: Colors.primary }}
                            thumbColor={settings.personDetection ? Colors.white : Colors.textSecondary}
                        />
                    </View>
                </View>

                <View style={styles.settingCard}>
                    <View style={styles.settingRow}>
                        <View style={styles.settingInfo}>
                            <View style={[styles.iconContainer, { backgroundColor: Colors.info + '15' }]}>
                                <Ionicons name="water-outline" size={28} color={Colors.info} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={styles.settingLabel}>Low Moisture</Text>
                                <Text style={styles.settingDescription}>
                                    Alert when soil needs watering
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={settings.lowMoisture}
                            onValueChange={() => toggleSetting('lowMoisture')}
                            trackColor={{ false: Colors.surface, true: Colors.primary }}
                            thumbColor={settings.lowMoisture ? Colors.white : Colors.textSecondary}
                        />
                    </View>
                </View>

                <View style={styles.settingCard}>
                    <View style={styles.settingRow}>
                        <View style={styles.settingInfo}>
                            <View style={[styles.iconContainer, { backgroundColor: Colors.primary + '15' }]}>
                                <Ionicons name="swap-vertical-outline" size={28} color={Colors.primary} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={styles.settingLabel}>Pump Status</Text>
                                <Text style={styles.settingDescription}>
                                    Alert when pump starts/stops
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={settings.pumpStatus}
                            onValueChange={() => toggleSetting('pumpStatus')}
                            trackColor={{ false: Colors.surface, true: Colors.primary }}
                            thumbColor={settings.pumpStatus ? Colors.white : Colors.textSecondary}
                        />
                    </View>
                </View>

                <View style={styles.settingCard}>
                    <View style={styles.settingRow}>
                        <View style={styles.settingInfo}>
                            <View style={[styles.iconContainer, { backgroundColor: Colors.warning + '15' }]}>
                                <Ionicons name="thermometer-outline" size={28} color={Colors.warning} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={styles.settingLabel}>High Temperature</Text>
                                <Text style={styles.settingDescription}>
                                    Alert for extreme temperatures
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={settings.highTemperature}
                            onValueChange={() => toggleSetting('highTemperature')}
                            trackColor={{ false: Colors.surface, true: Colors.primary }}
                            thumbColor={settings.highTemperature ? Colors.white : Colors.textSecondary}
                        />
                    </View>
                </View>

                <View style={styles.settingCard}>
                    <View style={styles.settingRow}>
                        <View style={styles.settingInfo}>
                            <View style={[styles.iconContainer, { backgroundColor: Colors.success + '15' }]}>
                                <Ionicons name="alert-circle-outline" size={28} color={Colors.success} />
                            </View>
                            <View style={styles.settingTextContainer}>
                                <Text style={styles.settingLabel}>System Alerts</Text>
                                <Text style={styles.settingDescription}>
                                    Important system notifications
                                </Text>
                            </View>
                        </View>
                        <Switch
                            value={settings.systemAlerts}
                            onValueChange={() => toggleSetting('systemAlerts')}
                            trackColor={{ false: Colors.surface, true: Colors.primary }}
                            thumbColor={settings.systemAlerts ? Colors.white : Colors.textSecondary}
                        />
                    </View>
                </View>
            </View>

            {/* Test Notification Button */}
            <TouchableOpacity style={styles.testButton} onPress={sendTestNotification}>
                <Ionicons name="flask-outline" size={24} color={Colors.white} />
                <Text style={styles.testButtonText}>Send Test Notification</Text>
            </TouchableOpacity>

            <View style={styles.bottomSpacer} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        padding: Spacing.lg,
        backgroundColor: Colors.cardBackground,
        borderBottomWidth: 1,
        borderBottomColor: Colors.surface,
    },
    headerTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
    },
    infoCard: {
        backgroundColor: Colors.cardBackground,
        margin: Spacing.md,
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.success + '30',
    },
    warningCard: {
        borderColor: Colors.warning + '30',
    },
    infoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    infoTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
    },
    infoText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
    badgeInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: Spacing.md,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: Colors.surface,
    },
    badgeText: {
        fontSize: FontSizes.sm,
        color: Colors.text,
        fontWeight: FontWeights.semibold,
    },
    clearText: {
        fontSize: FontSizes.sm,
        color: Colors.primary,
        fontWeight: FontWeights.semibold,
    },
    section: {
        padding: Spacing.md,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginBottom: Spacing.md,
    },
    settingCard: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.surface,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.md,
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        flex: 1,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    settingTextContainer: {
        flex: 1,
    },
    settingLabel: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.text,
        marginBottom: 2,
    },
    settingDescription: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
    testButton: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        marginHorizontal: Spacing.md,
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    testButtonText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        color: Colors.white,
    },
    bottomSpacer: {
        height: 100,
    },
});
