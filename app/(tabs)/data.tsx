import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import { getBodyParts, getExercisesByPart, getExerciseWeightProgress, BodyPart, Exercise, WeightProgressRecord } from '../../services/db';
import { exportWorkoutHistory } from '../../services/csv';

export default function DataScreen() {
    const [loading, setLoading] = useState(true);

    const [parts, setParts] = useState<BodyPart[]>([]);
    const [selectedPartId, setSelectedPartId] = useState<number | null>(null);

    const [exercises, setExercises] = useState<Exercise[]>([]);
    const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null);

    const [progress, setProgress] = useState<WeightProgressRecord[]>([]);

    const [barWidth, setBarWidth] = useState(64); // Default bar container width
    const initialDistanceRef = useRef<number | null>(null);
    const initialBarWidthRef = useRef<number>(64);

    // Calculate distance between two touch points
    const getDistance = (touches: any[]) => {
        if (touches.length < 2) return 0;
        const dx = touches[0].pageX - touches[1].pageX;
        const dy = touches[0].pageY - touches[1].pageY;
        return Math.sqrt(dx * dx + dy * dy);
    };

    const handleTouchStart = (e: any) => {
        const touches = e.nativeEvent.touches;
        if (touches && touches.length === 2) {
            const dist = getDistance(touches);
            initialDistanceRef.current = dist;
            initialBarWidthRef.current = barWidth;
        }
    };

    const handleTouchMove = (e: any) => {
        const touches = e.nativeEvent.touches;
        if (touches && touches.length === 2 && initialDistanceRef.current !== null) {
            const dist = getDistance(touches);
            if (dist > 10) {
                const ratio = dist / initialDistanceRef.current;
                // Clamp bar width between 28px and 160px for visual comfort
                const newWidth = Math.max(28, Math.min(160, initialBarWidthRef.current * ratio));
                setBarWidth(newWidth);
            }
        }
    };

    const handleTouchEnd = () => {
        initialDistanceRef.current = null;
    };


    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const partsData = await getBodyParts();
                setParts(partsData);
                if (partsData.length > 0 && selectedPartId === null) {
                    setSelectedPartId(partsData[0].id);
                }
            } catch (e) {
                console.error("Failed to load body parts:", e);
            }
        };

        loadInitialData();
    }, []);

    useEffect(() => {
        const loadExercises = async () => {
            if (selectedPartId === null) return;
            try {
                const exData = await getExercisesByPart(selectedPartId);
                setExercises(exData);
                if (exData.length > 0) {
                    setSelectedExerciseId(exData[0].id);
                } else {
                    setSelectedExerciseId(null);
                    setProgress([]);
                }
            } catch (e) {
                console.error("Failed to load exercises:", e);
            }
        };

        loadExercises();
    }, [selectedPartId]);

    useEffect(() => {
        const loadProgress = async () => {
            if (selectedExerciseId === null) {
                setProgress([]);
                setLoading(false);
                return;
            }
            try {
                // Only show loading spinner on initial load, prevent flickering during background polling
                if (progress.length === 0) {
                    setLoading(true);
                }
                const progressData = await getExerciseWeightProgress(selectedExerciseId);
                setProgress(progressData);
            } catch (e) {
                console.error("Failed to load weight progress:", e);
            } finally {
                setLoading(false);
            }
        };

        loadProgress();

        // Polling to keep values updated cleanly without navigation context hooks
        const interval = setInterval(loadProgress, 2000);
        return () => clearInterval(interval);
    }, [selectedExerciseId]);

    // Format date string to display e.g. "5/12"
    const formatDate = (dateStr: string) => {
        try {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                return `${parseInt(parts[1], 10)}/${parseInt(parts[2], 10)}`;
            }
            return dateStr;
        } catch {
            return dateStr;
        }
    };

    // Calculate maximum / minimum weight of history for layout ratio
    const weights = progress.map(p => p.max_weight);
    const maxWeight = weights.length > 0 ? Math.max(...weights) : 0;
    const minWeight = weights.length > 0 ? Math.min(...weights) : 0;

    return (
        <SafeAreaView className="flex-1 bg-base">
            <StatusBar style="dark" />
            <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                
                {/* Header */}
                <View className="mb-6">
                    <Text className="text-2xl font-bold text-text">データ</Text>
                    <Text className="text-text-light text-sm mt-1">トレーニングの成長推移</Text>
                </View>

                {/* Body Part Tabs */}
                <View className="mb-4">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible">
                        {parts.map((part) => (
                            <Pressable
                                key={part.id}
                                onPress={() => setSelectedPartId(part.id)}
                                className={`px-5 py-2.5 rounded-full mr-2 shadow-sm border ${
                                    selectedPartId === part.id 
                                        ? 'bg-primary border-primary' 
                                        : 'bg-white border-neutral-100'
                                }`}
                            >
                                <Text className={`font-bold text-xs ${selectedPartId === part.id ? 'text-white' : 'text-text-light'}`}>
                                    {part.name}
                                </Text>
                            </Pressable>
                        ))}
                    </ScrollView>
                </View>

                {/* Exercise Pills */}
                {exercises.length > 0 ? (
                    <View className="mb-6 flex-row flex-wrap">
                        {exercises.map((ex) => (
                            <Pressable
                                key={ex.id}
                                onPress={() => setSelectedExerciseId(ex.id)}
                                className={`px-4 py-2 rounded-xl mr-2 mb-2 border ${
                                    selectedExerciseId === ex.id 
                                        ? 'bg-primary/15 border-primary text-primary' 
                                        : 'bg-white/60 border-neutral-100'
                                }`}
                            >
                                <Text className={`text-xs font-semibold ${selectedExerciseId === ex.id ? 'text-primary' : 'text-text-light'}`}>
                                    {ex.name}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                ) : (
                    <View className="bg-white/50 p-6 rounded-3xl border border-white/20 items-center justify-center mb-6">
                        <Text className="text-text-light text-sm">この部位には種目がまだありません 🌱</Text>
                    </View>
                )}

                {/* Main Content: Chart & Logs */}
                {selectedExerciseId !== null && (
                    loading ? (
                        <View className="h-64 justify-center items-center">
                            <ActivityIndicator size="large" color="#2C7A7B" />
                        </View>
                    ) : progress.length > 0 ? (
                        <View>
                            
                            {progress.length > 0 ? (
                                <View>
                                    {/* Custom Native Chart Card */}
                                    <View className="bg-white rounded-3xl p-5 shadow-sm border border-neutral-100 mb-6">
                                        <View className="flex-row justify-between items-center mb-4">
                                            <Text className="font-bold text-text text-sm">📈 マックス重量の推移</Text>
                                            <Text className="text-primary font-bold text-xs">自己ベスト：{maxWeight}kg</Text>
                                        </View>
                                        
                                        <Text className="text-[10px] text-text-light mb-4">👈 左右スクロール | 🤏 ピンチ（指を広げる・つまむ）で拡大縮小</Text>

                                        {/* Scrollable Graph Container */}
                                        <ScrollView 
                                            horizontal 
                                            showsHorizontalScrollIndicator={false} 
                                            contentContainerStyle={{ paddingRight: 10, minWidth: '100%' }}
                                            className="overflow-visible"
                                            onTouchStart={handleTouchStart}
                                            onTouchMove={handleTouchMove}
                                            onTouchEnd={handleTouchEnd}
                                        >
                                            <View className="h-40 flex-row items-end pb-2 border-b border-neutral-100 relative pr-4">
                                                {/* Grid Lines */}
                                                <View className="absolute inset-x-0 bottom-12 border-b border-dashed border-neutral-100" pointerEvents="none" />
                                                <View className="absolute inset-x-0 bottom-24 border-b border-dashed border-neutral-100" pointerEvents="none" />
                                                
                                                {progress.map((item, index) => {
                                                    // Calculate height relative to min and max weight
                                                    const weightRange = maxWeight - minWeight;
                                                    const ratio = weightRange === 0 ? 1.0 : (item.max_weight - minWeight) / weightRange;
                                                    // Restrict height between 35% and 95% of graph container
                                                    const percentHeight = 35 + ratio * 60; // 35% to 95%
                                                    
                                                    return (
                                                        <View key={index} style={{ width: barWidth }} className="items-center mx-1">
                                                            {/* Weight label above the bar */}
                                                            <Text className="text-[10px] font-bold text-text mb-1">{item.max_weight}kg</Text>
                                                            
                                                            {/* The visual bar */}
                                                            <View 
                                                                style={{ height: `${percentHeight}%`, width: Math.max(8, barWidth * 0.45) }}
                                                                className="bg-primary/20 rounded-t-lg border-t-2 border-primary justify-end items-center"
                                                            >
                                                                {/* Glow effect for new records / max */}
                                                                {item.max_weight === maxWeight && (
                                                                    <View className="absolute top-0 inset-x-0 h-1 bg-yellow-400 rounded-t-lg" />
                                                                )}
                                                            </View>

                                                            {/* Date Label */}
                                                            <Text className="text-[8px] text-text-light mt-1">{formatDate(item.date)}</Text>
                                                        </View>
                                                    );
                                                })}
                                            </View>
                                        </ScrollView>
                                    </View>

                                    {/* Detailed List Card */}
                                    <View className="bg-white rounded-3xl p-5 shadow-sm border border-neutral-100 mb-8">
                                        <Text className="font-bold text-text text-sm mb-4">📋 トレーニングログ</Text>
                                        <View>
                                            <View className="flex-row justify-between border-b border-neutral-100 pb-2 px-1 mb-2">
                                                <Text className="text-[10px] text-text-light font-bold flex-1">日付</Text>
                                                <Text className="text-[10px] text-text-light font-bold w-20 text-center">MAX重量</Text>
                                                <Text className="text-[10px] text-text-light font-bold w-24 text-right">総ボリューム</Text>
                                            </View>

                                            {[...progress].reverse().map((item, index) => (
                                                <View key={index} className="flex-row justify-between py-2 border-b border-neutral-50 px-1 items-center">
                                                    <Text className="text-xs text-text font-bold flex-1">{item.date}</Text>
                                                    <View className="w-20 bg-primary/10 py-1 rounded-lg items-center">
                                                        <Text className="text-xs text-primary font-bold">{item.max_weight}kg</Text>
                                                    </View>
                                                    <Text className="text-xs text-text-light w-24 text-right">
                                                        ⚖️ {(item.volume >= 1000) ? `${(item.volume / 1000).toFixed(1)}t` : `${item.volume}kg`}
                                                    </Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>
                                </View>
                            ) : (
                                <View className="bg-white/60 rounded-3xl p-8 border border-white/20 items-center justify-center mb-8">
                                    <Text className="text-5xl mb-4">🔍</Text>
                                    <Text className="text-text font-bold text-base mb-2">この期間の記録はありません</Text>
                                    <Text className="text-text-light text-center text-xs leading-4">
                                        選択されたデータ期間にはトレーニング記録が見つかりません。他の期間を選択するか、新しく記録してください。
                                    </Text>
                                </View>
                            )}

                        </View>
                    ) : (
                        <View className="bg-white/60 rounded-3xl p-8 border border-white/20 items-center justify-center mb-8">
                            <Text className="text-5xl mb-4">🏋️‍♂️</Text>
                            <Text className="text-text font-bold text-base mb-2">まだ記録がありません</Text>
                            <Text className="text-text-light text-center text-xs leading-4">
                                日付を選んでトレーニングを記録すると、ここに挙上重量の推移が表示されるようになります！
                            </Text>
                        </View>
                    )
                )}

                {/* CSV Export Footer Button */}
                <Pressable
                    onPress={exportWorkoutHistory}
                    className="bg-neutral-100 border border-neutral-200 py-3.5 rounded-2xl flex-row items-center justify-center mt-4 active:scale-98"
                >
                    <Feather name="download" size={16} color="#555" className="mr-2" />
                    <Text className="text-neutral-600 font-bold text-sm">CSVでデータをエクスポート</Text>
                </Pressable>

            </ScrollView>
        </SafeAreaView>
    );
}
