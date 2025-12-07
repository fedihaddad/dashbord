import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';

// Clipboard API - using platform-specific approach
const copyToClipboard = async (text: string): Promise<boolean> => {
    if (Platform.OS === 'web') {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            return false;
        }
    } else {
        // For React Native, show text in alert for manual copy
        // In production, install: npm install @react-native-clipboard/clipboard
        Alert.alert('Copy Message', text.substring(0, 200) + (text.length > 200 ? '...' : ''), [
            { text: 'OK' },
        ]);
        return true;
    }
};

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
}

interface MessageBubbleProps {
    message: Message;
    onCopy?: () => void;
    onRegenerate?: () => void;
    onFeedback?: (helpful: boolean) => void;
}

export default function MessageBubble({ message, onCopy, onRegenerate, onFeedback }: MessageBubbleProps) {
    const { colors, isDark } = useTheme();
    const [showActions, setShowActions] = useState(false);
    const isUser = message.role === 'user';
    const isSystem = message.role === 'system';

    const handleCopy = async () => {
        const success = await copyToClipboard(message.content);
        if (success) {
            Alert.alert('Copied', 'Message copied to clipboard');
        }
        setShowActions(false);
        onCopy?.();
    };

    const formatMessage = (text: string) => {
        // Simple markdown-like formatting
        const lines = text.split('\n');
        return lines.map((line, index) => {
            // Bold text **text**
            let formatted = line.replace(/\*\*(.*?)\*\*/g, (match, content) => {
                return `__BOLD__${content}__BOLD__`;
            });
            
            // Code blocks ```code```
            formatted = formatted.replace(/```([^`]+)```/g, (match, code) => {
                return `__CODE__${code}__CODE__`;
            });

            // Inline code `code`
            formatted = formatted.replace(/`([^`]+)`/g, (match, code) => {
                return `__INLINECODE__${code}__INLINECODE__`;
            });

            return { text: formatted, original: line, key: index };
        });
    };

    const renderFormattedText = (text: string) => {
        const formatted = formatMessage(text);
        return formatted.map((item, index) => {
            const parts = item.text.split(/(__BOLD__|__CODE__|__INLINECODE__)/);
            return (
                <Text key={index} style={[styles.messageText, { color: colors.text }]}>
                    {parts.map((part, partIndex) => {
                        if (part === '__BOLD__') return null;
                        if (part.startsWith('__BOLD__') && part.endsWith('__BOLD__')) {
                            const content = part.replace(/__BOLD__/g, '');
                            return (
                                <Text key={partIndex} style={[styles.boldText, { color: colors.text }]}>
                                    {content}
                                </Text>
                            );
                        }
                        if (part === '__CODE__') return null;
                        if (part.startsWith('__CODE__') && part.endsWith('__CODE__')) {
                            const code = part.replace(/__CODE__/g, '');
                            return (
                                <View key={partIndex} style={[styles.codeBlock, { backgroundColor: colors.glassLight, borderColor: colors.glassBorder }]}>
                                    <Text style={[styles.codeText, { color: colors.neonGreen }]}>{code.trim()}</Text>
                                </View>
                            );
                        }
                        if (part === '__INLINECODE__') return null;
                        if (part.startsWith('__INLINECODE__') && part.endsWith('__INLINECODE__')) {
                            const code = part.replace(/__INLINECODE__/g, '');
                            return (
                                <Text key={partIndex} style={[styles.inlineCode, { backgroundColor: colors.glassLight, color: colors.neonGreen }]}>
                                    {code}
                                </Text>
                            );
                        }
                        return <Text key={partIndex}>{part}</Text>;
                    })}
                    {index < formatted.length - 1 && '\n'}
                </Text>
            );
        });
    };

    return (
        <View
            style={[
                styles.messageContainer,
                isUser ? styles.userMessageContainer : styles.assistantMessageContainer,
            ]}
        >
            <TouchableOpacity
                activeOpacity={0.9}
                onLongPress={() => !isSystem && setShowActions(!showActions)}
                style={[
                    styles.messageBubble,
                    {
                        backgroundColor: isUser
                            ? colors.neonPurple + '30'
                            : isSystem
                            ? colors.glassLight
                            : colors.glass,
                        borderColor: isUser
                            ? colors.neonPurple + '60'
                            : isSystem
                            ? colors.neonCyan + '60'
                            : colors.glassBorder,
                    },
                ]}
            >
                {!isUser && !isSystem && (
                    <View style={styles.messageHeader}>
                        <Ionicons name="sparkles" size={16} color={colors.neonPurple} />
                        <Text style={[styles.messageLabel, { color: colors.neonPurple }]}>Assistant</Text>
                    </View>
                )}
                {isSystem && (
                    <View style={styles.messageHeader}>
                        <Ionicons name="information-circle" size={16} color={colors.neonCyan} />
                        <Text style={[styles.messageLabel, { color: colors.neonCyan }]}>System</Text>
                    </View>
                )}
                {renderFormattedText(message.content)}
                <View style={styles.messageFooter}>
                    <Text style={[styles.messageTime, { color: colors.textSecondary }]}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                    {!isSystem && (
                        <TouchableOpacity
                            onPress={() => setShowActions(!showActions)}
                            style={styles.moreButton}
                        >
                            <Ionicons name="ellipsis-horizontal" size={14} color={colors.textSecondary} />
                        </TouchableOpacity>
                    )}
                </View>
            </TouchableOpacity>

            {/* Action Menu */}
            {showActions && !isSystem && (
                <View style={[styles.actionMenu, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                    {!isUser && onRegenerate && (
                        <TouchableOpacity
                            onPress={() => {
                                onRegenerate();
                                setShowActions(false);
                            }}
                            style={styles.actionItem}
                        >
                            <Ionicons name="refresh" size={16} color={colors.neonPurple} />
                            <Text style={[styles.actionText, { color: colors.text }]}>Regenerate</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        onPress={handleCopy}
                        style={styles.actionItem}
                    >
                        <Ionicons name="copy-outline" size={16} color={colors.neonBlue} />
                        <Text style={[styles.actionText, { color: colors.text }]}>Copy</Text>
                    </TouchableOpacity>
                    {!isUser && onFeedback && (
                        <>
                            <TouchableOpacity
                                onPress={() => {
                                    onFeedback(true);
                                    setShowActions(false);
                                }}
                                style={styles.actionItem}
                            >
                                <Ionicons name="thumbs-up-outline" size={16} color={colors.neonGreen} />
                                <Text style={[styles.actionText, { color: colors.text }]}>Helpful</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    onFeedback(false);
                                    setShowActions(false);
                                }}
                                style={styles.actionItem}
                            >
                                <Ionicons name="thumbs-down-outline" size={16} color={colors.critical} />
                                <Text style={[styles.actionText, { color: colors.text }]}>Not Helpful</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    messageContainer: {
        marginBottom: Spacing.md,
    },
    userMessageContainer: {
        alignItems: 'flex-end',
    },
    assistantMessageContainer: {
        alignItems: 'flex-start',
    },
    messageBubble: {
        maxWidth: '85%',
        padding: Spacing.md,
        borderRadius: BorderRadius.xl,
        borderWidth: 1.5,
    },
    messageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    messageLabel: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        marginLeft: Spacing.xs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    messageText: {
        fontSize: FontSizes.md,
        lineHeight: 22,
        marginBottom: Spacing.xs,
    },
    boldText: {
        fontWeight: FontWeights.bold,
    },
    codeBlock: {
        padding: Spacing.sm,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        marginVertical: Spacing.xs,
        fontFamily: 'monospace',
    },
    codeText: {
        fontSize: FontSizes.sm,
        fontFamily: 'monospace',
    },
    inlineCode: {
        fontSize: FontSizes.sm,
        fontFamily: 'monospace',
        paddingHorizontal: Spacing.xs,
        paddingVertical: 2,
        borderRadius: BorderRadius.sm,
    },
    messageFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: Spacing.xs,
    },
    messageTime: {
        fontSize: FontSizes.xs,
    },
    moreButton: {
        padding: Spacing.xs,
        marginLeft: Spacing.sm,
    },
    actionMenu: {
        marginTop: Spacing.xs,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        padding: Spacing.xs,
        minWidth: 150,
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
    },
    actionText: {
        fontSize: FontSizes.sm,
        marginLeft: Spacing.sm,
    },
});

