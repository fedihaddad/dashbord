import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Modal, FlatList, ActivityIndicator, RefreshControl, ScrollView, TouchableWithoutFeedback, Dimensions } from 'react-native';
import { getNotifications, getSensorData } from '../services/api';
import { Colors, Spacing, FontSizes, BorderRadius } from '../constants/theme';
import type { NotificationItem } from '../types';

export default function NotificationsPanel() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [sensorData, setSensorData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [listModalVisible, setListModalVisible] = useState(false);
    const [imageModalVisible, setImageModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    // no unread badge or count: notifications panel shows only image/person events
    const imageListRef = useRef<FlatList<NotificationItem> | null>(null);
    const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

    // NOTE: image scrolling effect moved below where `images` is defined
    const pollRef = useRef<number | null>(null);

    const fetchNotes = async () => {
        try {
            const data = await getNotifications();
            setNotifications(data || []);

            // no unread count logic required
        } catch (e) {
            console.error('Failed to load notifications', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchSensors = async () => {
        try {
            const s = await getSensorData();
            setSensorData(s);
        } catch (e) {
            // ignore
        }
    };

    useEffect(() => {
        fetchNotes();
        fetchSensors();
        // Poll every 5s for new notifications (works in React Native)
        pollRef.current = setInterval(() => {
            fetchNotes();
            fetchSensors();
        }, 5000) as unknown as number;

        return () => {
            if (pollRef.current) clearInterval(pollRef.current as unknown as number);
        };
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchNotes();
    };

    // Show last 1 (most recent) but only for visible notifications (images or person_detected)
    const visibleNotifications = [...notifications].filter(n => !!n.image_url || String(n.event).toLowerCase() === 'person_detected');
    const latest = [...visibleNotifications].slice(-1).reverse();
    // images array newest-first for the image viewer
    const images = [...notifications].slice().reverse().filter(n => n.image_url) as NotificationItem[];

    // scroll image list to selected image when modal opens
    useEffect(() => {
        if (imageModalVisible && selectedImage) {
            const idx = images.findIndex(i => i.image_url === selectedImage);
            if (idx >= 0) {
                // small timeout to allow FlatList to mount
                setTimeout(() => {
                    imageListRef.current?.scrollToIndex({ index: idx, animated: false });
                }, 50);
            }
        }
    }, [imageModalVisible, selectedImage, images]);

    const renderItem = ({ item }: { item: NotificationItem }) => {
        // Determine displayed temperature/humidity: prefer notification values when non-zero, otherwise fallback to latest sensorData
        const noteTemp = (item as any).temperature ?? (item.raw && item.raw.temperature);
        const noteHum = (item as any).humidity ?? (item.raw && item.raw.humidity);
        // Treat 0 as a valid value: only fallback when value is undefined or null
        const displayTemp = (noteTemp !== undefined && noteTemp !== null) ? noteTemp : (sensorData && sensorData.dht22 ? sensorData.dht22.temperature : undefined);
        const displayHum = (noteHum !== undefined && noteHum !== null) ? noteHum : (sensorData && sensorData.dht22 ? sensorData.dht22.humidity : undefined);

        return (
        <View style={styles.row}>
            {item.image_url ? (
                <Image source={{ uri: item.image_url }} style={styles.thumb} />
            ) : (
                <View style={[styles.thumb, { justifyContent: 'center', alignItems: 'center' }]}>
                    <Text style={{ fontSize: 12, color: Colors.textSecondary }}>No Image</Text>
                </View>
            )}
            <View style={styles.meta}>
                <Text style={styles.title}>{item.event}</Text>
                <Text style={styles.time}>{new Date(item.timestamp).toLocaleString()}</Text>
                <Text style={styles.camera}>camera: {item.camera || 'unknown'}</Text>
                {/* show temperature/humidity: prefer notification values when meaningful, otherwise fallback to current sensors */}
                {/* notification preview: do not show temperature/humidity here */}
            </View>
        </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <Text style={styles.header}>Notifications</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity onPress={() => { setListModalVisible(true); }}>
                            <Text style={styles.more}>More</Text>
                        </TouchableOpacity>
                </View>
            </View>

            {loading ? (
                <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
                <View>
                    {latest.length === 0 ? (
                        <Text style={styles.empty}>No notifications yet</Text>
                    ) : (
                        latest.map(n => (
                            <View key={n.id} style={styles.itemContainer}>
                                {n.image_url ? (
                                    <TouchableOpacity onPress={() => { setSelectedImage(n.image_url || null); setImageModalVisible(true); }}>
                                        <Image source={{ uri: n.image_url }} style={styles.preview} />
                                    </TouchableOpacity>
                                ) : null}
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.itemTitle}>{n.event}</Text>
                                    <Text style={styles.itemTime}>{new Date(n.timestamp).toLocaleString()}</Text>
                                    {/* Do not show temperature/humidity in notification preview */}
                                </View>
                            </View>
                        ))
                    )}
                </View>
            )}

            <Modal visible={listModalVisible} animationType="slide">
                <View style={styles.listModalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.header}>All Notifications</Text>
                        <TouchableOpacity onPress={() => setListModalVisible(false)}>
                            <Text style={styles.more}>Close</Text>
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={[...notifications].reverse().filter(n => !!n.image_url || String(n.event).toLowerCase() === 'person_detected')}
                        keyExtractor={(item) => item.id}
                        renderItem={({item}) => (
                            <TouchableOpacity onPress={() => { setSelectedImage(item.image_url || null); setImageModalVisible(true); }}>
                                {renderItem({ item })}
                            </TouchableOpacity>
                        )}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
                        contentContainerStyle={{ padding: Spacing.md, backgroundColor: Colors.background }}
                        ListEmptyComponent={<Text style={styles.empty}>No notifications</Text>}
                    />
                </View>
            </Modal>

            {/* Fullscreen image viewer modal */}
            <Modal visible={imageModalVisible && !!selectedImage} transparent animationType="fade">
                <View style={styles.fullscreenOverlay}>
                    <TouchableWithoutFeedback onPress={() => { setImageModalVisible(false); setSelectedImage(null); }}>
                        <View style={styles.fullscreenCloseArea} />
                    </TouchableWithoutFeedback>
                    <View style={styles.fullscreenContent}>
                        {/* Horizontal FlatList for swipe navigation */}
                        <FlatList
                            ref={(r) => { imageListRef.current = r; }}
                            data={images}
                            horizontal
                            pagingEnabled
                            initialNumToRender={3}
                            keyExtractor={(item) => item.id}
                            getItemLayout={(_, index) => ({ length: screenWidth, offset: screenWidth * index, index })}
                            renderItem={({ item }) => (
                                <View style={{ width: screenWidth, height: screenHeight, justifyContent: 'center', alignItems: 'center' }}>
                                    <Image source={{ uri: item.image_url }} style={[styles.fullscreenImage, { width: screenWidth, height: screenHeight }]} resizeMode="contain" />
                                </View>
                            )}
                        />

                        <TouchableOpacity style={styles.fullscreenClose} onPress={() => { setImageModalVisible(false); setSelectedImage(null); }}>
                            <Text style={styles.fullscreenCloseText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.lg,
        backgroundColor: Colors.glass,
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
        borderWidth: 1,
        borderColor: Colors.neonPurple + '40',
        shadowColor: Colors.neonPurple,
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    header: {
        fontSize: FontSizes.lg,
        fontWeight: '700',
        color: Colors.neonPurple,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    more: {
        color: Colors.neonPurple,
        fontWeight: '700',
        fontSize: FontSizes.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    empty: {
        color: Colors.textSecondary,
        padding: Spacing.sm,
    },
    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        borderBottomColor: Colors.glassBorder,
        borderBottomWidth: 1,
    },
    preview: {
        width: 80,
        height: 60,
        marginRight: Spacing.md,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.glassLight,
        borderWidth: 1,
        borderColor: Colors.neonPurple + '30',
    },
    title: { fontSize: 14, fontWeight: '600', color: Colors.text },
    time: { fontSize: 12, color: Colors.textSecondary },
    camera: { fontSize: 12, color: Colors.textSecondary },

    row: { flexDirection: 'row', paddingVertical: 10, alignItems: 'center' },
    thumb: { width: 80, height: 60, borderRadius: 6, backgroundColor: Colors.surface, marginRight: 12 },
    meta: { flex: 1 },
    itemTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
    itemTime: { fontSize: 12, color: Colors.textSecondary },
    sensor: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
    sensorInline: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
    modalHeader: { padding: Spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.background },
    listModalContainer: { flex: 1, backgroundColor: Colors.background },
    badge: {
        minWidth: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.danger,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: Spacing.sm,
        paddingHorizontal: 6,
    },
    badgeText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
    fullscreenOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center' },
    fullscreenContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    fullscreenImage: { width: '100%', height: '100%' },
    fullscreenClose: { position: 'absolute', top: 40, right: 20, padding: 8, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 8 },
    fullscreenCloseText: { color: Colors.text, fontWeight: '600' },
    fullscreenCloseArea: { position: 'absolute', top: 0, left: 0, right: 0, height: 40 },
});
