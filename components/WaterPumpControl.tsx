import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ActivityIndicator, Platform } from 'react-native';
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

    const buttonGlow = isRunning ? Shadows.neonPink : Shadows.neonGreen;

    return (
        <>
            <TouchableOpacity
                onPress={handlePress}
                disabled={disabled || loading}
                activeOpacity={0.9}
            >
                <LinearGradient
                    colors={isRunning ? ['#ff0044', '#cc0033'] : ['#00ff88', '#00cc6a']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.button,
                        buttonGlow,
                        disabled && styles.disabled,
                        { borderWidth: 2, borderColor: isRunning ? Colors.critical : Colors.neonGreen }
                    ]}
                >
                    <View style={styles.glassEffect}>
                        {loading ? (
                            <ActivityIndicator size="large" color={Colors.white} />
                        ) : (
                            <>
                                <View style={[styles.iconPulse, { backgroundColor: `${Colors.white}20` }]}>
                                    <Ionicons
                                        name={isRunning ? 'stop-circle' : 'play-circle'}
                                        size={64}
                                        color={Colors.white}
                                    />
                                </View>
                                <Text style={styles.buttonText}>
                                    {isRunning ? 'STOP IRRIGATION' : 'START IRRIGATION'}
                                </Text>
                                <View style={[styles.statusBadge, { backgroundColor: `${Colors.white}20` }]}>
                                    <View style={[styles.statusDot, { backgroundColor: isRunning ? Colors.white : Colors.neonGreen }]} />
                                    <Text style={styles.statusText}>
                                        {isRunning ? 'System Active' : 'System Ready'}
                                    </Text>
                                </View>
                            </>
                        )}
                    </View>
                </LinearGradient>
            </TouchableOpacity>

            <Modal
                visible={showConfirmation}
                transparent
                animationType="fade"
                onRequestClose={handleCancel}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { borderWidth: 1.5, borderColor: pendingAction === 'start' ? Colors.neonGreen : Colors.critical }]}>
                        <LinearGradient
                            colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
                            style={styles.modalGlass}
                        >
                            <View style={[styles.modalIconContainer, { backgroundColor: pendingAction === 'start' ? `${Colors.neonGreen}30` : `${Colors.critical}30` }]}>
                                <Ionicons
                                    name="alert-circle"
                                    size={48}
                                    color={pendingAction === 'start' ? Colors.neonGreen : Colors.critical}
                                />
                            </View>
                            <Text style={styles.modalTitle}>Confirm Action</Text>
                            <Text style={styles.modalMessage}>
                                Are you sure you want to {pendingAction} the irrigation system?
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
                                        colors={pendingAction === 'start' ? ['#00ff88', '#00cc6a'] : ['#ff0044', '#cc0033']}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                        style={styles.confirmButtonGradient}
                                    >
                                        <Text style={styles.confirmButtonText}>Confirm</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </LinearGradient>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    button: {
        borderRadius: BorderRadius.xl,
        minHeight: 220,
        overflow: 'hidden',
    },
    glassEffect: {
        padding: Spacing.xxl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    disabled: {
        opacity: 0.5,
    },
    iconPulse: {
        width: 100,
        height: 100,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    buttonText: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.white,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginTop: Spacing.md,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        marginTop: Spacing.md,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: Spacing.xs,
    },
    statusText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.semibold,
        color: Colors.white,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    modalContent: {
        backgroundColor: Colors.glass,
        borderRadius: BorderRadius.xl,
        width: '100%',
        maxWidth: 400,
        overflow: 'hidden',
        ...Platform.select({
            web: {
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
            },
            default: {
                ...Shadows.lg,
            },
        }),
    },
    modalGlass: {
        padding: Spacing.xl,
    },
    modalIconContainer: {
        width: 80,
        height: 80,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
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
        lineHeight: 22,
    },
    modalButtons: {
        flexDirection: 'row',
    },
    modalButton: {
        flex: 1,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginRight: Spacing.md,
    },
    modalButtonLast: {
        marginRight: 0,
    },
    cancelButton: {
        backgroundColor: Colors.glassLight,
        padding: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
    },
    cancelButtonText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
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
        fontWeight: FontWeights.bold,
        color: Colors.white,
        textAlign: 'center',
    },
});
