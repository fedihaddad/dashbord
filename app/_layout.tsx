import { Stack, useRouter, usePathname } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator, TouchableOpacity, Modal, Text, TextInput, Platform } from 'react-native';
import { Colors } from '../constants/theme';
import { ThemeProvider } from '../constants/themeContext';
import { getToken, getPinLength, registerDeviceToken } from '../services/auth';

export default function RootLayout() {
    const router = useRouter();
    const pathname = usePathname();
    const [checking, setChecking] = useState(true);
    const [locked, setLocked] = useState(false);
    const [pinValue, setPinValue] = useState('');
    const [pinError, setPinError] = useState<string | null>(null);
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricTried, setBiometricTried] = useState(false);
    const [pinLength, setPinLength] = useState<number>(4);
    const hiddenInputRef = useRef<TextInput | null>(null);

    useEffect(() => {
        // Run once on mount. We intentionally avoid re-running on pathname changes
        // so the app only prompts for PIN when the user first opens the app.
        let mounted = true;
        (async () => {
            try {
                const auth = await import('../services/auth');
                await auth.initAuth();
                const token = await getToken();
                if (!token && mounted && !pathname.startsWith('/login') && !pathname.startsWith('/register')) {
                    router.replace('/login');
                }

                if (token && mounted && !pathname.startsWith('/login') && !pathname.startsWith('/register')) {
                    try {
                        const { getProfile } = await import('../services/auth');
                        const profile = await getProfile();
                        if (profile && profile.hasPin) {
                            setLocked(true);
                            try {
                                const pl = await getPinLength();
                                setPinLength(pl || 4);
                            } catch (e) {
                                setPinLength(4);
                            }

                            // detect biometric availability (local only)
                            try {
                                // eslint-disable-next-line @typescript-eslint/no-var-requires
                                const LocalAuthentication = require('expo-local-authentication');
                                const available = await LocalAuthentication.hasHardwareAsync();
                                const supported = await LocalAuthentication.supportedAuthenticationTypesAsync();
                                if (available && supported && supported.length > 0) {
                                    setBiometricAvailable(true);
                                }
                            } catch (e) {
                                setBiometricAvailable(false);
                            }
                        }
                    } catch (e) {
                        // ignore
                    }
                }
            } catch (e) {
                // ignore
            } finally {
                if (mounted) setChecking(false);
            }
        })();
        return () => {
            mounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (hiddenInputRef.current && locked) {
            try {
                hiddenInputRef.current.focus();
            } catch (e) {}
        }
    }, [locked, pinLength]);

    // Web: capture keyboard digits/backspace/enter so user can type PIN on PC
    useEffect(() => {
        if (Platform.OS !== 'web') return;
        if (!locked) return;

        const onKey = (e: KeyboardEvent) => {
            // only handle simple digit input, backspace and enter
            if (/^[0-9]$/.test(e.key)) {
                e.preventDefault();
                setPinValue((prev) => {
                    const next = (prev + e.key).slice(0, pinLength);
                    // if filling the last digit, immediately verify with the constructed value
                    if (next.length >= pinLength) {
                        // small timeout to allow UI to render the last dot
                        setTimeout(() => handleVerifyPin(next), 50);
                    }
                    return next;
                });
            } else if (e.key === 'Backspace') {
                e.preventDefault();
                setPinValue((prev) => prev.slice(0, -1));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                handleVerifyPin();
            }
        };

        window.addEventListener('keydown', onKey as any);
        return () => window.removeEventListener('keydown', onKey as any);
    }, [locked, pinLength]);

    // If biometric is available, automatically try it on first lock.
    useEffect(() => {
        if (locked && biometricAvailable && !biometricTried) {
            (async () => {
                setBiometricTried(true);
                try {
                    // eslint-disable-next-line @typescript-eslint/no-var-requires
                    const LocalAuthentication = require('expo-local-authentication');
                    const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock' });
                    if (result.success) {
                        setLocked(false);
                        setPinValue('');
                        setPinError(null);
                        return;
                    }
                    // if failed, leave locked and let user enter PIN
                    setPinError('Biometric failed — enter PIN');
                } catch (e) {
                    setPinError(null);
                }
            })();
        }
    }, [locked, biometricAvailable, biometricTried]);

    const handleVerifyPin = async (value?: string) => {
        const toCheck = value ?? pinValue;
        setPinError(null);
        if (!toCheck || toCheck.length < pinLength) return setPinError('Enter PIN');
        try {
            const { verifyPin } = await import('../services/auth');
            await verifyPin(toCheck);
            setLocked(false);
            setPinValue('');
        } catch (e: any) {
            setPinError(e?.message || 'Invalid PIN');
        }
    };

    const handleBiometric = async () => {
        try {
            const LocalAuthentication = require('expo-local-authentication');
            const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Unlock' });
            if (result.success) setLocked(false);
            else setPinError('Biometric failed');
        } catch (e) {
            setPinError('Biometric not available');
        }
    };

    if (checking) {
        return (
            <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color={Colors.primary} size="large" />
            </View>
        );
    }

    return (
        <ThemeProvider>
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: Colors.background },
                    headerTintColor: Colors.text,
                    headerTitleStyle: { fontWeight: 'bold' },
                    contentStyle: { backgroundColor: Colors.background },
                }}
            >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>

            {Platform.OS === 'web' ? (
                locked && (
                    <View style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 }}>
                        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' }} />
                        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', padding: 24 }}>
                            <View style={{ backgroundColor: Colors.cardBackground, padding: 20, borderRadius: 12, marginHorizontal: 16 }}>
                                <Text style={{ color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: 8 }}>Unlock</Text>
                                <Text style={{ color: Colors.textSecondary, marginBottom: 12 }}>Enter your PIN or use biometric</Text>

                                <TextInput
                                    ref={(r) => (hiddenInputRef.current = r)}
                                    value={pinValue}
                                    onChangeText={(v) => {
                                        const digits = v.replace(/[^0-9]/g, '');
                                        setPinValue(digits);
                                        setPinError(null);
                                        if (digits.length >= pinLength) setTimeout(() => handleVerifyPin(), 50);
                                    }}
                                    keyboardType="numeric"
                                    secureTextEntry
                                    maxLength={pinLength}
                                    // Keep the input focusable on mobile by making it effectively invisible
                                    style={{ position: 'absolute', left: 20, right: 20, height: 48, opacity: 0.01 }}
                                />

                                <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 10 }}>
                                    {Array.from({ length: pinLength }).map((_, i) => (
                                        <View
                                            key={i}
                                            style={{ width: 48, height: 56, marginHorizontal: 6, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}
                                        >
                                            <Text style={{ color: Colors.text, fontSize: 20, fontWeight: '700' }}>{pinValue[i] ? '•' : ''}</Text>
                                        </View>
                                    ))}
                                </View>

                                {pinError ? <Text style={{ color: Colors.danger, marginBottom: 8 }}>{pinError}</Text> : null}

                                <View style={{ flexDirection: 'row' }}>
                                    <TouchableOpacity onPress={handleVerifyPin} style={{ flex: 1, backgroundColor: Colors.primary, padding: 12, borderRadius: 8, alignItems: 'center' }}>
                                        <Text style={{ color: Colors.white, fontWeight: '700' }}>Unlock</Text>
                                    </TouchableOpacity>
                                    {biometricAvailable ? (
                                        <TouchableOpacity onPress={() => { setBiometricTried(false); }} style={{ marginLeft: 8, padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ color: Colors.textSecondary }}>Try biometric</Text>
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                            </View>
                        </View>
                    </View>
                )
            ) : (
                <Modal visible={locked} transparent animationType="fade">
                    <View style={{ flex: 1 }}>
                        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' }} />
                        <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
                            <View style={{ backgroundColor: Colors.cardBackground, padding: 20, borderRadius: 12 }}>
                                <Text style={{ color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: 8 }}>Unlock</Text>
                                <Text style={{ color: Colors.textSecondary, marginBottom: 12 }}>Enter your PIN or use biometric</Text>

                                <TextInput
                                    ref={(r) => (hiddenInputRef.current = r)}
                                    value={pinValue}
                                    onChangeText={(v) => {
                                        const digits = v.replace(/[^0-9]/g, '');
                                        setPinValue(digits);
                                        setPinError(null);
                                        if (digits.length >= pinLength) setTimeout(() => handleVerifyPin(), 50);
                                    }}
                                    keyboardType="numeric"
                                    secureTextEntry
                                    maxLength={pinLength}
                                    // Keep the input focusable on mobile by making it effectively invisible
                                    style={{ position: 'absolute', left: 20, right: 20, height: 48, opacity: 0.01 }}
                                />

                                <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 10 }}>
                                    {Array.from({ length: pinLength }).map((_, i) => (
                                        <View key={i} style={{ width: 48, height: 56, marginHorizontal: 6, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
                                            <Text style={{ color: Colors.text, fontSize: 20, fontWeight: '700' }}>{pinValue[i] ? '•' : ''}</Text>
                                        </View>
                                    ))}
                                </View>

                                {pinError ? <Text style={{ color: Colors.danger, marginBottom: 8 }}>{pinError}</Text> : null}

                                <View style={{ flexDirection: 'row' }}>
                                    <TouchableOpacity onPress={handleVerifyPin} style={{ flex: 1, backgroundColor: Colors.primary, padding: 12, borderRadius: 8, alignItems: 'center', marginRight: 8 }}>
                                        <Text style={{ color: Colors.white, fontWeight: '700' }}>Unlock</Text>
                                    </TouchableOpacity>
                                    {biometricAvailable ? (
                                        <TouchableOpacity onPress={() => { setBiometricTried(false); }} style={{ padding: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ color: Colors.textSecondary }}>Try biometric</Text>
                                        </TouchableOpacity>
                                    ) : null}
                                </View>
                            </View>
                        </View>
                    </View>
                </Modal>
            )}
        </ThemeProvider>
    );
}
