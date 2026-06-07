import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { getUser, getMonthlyStats, getWeeklyStats, MonthlyStats, WeeklyStats } from '../services/db';
import { getCharacterForLevel } from '../services/characterData';

// Helper to format volume
const formatVolume = (vol: number) => {
    if (vol >= 1000) {
        return `${(vol / 1000).toFixed(1)}t`; // e.g. 12.4t
    }
    return `${vol}kg`;
};

export default function CharacterInfoCard() {
    const [level, setLevel] = useState(1);
    const [stats, setStats] = useState<MonthlyStats>({ visits: 0, volume: 0, pr_updates: 0, previous_visits: 0 });
    const [weeklyStats, setWeeklyStats] = useState<WeeklyStats>({ visits: 0, volume: 0 });

    useEffect(() => {
        const load = async () => {
            const user = await getUser();
            if (user) setLevel(user.level);

            const now = new Date();
            const s = await getMonthlyStats(now.getFullYear(), now.getMonth() + 1);
            setStats(s);

            const ws = await getWeeklyStats();
            setWeeklyStats(ws);
        };
        
        load();
        
        // Polling to keep values updated cleanly without navigation context hooks
        const interval = setInterval(load, 2000);
        return () => clearInterval(interval);
    }, []);

    const charInfo = getCharacterForLevel(level);

    // Calculate Aura and status messages based on weekly stats
    let auraEmoji = '';
    let speechBubbleText = '今日も一緒に積み上げよう！';
    let cardBgClass = 'bg-white/60';
    let textShadowStyle = {};

    if (weeklyStats.visits >= 3 || weeklyStats.volume >= 3000) {
        auraEmoji = '🔥';
        speechBubbleText = '限界突破！超覚醒モード！！';
        cardBgClass = 'bg-amber-50/80 border border-amber-200/60 shadow-md';
        textShadowStyle = { textShadowColor: 'rgba(245, 158, 11, 0.4)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 15 };
    } else if (weeklyStats.visits >= 1 || weeklyStats.volume >= 1000) {
        auraEmoji = '✨';
        speechBubbleText = 'いい感じ！継続できてるよ！';
        cardBgClass = 'bg-indigo-50/80 border border-indigo-200/60 shadow-sm';
        textShadowStyle = { textShadowColor: 'rgba(99, 102, 241, 0.3)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 };
    } else {
        speechBubbleText = 'そろそろ体を動かしてみる？';
    }

    return (
        <View className={`${cardBgClass} rounded-3xl p-4 shadow-sm flex-1 justify-between`}>
            {/* Header: Level and Name */}
            <View className="flex-row justify-between items-start z-10 w-full">
                <View className="flex-col">
                    <View className="bg-primary/10 px-3 py-1 rounded-full self-start mb-1">
                        <Text className="text-primary font-bold text-xs">Lv.{level}</Text>
                    </View>
                    <Text className="text-[10px] font-bold text-text-light max-w-[100px]" numberOfLines={1}>
                        {charInfo.name}
                    </Text>
                </View>
                {/* Speech Bubble Mock */}
                <View className="bg-white px-2 py-1 rounded-lg border border-neutral-100 shadow-sm max-w-[110px]">
                    <Text className="text-[8px] text-text-light font-medium" numberOfLines={2}>
                        {speechBubbleText}
                    </Text>
                </View>
            </View>

            {/* Character Image (Centered/Bottom) */}
            <View className="absolute inset-x-0 bottom-24 items-center opacity-90">
                <View className="flex-row items-center justify-center">
                    {auraEmoji ? <Text className="text-lg mr-1 animate-bounce">{auraEmoji}</Text> : null}
                    <Text className="text-[70px] shadow-sm" style={textShadowStyle}>
                        {charInfo.emoji}
                    </Text>
                    {auraEmoji ? <Text className="text-lg ml-1 animate-bounce">{auraEmoji}</Text> : null}
                </View>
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
