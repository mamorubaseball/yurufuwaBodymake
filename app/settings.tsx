import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    SafeAreaView,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { getUser, updateUserProfile, saveWeight, getLatestWeight } from '../services/db';

export default function SettingsScreen() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    
    // Form States
    const [name, setName] = useState('');
    const [gender, setGender] = useState<string | null>(null);
    const [age, setAge] = useState('');
    const [height, setHeight] = useState('');
    const [currentWeight, setCurrentWeight] = useState('');
    const [targetWeight, setTargetWeight] = useState('');
    
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const loadUserData = async () => {
            try {
                const user = await getUser();
                if (user) {
                    setName(user.name || '');
                    setGender(user.gender || null);
                    setAge(user.age ? user.age.toString() : '');
                    setHeight(user.height ? user.height.toString() : '');
                    setTargetWeight(user.target_weight ? user.target_weight.toString() : '');
                }
                
                const latestW = await getLatestWeight();
                if (latestW) {
                    setCurrentWeight(latestW.toString());
                }
            } catch (error) {
                console.error("Failed to load user info:", error);
            } finally {
                setLoading(false);
            }
        };

        loadUserData();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            const parsedAge = age.trim() ? parseInt(age, 10) : null;
            const parsedHeight = height.trim() ? parseFloat(height) : null;
            const parsedTargetWeight = targetWeight.trim() ? parseFloat(targetWeight) : null;
            const parsedCurrentWeight = currentWeight.trim() ? parseFloat(currentWeight) : null;

            // Validate number inputs
            if (age.trim() && isNaN(parsedAge || 0)) {
                Alert.alert('エラー', '年齢には有効な数字を入力してください。');
                setSaving(false);
                return;
            }
            if (height.trim() && isNaN(parsedHeight || 0)) {
                Alert.alert('エラー', '身長には有効な数字を入力してください。');
                setSaving(false);
                return;
            }
            if (targetWeight.trim() && isNaN(parsedTargetWeight || 0)) {
                Alert.alert('エラー', '目標体重には有効な数字を入力してください。');
                setSaving(false);
                return;
            }
            if (currentWeight.trim() && isNaN(parsedCurrentWeight || 0)) {
                Alert.alert('エラー', '現在の体重には有効な数字を入力してください。');
                setSaving(false);
                return;
            }

            // Save user profile
            const profileSuccess = await updateUserProfile(
                name.trim() || null,
                gender,
                parsedAge,
                parsedHeight,
                parsedTargetWeight
            );

            // Save current weight in weight history if entered
            let weightSuccess = true;
            if (parsedCurrentWeight !== null) {
                const todayStr = new Date().toISOString().split('T')[0];
                weightSuccess = await saveWeight(todayStr, parsedCurrentWeight);
            }

            if (profileSuccess && weightSuccess) {
                Alert.alert('完了', 'プロフィールを保存しました！✨', [
                    { text: 'OK', onPress: () => router.back() }
                ]);
            } else {
                Alert.alert('エラー', '保存中に問題が発生しました。');
            }
        } catch (error) {
            console.error("Error saving profile:", error);
            Alert.alert('エラー', '例外が発生し保存できませんでした。');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-base justify-center items-center">
                <ActivityIndicator size="large" color="#2C7A7B" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-base">
            <StatusBar style="dark" />
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
                style={{ flex: 1 }}
            >
                {/* Custom Header */}
                <View className="px-6 py-4 flex-row items-center border-b border-neutral-100 bg-white/80">
                    <TouchableOpacity 
                        onPress={() => router.back()}
                        className="w-10 h-10 bg-neutral-100 rounded-full justify-center items-center active:scale-95 mr-3"
                    >
                        <Feather name="arrow-left" size={20} color="#4A5568" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-text">パーソナル設定</Text>
                </View>

                <ScrollView 
                    className="flex-1 px-5 pt-6"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 60 }}
                >
                    {/* Intro card */}
                    <View className="bg-primary/10 border border-primary/20 rounded-3xl p-5 mb-6">
                        <Text className="text-primary font-bold text-sm mb-1">💡 パーソナル情報について</Text>
                        <Text className="text-text-light text-xs leading-4">
                            ここで設定した情報は、AIアシスタントのパーソナライズされたアドバイスや、消費カロリー、レベル目標の計算に活用されます。
                        </Text>
                    </View>

                    {/* Form Cards */}
                    <View>
                        
                        {/* Name */}
                        <View className="bg-white rounded-3xl p-5 shadow-sm border border-neutral-100 mb-5">
                            <Text className="font-bold text-text text-sm mb-2">ニックネーム</Text>
                            <TextInput
                                placeholder="例：ゴリラ先輩"
                                placeholderTextColor="#A0AEC0"
                                value={name}
                                onChangeText={setName}
                                className="bg-neutral-50 px-4 py-3 rounded-2xl border border-neutral-100 text-text text-sm"
                            />
                        </View>

                        {/* Gender */}
                        <View className="bg-white rounded-3xl p-5 shadow-sm border border-neutral-100 mb-5">
                            <Text className="font-bold text-text text-sm mb-3">性別</Text>
                            <View className="flex-row">
                                {['男性', '女性', 'その他'].map((g, idx) => (
                                    <TouchableOpacity
                                        key={g}
                                        onPress={() => setGender(g)}
                                        className={`flex-1 py-3 rounded-2xl border items-center justify-center ${
                                            gender === g 
                                                ? 'bg-primary/20 border-primary' 
                                                : 'bg-neutral-50 border-neutral-100'
                                        } ${idx < 2 ? 'mr-2' : ''}`}
                                    >
                                        <Text className={`font-semibold text-xs ${gender === g ? 'text-primary' : 'text-text-light'}`}>
                                            {g}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Age */}
                        <View className="bg-white rounded-3xl p-5 shadow-sm border border-neutral-100 mb-5">
                            <Text className="font-bold text-text text-sm mb-2">年齢</Text>
                            <View className="flex-row items-center bg-neutral-50 rounded-2xl border border-neutral-100 px-4">
                                <TextInput
                                    placeholder="例：28"
                                    placeholderTextColor="#A0AEC0"
                                    value={age}
                                    onChangeText={setAge}
                                    keyboardType="numeric"
                                    className="flex-1 py-3 text-text text-sm"
                                />
                                <Text className="text-text-light text-xs font-bold ml-2">歳</Text>
                            </View>
                        </View>

                        {/* Height */}
                        <View className="bg-white rounded-3xl p-5 shadow-sm border border-neutral-100 mb-5">
                            <Text className="font-bold text-text text-sm mb-2">身長</Text>
                            <View className="flex-row items-center bg-neutral-50 rounded-2xl border border-neutral-100 px-4">
                                <TextInput
                                    placeholder="例：172.5"
                                    placeholderTextColor="#A0AEC0"
                                    value={height}
                                    onChangeText={setHeight}
                                    keyboardType="decimal-pad"
                                    className="flex-1 py-3 text-text text-sm"
                                />
                                <Text className="text-text-light text-xs font-bold ml-2">cm</Text>
                            </View>
                        </View>

                        {/* Weights split */}
                        <View className="bg-white rounded-3xl p-5 shadow-sm border border-neutral-100 mb-5">
                            {/* Current weight */}
                            <View className="mb-4">
                                <Text className="font-bold text-text text-sm mb-2">現在の体重</Text>
                                <View className="flex-row items-center bg-neutral-50 rounded-2xl border border-neutral-100 px-4">
                                    <TextInput
                                        placeholder="例：65.2"
                                        placeholderTextColor="#A0AEC0"
                                        value={currentWeight}
                                        onChangeText={setCurrentWeight}
                                        keyboardType="decimal-pad"
                                        className="flex-1 py-3 text-text text-sm"
                                    />
                                    <Text className="text-text-light text-xs font-bold ml-2">kg</Text>
                                </View>
                            </View>

                            {/* Target weight */}
                            <View>
                                <Text className="font-bold text-text text-sm mb-2">目標体重</Text>
                                <View className="flex-row items-center bg-neutral-50 rounded-2xl border border-neutral-100 px-4">
                                    <TextInput
                                        placeholder="例：60.0"
                                        placeholderTextColor="#A0AEC0"
                                        value={targetWeight}
                                        onChangeText={setTargetWeight}
                                        keyboardType="decimal-pad"
                                        className="flex-1 py-3 text-text text-sm"
                                    />
                                    <Text className="text-text-light text-xs font-bold ml-2">kg</Text>
                                </View>
                            </View>
                        </View>

                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={saving}
                        className="bg-primary mt-8 py-4 rounded-2xl shadow-lg shadow-primary/30 flex-row justify-center items-center active:scale-98"
                    >
                        {saving ? (
                            <ActivityIndicator size="small" color="#FFF" />
                        ) : (
                            <>
                                <Feather name="check" size={18} color="#FFF" className="mr-1.5" />
                                <Text className="text-white font-bold text-base">設定を保存する</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
