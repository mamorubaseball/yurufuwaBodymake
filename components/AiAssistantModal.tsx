import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    Modal,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Dimensions
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { askAiChan, ChatMessage } from '../services/ai';

interface Props {
    visible: boolean;
    onClose: () => void;
}

const SUGGESTIONS = [
    '🔥 モチベーションを上げて！',
    '🍳 おすすめのPFCバランスは？',
    '💪 効果的なベンチプレスのコツ',
    '🦍 キャラクターを育てるには？'
];

export default function AiAssistantModal({ visible, onClose }: Props) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const scrollViewRef = useRef<ScrollView>(null);

    // Reset conversation on open
    useEffect(() => {
        if (visible) {
            setMessages([]);
        }
    }, [visible]);

    // Auto-scroll to bottom
    useEffect(() => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, [messages, isLoading]);

    const handleSendMessage = async (textToSend?: string) => {
        const messageText = (textToSend || inputText).trim();
        if (!messageText) return;

        if (!textToSend) {
            setInputText('');
        }

        const newMsg: ChatMessage = { role: 'user', text: messageText };
        setMessages(prev => [...prev, newMsg]);
        setIsLoading(true);

        try {
            const aiResponse = await askAiChan(messageText, messages);
            setMessages(prev => [...prev, { role: 'model', text: aiResponse }]);
        } catch (error) {
            setMessages(prev => [...prev, { 
                role: 'model', 
                text: 'ごめんね、うまくお返事できなかったよ💦 もう一度メッセージを送ってみてね！' 
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black/30 justify-end">
                {/* Backdrop Blur */}
                {Platform.OS === 'ios' ? (
                    <BlurView intensity={25} tint="dark" className="absolute inset-0" />
                ) : (
                    <View className="absolute inset-0 bg-black/20" />
                )}

                {/* Modal Container Wrapper with Pastel Gradient */}
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    className="w-full h-[88%] rounded-t-[32px] overflow-hidden shadow-2xl"
                >
                    <LinearGradient
                        colors={['rgba(255, 255, 255, 0.82)', 'rgba(238, 242, 255, 0.72)', 'rgba(253, 244, 245, 0.82)']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        className="flex-1"
                    >
                        {/* iOS Frosted Glass Overlay */}
                        <BlurView intensity={70} tint="light" className="flex-1">
                            
                            {/* Drag Indicator */}
                            <View className="items-center pt-2">
                                <View className="w-10 h-1 bg-black/10 rounded-full" />
                            </View>

                            {/* Header */}
                            <View className="px-6 py-4 flex-row justify-between items-center z-10">
                                {/* Close Button (終了) */}
                                <TouchableOpacity
                                    onPress={onClose}
                                    className="bg-white px-5 py-2.5 rounded-full shadow-sm active:scale-95 border border-neutral-100"
                                >
                                    <Text className="text-sm font-bold text-blue-500">終了</Text>
                                </TouchableOpacity>

                                {/* Title Header (Centered/Invisible, but we keep spacer) */}
                                <View className="items-center">
                                    <Text className="text-[5px] text-transparent">AI</Text>
                                </View>

                                {/* Actions Menu (...) */}
                                <TouchableOpacity
                                    className="bg-black/5 w-9 h-9 rounded-full items-center justify-center active:scale-95"
                                >
                                    <Ionicons name="ellipsis-horizontal" size={18} color="#4A5568" />
                                </TouchableOpacity>
                            </View>

                            {/* Main Scrollable Content */}
                            <ScrollView
                                ref={scrollViewRef}
                                className="flex-1 px-5"
                                contentContainerStyle={{ paddingBottom: 30, paddingTop: messages.length === 0 ? 40 : 10 }}
                                showsVerticalScrollIndicator={false}
                            >
                                {/* Welcome / Initial State */}
                                {messages.length === 0 && (
                                    <View className="items-center justify-center px-4 mb-8">
                                        {/* Cute Glowing Icon */}
                                        <LinearGradient
                                            colors={['#3B82F6', '#8B5CF6', '#EC4899']}
                                            className="w-16 h-16 rounded-3xl items-center justify-center mb-6 shadow-lg rotate-12"
                                        >
                                            <Ionicons name="sparkles" size={32} color="#FFF" />
                                        </LinearGradient>

                                        {/* Large Gradient-like Title */}
                                        <Text className="text-2xl font-black text-center text-indigo-950 mb-2 leading-8">
                                            今日はどんなトレーニングをしましたか？
                                        </Text>
                                        <Text className="text-sm text-center text-indigo-900/60 font-medium mb-8">
                                            体づくりや食事のこと、相談してください。✨
                                        </Text>

                                        {/* Suggestion Pills */}
                                        <View className="w-full space-y-3">
                                            {SUGGESTIONS.map((suggestion, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    onPress={() => handleSendMessage(suggestion)}
                                                    className="w-full bg-white/75 border border-white/80 px-5 py-4 rounded-2xl shadow-sm active:bg-white/95"
                                                >
                                                    <Text className="text-sm font-semibold text-indigo-950">
                                                        {suggestion}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    </View>
                                )}

                                {/* Messages list */}
                                {messages.map((msg, index) => {
                                    const isUser = msg.role === 'user';
                                    return (
                                        <View
                                            key={index}
                                            className={`flex-row mb-5 ${isUser ? 'justify-end' : 'justify-start'}`}
                                        >
                                            {/* AI Avatar */}
                                            {!isUser && (
                                                <View className="w-8 h-8 rounded-full bg-purple-100 border border-purple-200 items-center justify-center mr-2 mt-1 shadow-sm">
                                                    <Text className="text-sm">🐣</Text>
                                                </View>
                                            )}

                                            {/* Chat Bubble */}
                                            <View
                                                className={`max-w-[78%] p-3.5 rounded-2xl ${
                                                    isUser
                                                        ? 'bg-primary rounded-tr-none shadow-sm shadow-primary/20'
                                                        : 'bg-white/85 border border-white/60 rounded-tl-none shadow-sm shadow-neutral-100'
                                                }`}
                                            >
                                                <Text
                                                    className={`text-[14px] leading-5 font-medium ${
                                                        isUser ? 'text-white' : 'text-neutral-800'
                                                    }`}
                                                >
                                                    {msg.text}
                                                </Text>
                                            </View>
                                        </View>
                                    );
                                })}

                                {/* Typing loader */}
                                {isLoading && (
                                    <View className="flex-row mb-5 justify-start">
                                        <View className="w-8 h-8 rounded-full bg-purple-100 border border-purple-200 items-center justify-center mr-2 mt-1 shadow-sm">
                                            <Text className="text-sm">🐣</Text>
                                        </View>
                                        <View className="bg-white/85 border border-white/60 p-3.5 rounded-2xl rounded-tl-none shadow-sm flex-row items-center">
                                            <ActivityIndicator size="small" color="#8B5CF6" className="mr-2" />
                                            <Text className="text-xs text-neutral-500 font-semibold">AIちゃんが考え中...</Text>
                                        </View>
                                    </View>
                                )}
                            </ScrollView>

                            {/* Message input panel */}
                            <View className="px-4 pt-2 border-t border-white/20 bg-white/40 pb-8">
                                <View className="flex-row items-center bg-white/95 rounded-full px-4 py-2 border border-neutral-200/50 shadow-sm">
                                    <TextInput
                                        placeholder="AIちゃんに質問や相談をしてみよう！"
                                        placeholderTextColor="#9CA3AF"
                                        value={inputText}
                                        onChangeText={setInputText}
                                        multiline={true}
                                        style={{ maxHeight: 80 }}
                                        className="flex-1 text-sm text-neutral-800 pr-2 py-1"
                                    />
                                    <TouchableOpacity
                                        onPress={() => handleSendMessage()}
                                        disabled={isLoading || !inputText.trim()}
                                        className="active:scale-95"
                                    >
                                        <LinearGradient
                                            colors={inputText.trim() && !isLoading ? ['#3B82F6', '#8B5CF6'] : ['#E5E7EB', '#D1D5DB']}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                            className="w-9 h-9 rounded-full justify-center items-center"
                                        >
                                            <Ionicons name="arrow-up" size={18} color="#FFFFFF" />
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </View>
                                
                                {/* Disclaimer */}
                                <Text className="text-[10px] text-center text-neutral-400 mt-2 font-medium">
                                    Beta版 AIの回答は不正確な可能性があります。
                                </Text>
                            </View>

                        </BlurView>
                    </LinearGradient>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}
