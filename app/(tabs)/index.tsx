import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import CalendarGrid from '../../components/CalendarGrid';
import DailyWorkoutSummary from '../../components/DailyWorkoutSummary';
import CharacterInfoCard from '../../components/CharacterInfoCard';

export default function Home() {
    const router = useRouter();
    const [selectedDate, setSelectedDate] = useState(new Date());


    return (
        <View className="flex-1 bg-base relative">
            <StatusBar style="dark" />
            <SafeAreaView className="flex-1" edges={['top']}>
                <ScrollView
                    className="flex-1 px-4 pt-4"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                >
                    {/* Header with Settings Button */}
                    <View className="flex-row justify-between items-center mb-6 px-1">
                        <View>
                            <Text className="text-2xl font-bold text-text">ゆるふわボディ</Text>
                            <Text className="text-text-light text-xs mt-0.5">毎日の記録とキャラ育成</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => router.push('/settings')}
                            className="w-10 h-10 bg-white rounded-full shadow-sm items-center justify-center border border-neutral-100 active:scale-95"
                        >
                            <Feather name="settings" size={18} color="#4A5568" />
                        </TouchableOpacity>
                    </View>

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
                                onPress={() => {
                                    const dateStr = format(selectedDate, 'yyyy-MM-dd');
                                    router.push({
                                        pathname: '/record',
                                        params: { date: dateStr }
                                    });
                                }}
                                className="bg-primary py-4 rounded-2xl shadow-lg shadow-primary/30 flex-row justify-center items-center active:bg-primary-dark"
                            >
                                <Text className="text-white text-base font-bold">
                                    {(() => {
                                        const today = new Date();
                                        const isToday = selectedDate.getDate() === today.getDate() &&
                                            selectedDate.getMonth() === today.getMonth() &&
                                            selectedDate.getFullYear() === today.getFullYear();
                                        return isToday ? '＋ 今日の記録' : `＋ ${format(selectedDate, 'M月d日')}の記録`;
                                    })()}
                                </Text>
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


