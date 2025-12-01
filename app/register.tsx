import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Gradients, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../constants/theme';
import { register } from '../services/auth';

export default function RegisterScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password) return Alert.alert('Validation', 'Please fill all fields');
        setLoading(true);
        try {
            const token = await register({ name, email, password });
            await AsyncStorage.setItem('authToken', token);
            router.replace('/');
        } catch (e: any) {
            Alert.alert('Register failed', e?.message || 'Unable to register');
        } finally {
            setLoading(false);
        }
    };

    const goLogin = () => router.push('/login');

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.headerRow}>
                    <Ionicons name="person-add" size={36} color={Colors.primary} />
                    <Text style={styles.title}>Create Account</Text>
                </View>

                <Text style={styles.label}>Full name</Text>
                <TextInput style={styles.input} value={name} onChangeText={setName} />

                <Text style={styles.label}>Email</Text>
                <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

                <Text style={styles.label}>Password</Text>
                <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

                <TouchableOpacity style={[styles.actionButton, loading && styles.disabled]} onPress={handleRegister} disabled={loading}>
                    <LinearGradient colors={Gradients.primary} style={styles.gradientButton}>
                        {loading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.buttonText}>Register</Text>}
                    </LinearGradient>
                </TouchableOpacity>

                <View style={styles.row}>
                    <Text style={styles.small}>Already have an account?</Text>
                    <TouchableOpacity onPress={goLogin}><Text style={styles.link}> Login</Text></TouchableOpacity>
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
});
