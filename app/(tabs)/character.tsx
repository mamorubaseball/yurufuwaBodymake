import React, { useEffect, useState } from 'react';
import { View, Text, SafeAreaView, FlatList, StyleSheet, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { getUser } from '../../services/db';
import { CHARACTER_LIST, getCharacterForLevel } from '../../services/characterData';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 4;
// Adjusted calculation to account for parent page paddings
const ITEM_SIZE = (width - 48) / COLUMN_COUNT; 

export default function CharacterScreen() {
    const [level, setLevel] = useState(1);

    useEffect(() => {
        const load = async () => {
            const user = await getUser();
            if (user) {
                setLevel(user.level);
            }
        };
        load();
        
        // Polling to keep screen updated dynamically when level ups occur in real-time
        const interval = setInterval(load, 2000);
        return () => clearInterval(interval);
    }, []);

    const currentChar = getCharacterForLevel(level);

    const renderItem = ({ item }: { item: typeof CHARACTER_LIST[0] }) => {
        const isUnlocked = level >= item.level;

        return (
            <View 
                style={[
                    styles.itemContainer,
                    isUnlocked ? styles.unlockedItem : styles.lockedItem
                ]}
            >
                <Text style={styles.itemEmoji}>
                    {isUnlocked ? item.emoji : '❓'}
                </Text>
                <Text style={styles.itemLevel} className="font-bold text-neutral-500">
                    Lv.{item.level}
                </Text>
                <Text style={styles.itemName} numberOfLines={1}>
                    {isUnlocked ? item.name : '未解放'}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-[#F9FAFB]">
            <StatusBar style="dark" />
            
            {/* Header: Current Active Character Profile */}
            <View className="bg-white p-4 border-b border-neutral-100 shadow-sm items-center">
                <Text className="text-lg font-black text-text mb-3">キャラクター図鑑</Text>
                
                <View className="bg-primary/5 p-4 rounded-3xl items-center w-full flex-row">
                    <Text className="text-5xl mr-4">{currentChar.emoji}</Text>
                    <View className="flex-1">
                        <View className="bg-primary/10 px-2.5 py-0.5 rounded-full self-start mb-1">
                            <Text className="text-primary font-extrabold text-[10px]">Lv.{level} 現在の姿</Text>
                        </View>
                        <Text className="text-base font-bold text-text mb-0.5">{currentChar.name}</Text>
                        <Text className="text-[10px] text-text-light leading-relaxed">{currentChar.description}</Text>
                    </View>
                </View>
            </View>

            {/* Grid List of 100 Characters */}
            <FlatList
                data={CHARACTER_LIST}
                renderItem={renderItem}
                keyExtractor={(item) => item.level.toString()}
                numColumns={COLUMN_COUNT}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={
                    <Text className="text-[10px] text-text-light font-bold mb-3 px-1 text-center">
                        💪 筋トレを継続してレベルを上げ、全100体を解放しよう！
                    </Text>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    itemContainer: {
        width: ITEM_SIZE,
        height: ITEM_SIZE * 1.15,
        margin: 4,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        padding: 4,
    },
    unlockedItem: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E5E7EB',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    lockedItem: {
        backgroundColor: '#F3F4F6',
        borderColor: '#E5E7EB',
        opacity: 0.6,
    },
    itemEmoji: {
        fontSize: 28,
        marginBottom: 2,
    },
    itemLevel: {
        fontSize: 9,
    },
    itemName: {
        fontSize: 8,
        color: '#4B5563',
        fontWeight: '700',
        marginTop: 1,
    },
});
