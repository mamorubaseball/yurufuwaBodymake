import React, { useState, useEffect, useRef } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, TextInput, ScrollView, Alert, Modal, Image, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import { getExerciseById, saveWorkout, Exercise, getExerciseHistory, getTodayExerciseSets } from '../../../services/db';
import { format } from 'date-fns';
import { Feather } from '@expo/vector-icons';
import LevelUpModal from '../../../components/LevelUpModal';
import { Milestone } from '../../../services/milestones';

const { width, height } = Dimensions.get('window');

// Import the local asset (using require for now as per Expo standard)
const guideImage = require('../../../assets/guide_benchpress.jpg');

export default function RecordEntry() {
    const router = useRouter();
    const navigation = useNavigation();
    const { exerciseId, date } = useLocalSearchParams<{ exerciseId: string; date?: string }>();

    const [exercise, setExercise] = useState<Exercise | null>(null);
    const [history, setHistory] = useState<{ date: string; sets: { weight: number; reps: number }[] }[]>([]);
    const [sets, setSets] = useState([{ weight: '', reps: '' }]);
    const [isGuideVisible, setIsGuideVisible] = useState(false);

    // Use Ref to access latest state in event listener without re-binding
    const setsRef = useRef(sets);

    // Level Level Up State
    const [isLevelUpVisible, setIsLevelUpVisible] = useState(false);
    const [reachedMilestone, setReachedMilestone] = useState<Milestone | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const isLevelUpVisibleRef = useRef(false);

    useEffect(() => {
        isLevelUpVisibleRef.current = isLevelUpVisible;
    }, [isLevelUpVisible]);

    useEffect(() => {
        setsRef.current = sets;
    }, [sets]);

    useEffect(() => {
        if (exerciseId) {
            loadData();
        }
    }, [exerciseId]);

    // Auto-save logic interception
    useEffect(() => {
        const unsubscribe = navigation.addListener('beforeRemove', async (e) => {
            if (isSaving || isLevelUpVisibleRef.current) {
                // Already saving or showing modal, don't interfere (or allow exit if user force quits? but here we want to block if modal is up)
                if (isLevelUpVisibleRef.current) {
                    return;
                }
                return;
            }

            e.preventDefault(); // Pause navigation

            const currentSets = setsRef.current;
            const validSets = currentSets.filter(s => s.weight && s.reps).map((s, i) => ({
                weight: parseFloat(s.weight),
                reps: parseInt(s.reps),
                set_order: i + 1
            }));

            setIsSaving(true);
            try {
                const targetDate = (typeof date === 'string' && date) ? date : format(new Date(), 'yyyy-MM-dd');
                const result = await saveWorkout(targetDate, Number(exerciseId), validSets);

                if (result.success && result.newLevel) {
                    // Level Up! Show modal
                    const milestoneToShow = result.milestone || {
                        level: result.newLevel,
                        title: `Lv.${result.newLevel} 到達！`,
                        description: `あなたのレベルが ${result.newLevel} にアップしました！鍛え抜かれたボディへ一歩近づいたね！💪✨`,
                        percentileText: '',
                        conditions: []
                    };
                    setReachedMilestone(milestoneToShow);
                    setIsLevelUpVisible(true);
                    setIsSaving(false);
                } else {
                    // Normal save, proceed with back
                    setIsSaving(false);
                    navigation.dispatch(e.data.action);
                }
            } catch (err) {
                console.error("Auto-save failed", err);
                setIsSaving(false);
                navigation.dispatch(e.data.action);
            }
        });

        return unsubscribe;
    }, [navigation, exerciseId]);

    const handleLevelUpClose = () => {
        setIsLevelUpVisible(false);
        // After closing modal, go back
        router.back();
    };

    const loadData = async () => {
        const id = Number(exerciseId);
        const exData = await getExerciseById(id);
        setExercise(exData);

        // Always load history so it's available for copying even if today's sets exist
        const histData = await getExerciseHistory(id, 1);
        setHistory(histData);

        // 1. Check if we already have data for this target date
        const targetDate = (typeof date === 'string' && date) ? date : format(new Date(), 'yyyy-MM-dd');
        const existingSets = await getTodayExerciseSets(targetDate, id);

        if (existingSets.length > 0) {
            const loaded = existingSets.map(s => ({ weight: s.weight.toString(), reps: s.reps.toString() }));
            setSets(loaded);
            setsRef.current = loaded; // Update ref immediately to avoid race condition on immediate back
        } else {
            // 2. If no data today, pre-fill from last time
            if (histData.length > 0) {
                const lastWorkout = histData[0];
                const prefilledSets = lastWorkout.sets.map(s => ({
                    weight: s.weight.toString(),
                    reps: s.reps.toString()
                }));
                setSets(prefilledSets);
                setsRef.current = prefilledSets;
            }
        }
    };

    const copyPreviousRecord = () => {
        if (history.length > 0) {
            const lastWorkout = history[0];
            const prefilledSets = lastWorkout.sets.map(s => ({
                weight: s.weight.toString(),
                reps: s.reps.toString()
            }));
            setSets(prefilledSets);
            setsRef.current = prefilledSets;
            Alert.alert('引き継ぎ', '前回の記録（重量・セット数）をコピーしました！✨');
        }
    };

    const updateSet = (index: number, field: 'weight' | 'reps', value: string) => {
        const newSets = [...sets];
        newSets[index] = { ...newSets[index], [field]: value };
        setSets(newSets);
    };

    const addSet = () => {
        const lastWeight = sets[sets.length - 1].weight;
        setSets([...sets, { weight: lastWeight, reps: '' }]);
    };

    const deleteSet = (index: number) => {
        if (sets.length === 1) {
            // Don't delete the last remaining set, just clear it?
            // Or allow deleting but then what? Empty state?
            // Let's just clear values for better UX if it's the last one.
            const newSets = [...sets];
            newSets[index] = { weight: '', reps: '' };
            setSets(newSets);
            return;
        }
        const newSets = sets.filter((_, i) => i !== index);
        setSets(newSets);
    };

    return (
        <SafeAreaView className="flex-1 bg-base">
            <View className="flex-1 px-4 pt-4">
                {/* Header */}
                <View className="flex-row items-center mb-6">
                    <TouchableOpacity onPress={() => router.back()} className="p-2 mr-2">
                        <Text className="text-xl text-primary font-bold">{'<'}</Text>
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-text">セット内容を入力</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    <View className="bg-white/70 p-6 rounded-3xl border border-white/20 shadow-sm mb-6">
                        <View className="mb-4 flex-row justify-center items-center relative">
                            <Text className="text-2xl font-bold text-primary text-center mx-8">
                                {exercise?.name || '読み込み中...'}
                            </Text>
                            <TouchableOpacity
                                onPress={() => setIsGuideVisible(true)}
                                className="absolute right-0 top-1 bg-primary/10 px-2 py-1 rounded-full border border-primary/30"
                            >
                                <Text className="text-[10px] font-bold text-primary">AI解説</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Guide Modal */}
                        <Modal
                            animationType="slide"
                            transparent={true}
                            visible={isGuideVisible}
                            onRequestClose={() => setIsGuideVisible(false)}
                        >
                            <View className="flex-1 justify-center items-center bg-black/80 p-4">
                                <View className="bg-white w-full max-h-[80%] rounded-2xl overflow-hidden">
                                    <View className="p-3 bg-neutral-100 flex-row justify-between items-center border-b border-neutral-200">
                                        <Text className="font-bold text-lg text-text">AIフォーム解説</Text>
                                        <TouchableOpacity onPress={() => setIsGuideVisible(false)} className="p-1">
                                            <Text className="text-text-light font-bold text-lg">×</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <ScrollView>
                                        <Image
                                            source={guideImage}
                                            style={{ width: '100%', height: 300 }}
                                            resizeMode="contain"
                                        />
                                        <View className="p-4">
                                            <Text className="text-sm text-text leading-relaxed">
                                                ここにはAIが生成した、あなたに最適なフォームのポイントや注意点が表示されます。
                                                現在はサンプルの画像を掲載しています。
                                            </Text>
                                        </View>
                                    </ScrollView>
                                </View>
                            </View>
                        </Modal>

                        {/* Level Up Modal */}
                        <LevelUpModal
                            visible={isLevelUpVisible}
                            milestone={reachedMilestone}
                            onClose={handleLevelUpClose}
                        />

                        {/* ...existing history code... */}
                        {history.length > 0 && (
                            <View className="mb-6 bg-white/50 p-4 rounded-xl border border-white/40">
                                <View className="flex-row justify-between items-center mb-3">
                                    <View className="flex-row items-center">
                                        <Text className="text-sm font-bold text-text mr-2">前回の記録</Text>
                                        <Text className="text-xs text-text-light">{history[0].date}</Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={copyPreviousRecord}
                                        className="bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 flex-row items-center active:scale-95"
                                    >
                                        <Feather name="copy" size={12} color="#2C7A7B" style={{ marginRight: 4 }} />
                                        <Text className="text-[10px] text-primary font-bold">前回の記録を引き継ぐ</Text>
                                    </TouchableOpacity>
                                </View>
                                <View className="flex-row flex-wrap gap-2">
                                    {history[0].sets.map((s, i) => (
                                        <View key={i} className="bg-white/60 px-3 py-1 rounded-md border border-neutral-100">
                                            <Text className="text-xs text-text font-medium">
                                                {s.weight}kg x {s.reps}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        )}

                        {/* Headers */}
                        <View className="flex-row mb-2 px-2">
                            <Text className="w-12 text-center text-text-light text-xs">SET</Text>
                            <Text className="flex-1 text-center text-text-light text-xs">KG</Text>
                            <Text className="flex-1 text-center text-text-light text-xs">REPS</Text>
                        </View>

                        {sets.map((set, index) => (
                            <View key={index} className="flex-row items-center mb-3">
                                <View className="w-12 h-10 justify-center items-center bg-gray-100 rounded-lg mr-2">
                                    <Text className="text-text font-bold">{index + 1}</Text>
                                </View>
                                <TextInput
                                    className="flex-1 h-12 bg-white rounded-xl text-center text-lg shadow-sm mr-2"
                                    placeholder="-"
                                    value={set.weight}
                                    onChangeText={(v) => updateSet(index, 'weight', v)}
                                    keyboardType="numeric"
                                />
                                <TextInput
                                    className="flex-1 h-12 bg-white rounded-xl text-center text-lg shadow-sm mr-2"
                                    placeholder="-"
                                    value={set.reps}
                                    onChangeText={(v) => updateSet(index, 'reps', v)}
                                    keyboardType="numeric"
                                />
                                <TouchableOpacity
                                    onPress={() => deleteSet(index)}
                                    className="w-10 h-10 justify-center items-center bg-red-100 rounded-lg"
                                >
                                    <Text className="text-red-500 font-bold">×</Text>
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity onPress={addSet} className="mt-2 py-3 bg-primary/10 rounded-xl items-center">
                            <Text className="text-primary font-bold">+ セットを追加</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}
