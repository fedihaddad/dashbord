import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
}

interface ConversationExportProps {
    visible: boolean;
    messages: Message[];
    onClose: () => void;
}

export default function ConversationExport({ visible, messages, onClose }: ConversationExportProps) {
    const { colors } = useTheme();

    const exportText = messages
        .map(msg => {
            const role = msg.role === 'user' ? 'You' : msg.role === 'assistant' ? 'Assistant' : 'System';
            const time = msg.timestamp.toLocaleString();
            return `[${time}] ${role}:\n${msg.content}`;
        })
        .join('\n\n---\n\n');

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: colors.text }]}>Export Conversation</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.content}>
                        <Text style={[styles.exportText, { color: colors.text }]}>{exportText}</Text>
                    </ScrollView>
                    <View style={styles.footer}>
                        <TouchableOpacity
                            onPress={async () => {
                                try {
                                    if (Platform.OS === 'web') {
                                        await navigator.clipboard.writeText(exportText);
                                        Alert.alert('Copied', 'Conversation copied to clipboard');
                                    } else {
                                        Alert.alert('Export', exportText.substring(0, 500) + '...\n\n(Full conversation available)');
                                    }
                                    onClose();
                                } catch (error) {
                                    Alert.alert('Error', 'Failed to copy conversation');
                                }
                            }}
                            style={[styles.button, { backgroundColor: colors.neonPurple }]}
                        >
                            <Ionicons name="copy-outline" size={20} color="#FFFFFF" />
                            <Text style={styles.buttonText}>Copy to Clipboard</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '90%',
        maxWidth: 600,
        maxHeight: '80%',
        borderRadius: BorderRadius.xl,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    title: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
    },
    content: {
        padding: Spacing.lg,
        maxHeight: 400,
    },
    exportText: {
        fontSize: FontSizes.sm,
        lineHeight: 20,
        fontFamily: 'monospace',
    },
    footer: {
        padding: Spacing.lg,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderRadius: BorderRadius.lg,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        marginLeft: Spacing.sm,
    },
});

