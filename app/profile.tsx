import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Switch, Modal, TextInput, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';

// Load biometric at runtime
let LocalAuthentication: any | null = null;
function ensureLocalAuth() {
    if (LocalAuthentication) return LocalAuthentication;
    try {
        LocalAuthentication = require('expo-local-authentication');
        return LocalAuthentication;
    } catch {
        LocalAuthentication = null;
        return null;
    }
}

import {
    Colors,
    Spacing,
    BorderRadius,
    FontSizes,
    FontWeights,
    Shadows,
} from '../constants/theme';

import {
    getUser,
    logout,
    getBiometricEnabled,
    setBiometricEnabled,
    getProfile,
    verifyPin,
    setPin,
    removePin,
    getPinLength
} from '../services/auth';
import { getSettings, setDiscordWebhook } from '../services/api';

export default function ProfileScreen() {
    const router = useRouter();

    const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);
    const [biometricEnabled, setBiometric] = useState(false);
    const [hasPin, setHasPin] = useState(false);
    const [pinModalVisible, setPinModalVisible] = useState(false);
    const [pinMode, setPinMode] = useState<'change' | 'remove'>('change');
    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [pinLength, setPinLength] = useState<number>(4);
    const [pinLoading, setPinLoading] = useState(false);
    const [pwdModalVisible, setPwdModalVisible] = useState(false);
    const [currentPasswordInput, setCurrentPasswordInput] = useState('');
    const [newPasswordInput, setNewPasswordInput] = useState('');
    const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
    const [pwdLoading, setPwdLoading] = useState(false);
    const [webhook, setWebhook] = useState<string>('');
    const [webhookLoading, setWebhookLoading] = useState(false);

    useEffect(() => {
        (async () => {
            setUser(await getUser());
            setBiometric(await getBiometricEnabled());
            try {
                const profile = await getProfile();
                setHasPin(!!profile?.hasPin);
            } catch (e) {}
            try {
                const s = await getSettings();
                if (s && s.discordControlWebhook) setWebhook(String(s.discordControlWebhook));
            } catch (e) {}
            try {
                const pl = await getPinLength();
                setPinLength(pl || 4);
            } catch (e) {}
        })();
    }, []);

    const handleLogout = async () => {
        await logout();
        router.replace('/login');
    };

    const openChangePin = () => {
        setPinMode('change');
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
        setPinModalVisible(true);
    };

    const openRemovePin = () => {
        setPinMode('remove');
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
        setPinModalVisible(true);
    };

    const handleChangePin = async () => {
        if (!currentPin) return Alert.alert('Validation', 'Enter current PIN');
        if (!newPin || newPin.length < 4 || newPin.length > 6) return Alert.alert('Validation', 'New PIN must be 4-6 digits');
        if (newPin !== confirmPin) return Alert.alert('Validation', 'PIN confirmation does not match');
        setPinLoading(true);
        try {
            await verifyPin(currentPin);
            await setPin(newPin);
            setPinModalVisible(false);
            setHasPin(true);
            Alert.alert('Success', 'PIN changed successfully');
        } catch (e: any) {
            Alert.alert('Error', e?.message || 'Failed to change PIN');
        } finally {
            setPinLoading(false);
        }
    };

    const handleRemovePin = async () => {
        if (!currentPin) return Alert.alert('Validation', 'Enter current PIN');
        setPinLoading(true);
        try {
            await verifyPin(currentPin);
            await removePin();
            setPinModalVisible(false);
            setHasPin(false);
            Alert.alert('Success', 'PIN removed');
        } catch (e: any) {
            Alert.alert('Error', e?.message || 'Failed to remove PIN');
        } finally {
            setPinLoading(false);
        }
    };

    const toggleBiometric = async () => {
        const LA = ensureLocalAuth();
        if (!LA)
            return Alert.alert(
                'Unavailable',
                'Biometric module is not installed on this device.'
            );

        try {
            const available = await LA.hasHardwareAsync();
            if (!available)
                return Alert.alert(
                    'Not available',
                    'This device has no biometric hardware.'
                );

            const supported = await LA.supportedAuthenticationTypesAsync();
            if (!supported || supported.length === 0)
                return Alert.alert('Not supported', 'No supported biometric types.');

            const result = await LA.authenticateAsync({
                promptMessage: biometricEnabled
                    ? 'Confirm disabling biometric login'
                    : 'Enable biometric login',
            });

            if (result.success) {
                await setBiometricEnabled(!biometricEnabled);
                setBiometric(!biometricEnabled);
                Alert.alert(
                    'Success',
                    biometricEnabled
                        ? 'Biometric login disabled'
                        : 'Biometric login enabled'
                );
            } else {
                Alert.alert('Failed', 'Biometric verification failed.');
            }
        } catch (e) {
            console.error(e);
            Alert.alert('Error', 'An error occurred.');
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Header Section */}
            <View style={styles.header}>
                <View style={[styles.headerIconBg, { backgroundColor: `${Colors.neonPink}20` }]}>
                    <Text style={[styles.headerIcon, { color: Colors.neonPink }]}>👤</Text>
                </View>
                <View style={styles.headerText}>
                    <Text style={styles.headerTitle}>My Account</Text>
                    <Text style={styles.headerSubtitle}>Settings & Security</Text>
                </View>
            </View>

            {/* Integrations Card */}
            <View style={[styles.card, { backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.neonCyan + '40' }]}>
                <Text style={styles.sectionTitle}>Integrations</Text>
                <Text style={styles.label}>Discord Control Webhook</Text>
                <TextInput value={webhook} onChangeText={setWebhook} placeholder="https://discord.com/api/webhooks/..." style={styles.input} autoCapitalize="none" />
                <View style={{ flexDirection: 'row', marginTop: 12 }}>
                    <TouchableOpacity style={[styles.modalButton, { marginRight: 8 }]} onPress={async () => {
                        // clear
                        setWebhook('');
                        setWebhookLoading(false);
                    }}>
                        <Text style={styles.modalButtonText}>Clear</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.modalButton, { backgroundColor: Colors.primary }]} onPress={async () => {
                        if (!webhook || !webhook.startsWith('http')) return Alert.alert('Validation', 'Enter a valid webhook URL');
                        setWebhookLoading(true);
                        try {
                            await setDiscordWebhook(webhook);
                            Alert.alert('Saved', 'Discord webhook saved');
                        } catch (e: any) {
                            Alert.alert('Error', e?.message || 'Failed to save webhook');
                        } finally {
                            setWebhookLoading(false);
                        }
                    }}>
                        <Text style={[styles.modalButtonText, { color: Colors.white }]}>{webhookLoading ? 'Saving...' : 'Save'}</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Avatar Card */}
            <View style={styles.avatarCard}>
                <View style={[styles.avatarCircle, { borderColor: Colors.neonGreen, backgroundColor: `${Colors.neonGreen}20` }]}>
                    <Text style={[styles.avatarText, { color: Colors.neonGreen }]}>
                        {(user?.name || 'U').slice(0, 1).toUpperCase()}
                    </Text>
                </View>
                <Text style={styles.name}>{user?.name ?? 'Unknown User'}</Text>
                <Text style={styles.email}>{user?.email ?? 'No email available'}</Text>
            </View>

            {/* Information Card */}
            <View style={[styles.card, { backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.glassBorder }]}>
                <Text style={styles.sectionTitle}>Account Information</Text>

                <View style={styles.rowItem}>
                    <Text style={styles.label}>Name</Text>
                    <Text style={styles.value}>{user?.name ?? '—'}</Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.rowItem}>
                    <Text style={styles.label}>Email</Text>
                    <Text style={styles.value}>{user?.email ?? '—'}</Text>
                </View>
            </View>

            {/* Settings Card */}
            <View style={[styles.card, { backgroundColor: Colors.glass, borderWidth: 1, borderColor: Colors.neonPurple + '40' }]}>
                <Text style={styles.sectionTitle}>Security</Text>

                <View style={styles.rowBetween}>
                    <View>
                        <Text style={styles.label}>Biometric Login</Text>
                        <Text style={styles.valueSmall}>
                            {biometricEnabled ? 'Enabled' : 'Disabled'}
                        </Text>
                    </View>
                    <Switch value={biometricEnabled} onValueChange={toggleBiometric} />
                </View>
                <View style={styles.separator} />
                {hasPin ? (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <TouchableOpacity style={styles.pinBtn} onPress={openChangePin}>
                            <Text style={styles.pinBtnText}>Change PIN</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.pinBtn, { backgroundColor: Colors.danger }]} onPress={openRemovePin}>
                            <Text style={[styles.pinBtnText, { color: Colors.white }]}>Remove PIN</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity style={styles.pinBtn} onPress={() => router.push('/set-pin')}>
                        <Text style={styles.pinBtnText}>Set PIN</Text>
                    </TouchableOpacity>
                )}

                <View style={{ height: 12 }} />
                <TouchableOpacity style={[styles.pinBtn, { backgroundColor: Colors.surface }]} onPress={() => setPwdModalVisible(true)}>
                    <Text style={[styles.pinBtnText, { fontWeight: '700' }]}>Change Password</Text>
                </TouchableOpacity>
            </View>

            {/* PIN Modal */}
            <Modal visible={pinModalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.sectionTitle}>{pinMode === 'change' ? 'Change PIN' : 'Remove PIN'}</Text>
                        <Text style={{ color: Colors.textSecondary, marginBottom: 8 }}>{pinMode === 'change' ? 'Verify current PIN and set a new one.' : 'Enter current PIN to remove it.'}</Text>

                        <Text style={styles.label}>Current PIN</Text>
                        <TextInput value={currentPin} onChangeText={(v) => setCurrentPin(v.replace(/[^0-9]/g, ''))} keyboardType="numeric" secureTextEntry style={styles.input} />

                        {pinMode === 'change' && (
                            <>
                                <Text style={styles.label}>New PIN</Text>
                                <TextInput value={newPin} onChangeText={(v) => setNewPin(v.replace(/[^0-9]/g, ''))} keyboardType="numeric" secureTextEntry style={styles.input} maxLength={6} />

                                <Text style={styles.label}>Confirm PIN</Text>
                                <TextInput value={confirmPin} onChangeText={(v) => setConfirmPin(v.replace(/[^0-9]/g, ''))} keyboardType="numeric" secureTextEntry style={styles.input} maxLength={6} />
                            </>
                        )}

                        <View style={{ flexDirection: 'row', marginTop: 12 }}>
                            <TouchableOpacity style={[styles.modalButton, { marginRight: 8 }]} onPress={() => setPinModalVisible(false)} disabled={pinLoading}>
                                <Text style={styles.modalButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, { backgroundColor: Colors.primary }]} onPress={pinMode === 'change' ? handleChangePin : handleRemovePin} disabled={pinLoading}>
                                <Text style={[styles.modalButtonText, { color: Colors.white }]}>{pinLoading ? 'Processing...' : (pinMode === 'change' ? 'Save' : 'Remove')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Change Password Modal */}
            <Modal visible={pwdModalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.sectionTitle}>Change Password</Text>
                        <Text style={{ color: Colors.textSecondary, marginBottom: 8 }}>Enter your current password and choose a new one.</Text>

                        <Text style={styles.label}>Current Password</Text>
                        <TextInput value={currentPasswordInput} onChangeText={(v) => setCurrentPasswordInput(v)} secureTextEntry style={styles.input} />

                        <Text style={styles.label}>New Password</Text>
                        <TextInput value={newPasswordInput} onChangeText={(v) => setNewPasswordInput(v)} secureTextEntry style={styles.input} />

                        <Text style={styles.label}>Confirm New Password</Text>
                        <TextInput value={confirmPasswordInput} onChangeText={(v) => setConfirmPasswordInput(v)} secureTextEntry style={styles.input} />

                        <View style={{ flexDirection: 'row', marginTop: 12 }}>
                            <TouchableOpacity style={[styles.modalButton, { marginRight: 8 }]} onPress={() => setPwdModalVisible(false)} disabled={pwdLoading}>
                                <Text style={styles.modalButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, { backgroundColor: Colors.primary }]} onPress={async () => {
                                if (!currentPasswordInput) return Alert.alert('Validation', 'Enter current password');
                                if (!newPasswordInput || newPasswordInput.length < 4) return Alert.alert('Validation', 'New password must be at least 4 characters');
                                if (newPasswordInput !== confirmPasswordInput) return Alert.alert('Validation', 'Password confirmation does not match');
                                setPwdLoading(true);
                                try {
                                    const { changePassword } = await import('../services/auth');
                                    await changePassword(currentPasswordInput, newPasswordInput);
                                    setPwdModalVisible(false);
                                    setCurrentPasswordInput(''); setNewPasswordInput(''); setConfirmPasswordInput('');
                                    Alert.alert('Success', 'Password changed successfully');
                                } catch (e: any) {
                                    Alert.alert('Error', e?.message || 'Failed to change password');
                                } finally {
                                    setPwdLoading(false);
                                }
                            }} disabled={pwdLoading}>
                                <Text style={[styles.modalButtonText, { color: Colors.white }]}>{pwdLoading ? 'Processing...' : 'Save'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: Spacing.lg,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 24,
    },
    headerIconBg: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    headerIcon: {
        fontSize: 28,
    },
    headerText: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: Colors.text,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        marginTop: 2,
        color: Colors.neonPink,
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },

    avatarCard: {
        alignItems: 'center',
        marginBottom: 28,
    },
    avatarCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        ...Shadows.neonGreen,
    },
    avatarText: {
        fontSize: 48,
        fontWeight: 'bold',
    },
    name: {
        fontSize: 22,
        fontWeight: '600',
        marginTop: 10,
        color: Colors.text,
    },
    email: {
        color: Colors.textSecondary,
        fontSize: 14,
    },

    card: {
        width: '100%',
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
        ...Shadows.md,
    },

    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: '700',
        marginBottom: 12,
        color: Colors.neonCyan,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },

    rowItem: {
        paddingVertical: 8,
    },

    label: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
    },

    value: {
        color: Colors.text,
        fontSize: FontSizes.md,
        marginTop: 4,
    },

    valueSmall: {
        color: Colors.textSecondary,
        fontSize: FontSizes.sm,
        marginTop: 4,
    },

    separator: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.06)',
        marginVertical: 10,
    },

    rowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
    },

    logoutButton: {
        marginTop: 8,
        backgroundColor: Colors.critical,
        paddingVertical: 16,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: Colors.critical,
        ...Shadows.neonPink,
    },
    logoutText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    pinBtn: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, borderRadius: BorderRadius.md, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center' },
    pinBtnText: { color: Colors.text, fontWeight: '700' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: Spacing.md },
    modalCard: { backgroundColor: Colors.glass, borderRadius: BorderRadius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.glassBorder },
    input: { backgroundColor: Colors.background, borderRadius: BorderRadius.sm, padding: Spacing.sm, color: Colors.text, borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)', marginTop: 6 },
    modalButton: { flex: 1, padding: 12, borderRadius: BorderRadius.lg, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center' },
    modalButtonText: { color: Colors.text, fontWeight: '700' }
});
