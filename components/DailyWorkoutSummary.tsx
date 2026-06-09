import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { format } from 'date-fns';
import { getDailyWorkout, DailyWorkoutDetail } from '../services/db';
import { useRouter } from 'expo-router';

type Props = {
    date: Date;
};

export default function DailyWorkoutSummary({ date }: Props) {
    const router = useRouter();
    const [workouts, setWorkouts] = useState<DailyWorkoutDetail[]>([]);
    const [isExpanded, setIsExpanded] = useState(false);
    const dateStr = format(date, 'yyyy-MM-dd');

    useEffect(() => {
        loadWorkout();
        const interval = setInterval(loadWorkout, 2000);
        return () => clearInterval(interval);
    }, [dateStr]);

    const loadWorkout = async () => {
        const data = await getDailyWorkout(dateStr);
        setWorkouts(data);
    };

    if (workouts.length === 0) return null;

    return (
        <View className="bg-white/60 p-5 rounded-3xl border border-white/20 mb-6 shadow-sm">
            <Text className="text-lg font-bold text-text mb-3">
                {format(date, 'M月d日')}のメニュー ({workouts.length}種目)
            </Text>
            <View className="space-y-4">
                {workouts.slice(0, isExpanded ? undefined : 3).map((workout, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => router.push(`/record/entry/${workout.exercise_id}`)}
                        className="border-l-4 border-primary pl-3 bg-white/40 p-2 rounded-r-lg active:bg-white/60"
                    >
                        <View className="flex-row justify-between items-center mb-1">
                            <Text className="text-base font-bold text-text">{workout.exercise_name}</Text>
                            <Text className="text-xs text-primary font-bold">編集 {'>'}</Text>
                        </View>
                        <View className="flex-row flex-wrap gap-2">
                            {workout.sets.map((set, i) => (
                                <View key={i} className="bg-white/80 px-2 py-1 rounded-md border border-neutral-100">
                                    <Text className="text-xs text-text-light">
                                        {set.weight}kg x {set.reps}回
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </TouchableOpacity>
                ))}
            </View>

            {workouts.length > 3 && (
                <TouchableOpacity
                    onPress={() => setIsExpanded(!isExpanded)}
                    className="mt-4 items-center py-2 bg-white/30 rounded-xl"
                >
                    <Text className="text-primary font-bold">
                        {isExpanded ? '閉じる' : `あと ${workouts.length - 3} 種目を表示`}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
