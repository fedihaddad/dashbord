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
            <View style={[styles.card, { backgroundColor: Colors.glass, borderWidth: 1.5, borderColor: Colors.neonBlue + '60' }]}>
                <LinearGradient colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']} style={styles.cardGradient}>
                    <View style={styles.headerRow}>
                        <View style={[styles.iconContainer, { backgroundColor: `${Colors.neonBlue}30` }]}>
                            <Ionicons name="person-add" size={48} color={Colors.neonBlue} />
                        </View>
                    </View>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join the Smart Farm</Text>

                    <Text style={styles.label}>Full name</Text>
                    <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={Colors.textSecondary + '80'} />

                    <Text style={styles.label}>Email</Text>
                    <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor={Colors.textSecondary + '80'} />

                    <Text style={styles.label}>Password</Text>
                    <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor={Colors.textSecondary + '80'} />

                    <TouchableOpacity style={[styles.actionButton, loading && styles.disabled]} onPress={handleRegister} disabled={loading}>
                        <LinearGradient colors={['#0088ff', '#0066cc']} style={styles.gradientButton}>
                            {loading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.buttonText}>Register</Text>}
                        </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.row}>
                        <Text style={styles.small}>Already have an account?</Text>
                        <TouchableOpacity onPress={goLogin}><Text style={styles.link}> Login</Text></TouchableOpacity>
                    </View>
                </LinearGradient>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.md, justifyContent: 'center' },
    card: { borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadows.neonBlue },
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
    subtitle: { fontSize: FontSizes.sm, color: Colors.neonBlue, marginTop: Spacing.xs, marginBottom: Spacing.xl, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 1, fontWeight: FontWeights.semibold },
    label: { color: Colors.textSecondary, marginTop: Spacing.md, marginBottom: 6, fontSize: FontSizes.sm, fontWeight: FontWeights.semibold, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: { backgroundColor: Colors.glassLight, borderRadius: BorderRadius.lg, padding: Spacing.md, color: Colors.text, borderWidth: 1, borderColor: Colors.glassBorder, fontSize: FontSizes.md },
    actionButton: { marginTop: Spacing.xl, borderRadius: BorderRadius.xl, overflow: 'hidden' },
    gradientButton: { padding: Spacing.md, alignItems: 'center' },
    buttonText: { color: Colors.white, fontWeight: FontWeights.bold, fontSize: FontSizes.md, textTransform: 'uppercase', letterSpacing: 0.5 },
    row: { flexDirection: 'row', marginTop: Spacing.lg, justifyContent: 'center' },
    small: { color: Colors.textSecondary, fontSize: FontSizes.sm },
    link: { color: Colors.neonBlue, marginLeft: 6, fontWeight: FontWeights.bold },
    disabled: { opacity: 0.6 }
});
