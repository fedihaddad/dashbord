import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../../constants/theme';
import { analyzeImage, analyzeSample } from '../../services/api';

export default function ScanScreen() {
    const { colors } = useTheme();
    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any | null>(null);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to make this work!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setResult(null);
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Sorry, we need camera permissions to make this work!');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setResult(null);
        }
    };

    const handleAnalyze = async () => {
        if (!image) return;

        setLoading(true);
        try {
            const analysisResult = await analyzeImage(image);
            setResult(analysisResult);
        } catch (error) {
            Alert.alert('Error', 'Failed to analyze image. Make sure the backend is running.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAnalyzeSample = async () => {
        setLoading(true);
        try {
            const analysisResult = await analyzeSample();
            setResult(analysisResult);
        } catch (error: any) {
            Alert.alert('Error', error?.message || 'Failed to analyze sample.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.contentContainer}>
            <View style={styles.header}>
                <View style={[styles.headerIcon, { backgroundColor: `${colors.neonPurple}20` }]}>
                    <Ionicons name="scan-circle" size={28} color={colors.neonPurple} />
                </View>
                <View style={styles.headerTextContainer}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>AI Plant Doctor</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.neonPurple }]}>Disease Detection</Text>
                </View>
            </View>

            <View style={[styles.card, { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.neonPurple + '40' }]}>
                <LinearGradient colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']} style={styles.cardGradient}>
                    <View style={[styles.imageContainer, { borderColor: image ? colors.neonPurple : colors.glassBorder, backgroundColor: colors.glassLight }]}>
                        {image ? (
                            <Image source={{ uri: image }} style={styles.image} />
                        ) : (
                            <View style={styles.placeholder}>
                                <Ionicons name="leaf-outline" size={64} color={colors.neonPurple + '60'} />
                                <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>No image selected</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.buttonContainer}>
                        <TouchableOpacity style={styles.actionButton} onPress={takePhoto}>
                            <LinearGradient
                                colors={['#00ff88', '#00cc6a']}
                                style={styles.gradientButton}
                            >
                                <Ionicons name="camera" size={24} color="#ffffff" />
                                <Text style={styles.buttonText}>Camera</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
                            <LinearGradient
                                colors={['#0088ff', '#0066cc']}
                                style={styles.gradientButton}
                            >
                                <Ionicons name="images" size={24} color="#ffffff" />
                                <Text style={styles.buttonText}>Gallery</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>

                    {image && !result && (
                        <TouchableOpacity
                            style={[styles.analyzeButton, loading && styles.disabledButton]}
                            onPress={handleAnalyze}
                            disabled={loading}
                        >
                            <LinearGradient
                                colors={['#aa00ff', '#8800cc']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.gradientButton}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#ffffff" />
                                ) : (
                                    <>
                                        <Ionicons name="analytics" size={24} color="#ffffff" />
                                        <Text style={styles.buttonText}>Analyze Plant</Text>
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                    {!image && (
                        <TouchableOpacity
                            style={[styles.analyzeButton, loading && styles.disabledButton]}
                            onPress={handleAnalyzeSample}
                            disabled={loading}
                        >
                            <LinearGradient
                                colors={['#00ffcc', '#00aa88']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.gradientButton}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#ffffff" />
                                ) : (
                                    <>
                                        <Ionicons name="color-filter" size={24} color="#ffffff" />
                                        <Text style={styles.buttonText}>Try Sample</Text>
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </LinearGradient>
            </View>

            {result && (
                <View style={[
                    styles.resultCard, 
                    { 
                        backgroundColor: colors.glass,
                        borderWidth: 2,
                        borderColor: result.healthy ? colors.healthy : colors.critical,
                    }
                ]}>
                    <LinearGradient
                        colors={result.healthy ? ['#00ff8820', '#00cc6a10'] : ['#ff004430', '#cc003320']}
                        style={styles.resultGradient}
                    >
                        <View style={[styles.resultIconContainer, { backgroundColor: result.healthy ? `${colors.healthy}30` : `${colors.critical}30` }]}>
                            <Ionicons 
                                name={result.healthy ? "checkmark-circle" : "alert-circle"} 
                                size={48} 
                                color={result.healthy ? colors.healthy : colors.critical} 
                            />
                        </View>
                        <Text style={[styles.resultTitle, { color: result.healthy ? colors.healthy : colors.critical }]}>
                            {result.healthy ? "Healthy Plant" : "Disease Detected"}
                        </Text>

                        <View style={styles.resultContent}>
                            <Text style={[styles.diseaseName, { color: colors.text }]}>{result.label}</Text>
                            <View style={styles.confidenceBar}>
                                <View style={[styles.confidenceBarBg, { backgroundColor: colors.glassLight }]}>
                                    <View style={[styles.confidenceBarFill, { 
                                        width: `${result.confidence * 100}%`,
                                        backgroundColor: result.healthy ? colors.healthy : colors.critical,
                                    }]} />
                                </View>
                                <Text style={[styles.confidence, { color: colors.textSecondary }]}>
                                    {(result.confidence * 100).toFixed(1)}% Confidence
                                </Text>
                            </View>

                            <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />

                            <View style={[styles.recommendationSection, { backgroundColor: colors.glassLight, borderColor: colors.glassBorder }]}>
                                <Text style={[styles.sectionTitle, { color: colors.neonPurple }]}>Recommendation</Text>
                                <Text style={[styles.recommendation, { color: colors.textSecondary }]}>{result.recommendation}</Text>
                            </View>
                        </View>
                    </LinearGradient>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: Spacing.md,
        paddingBottom: Spacing.xxl,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xl,
        paddingTop: Spacing.sm,
    },
    headerIcon: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    headerTextContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: FontSizes.xxl + 4,
        fontWeight: FontWeights.bold,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
        marginTop: 2,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    card: {
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
    },
    cardGradient: {
        padding: Spacing.lg,
    },
    imageContainer: {
        width: '100%',
        height: 300,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderStyle: 'dashed',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholder: {
        alignItems: 'center',
    },
    placeholderText: {
        marginTop: Spacing.md,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: Spacing.md,
        marginBottom: Spacing.md,
    },
    actionButton: {
        flex: 1,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
    },
    analyzeButton: {
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginTop: Spacing.sm,
    },
    disabledButton: {
        opacity: 0.6,
    },
    gradientButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    buttonText: {
        color: '#ffffff',
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    resultCard: {
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        ...Shadows.lg,
    },
    resultGradient: {
        padding: Spacing.xl,
        alignItems: 'center',
    },
    resultIconContainer: {
        width: 96,
        height: 96,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    resultTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: Spacing.xl,
    },
    resultContent: {
        width: '100%',
    },
    diseaseName: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.md,
        textAlign: 'center',
    },
    confidenceBar: {
        marginBottom: Spacing.lg,
    },
    confidenceBarBg: {
        height: 8,
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
        marginBottom: Spacing.xs,
    },
    confidenceBarFill: {
        height: '100%',
        borderRadius: BorderRadius.full,
    },
    confidence: {
        fontSize: FontSizes.sm,
        textAlign: 'center',
        fontWeight: FontWeights.semibold,
    },
    divider: {
        height: 1,
        marginBottom: Spacing.lg,
    },
    recommendationSection: {
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
    },
    sectionTitle: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    recommendation: {
        fontSize: FontSizes.sm,
        lineHeight: 22,
    },
});
