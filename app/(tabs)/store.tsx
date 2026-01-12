import React from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';

export default function StoreScreen() {
    return (
        <SafeAreaView className="flex-1 bg-base">
            <StatusBar style="dark" />
            <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                {/* Header */}
                <View className="mb-6 flex-row justify-between items-center">
                    <View>
                        <Text className="text-2xl font-bold text-text">ストア</Text>
                        <Text className="text-text-light text-sm">初心者の「次どうする？」を解決</Text>
                    </View>
                    <TouchableOpacity className="bg-white p-2 rounded-full shadow-sm">
                        <Feather name="search" size={20} color="#333" />
                    </TouchableOpacity>
                </View>

                {/* Section 1: Beginner's Choice */}
                <View className="mb-8">
                    <View className="flex-row items-center mb-4">
                        <Text className="text-lg font-bold text-text mr-2">🔰 初心者がまず揃えるべき3選</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible">
                        {/* Card 1 */}
                        <View className="bg-white w-60 h-72 rounded-3xl mr-4 shadow-sm border border-neutral-100 overflow-hidden relative">
                            <View className="h-32 bg-blue-50 justify-center items-center">
                                <Text className="text-4xl">🥤</Text>
                            </View>
                            <View className="p-4 flex-1 justify-between">
                                <View>
                                    <Text className="font-bold text-lg text-text mb-1">プロテイン</Text>
                                    <Text className="text-text-light text-xs leading-4">筋肉の材料。運動後に飲むのがおすすめ。</Text>
                                </View>
                                <TouchableOpacity className="bg-primary/10 py-2 rounded-lg items-center">
                                    <Text className="text-primary font-bold text-xs">詳細を見る</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Card 2 */}
                        <View className="bg-white w-60 h-72 rounded-3xl mr-4 shadow-sm border border-neutral-100 overflow-hidden relative">
                            <View className="h-32 bg-orange-50 justify-center items-center">
                                <Text className="text-4xl">👟</Text>
                            </View>
                            <View className="p-4 flex-1 justify-between">
                                <View>
                                    <Text className="font-bold text-lg text-text mb-1">トレーニングシューズ</Text>
                                    <Text className="text-text-light text-xs leading-4">安定感が違う。怪我予防にも必須。</Text>
                                </View>
                                <TouchableOpacity className="bg-primary/10 py-2 rounded-lg items-center">
                                    <Text className="text-primary font-bold text-xs">詳細を見る</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Card 3 */}
                        <View className="bg-white w-60 h-72 rounded-3xl mr-4 shadow-sm border border-neutral-100 overflow-hidden relative">
                            <View className="h-32 bg-purple-50 justify-center items-center">
                                <Text className="text-4xl">💊</Text>
                            </View>
                            <View className="p-4 flex-1 justify-between">
                                <View>
                                    <Text className="font-bold text-lg text-text mb-1">マルチビタミン</Text>
                                    <Text className="text-text-light text-xs leading-4">体調管理の基礎。食事で不足分を補う。</Text>
                                </View>
                                <TouchableOpacity className="bg-primary/10 py-2 rounded-lg items-center">
                                    <Text className="text-primary font-bold text-xs">詳細を見る</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </View>

                {/* Section 2: Influencer Recommends */}
                <View className="mb-8">
                    <View className="flex-row items-center mb-4 justify-between">
                        <Text className="text-lg font-bold text-text">👑 有名人おすすめ</Text>
                        <Text className="text-primary text-sm font-bold">もっと見る</Text>
                    </View>

                    {/* List Item 1 */}
                    <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-neutral-100 flex-row">
                        <View className="w-16 h-16 bg-gray-200 rounded-full mr-4 justify-center items-center">
                            <Text className="text-2xl">😎</Text>
                        </View>
                        <View className="flex-1 justify-center">
                            <Text className="text-xs text-primary font-bold mb-1">有名フィジーカー A氏推薦</Text>
                            <Text className="font-bold text-text text-base mb-1">究極のホエイプロテイン</Text>
                            <Text className="text-text-light text-xs">「これ飲んでデカくなりました」</Text>
                        </View>
                    </View>

                    {/* List Item 2 */}
                    <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-neutral-100 flex-row">
                        <View className="w-16 h-16 bg-gray-200 rounded-full mr-4 justify-center items-center">
                            <Text className="text-2xl">👩‍🎤</Text>
                        </View>
                        <View className="flex-1 justify-center">
                            <Text className="text-xs text-primary font-bold mb-1">モデル Bちゃん愛用</Text>
                            <Text className="font-bold text-text text-base mb-1">着圧レギンス SlimFit</Text>
                            <Text className="text-text-light text-xs">「脚やせ効果がすごい！」</Text>
                        </View>
                    </View>
                </View>

                {/* Section 3: Operator Recommends */}
                <View className="mb-8">
                    <View className="flex-row items-center mb-4">
                        <Text className="text-lg font-bold text-text">🧑‍🏫 運営者おすすめ</Text>
                    </View>
                    <View className="bg-neutral-100 rounded-2xl p-6 border border-neutral-200 items-center">
                        <Text className="text-4xl mb-2">🤲</Text>
                        <Text className="font-bold text-text text-lg mb-2">パワーグリップ</Text>
                        <Text className="text-text-light text-center text-sm mb-4">
                            「背中のトレーニングが変わります。握力が先に尽きなくなる神アイテム。」
                        </Text>
                        <TouchableOpacity className="bg-black py-3 px-8 rounded-full">
                            <Text className="text-white font-bold">Amazonで見る</Text>
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
