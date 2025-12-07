import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';

interface SuggestedQuestionsProps {
    onSelect: (question: string) => void;
    context?: 'sensors' | 'irrigation' | 'development' | 'general';
}

const QUESTIONS_BY_CONTEXT = {
    sensors: [
        "What do my current sensor readings mean?",
        "Is my soil moisture level optimal?",
        "Should I be concerned about temperature?",
        "How do I interpret humidity levels?",
    ],
    irrigation: [
        "When should I water next?",
        "How long should I run the pump?",
        "Is it safe to irrigate now?",
        "What's the best irrigation schedule?",
    ],
    development: [
        "How do I add a new sensor type?",
        "Explain the API architecture",
        "Help me debug a React Native issue",
        "How to improve performance?",
    ],
    general: [
        "Summarize my system health",
        "What should I check today?",
        "Any recommendations?",
        "Explain the dashboard features",
    ],
};

export default function SuggestedQuestions({ onSelect, context = 'general' }: SuggestedQuestionsProps) {
    const { colors } = useTheme();
    const questions = QUESTIONS_BY_CONTEXT[context] || QUESTIONS_BY_CONTEXT.general;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Ionicons name="bulb-outline" size={16} color={colors.neonPurple} />
                <Text style={[styles.title, { color: colors.textSecondary }]}>Suggested Questions</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollView}>
                {questions.map((question, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => onSelect(question)}
                        style={[
                            styles.questionButton,
                            {
                                backgroundColor: colors.glassLight,
                                borderColor: colors.neonPurple + '40',
                            },
                        ]}
                    >
                        <Text style={[styles.questionText, { color: colors.neonPurple }]}>{question}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.sm,
        paddingHorizontal: Spacing.md,
    },
    title: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginLeft: Spacing.xs,
    },
    scrollView: {
        paddingHorizontal: Spacing.md,
    },
    questionButton: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        marginRight: Spacing.sm,
    },
    questionText: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
    },
});

