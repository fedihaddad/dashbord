import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../constants/theme';
import { setPin, setBiometricEnabled } from '../services/auth';

export default function SetPinScreen() {
    const router = useRouter();
    const [pin, setPinValue] = useState('');
    const [confirm, setConfirm] = useState('');
    const [length, setLength] = useState<number>(4);
    const [loading, setLoading] = useState(false);

    const handleSet = async () => {
        if (pin.length !== length) return Alert.alert('Validation', `PIN must be exactly ${length} digits`);
        if (pin !== confirm) return Alert.alert('Validation', 'PIN and confirmation do not match');
        setLoading(true);
        try {
            await setPin(pin);
            // Ask to enable biometric on this device
            try {
                // dynamically require expo-local-authentication
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const LocalAuthentication = require('expo-local-authentication');
                const available = await LocalAuthentication.hasHardwareAsync();
                if (available) {
                    const { success } = await LocalAuthentication.authenticateAsync({ promptMessage: 'Enable biometric for quick unlock?' });
                    if (success) {
                        await setBiometricEnabled(true);
                    }
                }
            } catch (e) {
                // ignore biometric availability errors
            }

            router.replace('/');
        } catch (e: any) {
            Alert.alert('Error', e?.message || 'Failed to set PIN');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={[styles.card, { backgroundColor: Colors.glass, borderWidth: 1.5, borderColor: Colors.neonPurple + '60' }]}>
                <View style={[styles.iconHeader, { backgroundColor: `${Colors.neonPurple}30` }]}>
                    <Ionicons name="lock-closed" size={36} color={Colors.neonPurple} />
                </View>
                <Text style={styles.title}>Set a PIN</Text>
                <Text style={styles.subtitle}>Choose a 4-6 digit PIN to unlock the app quickly.</Text>

                <Text style={styles.label}>PIN length</Text>
                <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                    <TouchableOpacity onPress={() => setLength(4)} style={[styles.lengthBtn, length === 4 && styles.lengthBtnActive]}>
                        <Text style={[styles.lengthBtnText, length === 4 && styles.lengthBtnTextActive]}>4 digits</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setLength(6)} style={[styles.lengthBtn, length === 6 && styles.lengthBtnActive]}>
                        <Text style={[styles.lengthBtnText, length === 6 && styles.lengthBtnTextActive]}>6 digits</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>PIN</Text>
                <TextInput style={styles.input} value={pin} onChangeText={(v) => setPinValue(v.replace(/[^0-9]/g, ''))} keyboardType="numeric" secureTextEntry maxLength={length} placeholderTextColor={Colors.textSecondary + '80'} />

                <Text style={styles.label}>Confirm PIN</Text>
                <TextInput style={styles.input} value={confirm} onChangeText={(v) => setConfirm(v.replace(/[^0-9]/g, ''))} keyboardType="numeric" secureTextEntry maxLength={length} placeholderTextColor={Colors.textSecondary + '80'} />

                <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={handleSet} disabled={loading}>
                    <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save PIN'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', padding: Spacing.md },
    card: { 
        backgroundColor: Colors.cardBackground, 
        borderRadius: BorderRadius.xl, 
        padding: Spacing.lg,
        ...Platform.select({
            web: {
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.23)',
            },
            default: {
                ...Shadows.md,
            },
        }),
    },
    title: { fontSize: FontSizes.xxl, fontWeight: FontWeights.bold, color: Colors.text, marginBottom: Spacing.sm },
    subtitle: { color: Colors.textSecondary, marginBottom: Spacing.md },
    label: { color: Colors.textSecondary, marginTop: Spacing.sm },
    input: { backgroundColor: Colors.background, borderRadius: BorderRadius.sm, padding: Spacing.sm, color: Colors.text, borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)', marginTop: 6 },
    button: { marginTop: Spacing.lg, backgroundColor: Colors.primary, padding: Spacing.md, borderRadius: BorderRadius.lg, alignItems: 'center' },
    buttonText: { color: Colors.white, fontWeight: FontWeights.semibold },
    lengthBtn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginRight: 8, backgroundColor: 'transparent' },
    lengthBtnActive: { backgroundColor: Colors.surface, borderColor: Colors.primary },
    lengthBtnText: { color: Colors.textSecondary },
    lengthBtnTextActive: { color: Colors.text, fontWeight: '700' }
});
