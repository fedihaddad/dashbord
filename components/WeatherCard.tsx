import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../constants/theme';
import type { WeatherHourly } from '../types';

interface WeatherCardProps {
    hourlyForecast: WeatherHourly[];
    rainProbability: number;
    recommendation: string;
}

export default function WeatherCard({ hourlyForecast, rainProbability, recommendation }: WeatherCardProps) {
    const getRecommendationColor = () => {
        if (rainProbability > 70) return Colors.critical;
        if (rainProbability > 40) return Colors.warning;
        return Colors.healthy;
    };

    const formatTime = (date: Date) => {
        return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const statusColor = getRecommendationColor();

    return (
        <View style={styles.container}>
            {/* Recommendation Banner */}
            <LinearGradient
                colors={rainProbability > 50 ? ['#ff004430', '#cc003320'] : ['#00ff8830', '#00cc6a20']}
                style={[
                    styles.recommendationBanner, 
                    { 
                        borderWidth: 1.5, 
                        borderColor: statusColor,
                        backgroundColor: Colors.glass,
                    }
                ]}
            >
                <View style={[styles.iconCircle, { backgroundColor: `${statusColor}30` }]}>
                    <Ionicons
                        name={rainProbability > 50 ? 'rainy' : 'checkmark-circle'}
                        size={28}
                        color={statusColor}
                    />
                </View>
                <Text style={[styles.recommendationText, { color: statusColor }]}>
                    {recommendation === 'wait_for_rain' ? 'Rain Expected - Wait' : 'Safe to Irrigate'}
                </Text>
            </LinearGradient>

            {/* Hourly Forecast */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.forecastScroll}
            >
                {hourlyForecast.map((hour, index) => {
                    const rainColor = hour.rainProbability > 70 ? Colors.critical : hour.rainProbability > 40 ? Colors.warning : Colors.neonCyan;
                    return (
                        <View
                            key={index}
                            style={[
                                styles.hourCard, 
                                { 
                                    backgroundColor: Colors.glass,
                                    borderWidth: 1,
                                    borderColor: hour.rainProbability > 50 ? `${Colors.critical}50` : Colors.glassBorder,
                                }
                            ]}
                        >
                            <LinearGradient
                                colors={['rgba(255, 255, 255, 0.03)', 'rgba(255, 255, 255, 0.01)']}
                                style={styles.hourCardInner}
                            >
                                <Text style={styles.timeText}>{formatTime(hour.time)}</Text>

                                <Image
                                    source={{ uri: `https://openweathermap.org/img/wn/${hour.icon}@2x.png` }}
                                    style={styles.weatherIcon}
                                />

                                <Text style={styles.tempText}>{Math.round(hour.temperature)}°</Text>

                                <View style={[styles.rainContainer, { backgroundColor: `${rainColor}20` }]}>
                                    <Ionicons name="water" size={14} color={rainColor} />
                                    <Text style={[styles.rainText, { color: rainColor }]}>{Math.round(hour.rainProbability)}%</Text>
                                </View>

                                <Text style={styles.conditionText} numberOfLines={1}>{hour.weatherCondition}</Text>
                            </LinearGradient>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
    },
    recommendationBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
        marginBottom: Spacing.md,
        overflow: 'hidden',
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    recommendationText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        flex: 1,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    forecastScroll: {
        marginHorizontal: -Spacing.md,
        paddingHorizontal: Spacing.md,
    },
    hourCard: {
        borderRadius: BorderRadius.lg,
        marginRight: Spacing.sm,
        minWidth: 110,
        overflow: 'hidden',
    },
    hourCardInner: {
        padding: Spacing.md,
        alignItems: 'center',
    },
    timeText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.semibold,
        color: Colors.textSecondary,
        marginBottom: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    weatherIcon: {
        width: 56,
        height: 56,
        marginVertical: Spacing.xs,
    },
    tempText: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    rainContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        marginBottom: Spacing.sm,
    },
    rainText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        marginLeft: 4,
    },
    conditionText: {
        fontSize: FontSizes.xs,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
});
