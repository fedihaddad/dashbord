import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../constants/theme';
import { getCoordinatesByCity, getCityByCoordinates } from '../services/weather';

interface LocationSettingsProps {
    visible: boolean;
    onClose: () => void;
    onSave: (location: { lat: number; lon: number; name: string }) => void;
    currentLocation?: { name: string };
}

export default function LocationSettings({ visible, onClose, onSave, currentLocation }: LocationSettingsProps) {
    const [mode, setMode] = useState<'select' | 'manual'>('select');
    const [cityInput, setCityInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleAutoDetect = async () => {
        setLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission to access location was denied');
                setLoading(false);
                return;
            }

            // Request a reasonably fresh position with high accuracy
            const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest, maximumAge: 10000, timeout: 10000 });
            const { latitude, longitude } = location.coords;

            // Get city name for display (may fail if network is restricted)
            const cityName = await getCityByCoordinates(latitude, longitude);

            onSave({
                lat: latitude,
                lon: longitude,
                name: cityName || 'Current Location',
            });
            onClose();
        } catch (error: any) {
            const message = error?.message || 'Failed to get current location';
            // Provide actionable guidance for permissions or network issues
            Alert.alert('Error', message, [
                { text: 'OK' },
                { text: 'Open Settings', onPress: () => Location.requestForegroundPermissionsAsync().catch(() => {}) }
            ]);
            console.error('Location auto-detect failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleManualSearch = async () => {
        if (!cityInput.trim()) return;

        setLoading(true);
        try {
            const result = await getCoordinatesByCity(cityInput);
            if (result) {
                onSave(result);
                onClose();
                setCityInput('');
                setMode('select');
            } else {
                Alert.alert('Not Found', 'City not found. Please try again.');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to search city');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, Shadows.lg]}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Location Settings</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={Colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.currentLocation}>
                        Current: <Text style={{ fontWeight: 'bold' }}>{currentLocation?.name || 'Default'}</Text>
                    </Text>

                    {mode === 'select' ? (
                        <View style={styles.optionsContainer}>
                            <TouchableOpacity
                                style={styles.optionButton}
                                onPress={handleAutoDetect}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color={Colors.white} />
                                ) : (
                                    <>
                                        <Ionicons name="location" size={24} color={Colors.white} />
                                        <Text style={styles.optionText}>Use Current Location</Text>
                                    </>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.optionButton, styles.manualButton]}
                                onPress={() => setMode('manual')}
                            >
                                <Ionicons name="search" size={24} color={Colors.primary} />
                                <Text style={[styles.optionText, { color: Colors.primary }]}>Enter City Manually</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.manualContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter city name (e.g., Paris)"
                                placeholderTextColor={Colors.textSecondary}
                                value={cityInput}
                                onChangeText={setCityInput}
                                autoFocus
                            />
                            <View style={styles.manualActions}>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.cancelButton]}
                                    onPress={() => setMode('select')}
                                >
                                    <Text style={styles.cancelButtonText}>Back</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.searchButton]}
                                    onPress={handleManualSearch}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator color={Colors.white} />
                                    ) : (
                                        <Text style={styles.searchButtonText}>Search</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    modalContent: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    title: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
    },
    currentLocation: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        marginBottom: Spacing.lg,
    },
    optionsContainer: {
        gap: Spacing.md,
    },
    optionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        gap: Spacing.sm,
    },
    manualButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    optionText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.white,
    },
    manualContainer: {
        gap: Spacing.md,
    },
    input: {
        backgroundColor: Colors.background,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        color: Colors.text,
        fontSize: FontSizes.md,
        borderWidth: 1,
        borderColor: Colors.surface,
    },
    manualActions: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
    actionButton: {
        flex: 1,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: Colors.surface,
    },
    searchButton: {
        backgroundColor: Colors.primary,
    },
    cancelButtonText: {
        color: Colors.text,
        fontWeight: FontWeights.medium,
    },
    searchButtonText: {
        color: Colors.white,
        fontWeight: FontWeights.bold,
    },
});
