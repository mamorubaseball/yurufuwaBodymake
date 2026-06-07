import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { StatusBar } from 'expo-status-bar';
import CalendarGrid from '../../components/CalendarGrid';
import DailyWorkoutSummary from '../../components/DailyWorkoutSummary';
import CharacterInfoCard from '../../components/CharacterInfoCard';

export default function Home() {
    const router = useRouter();
    const [selectedDate, setSelectedDate] = useState(new Date());

    useFocusEffect(
        useCallback(() => {
            // Nothing specific needed on focus for now as components handle their own data fetching
        }, [])
    );

    return (
        <View className="flex-1 bg-base relative">
            <StatusBar style="dark" />
            <SafeAreaView className="flex-1" edges={['top']}>
                <ScrollView
                    className="flex-1 px-4 pt-4"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                >

                    {/* Top Section: Split View (Calendar & Character) */}
                    <View className="flex-row mb-8 items-stretch">
                        {/* Left Column: Calendar + CTA */}
                        <View className="flex-[1.2] mr-3">
                            <View className="bg-white/60 rounded-3xl p-4 border border-white/40 shadow-sm mb-4">
                                <CalendarGrid
                                    selectedDate={selectedDate}
                                    onSelectDate={setSelectedDate}
                                    compact={true}
                                />
                            </View>

                            <TouchableOpacity
                                onPress={() => router.push('/record')}
                                className="bg-primary py-4 rounded-2xl shadow-lg shadow-primary/30 flex-row justify-center items-center active:bg-primary-dark"
                            >
                                <Text className="text-white text-base font-bold">＋ 今日の記録</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Right Column: Character Card (Stretched) */}
                        <View className="flex-1">
                            <CharacterInfoCard />
                        </View>
                    </View>

                    {/* Bottom: Daily Summary */}
                    <View className="mb-20">
                        <View className="flex-row items-center mb-4">
                            <Text className="text-lg font-bold text-text mr-2">
                                {format(selectedDate, 'M月d日', { locale: ja })}の記録
                            </Text>
                            <View className="h-[1px] flex-1 bg-neutral-200" />
                        </View>

                        <DailyWorkoutSummary date={selectedDate} />
                    </View>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}


