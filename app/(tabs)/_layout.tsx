import { Tabs } from 'expo-router';
import React from 'react';
import { View, Text } from 'react-native';
import { Feather, FontAwesome5, Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
    return (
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
        </Tabs>
    );
}
