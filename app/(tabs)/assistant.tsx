import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, Modal, Animated, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTheme } from '../../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../../constants/theme';
import { sendChatMessage, getSystemContext } from '../../services/chatbot';
import MessageBubble from '../../components/MessageBubble';
import ContextPreview from '../../components/ContextPreview';
import SuggestedQuestions from '../../components/SuggestedQuestions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SystemContext } from '../../services/chatbot';

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    feedback?: 'helpful' | 'not-helpful';
}

const QUICK_PROMPTS = [
    "Explain my current sensor readings",
    "Suggest today's irrigation schedule",
    "Help me debug a problem in the pump control logic",
    "How can I improve plant disease detection accuracy?",
    "Summarize system health and risks",
];

export default function AssistantScreen() {
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [includeContext, setIncludeContext] = useState(true);
    const [isOnline, setIsOnline] = useState(true);
    const [showContextPreview, setShowContextPreview] = useState(false);
    const [currentContext, setCurrentContext] = useState<SystemContext | null>(null);
    const [showStats, setShowStats] = useState(false);
    const [lastRegenerateId, setLastRegenerateId] = useState<string | null>(null);
    const [showScrollButton, setShowScrollButton] = useState(false);
    const scrollViewRef = useRef<ScrollView>(null);
    const inputRef = useRef<TextInput>(null);
    const scrollY = useRef(new Animated.Value(0)).current;

    // Load saved conversation on mount
    useEffect(() => {
        loadConversation();
    }, []);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, [messages]);

    // Load context preview when context toggle changes
    useEffect(() => {
        if (includeContext && inputText.trim()) {
            loadContextPreview();
        } else {
            setShowContextPreview(false);
        }
    }, [includeContext, inputText]);

    const loadConversation = async () => {
        try {
            const saved = await AsyncStorage.getItem('chatbot_conversation');
            if (saved) {
                const parsed = JSON.parse(saved);
                setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
            } else {
                addWelcomeMessage();
            }
        } catch (error) {
            console.error('Failed to load conversation:', error);
            addWelcomeMessage();
        }
    };

    const addWelcomeMessage = () => {
        const welcomeMessage: Message = {
            id: 'welcome',
            role: 'system',
            content: 'Hello! I\'m your Smart Irrigation Assistant. I can help with project development, plant care, irrigation advice, and sensor interpretation. How can I assist you today?',
            timestamp: new Date(),
        };
        setMessages([welcomeMessage]);
    };

    const loadContextPreview = async () => {
        try {
            const context = await getSystemContext();
            setCurrentContext(context);
            setShowContextPreview(true);
        } catch (error) {
            console.error('Failed to load context:', error);
        }
    };

    const saveConversation = async (newMessages: Message[]) => {
        try {
            await AsyncStorage.setItem('chatbot_conversation', JSON.stringify(newMessages));
        } catch (error) {
            console.error('Failed to save conversation:', error);
        }
    };

    const handleSendMessage = async (text?: string) => {
        const messageText = text || inputText.trim();
        if (!messageText || isLoading) return;

        // Add user message
        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: messageText,
            timestamp: new Date(),
        };

        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        saveConversation(newMessages);
        setInputText('');
        setShowContextPreview(false);
        setIsLoading(true);

        try {
            // Get context if enabled
            let context = null;
            if (includeContext) {
                context = await getSystemContext();
                setCurrentContext(context);
            }

            // Send to backend
            const response = await sendChatMessage(newMessages, context);

            // Add assistant response
            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response.assistantMessage,
                timestamp: new Date(),
            };

            const updatedMessages = [...newMessages, assistantMessage];
            setMessages(updatedMessages);
            saveConversation(updatedMessages);
            setIsOnline(true);
        } catch (error: any) {
            console.error('Chat error:', error);
            setIsOnline(false);

            // Add error message
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `Sorry, I encountered an error: ${error.message || 'Unable to connect to the assistant service'}. Please try again later.`,
                timestamp: new Date(),
            };

            const updatedMessages = [...newMessages, errorMessage];
            setMessages(updatedMessages);
            saveConversation(updatedMessages);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRegenerate = async (messageId: string) => {
        const messageIndex = messages.findIndex(m => m.id === messageId);
        if (messageIndex === -1) return;

        // Remove the assistant message and regenerate
        const messagesBefore = messages.slice(0, messageIndex);
        setLastRegenerateId(messageId);
        setIsLoading(true);

        try {
            let context = null;
            if (includeContext) {
                context = await getSystemContext();
            }

            const response = await sendChatMessage(messagesBefore, context);

            const newAssistantMessage: Message = {
                id: Date.now().toString(),
                role: 'assistant',
                content: response.assistantMessage,
                timestamp: new Date(),
            };

            const updatedMessages = [...messagesBefore, newAssistantMessage];
            setMessages(updatedMessages);
            saveConversation(updatedMessages);
        } catch (error: any) {
            Alert.alert('Error', 'Failed to regenerate response. Please try again.');
        } finally {
            setIsLoading(false);
            setLastRegenerateId(null);
        }
    };

    const handleFeedback = (messageId: string, helpful: boolean) => {
        const updatedMessages = messages.map(msg =>
            msg.id === messageId
                ? { ...msg, feedback: helpful ? 'helpful' : 'not-helpful' }
                : msg
        );
        setMessages(updatedMessages);
        saveConversation(updatedMessages);
        // Could send feedback to backend for improvement
    };

    const handleQuickPrompt = (prompt: string) => {
        setInputText(prompt);
        inputRef.current?.focus();
    };

    const clearConversation = () => {
        console.log('Clear conversation button pressed');
        if (Platform.OS === 'web') {
            if (window.confirm('Are you sure you want to clear all messages?')) {
                handleClearConfirm();
            }
        } else {
            Alert.alert(
                'Clear Conversation',
                'Are you sure you want to clear all messages?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Clear',
                        style: 'destructive',
                        onPress: handleClearConfirm,
                    },
                ]
            );
        }
    };

    const handleClearConfirm = async () => {
        try {
            console.log('Clearing conversation...');
            const welcomeMessage: Message = {
                id: 'welcome',
                role: 'system',
                content: 'Hello! I\'m your Smart Irrigation Assistant. I can help with project development, plant care, irrigation advice, and sensor interpretation. How can I assist you today?',
                timestamp: new Date(),
            };
            setMessages([welcomeMessage]);
            await AsyncStorage.removeItem('chatbot_conversation');
            await saveConversation([welcomeMessage]);
            console.log('Conversation cleared successfully');
            if (Platform.OS === 'web') {
                alert('Conversation cleared successfully!');
            } else {
                Alert.alert('Success', 'Conversation cleared successfully!');
            }
        } catch (error) {
            console.error('Failed to clear conversation:', error);
            if (Platform.OS === 'web') {
                alert('Failed to clear conversation. Please try again.');
            } else {
                Alert.alert('Error', 'Failed to clear conversation. Please try again.');
            }
        }
    };

    const exportConversation = async () => {
        console.log('Export conversation button pressed');
        try {
            if (messages.length === 0) {
                if (Platform.OS === 'web') {
                    alert('No Messages\nThere are no messages to export.');
                } else {
                    Alert.alert('No Messages', 'There are no messages to export.');
                }
                return;
            }
            console.log('Exporting conversation with', messages.length, 'messages');

            const conversationText = `Smart Irrigation Assistant - Conversation Export\n${'='.repeat(50)}\n\n` +
                messages
                    .map(msg => {
                        const role = msg.role === 'user' ? 'You' : msg.role === 'assistant' ? 'Assistant' : 'System';
                        const time = msg.timestamp.toLocaleString();
                        return `[${time}] ${role}:\n${msg.content}`;
                    })
                    .join('\n\n---\n\n') +
                `\n\n${'='.repeat(50)}\nExported on ${new Date().toLocaleString()}`;

            if (Platform.OS === 'web') {
                try {
                    // Try clipboard first
                    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(conversationText);
                        alert('Exported!\nConversation copied to clipboard!');
                        return;
                    }
                } catch (clipboardError) {
                    console.log('Clipboard failed, trying download...', clipboardError);
                }
                
                // Fallback: create a downloadable file
                try {
                    if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && typeof URL !== 'undefined') {
                        const blob = new Blob([conversationText], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = `chatbot-conversation-${new Date().toISOString().split('T')[0]}.txt`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(url);
                        alert('Exported!\nConversation downloaded!');
                        return;
                    }
                } catch (downloadError) {
                    console.error('Download failed:', downloadError);
                }
                
                // Final fallback: show in alert (truncated)
                alert('Export\n\n' + conversationText.substring(0, 500) + '\n\n... (truncated, check console for full text)');
                console.log('Full conversation:', conversationText);
            } else {
                // For mobile, use Share API if available
                try {
                    await Share.share({
                        message: conversationText,
                        title: 'Chatbot Conversation',
                    });
                } catch (shareError) {
                    // Fallback to alert
                    Alert.alert(
                        'Conversation Export',
                        conversationText.length > 800 
                            ? conversationText.substring(0, 800) + '\n\n... (truncated)' 
                            : conversationText
                    );
                }
            }
        } catch (error) {
            console.error('Export error:', error);
            if (Platform.OS === 'web') {
                alert('Error\nFailed to export conversation. Please try again.');
            } else {
                Alert.alert('Error', 'Failed to export conversation. Please try again.');
            }
        }
    };

    const getConversationStats = () => {
        const userMessages = messages.filter(m => m.role === 'user').length;
        const assistantMessages = messages.filter(m => m.role === 'assistant').length;
        const helpfulFeedback = messages.filter(m => m.feedback === 'helpful').length;
        const notHelpfulFeedback = messages.filter(m => m.feedback === 'not-helpful').length;

        return {
            total: messages.length,
            user: userMessages,
            assistant: assistantMessages,
            helpful: helpfulFeedback,
            notHelpful: notHelpfulFeedback,
        };
    };

    const stats = getConversationStats();

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={90}
        >
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.glass, borderBottomColor: colors.glassBorder }]}>
                <View style={styles.headerLeft}>
                    <View style={[styles.headerIcon, { backgroundColor: `${colors.neonPurple}20` }]}>
                        <Ionicons name="chatbubbles" size={28} color={colors.neonPurple} />
                    </View>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Smart Assistant</Text>
                        <View style={styles.headerSubtitleRow}>
                            <View style={[styles.statusDot, { backgroundColor: isOnline ? colors.neonGreen : colors.textSecondary }]} />
                            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                                {isOnline ? 'Online' : 'Offline'} • {stats.user} messages
                                {includeContext && ' • Context Enabled'}
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity 
                        onPress={() => {
                            console.log('Stats button pressed');
                            setShowStats(true);
                        }} 
                        style={styles.headerButton}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="stats-chart" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={() => {
                            console.log('Download button pressed');
                            exportConversation();
                        }} 
                        style={styles.headerButton}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="download-outline" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={() => {
                            console.log('Delete button pressed');
                            clearConversation();
                        }} 
                        style={styles.headerButton}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Context Preview */}
            {showContextPreview && currentContext && (
                <ContextPreview
                    context={currentContext}
                    onClose={() => setShowContextPreview(false)}
                />
            )}

            {/* Messages Area */}
            <ScrollView
                ref={scrollViewRef}
                style={styles.messagesArea}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={false}
                onScroll={(event) => {
                    const offsetY = event.nativeEvent.contentOffset.y;
                    const contentHeight = event.nativeEvent.contentSize.height;
                    const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
                    setShowScrollButton(offsetY < contentHeight - scrollViewHeight - 100);
                }}
                scrollEventThrottle={16}
            >
                {messages.map((message) => (
                    <MessageBubble
                        key={message.id}
                        message={message}
                        onCopy={() => {}}
                        onRegenerate={message.role === 'assistant' ? () => handleRegenerate(message.id) : undefined}
                        onFeedback={message.role === 'assistant' ? (helpful) => handleFeedback(message.id, helpful) : undefined}
                    />
                ))}
                {/* Scroll to bottom button */}
                {showScrollButton && messages.length > 3 && (
                    <TouchableOpacity
                        onPress={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
                        style={[styles.scrollToBottom, { backgroundColor: colors.neonPurple, borderColor: colors.neonPurple }]}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="arrow-down" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                )}
                {isLoading && (
                    <View style={[styles.messageContainer, styles.assistantMessageContainer]}>
                        <View
                            style={[
                                styles.messageBubble,
                                {
                                    backgroundColor: colors.glass,
                                    borderColor: colors.glassBorder,
                                },
                            ]}
                        >
                            <View style={styles.typingIndicator}>
                                <View style={[styles.typingDot, { backgroundColor: colors.neonPurple }]} />
                                <View style={[styles.typingDot, { backgroundColor: colors.neonPurple }]} />
                                <View style={[styles.typingDot, { backgroundColor: colors.neonPurple }]} />
                            </View>
                            <Text style={[styles.typingText, { color: colors.textSecondary }]}>
                                Assistant is thinking...
                            </Text>
                        </View>
                    </View>
                )}
            </ScrollView>

            {/* Suggested Questions - Show after assistant responses */}
            {messages.length > 1 && messages[messages.length - 1]?.role === 'assistant' && !isLoading && (
                <SuggestedQuestions
                    onSelect={(question) => {
                        setInputText(question);
                        setTimeout(() => handleSendMessage(question), 100);
                    }}
                    context="general"
                />
            )}

            {/* Quick Prompts - Show when chat is empty */}
            {messages.length <= 1 && (
                <View style={styles.quickPromptsContainer}>
                    <Text style={[styles.quickPromptsTitle, { color: colors.textSecondary }]}>Quick Actions</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickPromptsScroll}>
                        {QUICK_PROMPTS.map((prompt, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => handleQuickPrompt(prompt)}
                                style={[
                                    styles.quickPromptButton,
                                    {
                                        backgroundColor: colors.glassLight,
                                        borderColor: colors.neonPurple + '40',
                                    },
                                ]}
                            >
                                <Text style={[styles.quickPromptText, { color: colors.neonPurple }]}>{prompt}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Input Area */}
            <View style={[styles.inputContainer, { backgroundColor: colors.glass, borderTopColor: colors.glassBorder }]}>
                <TouchableOpacity
                    onPress={() => {
                        setIncludeContext(!includeContext);
                        if (!includeContext) {
                            loadContextPreview();
                        } else {
                            setShowContextPreview(false);
                        }
                    }}
                    style={[
                        styles.contextToggle,
                        {
                            backgroundColor: includeContext ? `${colors.neonGreen}20` : colors.glassLight,
                            borderColor: includeContext ? colors.neonGreen : colors.glassBorder,
                        },
                    ]}
                >
                    <Ionicons
                        name={includeContext ? 'checkmark-circle' : 'ellipse-outline'}
                        size={20}
                        color={includeContext ? colors.neonGreen : colors.textSecondary}
                    />
                    <Text style={[styles.contextToggleText, { color: colors.textSecondary }]}>Context</Text>
                </TouchableOpacity>
                <View style={styles.inputWrapper}>
                    <TextInput
                        ref={inputRef}
                        style={[
                            styles.textInput,
                            {
                                backgroundColor: colors.glassLight,
                                color: colors.text,
                                borderColor: colors.glassBorder,
                            },
                        ]}
                        placeholder="Type your message..."
                        placeholderTextColor={colors.textSecondary}
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                        maxLength={1000}
                        editable={!isLoading}
                        onSubmitEditing={() => {
                            if (inputText.trim() && !isLoading && !inputText.includes('\n')) {
                                handleSendMessage();
                            }
                        }}
                    />
                    {inputText.length > 0 && (
                        <Text style={[styles.charCount, { color: colors.textSecondary }]}>
                            {inputText.length}/1000
                        </Text>
                    )}
                </View>
                <TouchableOpacity
                    onPress={() => handleSendMessage()}
                    disabled={!inputText.trim() || isLoading}
                    style={[
                        styles.sendButton,
                        {
                            backgroundColor:
                                inputText.trim() && !isLoading ? colors.neonPurple : colors.glassBorder,
                        },
                    ]}
                >
                    <Ionicons
                        name="send"
                        size={20}
                        color={inputText.trim() && !isLoading ? '#FFFFFF' : colors.textSecondary}
                    />
                </TouchableOpacity>
            </View>

            {/* Stats Modal */}
            <Modal
                visible={showStats}
                transparent
                animationType="fade"
                onRequestClose={() => setShowStats(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowStats(false)}
                >
                    <View style={[styles.statsModal, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                        <View style={styles.statsHeader}>
                            <Text style={[styles.statsTitle, { color: colors.text }]}>Conversation Statistics</Text>
                            <TouchableOpacity onPress={() => setShowStats(false)}>
                                <Ionicons name="close" size={24} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        <View style={styles.statsContent}>
                            <View style={[styles.statItem, { backgroundColor: colors.glassLight }]}>
                                <Ionicons name="chatbubbles" size={24} color={colors.neonPurple} />
                                <View style={styles.statText}>
                                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Messages</Text>
                                    <Text style={[styles.statValue, { color: colors.text }]}>{stats.total}</Text>
                                </View>
                            </View>
                            <View style={[styles.statItem, { backgroundColor: colors.glassLight }]}>
                                <Ionicons name="person" size={24} color={colors.neonBlue} />
                                <View style={styles.statText}>
                                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Your Messages</Text>
                                    <Text style={[styles.statValue, { color: colors.text }]}>{stats.user}</Text>
                                </View>
                            </View>
                            <View style={[styles.statItem, { backgroundColor: colors.glassLight }]}>
                                <Ionicons name="sparkles" size={24} color={colors.neonPurple} />
                                <View style={styles.statText}>
                                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Assistant Replies</Text>
                                    <Text style={[styles.statValue, { color: colors.text }]}>{stats.assistant}</Text>
                                </View>
                            </View>
                            {stats.helpful > 0 || stats.notHelpful > 0 && (
                                <View style={[styles.statItem, { backgroundColor: colors.glassLight }]}>
                                    <Ionicons name="thumbs-up" size={24} color={colors.neonGreen} />
                                    <View style={styles.statText}>
                                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Feedback</Text>
                                        <Text style={[styles.statValue, { color: colors.text }]}>
                                            {stats.helpful} helpful • {stats.notHelpful} not helpful
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </View>
                    </View>
                </TouchableOpacity>
            </Modal>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    headerTitle: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
    },
    headerSubtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: Spacing.xs,
    },
    headerSubtitle: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.medium,
    },
    headerActions: {
        flexDirection: 'row',
        gap: Spacing.xs,
        alignItems: 'center',
        zIndex: 10,
    },
    headerButton: {
        padding: Spacing.sm,
        minWidth: 44,
        minHeight: 44,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: BorderRadius.md,
        zIndex: 10,
    },
    messagesArea: {
        flex: 1,
    },
    messagesContent: {
        padding: Spacing.md,
        paddingBottom: Spacing.lg,
    },
    messageContainer: {
        marginBottom: Spacing.md,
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
    typingIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    typingDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: Spacing.xs,
    },
    typingText: {
        fontSize: FontSizes.sm,
        fontStyle: 'italic',
    },
    quickPromptsContainer: {
        paddingVertical: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    quickPromptsTitle: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: Spacing.sm,
        paddingHorizontal: Spacing.md,
    },
    quickPromptsScroll: {
        paddingHorizontal: Spacing.md,
    },
    quickPromptButton: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        marginRight: Spacing.sm,
    },
    quickPromptText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        borderTopWidth: 1,
        gap: Spacing.sm,
    },
    contextToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
    },
    contextToggleText: {
        fontSize: FontSizes.xs,
        marginLeft: Spacing.xs,
        fontWeight: FontWeights.medium,
    },
    inputWrapper: {
        flex: 1,
        position: 'relative',
    },
    textInput: {
        flex: 1,
        minHeight: 40,
        maxHeight: 100,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        paddingBottom: Spacing.md + 4,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        fontSize: FontSizes.md,
    },
    charCount: {
        position: 'absolute',
        bottom: 4,
        right: Spacing.sm,
        fontSize: FontSizes.xs,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsModal: {
        width: '85%',
        maxWidth: 400,
        borderRadius: BorderRadius.xl,
        borderWidth: 1.5,
        padding: Spacing.xl,
    },
    statsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    statsTitle: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
    },
    statsContent: {
        gap: Spacing.md,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
    },
    statText: {
        marginLeft: Spacing.md,
        flex: 1,
    },
    statLabel: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
        marginBottom: Spacing.xs,
    },
    statValue: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
    },
    scrollToBottom: {
        position: 'absolute',
        bottom: Spacing.md,
        right: Spacing.md,
        width: 48,
        height: 48,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        ...Platform.select({
            web: {
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
            },
            default: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 5,
            },
        }),
    },
});
