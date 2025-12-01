import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Gradients, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../../constants/theme';
import { analyzeImage, analyzeSample } from '../../services/api';

export default function ScanScreen() {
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
        } catch (error) {
            Alert.alert('Error', error?.message || 'Failed to analyze sample.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <View style={styles.header}>
                <Ionicons name="scan-circle" size={32} color={Colors.primary} />
                <Text style={styles.headerTitle}>AI Plant Doctor</Text>
            </View>

            <View style={styles.card}>
                <View style={styles.imageContainer}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.image} />
                    ) : (
                        <View style={styles.placeholder}>
                            <Ionicons name="leaf-outline" size={64} color={Colors.textSecondary} />
                            <Text style={styles.placeholderText}>No image selected</Text>
                        </View>
                    )}
                </View>

                <View style={styles.buttonContainer}>
                    <TouchableOpacity style={styles.actionButton} onPress={takePhoto}>
                        <LinearGradient
                            colors={Gradients.primary}
                            style={styles.gradientButton}
                        >
                            <Ionicons name="camera" size={24} color={Colors.white} />
                            <Text style={styles.buttonText}>Camera</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
                        <LinearGradient
                            colors={Gradients.secondary}
                            style={styles.gradientButton}
                        >
                            <Ionicons name="images" size={24} color={Colors.white} />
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
                            colors={['#8E2DE2', '#4A00E0']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.gradientButton}
                        >
                            {loading ? (
                                <ActivityIndicator color={Colors.white} />
                            ) : (
                                <>
                                    <Ionicons name="analytics" size={24} color={Colors.white} />
                                    <Text style={styles.buttonText}>Analyze Plant</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                )}
                {/* Try sample button for web testing */}
                {!image && (
                    <TouchableOpacity
                        style={[styles.analyzeButton, loading && styles.disabledButton]}
                        onPress={handleAnalyzeSample}
                        disabled={loading}
                    >
                        <LinearGradient
                            colors={['#00A3FF', '#0077CC']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.gradientButton}
                        >
                            {loading ? (
                                <ActivityIndicator color={Colors.white} />
                            ) : (
                                <>
                                    <Ionicons name="color-filter" size={24} color={Colors.white} />
                                    <Text style={styles.buttonText}>Try Sample</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                )}
            </View>

            {result && (
                <View style={styles.resultCard}>
                    <View style={[styles.resultHeader, { backgroundColor: result.healthy ? Colors.success : Colors.danger }]}>
                        <Ionicons name={result.healthy ? "checkmark-circle" : "alert-circle"} size={32} color={Colors.white} />
                        <Text style={styles.resultTitle}>
                            {result.healthy ? "Healthy Plant" : "Disease Detected"}
                        </Text>
                    </View>

                    <View style={styles.resultContent}>
                        <Text style={styles.diseaseName}>{result.label}</Text>
                        <Text style={styles.confidence}>Confidence: {(result.confidence * 100).toFixed(1)}%</Text>

                        <View style={styles.divider} />

                        <Text style={styles.sectionTitle}>Recommendation:</Text>
                        <Text style={styles.recommendation}>{result.recommendation}</Text>
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    contentContainer: {
        padding: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    headerTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginLeft: Spacing.md,
    },
    card: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        ...Shadows.md,
        marginBottom: Spacing.lg,
    },
    imageContainer: {
        width: '100%',
        height: 300,
        backgroundColor: Colors.background,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.border,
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
        marginTop: Spacing.sm,
        color: Colors.textSecondary,
        fontSize: FontSizes.md,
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
        opacity: 0.7,
    },
    gradientButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    buttonText: {
        color: Colors.white,
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
    },
    resultCard: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        ...Shadows.lg,
    },
    resultHeader: {
        padding: Spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    resultTitle: {
        color: Colors.white,
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
    },
    resultContent: {
        padding: Spacing.lg,
    },
    diseaseName: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    confidence: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        marginBottom: Spacing.lg,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginBottom: Spacing.lg,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginBottom: Spacing.sm,
    },
    recommendation: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
        lineHeight: 24,
    },
});
