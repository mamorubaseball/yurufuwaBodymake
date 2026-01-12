import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function CharacterScreen() {
    return (
        <SafeAreaView className="flex-1 bg-base items-center justify-center relative">
            <StatusBar style="dark" />

            {/* Mock Content */}
            <View className="items-center">
                <Text className="text-[100px] mb-8 shadow-sm">👶</Text>
                <View className="bg-primary/10 px-4 py-2 rounded-full mb-6">
                    <Text className="text-primary font-bold">Lv.1</Text>
                </View>

                <Text className="text-text font-bold text-lg mb-2">継続すると、キャラが成長します</Text>
                <Text className="text-text-light text-sm mb-8">今日も一緒に頑張ろう！</Text>

                <TouchableOpacity className="bg-neutral-200 px-6 py-3 rounded-full" disabled>
                    <Text className="text-neutral-500 font-bold">育成機能は近日公開</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
