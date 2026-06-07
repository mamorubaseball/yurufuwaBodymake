import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Feather, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AiAssistantModal from '../../components/AiAssistantModal';

export default function TabLayout() {
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);

    return (
        <View className="flex-1 bg-white">
            <Tabs
                screenOptions={{
                    tabBarActiveTintColor: '#2C7A7B', // Brand Green
                    tabBarInactiveTintColor: '#A0AEC0',
                    tabBarStyle: {
                        borderTopWidth: 0,
                        elevation: 10,
                        shadowOpacity: 0.1,
                        shadowRadius: 10,
                        height: 90,
                        paddingBottom: 30, // Adjust for iPhone curve
                        backgroundColor: '#FFFFFF',
                    },
                    tabBarLabelStyle: {
                        fontSize: 10,
                        marginTop: -5,
                        fontWeight: 'bold',
                    },
                    headerShown: false,
                }}
            >
                <Tabs.Screen
                    name="index"
                    options={{
                        title: 'Home',
                        tabBarIcon: ({ color }) => <Feather name="home" size={24} color={color} />,
                        tabBarLabel: 'ホーム',
                    }}
                />
                <Tabs.Screen
                    name="data"
                    options={{
                        title: 'Data',
                        tabBarIcon: ({ color }) => <Feather name="bar-chart-2" size={24} color={color} />,
                        tabBarLabel: 'データ',
                    }}
                />
                <Tabs.Screen
                    name="character"
                    options={{
                        title: 'Character',
                        tabBarIcon: ({ color }) => <FontAwesome5 name="grin-hearts" size={24} color={color} />,
                        tabBarLabel: 'キャラ',
                    }}
                />
                <Tabs.Screen
                    name="store"
                    options={{
                        title: 'Store',
                        tabBarIcon: ({ color }) => <Feather name="shopping-bag" size={24} color={color} />,
                        tabBarLabel: 'ストア',
                    }}
                />
                <Tabs.Screen
                    name="ai"
                    options={{
                        title: 'AI',
                        tabBarButton: () => (
                            <View className="flex-row items-center pr-4 h-full">
                                {/* Thin vertical divider */}
                                <View className="w-[1px] h-8 bg-neutral-200 mx-2" />
                                <TouchableOpacity
                                    onPress={() => setIsAiModalOpen(true)}
                                    className="items-center justify-center"
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={['#3B82F6', '#8B5CF6', '#EC4899']}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 1 }}
                                        className="w-11 h-11 rounded-full items-center justify-center shadow-lg"
                                        style={{
                                            shadowColor: '#8B5CF6',
                                            shadowOffset: { width: 0, height: 4 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 6,
                                            elevation: 5,
                                        }}
                                    >
                                        <Ionicons name="chatbubble-ellipses" size={20} color="#FFFFFF" />
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        ),
                    }}
                />
            </Tabs>

            <AiAssistantModal
                visible={isAiModalOpen}
                onClose={() => setIsAiModalOpen(false)}
            />
        </View>
    );
}

