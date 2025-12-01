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
        if (rainProbability > 70) return Colors.danger;
        if (rainProbability > 40) return Colors.warning;
        return Colors.success;
    };

    const formatTime = (date: Date) => {
        return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <View style={styles.container}>
            {/* Recommendation Banner */}
            <View
                style={[styles.recommendationBanner, Shadows.md, { backgroundColor: getRecommendationColor() }]}
            >
                <Ionicons
                    name={rainProbability > 50 ? 'rainy' : 'checkmark-circle'}
                    size={24}
                    color={Colors.white}
                />
                <Text style={styles.recommendationText}>
                    {recommendation === 'wait_for_rain' ? '⚠️ Rain Expected - Don\'t Water' : '✅ Safe to Water'}
                </Text>
            </View>

            {/* Hourly Forecast */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.forecastScroll}
            >
                {hourlyForecast.map((hour, index) => (
                    <LinearGradient
                        key={index}
                        colors={[Colors.cardBackground, Colors.surface]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                        style={[styles.hourCard, Shadows.sm]}
                    >
                        <Text style={styles.timeText}>{formatTime(hour.time)}</Text>

                        <Image
                            source={{ uri: `https://openweathermap.org/img/wn/${hour.icon}@2x.png` }}
                            style={styles.weatherIcon}
                        />

                        <Text style={styles.tempText}>{Math.round(hour.temperature)}°C</Text>

                        <View style={styles.rainContainer}>
                            <Ionicons name="water" size={16} color={Colors.info} />
                            <Text style={styles.rainText}>{Math.round(hour.rainProbability)}%</Text>
                        </View>

                        <Text style={styles.conditionText}>{hour.weatherCondition}</Text>
                    </LinearGradient>
                ))}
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
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
    },
    recommendationText: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        color: Colors.white,
        marginLeft: Spacing.sm,
        flex: 1,
    },
    forecastScroll: {
        marginHorizontal: -Spacing.md,
        paddingHorizontal: Spacing.md,
    },
    hourCard: {
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginRight: Spacing.sm,
        alignItems: 'center',
        minWidth: 100,
    },
    timeText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
        color: Colors.textSecondary,
        marginBottom: Spacing.xs,
    },
    weatherIcon: {
        width: 50,
        height: 50,
        marginVertical: Spacing.xs,
    },
    tempText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    rainContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    rainText: {
        fontSize: FontSizes.sm,
        color: Colors.info,
        marginLeft: 4,
    },
    conditionText: {
        fontSize: FontSizes.xs,
        color: Colors.textSecondary,
    },
});
