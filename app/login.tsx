import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Gradients, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../constants/theme';
import { login, getProfile } from '../services/auth';

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        setError(null);
        if (!email || !password) {
            setError('Please enter email and password');
            return;
        }
        setLoading(true);
        try {
            const token = await login(email, password);
            // Check if user has a PIN set. If not, go to set-pin flow.
            const profile = await getProfile();
            if (profile && !profile.hasPin) {
                router.replace('/set-pin');
            } else {
                router.replace('/');
            }
        } catch (e: any) {
            setError(e?.message || 'Unable to login');
        } finally {
            setLoading(false);
        }
    };

    const goRegister = () => router.push('/register');

    return (
        <View style={styles.container}>
            <View style={[styles.card, { backgroundColor: Colors.glass, borderWidth: 1.5, borderColor: Colors.neonGreen + '60' }]}>
                <LinearGradient colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']} style={styles.cardGradient}>
                    <View style={styles.headerRow}>
                        <View style={[styles.iconContainer, { backgroundColor: `${Colors.neonGreen}30` }]}>
                            <Ionicons name="person-circle" size={48} color={Colors.neonGreen} />
                        </View>
                    </View>
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Sign in to continue</Text>

                    <Text style={styles.label}>Email</Text>
                    <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor={Colors.textSecondary + '80'} />

                    <Text style={styles.label}>Password</Text>
                    <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor={Colors.textSecondary + '80'} />

                    <TouchableOpacity style={[styles.actionButton, loading && styles.disabled]} onPress={handleLogin} disabled={loading}>
                        <LinearGradient colors={['#00ff88', '#00cc6a']} style={styles.gradientButton}>
                            {loading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.buttonText}>Login</Text>}
                        </LinearGradient>
                    </TouchableOpacity>
                    {error ? <Text style={styles.error}>{error}</Text> : null}

                    <View style={styles.row}>
                        <Text style={styles.small}>Don't have an account?</Text>
                        <TouchableOpacity onPress={goRegister}><Text style={styles.link}> Register</Text></TouchableOpacity>
                    </View>
                </LinearGradient>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.md, justifyContent: 'center' },
    card: { borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadows.neonGreen },
    cardGradient: { padding: Spacing.xl },
    headerRow: { alignItems: 'center', marginBottom: Spacing.lg },
    iconContainer: {
        width: 96,
        height: 96,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
    },
    title: { fontSize: FontSizes.xxl + 4, fontWeight: FontWeights.bold, color: Colors.text, textAlign: 'center', letterSpacing: -0.5 },
    subtitle: { fontSize: FontSizes.sm, color: Colors.neonGreen, marginTop: Spacing.xs, marginBottom: Spacing.xl, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 1, fontWeight: FontWeights.semibold },
    label: { color: Colors.textSecondary, marginTop: Spacing.md, marginBottom: 6, fontSize: FontSizes.sm, fontWeight: FontWeights.semibold, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: Colors.glassLight, borderRadius: BorderRadius.lg, padding: Spacing.md, color: Colors.text, borderWidth: 1, borderColor: Colors.glassBorder, fontSize: FontSizes.md },
    actionButton: { marginTop: Spacing.xl, borderRadius: BorderRadius.xl, overflow: 'hidden' },
    gradientButton: { padding: Spacing.md, alignItems: 'center' },
    buttonText: { color: Colors.white, fontWeight: FontWeights.bold, fontSize: FontSizes.md, textTransform: 'uppercase', letterSpacing: 0.5 },
    row: { flexDirection: 'row', marginTop: Spacing.lg, justifyContent: 'center' },
    small: { color: Colors.textSecondary, fontSize: FontSizes.sm },
    link: { color: Colors.neonGreen, marginLeft: 6, fontWeight: FontWeights.bold },
    disabled: { opacity: 0.6 },
    error: { color: Colors.critical, marginTop: Spacing.sm, textAlign: 'center', fontWeight: FontWeights.semibold }
});
