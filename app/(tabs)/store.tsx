import React from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

const SUPPLEMENTS = [
    {
        name: 'プロテイン',
        emoji: '🥤',
        desc: '体づくりの基礎となるタンパク質を手軽に補給。まずはこれから始めましょう！',
        url: 'https://amzn.to/4eg9QsW',
        bgColor: 'bg-blue-50/70',
        borderColor: 'border-blue-100',
        textColor: 'text-blue-600',
        image: require('../../assets/protein.png'),
    },
    {
        name: 'BCAA',
        emoji: '🍹',
        desc: 'トレーニング中のスタミナ維持や、筋肉の分解を防ぐアミノ酸ドリンクです。',
        url: 'https://amzn.to/4uWXwF5',
        bgColor: 'bg-orange-50/70',
        borderColor: 'border-orange-100',
        textColor: 'text-orange-600',
        image: require('../../assets/bcaa.png'),
    },
    {
        name: 'クエン酸',
        emoji: '🍋',
        desc: 'エネルギー代謝を高め、トレーニング中・後の疲労回復を強力にサポート。',
        url: 'https://amzn.to/4vqyD4m',
        bgColor: 'bg-amber-50/70',
        borderColor: 'border-amber-100',
        textColor: 'text-amber-600',
        image: require('../../assets/citric_acid.png'),
    },
    {
        name: 'アルギニン',
        emoji: '🧬',
        desc: 'トレーニング時の血流を促し、パンプアップ感や活力を高めるアミノ酸です。',
        url: 'https://amzn.to/4vdSO61',
        bgColor: 'bg-purple-50/70',
        borderColor: 'border-purple-100',
        textColor: 'text-purple-600',
        image: require('../../assets/arginine.png'),
    },
    {
        name: 'クレアチン',
        emoji: '🔋',
        desc: '高強度のトレーニングで瞬発的なパワーと最大筋力を発揮したい方におすすめ。',
        url: 'https://amzn.to/4ul9wiw',
        bgColor: 'bg-emerald-50/70',
        borderColor: 'border-emerald-100',
        textColor: 'text-emerald-600',
        image: require('../../assets/creatine.png'),
    }
];

const GEARS = [
    {
        name: 'パワーグリップ',
        emoji: '🧤',
        desc: '背中のトレーニング（デッドリフトやラットプルなど）で、握力が先に尽きるのを防ぐ必須アイテム。ターゲットの筋肉に100%集中できます。',
        url: 'https://amzn.to/4esB14N',
        bgColor: 'bg-indigo-50/70',
        borderColor: 'border-indigo-100',
        textColor: 'text-indigo-600',
        image: require('../../assets/power_grip.png'),
    },
    {
        name: 'リストラップ',
        emoji: '🎗️',
        desc: 'ベンチプレスやショルダープレスなど、プレス系種目で手首を強固に固定して怪我を予防。手首が安定することで挙上重量のアップも狙えます。',
        url: 'https://amzn.to/3RRzr3S',
        bgColor: 'bg-rose-50/70',
        borderColor: 'border-rose-100',
        textColor: 'text-rose-600',
        image: require('../../assets/wrist_wrap.png'),
    }
];

export default function StoreScreen() {
    const handleOpenURL = async (url: string, name: string) => {
        try {
            const supported = await Linking.canOpenURL(url);
            if (supported) {
                await Linking.openURL(url);
            } else {
                Alert.alert('エラー', 'このURLを開くことができませんでした。');
            }
        } catch (error) {
            console.error(`Error opening URL for ${name}:`, error);
            Alert.alert('エラー', 'リンクを開く際にエラーが発生しました。');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-base">
            <StatusBar style="dark" />
            <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                {/* Header */}
                <View className="mb-6">
                    <Text className="text-2xl font-bold text-text">ストア</Text>
                    <Text className="text-text-light text-sm mt-1">おすすめのサプリメント・トレーニングギア</Text>
                </View>

                {/* Section 1: Supplements */}
                <View className="mb-8">
                    <View className="flex-row items-center mb-4 px-1">
                        <Text className="text-lg font-bold text-text">🥛 サプリメント</Text>
                        <Text className="text-text-light text-xs ml-2">体づくりをサポート</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible">
                        {SUPPLEMENTS.map((item, index) => (
                            <View 
                                key={index} 
                                className="bg-white w-60 h-[290px] rounded-3xl mr-4 shadow-sm border border-neutral-100 overflow-hidden flex-col justify-between"
                            >
                                <View className={`h-32 ${item.bgColor} justify-center items-center p-3`}>
                                    <Image 
                                        source={item.image} 
                                        style={{ width: '100%', height: '100%' }} 
                                        resizeMode="contain" 
                                        className="rounded-2xl"
                                    />
                                </View>
                                <View className="p-4 flex-1 justify-between">
                                    <View>
                                        <Text className="font-bold text-lg text-text mb-1">{item.name}</Text>
                                        <Text className="text-text-light text-xs leading-4" numberOfLines={3}>
                                            {item.desc}
                                        </Text>
                                    </View>
                                    <TouchableOpacity 
                                        onPress={() => handleOpenURL(item.url, item.name)}
                                        className="bg-primary/10 py-2.5 rounded-xl items-center flex-row justify-center active:opacity-90 mt-2"
                                    >
                                        <Feather name="shopping-cart" size={14} color="#000" className="mr-1.5" />
                                        <Text className="text-primary font-bold text-xs">Amazonで見る</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                </View>

                {/* Section 2: Gears */}
                <View className="mb-8">
                    <View className="flex-row items-center mb-4 px-1">
                        <Text className="text-lg font-bold text-text">🏋️‍♂️ トレーニングギア</Text>
                        <Text className="text-text-light text-xs ml-2">怪我防止と効率アップに</Text>
                    </View>

                    {GEARS.map((item, index) => (
                        <View 
                            key={index}
                            className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-neutral-100 flex-row items-center justify-between"
                        >
                            <View className="flex-1 pr-4">
                                <View className="flex-row items-center mb-2">
                                    <View className={`w-12 h-12 ${item.bgColor} rounded-xl overflow-hidden justify-center items-center mr-2.5 p-1`}>
                                        <Image 
                                            source={item.image} 
                                            style={{ width: '100%', height: '100%' }} 
                                            resizeMode="contain" 
                                        />
                                    </View>
                                    <Text className="font-bold text-lg text-text">{item.name}</Text>
                                </View>
                                <Text className="text-text-light text-xs leading-4 mb-3">
                                    {item.desc}
                                </Text>
                                <TouchableOpacity 
                                    onPress={() => handleOpenURL(item.url, item.name)}
                                    className="bg-primary/10 py-2.5 px-4 rounded-xl flex-row items-center justify-center self-start"
                                >
                                    <Feather name="external-link" size={12} color="#000" className="mr-1.5" />
                                    <Text className="text-primary font-bold text-xs">Amazonで詳細を見る</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
