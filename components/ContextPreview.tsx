import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';
import type { SystemContext } from '../services/chatbot';

interface ContextPreviewProps {
    context: SystemContext | null;
    onClose: () => void;
    onEdit?: () => void;
}

export default function ContextPreview({ context, onClose, onEdit }: ContextPreviewProps) {
    const { colors } = useTheme();

    if (!context) return null;

    return (
        <View style={[styles.container, { backgroundColor: colors.glass, borderColor: colors.neonGreen + '60' }]}>
            <LinearGradient
                colors={[`${colors.neonGreen}20`, `${colors.neonGreen}10`]}
                style={styles.gradient}
            >
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <View style={[styles.iconContainer, { backgroundColor: `${colors.neonGreen}30` }]}>
                            <Ionicons name="information-circle" size={20} color={colors.neonGreen} />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>Including System Context</Text>
                    </View>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>
                    {context.sensors && (
                        <View style={styles.contextItem}>
                            <Ionicons name="pulse" size={16} color={colors.neonGreen} />
                            <View style={styles.contextItemText}>
                                <Text style={[styles.contextLabel, { color: colors.textSecondary }]}>Sensors</Text>
                                <Text style={[styles.contextValue, { color: colors.text }]}>
                                    Soil: {context.sensors.soilHumidity?.value || 'N/A'}% • 
                                    Temp: {context.sensors.dht22?.temperature || 'N/A'}°C • 
                                    Humidity: {context.sensors.dht22?.humidity || 'N/A'}%
                                </Text>
                            </View>
                        </View>
                    )}

                    {context.pump && (
                        <View style={styles.contextItem}>
                            <Ionicons name="water" size={16} color={colors.neonBlue} />
                            <View style={styles.contextItemText}>
                                <Text style={[styles.contextLabel, { color: colors.textSecondary }]}>Pump</Text>
                                <Text style={[styles.contextValue, { color: colors.text }]}>
                                    {context.pump.isRunning ? 'Running' : 'Idle'} • 
                                    Runtime: {context.pump.totalRuntime || 0} min
                                </Text>
                            </View>
                        </View>
                    )}

                    {context.weather && (
                        <View style={styles.contextItem}>
                            <Ionicons name="partly-sunny" size={16} color={colors.neonCyan} />
                            <View style={styles.contextItemText}>
                                <Text style={[styles.contextLabel, { color: colors.textSecondary }]}>Weather</Text>
                                <Text style={[styles.contextValue, { color: colors.text }]}>
                                    {context.weather.willRain ? 'Rain Expected' : 'Clear'} • 
                                    {Math.round(context.weather.rainProbability)}% probability
                                </Text>
                            </View>
                        </View>
                    )}
                </View>

                {onEdit && (
                    <TouchableOpacity
                        onPress={onEdit}
                        style={[styles.editButton, { backgroundColor: colors.glassLight, borderColor: colors.glassBorder }]}
                    >
                        <Ionicons name="create-outline" size={16} color={colors.neonPurple} />
                        <Text style={[styles.editButtonText, { color: colors.neonPurple }]}>Edit Context</Text>
                    </TouchableOpacity>
                )}
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: Spacing.md,
        marginBottom: Spacing.md,
        borderRadius: BorderRadius.xl,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    gradient: {
        padding: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    title: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    closeButton: {
        padding: Spacing.xs,
    },
    content: {
        gap: Spacing.sm,
    },
    contextItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    contextItemText: {
        flex: 1,
        marginLeft: Spacing.sm,
    },
    contextLabel: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    contextValue: {
        fontSize: FontSizes.sm,
        lineHeight: 18,
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        marginTop: Spacing.sm,
    },
    editButtonText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.bold,
        marginLeft: Spacing.xs,
    },
});

