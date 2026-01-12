import React, { useEffect, useState } from 'react';
import { View, Text, Image } from 'react-native';
import { getUser, getMonthlyStats, MonthlyStats } from '../services/db';
import { useIsFocused } from '@react-navigation/native';
import CharacterBackground from './CharacterBackground';

// Helper to format volume
const formatVolume = (vol: number) => {
    if (vol >= 1000) {
        return `${(vol / 1000).toFixed(1)}t`; // e.g. 12.4t
    }
    return `${vol}kg`;
};

export default function CharacterInfoCard() {
    const isFocused = useIsFocused();
    const [level, setLevel] = useState(1);
    const [stats, setStats] = useState<MonthlyStats>({ visits: 0, volume: 0, pr_updates: 0, previous_visits: 0 });

    useEffect(() => {
        const load = async () => {
            const user = await getUser();
            if (user) setLevel(user.level);

            const now = new Date();
            const s = await getMonthlyStats(now.getFullYear(), now.getMonth() + 1);
            setStats(s);
        };
        load();
    }, [isFocused]);

    // Visually it's a card with the character standing on the side?
    // User request: "Character info card... Character standing up (bust up or upper body)... Lv... Stats"
    // Since CharacterBackground is full screen, asking to reuse logic might be hard if it assumes full screen.
    // Let's inspect CharacterBackground logic. Use a simplified approach here or reuse assets directly.

    // Logic for asset selection - using Emojis since assets are missing
    let characterEmoji = '🥚';
    if (level === 2) characterEmoji = '🐣';
    else if (level >= 3) characterEmoji = '🦍';

    return (
        <View className="bg-white/60 rounded-3xl p-4 border border-white/40 shadow-sm flex-1 justify-between">
            {/* Header: Level */}
            <View className="flex-row justify-between items-start z-10 w-full">
                <View className="bg-primary/10 px-3 py-1 rounded-full">
                    <Text className="text-primary font-bold text-xs">Lv.{level}</Text>
                </View>
                {/* Speech Bubble Mock */}
                <View className="bg-white px-2 py-1 rounded-lg border border-neutral-100 shadow-sm">
                    <Text className="text-[8px] text-text-light">今日も一緒に積み上げよう</Text>
                </View>
            </View>

            {/* Character Image (Centered/Bottom) */}
            <View className="absolute inset-x-0 bottom-24 items-center opacity-90">
                <Text className="text-[70px] shadow-sm">{characterEmoji}</Text>
                {/* Shadow */}
                <View className="w-16 h-2 bg-black/10 rounded-full scale-x-150 mt-[-5px]" />
            </View>

            {/* Stats Footer */}
            <View className="bg-white/80 rounded-2xl p-2 flex-row justify-between items-center shadow-sm z-10">
                <View className="items-center flex-1">
                    <Text className="text-[10px] text-text-light mb-0.5">回数</Text>
                    <Text className="text-text font-bold text-xs">
                        🏋️ {stats.visits}
                    </Text>
                    {stats.previous_visits > 0 && (
                        <Text className="text-[8px] text-primary">
                            (前月{stats.visits >= stats.previous_visits ? '+' : ''}{stats.visits - stats.previous_visits})
                        </Text>
                    )}
                </View>
                {/* PR or Volume? Space is tight. Let's show PR and Volume if possible, or stack them */}
                <View className="items-center flex-1 border-l border-neutral-200">
                    <Text className="text-[10px] text-text-light mb-0.5">総重量</Text>
                    <Text className="text-text font-bold text-xs">
                        ⚖️ {formatVolume(stats.volume)}
                    </Text>
                    <Text className="text-[8px] text-red-400 font-bold mt-0.5">
                        🔥 PR×{stats.pr_updates}
                    </Text>
                </View>
            </View>
        </View>
    );
}
