import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, Switch, Modal, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights } from '../../constants/theme';
import axios from 'axios';

export default function CameraScreen() {
    const [isLoading, setIsLoading] = useState(true);
    const [streamUrl] = useState('http://192.168.137.231:5000/video_feed');
    const [retryKey, setRetryKey] = useState(0);
    const [showSettings, setShowSettings] = useState(false);
    const [detectionEnabled, setDetectionEnabled] = useState(false);
    const [scheduleMode, setScheduleMode] = useState<'always' | 'night' | 'day' | 'custom'>('always');
    const webViewRef = useRef(null);
    const RASPBERRY_API = 'http://192.168.137.231:5000';

    useEffect(() => {
        // Hide loading after 3 seconds since WebView onLoad might not trigger for streams
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 3000);
        
        return () => clearTimeout(timer);
    }, [retryKey]);

    // Fetch current detection status
    useEffect(() => {
        fetchDetectionStatus();
    }, []);

    const fetchDetectionStatus = async () => {
        try {
            const response = await axios.get(`${RASPBERRY_API}/detection/status`);
            if (response.data) {
                setDetectionEnabled(response.data.enabled || false);
                setScheduleMode(response.data.schedule || 'always');
            }
        } catch (error) {
            console.log('Could not fetch detection status:', error);
        }
    };

    const toggleDetection = async (enabled: boolean) => {
        try {
            await axios.post(`${RASPBERRY_API}/detection/toggle`, {
                enabled: enabled,
                schedule: scheduleMode
            });
            setDetectionEnabled(enabled);
            Alert.alert(
                'Success',
                enabled ? 'Person detection enabled' : 'Person detection disabled'
            );
        } catch (error) {
            Alert.alert('Error', 'Failed to update detection settings');
            console.error(error);
        }
    };

    const updateSchedule = async (mode: 'always' | 'night' | 'day' | 'custom') => {
        try {
            await axios.post(`${RASPBERRY_API}/detection/schedule`, {
                schedule: mode,
                enabled: detectionEnabled
            });
            setScheduleMode(mode);
            Alert.alert('Success', `Detection schedule set to: ${mode}`);
        } catch (error) {
            Alert.alert('Error', 'Failed to update schedule');
            console.error(error);
        }
    };

    const handleRetry = () => {
        setIsLoading(true);
        setRetryKey(prev => prev + 1);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <View style={styles.liveIndicator}>
                        <View style={styles.liveDot} />
                        <Text style={styles.liveText}>LIVE</Text>
                    </View>
                    <Text style={styles.headerTitle}>Security Camera</Text>
                </View>
                <View style={styles.headerRight}>
                    <TouchableOpacity 
                        style={styles.headerButton} 
                        onPress={handleRetry}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="refresh" size={22} color={Colors.white} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        style={styles.headerButton} 
                        onPress={() => setShowSettings(true)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="settings-outline" size={22} color={Colors.white} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Video Container with Rounded Corners */}
            <View style={styles.videoWrapper}>
                <View style={styles.streamContainer}>
                {isLoading && (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                        <Text style={styles.loadingText}>Connecting to camera...</Text>
                    </View>
                )}
                
                <WebView
                    ref={webViewRef}
                    key={retryKey}
                    source={{ uri: streamUrl }}
                    style={styles.webview}
                    onLoadStart={() => setIsLoading(true)}
                    onLoadEnd={() => setIsLoading(false)}
                    onError={() => {
                        setIsLoading(false);
                        Alert.alert('Connection Error', 'Unable to connect to camera stream');
                    }}
                    mediaPlaybackRequiresUserAction={false}
                    allowsInlineMediaPlayback={true}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    startInLoadingState={false}
                />
                </View>
            </View>

            {/* Detection Status Card */}
            <View style={styles.statusCard}>
                <View style={styles.statusHeader}>
                    <Ionicons name="shield-checkmark" size={24} color={Colors.primary} />
                    <Text style={styles.statusTitle}>Person Detection</Text>
                    <View style={[styles.statusBadge, detectionEnabled && styles.statusBadgeActive]}>
                        <Text style={[styles.statusBadgeText, detectionEnabled && styles.statusBadgeTextActive]}>
                            {detectionEnabled ? 'ACTIVE' : 'OFF'}
                        </Text>
                    </View>
                </View>
                {detectionEnabled && (
                    <View style={styles.statusInfo}>
                        <Ionicons name="time-outline" size={18} color={Colors.textSecondary} />
                        <Text style={styles.statusInfoText}>
                            Schedule: <Text style={styles.statusInfoBold}>
                                {scheduleMode === 'always' && '24/7'}
                                {scheduleMode === 'night' && 'Night (6PM-6AM)'}
                                {scheduleMode === 'day' && 'Day (6AM-6PM)'}
                            </Text>
                        </Text>
                    </View>
                )}
            </View>

            {/* Settings Modal */}
            <Modal
                visible={showSettings}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowSettings(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View style={styles.modalTitleContainer}>
                                <Ionicons name="options-outline" size={28} color={Colors.primary} />
                                <Text style={styles.modalTitle}>Detection Settings</Text>
                            </View>
                            <TouchableOpacity 
                                style={styles.closeButton}
                                onPress={() => setShowSettings(false)}
                            >
                                <Ionicons name="close-circle" size={32} color={Colors.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        {/* Enable/Disable Detection */}
                        <View style={styles.settingCard}>
                            <View style={styles.settingRow}>
                                <View style={styles.settingInfo}>
                                    <View style={styles.settingIconContainer}>
                                        <Ionicons name="person-circle-outline" size={28} color={Colors.primary} />
                                    </View>
                                    <View>
                                        <Text style={styles.settingLabel}>Person Detection</Text>
                                        <Text style={styles.settingSubtext}>
                                            {detectionEnabled ? 'Monitoring for people' : 'Detection is paused'}
                                        </Text>
                                    </View>
                                </View>
                                <Switch
                                    value={detectionEnabled}
                                    onValueChange={toggleDetection}
                                    trackColor={{ false: Colors.surface, true: Colors.primary }}
                                    thumbColor={detectionEnabled ? Colors.white : Colors.textSecondary}
                                    ios_backgroundColor={Colors.surface}
                                />
                            </View>
                        </View>

                        {detectionEnabled && (
                            <>
                                <View style={styles.sectionTitleContainer}>
                                    <Ionicons name="calendar-outline" size={20} color={Colors.text} />
                                    <Text style={styles.sectionTitle}>Schedule</Text>
                                </View>
                                
                                <TouchableOpacity
                                    style={[styles.scheduleOption, scheduleMode === 'always' && styles.scheduleOptionActive]}
                                    onPress={() => updateSchedule('always')}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.scheduleIcon, scheduleMode === 'always' && styles.scheduleIconActive]}>
                                        <Ionicons name="infinite" size={24} color={scheduleMode === 'always' ? Colors.white : Colors.primary} />
                                    </View>
                                    <View style={styles.scheduleTextContainer}>
                                        <Text style={[styles.scheduleText, scheduleMode === 'always' && styles.scheduleTextActive]}>
                                            Always Active
                                        </Text>
                                        <Text style={styles.scheduleDescription}>Continuous 24/7 monitoring</Text>
                                    </View>
                                    {scheduleMode === 'always' && (
                                        <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.scheduleOption, scheduleMode === 'night' && styles.scheduleOptionActive]}
                                    onPress={() => updateSchedule('night')}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.scheduleIcon, scheduleMode === 'night' && styles.scheduleIconActive]}>
                                        <Ionicons name="moon" size={24} color={scheduleMode === 'night' ? Colors.white : Colors.primary} />
                                    </View>
                                    <View style={styles.scheduleTextContainer}>
                                        <Text style={[styles.scheduleText, scheduleMode === 'night' && styles.scheduleTextActive]}>
                                            Night Only
                                        </Text>
                                        <Text style={styles.scheduleDescription}>6:00 PM - 6:00 AM</Text>
                                    </View>
                                    {scheduleMode === 'night' && (
                                        <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.scheduleOption, scheduleMode === 'day' && styles.scheduleOptionActive]}
                                    onPress={() => updateSchedule('day')}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.scheduleIcon, scheduleMode === 'day' && styles.scheduleIconActive]}>
                                        <Ionicons name="sunny" size={24} color={scheduleMode === 'day' ? Colors.white : Colors.primary} />
                                    </View>
                                    <View style={styles.scheduleTextContainer}>
                                        <Text style={[styles.scheduleText, scheduleMode === 'day' && styles.scheduleTextActive]}>
                                            Day Only
                                        </Text>
                                        <Text style={styles.scheduleDescription}>6:00 AM - 6:00 PM</Text>
                                    </View>
                                    {scheduleMode === 'day' && (
                                        <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                                    )}
                                </TouchableOpacity>

                                <View style={styles.infoBox}>
                                    <Ionicons name="information-circle-outline" size={22} color={Colors.info} />
                                    <Text style={styles.infoText}>
                                        {scheduleMode === 'always' && 'Notifications will be sent whenever a person is detected.'}
                                        {scheduleMode === 'night' && 'Notifications only during nighttime hours (6PM-6AM).'}
                                        {scheduleMode === 'day' && 'Notifications only during daytime hours (6AM-6PM).'}
                                    </Text>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        backgroundColor: Colors.cardBackground,
        borderBottomWidth: 1,
        borderBottomColor: Colors.surface,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    liveIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.error + '20',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.md,
        gap: 6,
    },
    liveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.error,
    },
    liveText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        color: Colors.error,
        letterSpacing: 1,
    },
    headerTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
    },
    headerRight: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    headerButton: {
        backgroundColor: Colors.surface,
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    videoWrapper: {
        flex: 1,
        padding: Spacing.md,
    },
    streamContainer: {
        flex: 1,
        backgroundColor: '#000',
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    webview: {
        flex: 1,
        backgroundColor: '#000',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        borderRadius: BorderRadius.xl,
    },
    loadingText: {
        marginTop: Spacing.md,
        fontSize: FontSizes.md,
        color: Colors.white,
        fontWeight: FontWeights.medium,
    },
    statusCard: {
        backgroundColor: Colors.cardBackground,
        marginHorizontal: Spacing.md,
        marginBottom: Spacing.md,
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.surface,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    statusTitle: {
        flex: 1,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.text,
    },
    statusBadge: {
        backgroundColor: Colors.surface,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.md,
    },
    statusBadgeActive: {
        backgroundColor: Colors.primary + '20',
    },
    statusBadgeText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        color: Colors.textSecondary,
        letterSpacing: 0.5,
    },
    statusBadgeTextActive: {
        color: Colors.primary,
    },
    statusInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginTop: Spacing.sm,
        paddingTop: Spacing.sm,
        borderTopWidth: 1,
        borderTopColor: Colors.surface,
    },
    statusInfoText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
    statusInfoBold: {
        fontWeight: FontWeights.semibold,
        color: Colors.text,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: Colors.cardBackground,
        borderTopLeftRadius: BorderRadius.xxl,
        borderTopRightRadius: BorderRadius.xxl,
        padding: Spacing.xl,
        maxHeight: '85%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xl,
        paddingBottom: Spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: Colors.surface,
    },
    modalTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    modalTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
    },
    closeButton: {
        padding: Spacing.xs,
    },
    settingCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
        marginBottom: Spacing.lg,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        flex: 1,
    },
    settingIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
    },
    settingLabel: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.text,
    },
    settingSubtext: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        marginBottom: Spacing.md,
        marginTop: Spacing.sm,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
    },
    scheduleOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.sm,
        gap: Spacing.md,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    scheduleOptionActive: {
        backgroundColor: Colors.primary + '10',
        borderColor: Colors.primary,
    },
    scheduleIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scheduleIconActive: {
        backgroundColor: Colors.primary,
    },
    scheduleTextContainer: {
        flex: 1,
    },
    scheduleText: {
        fontSize: FontSizes.md,
        color: Colors.text,
        fontWeight: FontWeights.semibold,
        marginBottom: 2,
    },
    scheduleTextActive: {
        fontWeight: FontWeights.bold,
        color: Colors.primary,
    },
    scheduleDescription: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: Colors.info + '10',
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        gap: Spacing.sm,
        marginTop: Spacing.md,
        borderLeftWidth: 3,
        borderLeftColor: Colors.info,
    },
    infoText: {
        flex: 1,
        fontSize: FontSizes.sm,
        color: Colors.text,
        lineHeight: 20,
    },
});
