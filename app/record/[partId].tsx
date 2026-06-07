import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, ScrollView, Modal, TextInput, Alert, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getExercisesByPart, addExercise, Exercise } from '../../services/db';

export default function SelectExercise() {
    const router = useRouter();
    const { partId, date } = useLocalSearchParams<{ partId: string; date?: string }>();
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const [isModalVisible, setModalVisible] = useState(false);
    const [newExerciseName, setNewExerciseName] = useState('');

    // AI Guide State
    const [isGuideVisible, setIsGuideVisible] = useState(false);
    const [selectedGuideExercise, setSelectedGuideExercise] = useState<Exercise | null>(null);

    const handleShowGuide = (ex: Exercise) => {
        setSelectedGuideExercise(ex);
        setIsGuideVisible(true);
    };

    useEffect(() => {
        if (partId) {
            loadExercises();
        }
    }, [partId]);

    const loadExercises = async () => {
        const id = Number(partId);
        const data = await getExercisesByPart(id);
        setExercises(data);
    };

    const handleAddExercise = async () => {
        if (!newExerciseName.trim()) {
            return;
        }
        try {
            const newEx = await addExercise(Number(partId), newExerciseName);
            setExercises([...exercises, newEx]);
            setModalVisible(false);
            setNewExerciseName('');
        } catch (e) {
            console.error(e);
            Alert.alert('エラー', '種目の追加に失敗しました');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-base">
            <View className="flex-1 px-4 pt-4">
                {/* Header */}
                <View className="flex-row items-center mb-6">
                    <TouchableOpacity onPress={() => router.back()} className="p-2 mr-2">
                        <Text className="text-xl text-primary font-bold">{'<'}</Text>
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-text">種目を選んでね</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Exercises List */}
                    <Text className="text-sm text-text-light mb-2 ml-1">登録されている種目</Text>
                    {exercises.map((ex) => (
                        <View key={ex.id} className="bg-white/70 rounded-2xl border border-white/20 mb-3 shadow-sm flex-row overflow-hidden">
                            <TouchableOpacity
                                onPress={() => router.push({
                                    pathname: `/record/entry/${ex.id}`,
                                    params: { date }
                                })}
                                className="flex-1 p-4 flex-row justify-between items-center"
                            >
                                <Text className="text-lg text-text">{ex.name}</Text>
                                <Text className="text-primary text-xl font-bold mr-2">{'>'}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => handleShowGuide(ex)}
                                className="bg-primary/5 w-16 justify-center items-center border-l border-white/20 active:bg-primary/10"
                            >
                                <Text className="text-xs font-bold text-primary text-center">AI{'\n'}解説</Text>
                            </TouchableOpacity>
                        </View>
                    ))}

                    <TouchableOpacity
                        onPress={() => setModalVisible(true)}
                        className="mt-4 p-4 border border-dashed border-primary/50 rounded-2xl items-center mb-10"
                    >
                        <Text className="text-primary font-bold">+ 新しい種目を追加</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Custom Exercise Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={isModalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    className="flex-1 justify-center items-center bg-black/50"
                >
                    <View className="bg-white m-4 p-6 rounded-3xl w-[85%] shadow-lg">
                        <Text className="text-lg font-bold text-text mb-4 text-center">新しい種目の名前</Text>

                        <TextInput
                            className="bg-neutral-100 p-4 rounded-xl text-lg mb-6 border border-neutral-200"
                            placeholder="例: スクワット..."
                            value={newExerciseName}
                            onChangeText={setNewExerciseName}
                            autoFocus
                        />

                        <View className="flex-row justify-end space-x-4">
                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                                className="p-3"
                            >
                                <Text className="text-text-light font-bold">キャンセル</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleAddExercise}
                                className="bg-primary px-6 py-3 rounded-full shadow-sm"
                            >
                                <Text className="text-white font-bold">追加する</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
            {/* AI Guide Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isGuideVisible}
                onRequestClose={() => setIsGuideVisible(false)}
            >
                <View className="flex-1 justify-center items-center bg-black/80 p-4">
                    <View className="bg-white w-full max-h-[80%] rounded-2xl overflow-hidden">
                        <View className="p-3 bg-neutral-100 flex-row justify-between items-center border-b border-neutral-200">
                            <Text className="font-bold text-lg text-text max-w-[80%] line-clamp-1">{selectedGuideExercise?.name}の解説</Text>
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
                                    ここにはAIが生成した、{selectedGuideExercise?.name}に最適なフォームのポイントや注意点が表示されます。
                                    現在はサンプルの画像を掲載しています。
                                </Text>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

// Import asset
const guideImage = require('../../assets/guide_benchpress.jpg');
