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
            <View style={styles.card}>
                <View style={styles.headerRow}>
                    <Ionicons name="person-circle" size={36} color={Colors.primary} />
                    <Text style={styles.title}>Welcome Back</Text>
                </View>

                <Text style={styles.label}>Email</Text>
                <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

                <Text style={styles.label}>Password</Text>
                <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

                <TouchableOpacity style={[styles.actionButton, loading && styles.disabled]} onPress={handleLogin} disabled={loading}>
                    <LinearGradient colors={Gradients.primary} style={styles.gradientButton}>
                        {loading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.buttonText}>Login</Text>}
                    </LinearGradient>
                </TouchableOpacity>
                {error ? <Text style={styles.error}>{error}</Text> : null}

                <View style={styles.row}>
                    <Text style={styles.small}>Don't have an account?</Text>
                    <TouchableOpacity onPress={goRegister}><Text style={styles.link}> Register</Text></TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.md, justifyContent: 'center' },
    card: { backgroundColor: Colors.cardBackground, borderRadius: BorderRadius.xl, padding: Spacing.lg, ...Shadows.md },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
    title: { fontSize: FontSizes.xxl, fontWeight: FontWeights.bold, color: Colors.text },
    label: { color: Colors.textSecondary, marginTop: Spacing.sm, marginBottom: 6 },
    input: { backgroundColor: Colors.background, borderRadius: BorderRadius.sm, padding: Spacing.sm, color: Colors.text, borderWidth: 1, borderColor: Colors.border },
    actionButton: { marginTop: Spacing.lg, borderRadius: BorderRadius.lg, overflow: 'hidden' },
    gradientButton: { padding: Spacing.md, alignItems: 'center' },
    buttonText: { color: Colors.white, fontWeight: FontWeights.bold },
    row: { flexDirection: 'row', marginTop: Spacing.md, justifyContent: 'center' },
    small: { color: Colors.textSecondary },
    link: { color: Colors.primary, marginLeft: 6 },
    disabled: { opacity: 0.7 }
    ,
    error: { color: Colors.danger, marginTop: Spacing.sm, textAlign: 'center' }
});
