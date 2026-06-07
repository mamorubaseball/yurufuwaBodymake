import React, { useEffect, useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getBodyParts, BodyPart } from '../../services/db';

export default function SelectBodyPart() {
    const router = useRouter();
    const { date } = useLocalSearchParams<{ date?: string }>();
    const [parts, setParts] = useState<BodyPart[]>([]);

    useEffect(() => {
        loadParts();
    }, []);

    const loadParts = async () => {
        const data = await getBodyParts();
        setParts(data);
    };

    return (
        <SafeAreaView className="flex-1 bg-base">
            <View className="flex-1 px-4 pt-4">
                {/* Header */}
                <View className="flex-row items-center mb-6">
                    <TouchableOpacity onPress={() => router.back()} className="p-2 mr-2">
                        <Text className="text-xl text-primary font-bold">{'<'}</Text>
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-text">部位を選んでね</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* History Section (Placeholder for now) */}
                    <View className="mb-6">
                        <Text className="text-sm text-text-light mb-2 ml-1">前回やった種目</Text>
                        <View className="bg-white/50 p-4 rounded-2xl border border-white/20">
                            <Text className="text-text-light text-center">まだ履歴がないよ 🌱</Text>
                        </View>
                    </View>

                    {/* Body Parts List */}
                    <Text className="text-sm text-text-light mb-2 ml-1">部位から選ぶ</Text>
                    <View className="flex-row flex-wrap justify-between">
                        {parts.map((part) => (
                            <TouchableOpacity
                                key={part.id}
                                onPress={() => router.push({
                                    pathname: `/record/${part.id}`,
                                    params: { date }
                                })}
                                className="w-[48%] aspect-[1.5] bg-white/70 rounded-2xl border border-white/20 mb-4 justify-center items-center shadow-sm"
                            >
                                <Text className="text-lg font-bold text-text">{part.name}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}
