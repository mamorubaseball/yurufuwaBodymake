import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { exportWorkoutHistory } from '../../services/csv';

export default function DataScreen() {
    return (
        <SafeAreaView className="flex-1 bg-base items-center justify-center">
            <StatusBar style="dark" />
            <Text className="text-2xl font-bold text-text mb-4">データ (準備中)</Text>
            <Text className="text-text-light text-center px-8">
                トレーニングの積み上げを数字で見られるようになります
            </Text>
            <View className="mt-8 flex-row gap-8 mb-12">
                <View className="items-center">
                    <Text className="text-3xl text-neutral-300 font-bold">—</Text>
                    <Text className="text-xs text-neutral-400">Total</Text>
                </View>
                <View className="items-center">
                    <Text className="text-3xl text-neutral-300 font-bold">—</Text>
                    <Text className="text-xs text-neutral-400">Visits</Text>
                </View>
                <View className="items-center">
                    <Text className="text-3xl text-neutral-300 font-bold">—</Text>
                    <Text className="text-xs text-neutral-400">PRs</Text>
                </View>
            </View>

            <TouchableOpacity
                onPress={exportWorkoutHistory}
                className="bg-neutral-100 border border-neutral-300 py-3 px-6 rounded-full flex-row items-center"
            >
                <Feather name="download" size={16} color="#555" className="mr-2" />
                <Text className="text-neutral-600 font-bold ml-2">CSVでデータをエクスポート</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}
