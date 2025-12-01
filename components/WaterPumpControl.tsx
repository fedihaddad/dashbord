import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Gradients, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../constants/theme';

interface WaterPumpControlProps {
    isRunning: boolean;
    onToggle: (action: 'start' | 'stop') => Promise<void>;
    disabled?: boolean;
}

export default function WaterPumpControl({ isRunning, onToggle, disabled = false }: WaterPumpControlProps) {
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pendingAction, setPendingAction] = useState<'start' | 'stop' | null>(null);

    const handlePress = () => {
        const action = isRunning ? 'stop' : 'start';
        setPendingAction(action);
        setShowConfirmation(true);
    };

    const handleConfirm = async () => {
        if (!pendingAction) return;

        setLoading(true);
        setShowConfirmation(false);

        try {
            await onToggle(pendingAction);
        } catch (error) {
            console.error('Error controlling pump:', error);
        } finally {
            setLoading(false);
            setPendingAction(null);
        }
    };

    const handleCancel = () => {
        setShowConfirmation(false);
        setPendingAction(null);
    };

    return (
        <>
            <TouchableOpacity
                onPress={handlePress}
                disabled={disabled || loading}
                activeOpacity={0.8}
            >
                <View
                    style={[styles.button, Shadows.lg, disabled && styles.disabled, { backgroundColor: isRunning ? Colors.danger : Colors.primary }]}
                >
                    {loading ? (
                        <ActivityIndicator size="large" color={Colors.white} />
                    ) : (
                        <>
                            <Ionicons
                                name={isRunning ? 'stop-circle' : 'play-circle'}
                                size={48}
                                color={Colors.white}
                            />
                            <Text style={styles.buttonText}>
                                {isRunning ? 'STOP WATER' : 'START WATER'}
                            </Text>
                            <Text style={styles.statusText}>
                                {isRunning ? 'Pump is running' : 'Pump is stopped'}
                            </Text>
                        </>
                    )}
                </View>
            </TouchableOpacity>

            <Modal
                visible={showConfirmation}
                transparent
                animationType="fade"
                onRequestClose={handleCancel}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Ionicons
                            name="warning"
                            size={48}
                            color={pendingAction === 'start' ? Colors.primary : Colors.danger}
                            style={styles.modalIcon}
                        />
                        <Text style={styles.modalTitle}>Confirm Action</Text>
                        <Text style={styles.modalMessage}>
                            Are you sure you want to {pendingAction} the water pump?
                        </Text>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                onPress={handleCancel}
                                style={[styles.modalButton, styles.cancelButton]}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleConfirm}
                                style={[styles.modalButton, styles.confirmButton, styles.modalButtonLast]}
                            >
                                <LinearGradient
                                    colors={pendingAction === 'start' ? Gradients.primary : Gradients.danger}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    style={styles.confirmButtonGradient}
                                >
                                    <Text style={styles.confirmButtonText}>Confirm</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    button: {
        borderRadius: BorderRadius.xl,
        padding: Spacing.xxl,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 200,
    },
    disabled: {
        opacity: 0.5,
    },
    buttonText: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.white,
        marginTop: Spacing.md,
    },
    statusText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
        color: Colors.white,
        opacity: 0.9,
        marginTop: Spacing.xs,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    modalContent: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xl,
        width: '100%',
        maxWidth: 400,
        ...Shadows.lg,
    },
    modalIcon: {
        alignSelf: 'center',
        marginBottom: Spacing.md,
    },
    modalTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    modalMessage: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        textAlign: 'center',
        marginBottom: Spacing.xl,
    },
    modalButtons: {
        flexDirection: 'row',
    },
    modalButton: {
        flex: 1,
        borderRadius: BorderRadius.md,
        overflow: 'hidden',
        marginRight: Spacing.md,
    },
    modalButtonLast: {
        marginRight: 0,
    },
    cancelButton: {
        backgroundColor: Colors.surface,
        padding: Spacing.md,
    },
    cancelButtonText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.text,
        textAlign: 'center',
    },
    confirmButton: {
        flex: 1,
    },
    confirmButtonGradient: {
        padding: Spacing.md,
    },
    confirmButtonText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.white,
        textAlign: 'center',
    },
});
