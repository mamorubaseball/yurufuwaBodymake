import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths } from 'date-fns';
import { ja } from 'date-fns/locale';
import { getMonthlyActivity, MonthlyRecord, initDB, seedDebugData } from '../services/db';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

type Props = {
    selectedDate: Date;
    onSelectDate: (date: Date) => void;
    compact?: boolean;
};

export default function CalendarGrid({ selectedDate, onSelectDate, compact = false }: Props) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [records, setRecords] = useState<MonthlyRecord[]>([]);

    useEffect(() => {
        // Init DB once (in reality should be in root, but here is safe for now)
        initDB().then(async () => {
            // await seedDebugData(); // Removed seed
            fetchData();
        });
    }, [currentDate]);

    const fetchData = async () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;
        const data = await getMonthlyActivity(year, month);
        setRecords(data);
    };

    const daysInMonth = eachDayOfInterval({
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate),
    });

    // Padding for empty start days
    const startDay = getDay(startOfMonth(currentDate));
    const emptyDays = Array(startDay).fill(null);

    const getPlantForDay = (date: Date) => {
        const dateStr = format(date, 'yyyy-MM-dd');
        const record = records.find(r => r.date === dateStr);
        if (!record) return null;

        switch (record.plant_type) {
            case 'seed': return '🌱';
            case 'sprout': return '🌿';
            case 'tree': return '🌳';
            default: return '🌱';
        }
    };

    // Compact styles
    const headerTextSize = compact ? 'text-sm' : 'text-xl';
    const dayTextSize = compact ? 'text-[10px]' : 'text-sm';
    const dateTextSize = compact ? 'text-[10px]' : 'text-xs';
    const cellPadding = compact ? 'p-[1px]' : 'p-1';
    const iconSize = compact ? 'text-xs' : 'text-lg';

    return (
        <View className="w-full">
            {/* Header */}
            <View className={`flex-row justify-between items-center ${compact ? 'mb-2' : 'mb-4'} px-2`}>
                <TouchableOpacity onPress={() => setCurrentDate(subMonths(currentDate, 1))}>
                    <Text className={`${headerTextSize} text-primary font-bold`}>{'<'}</Text>
                </TouchableOpacity>
                <Text className={`${headerTextSize} font-bold text-text`}>
                    {format(currentDate, 'yyyy年 M月', { locale: ja })}
                </Text>
                <TouchableOpacity onPress={() => setCurrentDate(addMonths(currentDate, 1))}>
                    <Text className={`${headerTextSize} text-primary font-bold`}>{'>'}</Text>
                </TouchableOpacity>
            </View>

            {/* Weekdays */}
            <View className="flex-row justify-around mb-1">
                {WEEKDAYS.map((day, index) => (
                    <Text key={day} className={`${dayTextSize} font-bold ${index === 0 ? 'text-red-400' : index === 6 ? 'text-blue-400' : 'text-text-light'}`}>
                        {day}
                    </Text>
                ))}
            </View>

            {/* Days Grid */}
            <View className="flex-row flex-wrap">
                {emptyDays.map((_, index) => (
                    <View key={`empty-${index}`} className="w-[14.28%] aspect-square" />
                ))}
                {daysInMonth.map((date) => {
                    const plant = getPlantForDay(date);
                    const isSelected = isSameDay(date, selectedDate);
                    const isToday = isSameDay(date, new Date());

                    return (
                        <View key={date.toString()} className={`w-[14.28%] aspect-square ${cellPadding}`}>
                            <TouchableOpacity
                                onPress={() => onSelectDate(date)}
                                className={`w-full h-full justify-center items-center rounded-lg ${isSelected ? 'bg-primary' : isToday ? 'bg-primary/20' : ''}`}
                            >
                                <Text className={`${dateTextSize} mb-0 ${isSelected ? 'text-white font-bold' : isToday ? 'font-bold text-primary' : 'text-text'}`}>
                                    {format(date, 'd')}
                                </Text>
                                {plant && <Text className={iconSize}>{plant}</Text>}
                            </TouchableOpacity>
                        </View>
                    );
                })}
            </View>
        </View>
    );
}
