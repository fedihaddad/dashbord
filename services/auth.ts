import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';

type RegisterParams = { name?: string; email: string; password: string };

// Keys in AsyncStorage
const TOKEN_KEY = 'authToken';
const USER_KEY = 'authUser';
const BIOMETRIC_KEY = 'authBiometric';
const PIN_LENGTH_KEY = 'authPinLength';

export async function login(email: string, password: string): Promise<string> {
    try {
        const resp = await api.post('/auth/login', { email, password });
        if (!resp.data || !resp.data.success) {
            throw new Error(resp.data?.error || 'Login failed');
        }
        const { token, user } = resp.data.data;
        await AsyncStorage.setItem(TOKEN_KEY, token);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user || { email }));
        // set default Authorization header for future API calls
        try { api.defaults.headers.common['Authorization'] = `Bearer ${token}`; } catch (e) {}
        return token;
    } catch (e: any) {
        // If server returned 401, show friendly message in French
        if (e?.response?.status === 401) {
            throw new Error('Email ou mot de passe incorrect');
        }
        const msg = e?.response?.data?.error || e?.message || 'Login failed';
        throw new Error(msg);
    }
}

export async function register(params: RegisterParams): Promise<string> {
    try {
        const resp = await api.post('/auth/register', params);
        if (!resp.data || !resp.data.success) {
            throw new Error(resp.data?.error || 'Register failed');
        }
        const { token, user } = resp.data.data;
        await AsyncStorage.setItem(TOKEN_KEY, token);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user || { email: params.email, name: params.name }));
        try { api.defaults.headers.common['Authorization'] = `Bearer ${token}`; } catch (e) {}
        return token;
    } catch (e: any) {
        const msg = e?.response?.data?.error || e?.message || 'Register failed';
        throw new Error(msg);
    }
}

export async function logout(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
    try { delete api.defaults.headers.common['Authorization']; } catch (e) {}
}

export async function getToken(): Promise<string | null> {
    return AsyncStorage.getItem(TOKEN_KEY);
}

export async function getUser(): Promise<{ name?: string; email?: string } | null> {
    const raw = await AsyncStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
}

// Initialize API auth header from stored token (call on app startup)
export async function initAuth() {
    const token = await getToken();
    if (token) {
        try { api.defaults.headers.common['Authorization'] = `Bearer ${token}`; } catch (e) {}
    }
}

export async function setPin(pin: string): Promise<void> {
    const resp = await api.post('/auth/set-pin', { pin });
    if (!resp.data || !resp.data.success) throw new Error(resp.data?.error || 'Failed to set PIN');
    try {
        // persist chosen pin length locally so unlock UI can render correct number of boxes
        await AsyncStorage.setItem(PIN_LENGTH_KEY, String(pin.length));
    } catch (e) {
        // ignore local persistence failures
    }
}

export async function getPinLength(): Promise<number> {
    try {
        const v = await AsyncStorage.getItem(PIN_LENGTH_KEY);
        if (!v) return 4; // default
        const n = Number(v);
        if (!n || (n !== 4 && n !== 6)) return 4;
        return n;
    } catch (e) {
        return 4;
    }
}

export async function verifyPin(pin: string): Promise<void> {
    try {
        const resp = await api.post('/auth/verify-pin', { pin });
        if (!resp.data || !resp.data.success) throw new Error(resp.data?.error || 'Invalid PIN');
    } catch (e: any) {
        if (e?.response?.status === 423) throw new Error(e?.response?.data?.error || 'PIN locked');
        const msg = e?.response?.data?.error || e?.message || 'Invalid PIN';
        throw new Error(msg);
    }
}

export async function removePin(): Promise<void> {
    const resp = await api.post('/auth/remove-pin');
    if (!resp.data || !resp.data.success) throw new Error(resp.data?.error || 'Failed to remove PIN');
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
        const resp = await api.post('/auth/change-password', { currentPassword, newPassword });
        if (!resp.data || !resp.data.success) throw new Error(resp.data?.error || 'Failed to change password');
    } catch (e: any) {
        const msg = e?.response?.data?.error || e?.message || 'Failed to change password';
        throw new Error(msg);
    }
}

export async function setUser(user: { name?: string; email?: string }): Promise<void> {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getProfile(): Promise<{ id: string; name?: string; email?: string; hasPin?: boolean } | null> {
    try {
        const resp = await api.get('/profile');
        if (resp.data && resp.data.success) return resp.data.data;
        return null;
    } catch (e) {
        return null;
    }
}

export async function setBiometricEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(BIOMETRIC_KEY, enabled ? '1' : '0');
}

export async function getBiometricEnabled(): Promise<boolean> {
    const v = await AsyncStorage.getItem(BIOMETRIC_KEY);
    return v === '1';
}

// Register an Expo push token for this logged-in user
export async function registerDeviceToken(token: string): Promise<void> {
    if (!token) return;
    try {
        await api.post('/device-token', { token });
    } catch (e) {
        // non-fatal
        console.warn('Failed to register device token', e);
    }
}
