import { DailyWorkoutDetail } from './db';

export interface Milestone {
    level: number;
    title: string;
    description: string;
    percentileText: string;
    conditions: {
        part: string; // e.g. 'chest', 'legs', 'back' - simplified, or exercise names
        exerciseNameKeywords: string[]; // e.g. ['ベンチプレス', 'ダンベルプレス']
        weight: number;
    }[];
}

export const MILESTONES: Milestone[] = [
    {
        level: 1,
        title: 'ひよっこゴリラ',
        description: 'トレーニングを始めたばかりのあなた',
        percentileText: '',
        conditions: [] // Default
    },
    {
        level: 2,
        title: '脱・初心者ゴリラ',
        description: '筋トレの基礎ができてきた！',
        percentileText: '上位 60%',
        conditions: [
            { part: 'chest', exerciseNameKeywords: ['ベンチプレス'], weight: 40 },
            { part: 'chest', exerciseNameKeywords: ['ダンベルプレス'], weight: 15 },
            { part: 'legs', exerciseNameKeywords: ['スクワット'], weight: 60 },
            { part: 'back', exerciseNameKeywords: ['デッドリフト'], weight: 60 },
        ]
    },
    {
        level: 3,
        title: '中級ゴリラ',
        description: 'かなり強くなってきた！',
        percentileText: '上位 30%',
        conditions: [
            { part: 'chest', exerciseNameKeywords: ['ベンチプレス'], weight: 80 },
            { part: 'chest', exerciseNameKeywords: ['ダンベルプレス'], weight: 30 },
            { part: 'legs', exerciseNameKeywords: ['スクワット'], weight: 100 },
            { part: 'back', exerciseNameKeywords: ['デッドリフト'], weight: 100 },
        ]
    },
    {
        level: 4, // Max for now
        title: 'ゴッド・ゴリラ',
        description: '最強のゆるふわボディ！',
        percentileText: '上位 1%',
        conditions: [
            { part: 'chest', exerciseNameKeywords: ['ベンチプレス'], weight: 100 },
            { part: 'chest', exerciseNameKeywords: ['ダンベルプレス'], weight: 40 },
            { part: 'legs', exerciseNameKeywords: ['スクワット'], weight: 140 },
            { part: 'back', exerciseNameKeywords: ['デッドリフト'], weight: 180 },
        ]
    }
];

export const checkMilestone = (exerciseName: string, maxWeight: number, currentLevel: number): Milestone | null => {
    // Find the highest milestone satisfied by this workout
    let highestMetMilestone: Milestone | null = null;

    for (const milestone of MILESTONES) {
        if (milestone.level <= currentLevel) continue; // Already achieved or lower

        // Check if ANY condition in the milestone is met
        const isMet = milestone.conditions.some(cond => {
            const matchesName = cond.exerciseNameKeywords.some(keyword => exerciseName.includes(keyword));
            if (matchesName && maxWeight >= cond.weight) {
                return true;
            }
            return false;
        });

        if (isMet) {
            // If satisfied, keep track of it. We want the highest one possible.
            // Assumption: Milestones are ordered by level.
            if (!highestMetMilestone || milestone.level > highestMetMilestone.level) {
                highestMetMilestone = milestone;
            }
        }
    }

    return highestMetMilestone;
};
