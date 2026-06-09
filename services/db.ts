import * as SQLite from 'expo-sqlite';
import * as Crypto from 'expo-crypto';
import { checkMilestone, Milestone } from './milestones';

const db = SQLite.openDatabaseSync('gentle.db');

export const getDB = () => db;

export type MonthlyRecord = {
    date: string;
    plant_type: 'seed' | 'sprout' | 'tree';
};

export const getMonthlyActivity = async (year: number, month: number): Promise<MonthlyRecord[]> => {
    // month is 1-12
    const monthStr = month.toString().padStart(2, '0');
    const datePattern = `${year}-${monthStr}%`;

    // Check if table exists first prevents crash on very first partial load if initDB hasn't finished (though initDB should be awaited)
    try {
        const result = await db.getAllAsync<MonthlyRecord>(
            `SELECT date, plant_type FROM DailyRecords WHERE date LIKE ?`,
            [datePattern]
        );
        return result;
    } catch (e) {
        console.error("Error fetching monthly activity", e);
        return [];
    }
};

export type BodyPart = {
    id: number;
    name: string;
};

export const getBodyParts = async (): Promise<BodyPart[]> => {
    try {
        return await db.getAllAsync<BodyPart>('SELECT * FROM BodyParts');
    } catch (e) {
        console.error("Error fetching body parts", e);
        return [];
    }
};

export type Exercise = {
    id: number;
    body_part_id: number;
    name: string;
    is_custom: number;
};

export const getExercisesByPart = async (partId: number): Promise<Exercise[]> => {
    try {
        return await db.getAllAsync<Exercise>('SELECT * FROM Exercises WHERE body_part_id = ?', [partId]);
    } catch (e) {
        console.error("Error fetching exercises", e);
        return [];
    }
};

export const getExerciseById = async (id: number): Promise<Exercise | null> => {
    try {
        const result = await db.getAllAsync<Exercise>('SELECT * FROM Exercises WHERE id = ?', [id]);
        return result[0] || null;
    } catch (e) {
        console.error("Error fetching exercise", e);
        return null;
    }
};

export type WorkoutSetInput = {
    weight: number;
    reps: number;
    set_order: number;
};

export interface DailyWorkoutDetail {
    exercise_id: number;
    exercise_name: string;
    sets: { weight: number; reps: number }[];
}

export const getDailyWorkout = async (date: string): Promise<DailyWorkoutDetail[]> => {
    try {
        const query = `
            SELECT 
                e.id as exercise_id,
                e.name as exercise_name,
                ws.weight,
                ws.reps
            FROM DailyRecords dr
            JOIN WorkoutSets ws ON dr.id = ws.daily_record_id
            JOIN Exercises e ON ws.exercise_id = e.id
            WHERE dr.date = ?
            ORDER BY e.id, ws.set_order
        `;
        const result = await db.getAllAsync<{ exercise_id: number; exercise_name: string; weight: number; reps: number }>(query, [date]);

        // Group by exercise
        const grouped: Record<string, DailyWorkoutDetail> = {};

        result.forEach(row => {
            if (!grouped[row.exercise_name]) {
                grouped[row.exercise_name] = {
                    exercise_id: row.exercise_id,
                    exercise_name: row.exercise_name,
                    sets: []
                };
            }
            grouped[row.exercise_name].sets.push({ weight: row.weight, reps: row.reps });
        });

        return Object.values(grouped);
    } catch (e) {
        console.error("Error fetching daily workout", e);
        return [];
    }
};

export const getTodayExerciseSets = async (date: string, exerciseId: number): Promise<{ weight: number; reps: number }[]> => {
    try {
        const query = `
            SELECT 
                ws.weight,
                ws.reps
            FROM DailyRecords dr
            JOIN WorkoutSets ws ON dr.id = ws.daily_record_id
            WHERE dr.date = ? AND ws.exercise_id = ?
            ORDER BY ws.set_order ASC
        `;
        const result = await db.getAllAsync<{ weight: number; reps: number }>(query, [date, exerciseId]);
        return result;
    } catch (e) {
        console.error("Error fetching today's sets", e);
        return [];
    }
};

export const getExerciseHistory = async (exerciseId: number, limit: number = 3): Promise<{ date: string; sets: { weight: number; reps: number }[] }[]> => {
    try {
        const query = `
            SELECT 
                dr.date,
                ws.weight,
                ws.reps
            FROM DailyRecords dr
            JOIN WorkoutSets ws ON dr.id = ws.daily_record_id
            WHERE ws.exercise_id = ?
            ORDER BY dr.date DESC, ws.set_order ASC
        `;
        const result = await db.getAllAsync<{ date: string; weight: number; reps: number }>(query, [exerciseId]);

        const grouped: { [key: string]: { weight: number; reps: number }[] } = {};
        const dates: string[] = [];

        result.forEach(row => {
            if (!grouped[row.date]) {
                grouped[row.date] = [];
                dates.push(row.date);
            }
            grouped[row.date].push({ weight: row.weight, reps: row.reps });
        });

        // Limit to only the top N dates
        const limitedDates = dates.slice(0, limit);

        return limitedDates.map(date => ({
            date,
            sets: grouped[date]
        }));
    } catch (e) {
        console.error("Error fetching exercise history", e);
        return [];
    }
};

export const addExercise = async (bodyPartId: number, name: string): Promise<Exercise> => {
    const db = getDB();
    const result = await db.runAsync(
        'INSERT INTO exercises (body_part_id, name, is_custom) VALUES (?, ?, 1)',
        bodyPartId,
        name
    );
    return {
        id: result.lastInsertRowId,
        body_part_id: bodyPartId,
        name,
        is_custom: 1,
    };
};

// Update saveWorkout signature to return Milestone info
export const saveWorkout = async (
    date: string,
    exerciseId: number,
    sets: WorkoutSetInput[]
): Promise<{ success: boolean; newLevel: number | null; milestone: Milestone | null }> => {
    try {
        const userIdResult = await db.getAllAsync<{ id: string; level: number; current_exp: number }>('SELECT id, level, current_exp FROM Users LIMIT 1');
        const user = userIdResult[0];
        if (!user) throw new Error("No user found");

        let newLevelResult: number | null = null;
        let milestoneResult: Milestone | null = null;

        await db.withTransactionAsync(async () => {
            // 1. Get or Create DailyRecord
            let dailyRecordId: string;
            const records = await db.getAllAsync<{ id: string }>('SELECT id FROM DailyRecords WHERE date = ?', [date]);

            if (records.length > 0) {
                dailyRecordId = records[0].id;
                await db.runAsync("UPDATE DailyRecords SET plant_type = 'tree' WHERE id = ?", dailyRecordId);
            } else {
                dailyRecordId = Crypto.randomUUID();
                const plantType = sets.length > 2 ? 'tree' : 'sprout';
                await db.runAsync(
                    'INSERT INTO DailyRecords (id, user_id, date, plant_type) VALUES (?, ?, ?, ?)',
                    dailyRecordId, user.id, date, plantType
                );
            }

            // 2. Insert Sets & Calculate Max Weight
            await db.runAsync(
                'DELETE FROM WorkoutSets WHERE daily_record_id = ? AND exercise_id = ?',
                dailyRecordId, exerciseId
            );

            let maxWeight = 0;
            for (const set of sets) {
                if (set.weight > maxWeight) maxWeight = set.weight;
                await db.runAsync(
                    'INSERT INTO WorkoutSets (id, daily_record_id, exercise_id, weight, reps, set_order) VALUES (?, ?, ?, ?, ?, ?)',
                    Crypto.randomUUID(), dailyRecordId, exerciseId, set.weight, set.reps, set.set_order
                );
            }

            // 3. Check for Milestones and calculate EXP
            const exerciseResult = await db.getAllAsync<{ name: string }>('SELECT name FROM Exercises WHERE id = ?', [exerciseId]);
            const exerciseName = exerciseResult[0]?.name;

            // EXP Gain: 50 base per workout session + 15 EXP per set
            let expGained = 50 + sets.length * 15;

            if (exerciseName) {
                const milestone = checkMilestone(exerciseName, maxWeight, user.level);
                if (milestone) {
                    // Give extra milestone completion EXP bonus!
                    expGained += 500;
                    milestoneResult = milestone;
                }
            }

            let newExp = user.current_exp + expGained;
            let currentLvl = user.level;
            let expForNext = currentLvl * 100;
            let leveledUp = false;

            while (newExp >= expForNext && currentLvl < 999) {
                newExp -= expForNext;
                currentLvl += 1;
                expForNext = currentLvl * 100;
                leveledUp = true;
            }

            // Update user in DB
            await db.runAsync(
                'UPDATE Users SET level = ?, current_exp = ? WHERE id = ?',
                currentLvl, newExp, user.id
            );

            if (leveledUp) {
                newLevelResult = currentLvl;
            }
        });
        
        return { success: true, newLevel: newLevelResult, milestone: milestoneResult };
    } catch (e) {
        console.error("Error saving workout", e);
        return { success: false, newLevel: null, milestone: null };
    }
};

export type UserProfile = {
    id: string;
    name: string | null;
    gender: string | null;
    age: number | null;
    height: number | null;
    target_weight: number | null;
    level: number;
    current_exp: number;
};

export const getUser = async (): Promise<UserProfile | null> => {
    try {
        const result = await db.getAllAsync<UserProfile>('SELECT id, name, gender, age, height, target_weight, level, current_exp FROM Users LIMIT 1');
        return result[0] || null;
    } catch (e) {
        console.error("Error fetching user", e);
        return null;
    }
};

export type MonthlyStats = {
    // ... existing code ...
    visits: number;
    volume: number;
    pr_updates: number;
    previous_visits: number; // For comparison (e.g. +3)
};

export const getMonthlyStats = async (year: number, month: number): Promise<MonthlyStats> => {
    try {
        const startOfMonth = `${year}-${month.toString().padStart(2, '0')}-01`;
        // Calculate end of month
        const nextMonth = month === 12 ? 1 : month + 1;
        const nextMonthYear = month === 12 ? year + 1 : year;
        const startOfNextMonth = `${nextMonthYear}-${nextMonth.toString().padStart(2, '0')}-01`;

        // Previous Month for comparison
        const prevMonth = month === 1 ? 12 : month - 1;
        const prevMonthYear = month === 1 ? year - 1 : year;
        const startOfPrevMonth = `${prevMonthYear}-${prevMonth.toString().padStart(2, '0')}-01`;


        const db = getDB();

        // 1. Visits (This Month)
        const visitsResult = await db.getAllAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM DailyRecords WHERE date >= ? AND date < ?`,
            [startOfMonth, startOfNextMonth]
        );
        const visits = visitsResult[0]?.count || 0;

        // 2. Visits (Previous Month)
        const prevVisitsResult = await db.getAllAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM DailyRecords WHERE date >= ? AND date < ?`,
            [startOfPrevMonth, startOfMonth]
        );
        const prevVisits = prevVisitsResult[0]?.count || 0;

        // 3. Volume
        const volumeResult = await db.getAllAsync<{ volume: number }>(
            `SELECT SUM(ws.weight * ws.reps) as volume 
             FROM WorkoutSets ws 
             JOIN DailyRecords dr ON ws.daily_record_id = dr.id 
             WHERE dr.date >= ? AND dr.date < ?`,
            [startOfMonth, startOfNextMonth]
        );
        const volume = volumeResult[0]?.volume || 0;

        // 4. PR Updates
        // Strategy: Get max weight for each exercise BEFORE this month.
        // Then iterate through all sets of this month in chronological order and check for PRs.

        // Get Pre-existing Maxes
        const preMaxesResult = await db.getAllAsync<{ exercise_id: number; max_weight: number }>(
            `SELECT ws.exercise_id, MAX(ws.weight) as max_weight
             FROM WorkoutSets ws
             JOIN DailyRecords dr ON ws.daily_record_id = dr.id
             WHERE dr.date < ?
             GROUP BY ws.exercise_id`,
            [startOfMonth]
        );
        const currentMaxes = new Map<number, number>();
        preMaxesResult.forEach(row => currentMaxes.set(row.exercise_id, row.max_weight));

        // Get This Month's Sets ordered by time
        const monthSets = await db.getAllAsync<{ exercise_id: number; weight: number }>(
            `SELECT ws.exercise_id, ws.weight
             FROM WorkoutSets ws
             JOIN DailyRecords dr ON ws.daily_record_id = dr.id
             WHERE dr.date >= ? AND dr.date < ?
             ORDER BY dr.date ASC, ws.set_order ASC`,
            [startOfMonth, startOfNextMonth]
        );

        let prCount = 0;
        for (const set of monthSets) {
            const currentMax = currentMaxes.get(set.exercise_id) || 0;
            if (set.weight > currentMax) {
                prCount++;
                currentMaxes.set(set.exercise_id, set.weight); // Update max
            }
        }

        return {
            visits,
            volume,
            pr_updates: prCount,
            previous_visits: prevVisits
        };

    } catch (e) {
        console.error("Error fetching monthly stats", e);
        return { visits: 0, volume: 0, pr_updates: 0, previous_visits: 0 };
    }
};

export const initDB = async () => {
    // Enable foreign keys
    await db.execAsync('PRAGMA foreign_keys = ON;');

    // Use transaction for schema creation
    await db.withTransactionAsync(async () => {
        // Users
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS Users (
                id TEXT PRIMARY KEY NOT NULL,
                name TEXT,
                gender TEXT,
                email TEXT,
                level INTEGER DEFAULT 1,
                current_exp INTEGER DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            );
        `);

        // BodyParts
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS BodyParts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL
            );
        `);

        // Exercises
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS Exercises (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                body_part_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                is_custom INTEGER DEFAULT 0,
                FOREIGN KEY (body_part_id) REFERENCES BodyParts(id)
            );
        `);

        // DailyRecords
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS DailyRecords (
                id TEXT PRIMARY KEY NOT NULL,
                user_id TEXT NOT NULL,
                date TEXT NOT NULL,
                plant_type TEXT DEFAULT 'seed',
                note TEXT,
                FOREIGN KEY (user_id) REFERENCES Users(id),
                UNIQUE(user_id, date)
            );
        `);

        // WorkoutSets
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS WorkoutSets (
                id TEXT PRIMARY KEY NOT NULL,
                daily_record_id TEXT NOT NULL,
                exercise_id INTEGER NOT NULL,
                weight REAL,
                reps INTEGER,
                set_order INTEGER NOT NULL,
                FOREIGN KEY (daily_record_id) REFERENCES DailyRecords(id),
                FOREIGN KEY (exercise_id) REFERENCES Exercises(id)
            );
        `);

        // UserWeights
        await db.execAsync(`
            CREATE TABLE IF NOT EXISTS UserWeights (
                id TEXT PRIMARY KEY NOT NULL,
                date TEXT NOT NULL UNIQUE,
                weight REAL NOT NULL
            );
        `);
    });

    // Migrations to add age, height, target_weight columns to Users table if they don't exist
    try {
        await db.execAsync('ALTER TABLE Users ADD COLUMN age INTEGER;');
    } catch (e) {
        // Column already exists, ignore
    }
    try {
        await db.execAsync('ALTER TABLE Users ADD COLUMN height REAL;');
    } catch (e) {
        // Column already exists, ignore
    }
    try {
        await db.execAsync('ALTER TABLE Users ADD COLUMN target_weight REAL;');
    } catch (e) {
        // Column already exists, ignore
    }

    // Seed data if empty
    await seedData();
    // Seed extended mock data for line graphs
    await seedExtendedMockData();
};

const seedData = async () => {
    const bodyPartsCheck = await db.getAllAsync('SELECT * FROM BodyParts LIMIT 1');
    if (bodyPartsCheck.length === 0) {
        console.log("Seeding initial data...");
        const PARTS = ['胸', '背中', '脚', '肩', '腕', '腹筋', 'その他'];

        for (const part of PARTS) {
            const result = await db.runAsync('INSERT INTO BodyParts (name) VALUES (?)', part);
            const bodyPartId = result.lastInsertRowId;

            // Add some default exercises
            let exercises: string[] = [];
            if (part === '胸') exercises = ['ベンチプレス', 'ダンベルプレス', 'プッシュアップ'];
            if (part === '背中') exercises = ['デッドリフト', 'ラットプルダウン', '懸垂'];
            if (part === '脚') exercises = ['スクワット', 'レッグプレス', 'ランジ'];
            if (part === '肩') exercises = ['ショルダープレス', 'サイドレイズ'];
            if (part === '腕') exercises = ['バーベルカール', 'トライセプスエクステンション'];
            if (part === '腹筋') exercises = ['クランチ', 'レッグレイズ'];

            for (const ex of exercises) {
                await db.runAsync('INSERT INTO Exercises (body_part_id, name) VALUES (?, ?)', bodyPartId, ex);
            }
        }

        // Create default user if not exists
        const userCheck = await db.getAllAsync('SELECT * FROM Users LIMIT 1');
        if (userCheck.length === 0) {
            await db.runAsync('INSERT INTO Users (id, name, level) VALUES (?, ?, ?)', Crypto.randomUUID(), 'Guest', 1);
        }
    }
};

// Debug function to seed past data
export const seedDebugData = async () => {
    const db = getDB();
    const userIdResult = await db.getAllAsync<{ id: string }>('SELECT id FROM Users LIMIT 1');
    const userId = userIdResult[0]?.id;
    if (!userId) return;

    // Check if data already exists to avoid duplicates
    const check = await db.getAllAsync('SELECT * FROM DailyRecords WHERE date IN (?, ?)', ['2026-01-01', '2026-01-02']);
    if (check.length > 0) return;

    console.log("Seeding debug data...");

    // Get Exercise IDs based on user's request (assuming seeded data)
    // Note: If user deleted them or they don't exist, this might fail, but for standard seed it's fine.
    // Using LIKE to be safe or assuming exact match from standard seed.
    const chestEx = await db.getAllAsync<{ id: number }>('SELECT id FROM Exercises WHERE name = ? LIMIT 1', ['ベンチプレス']);
    const backEx = await db.getAllAsync<{ id: number }>('SELECT id FROM Exercises WHERE name = ? LIMIT 1', ['デッドリフト']);

    // If exact match fails, try fallback or just skip
    if (!chestEx[0] || !backEx[0]) {
        console.log("Exercises for debug seed not found");
        return;
    }

    const benchId = chestEx[0].id;
    const deadliftId = backEx[0].id;

    await db.withTransactionAsync(async () => {
        // Jan 2: Bench Press (100kg x 10, 90kg x 9)
        const day2Id = Crypto.randomUUID();
        await db.runAsync("INSERT INTO DailyRecords (id, user_id, date, plant_type) VALUES (?, ?, ?, ?)", day2Id, userId, '2026-01-02', 'tree');
        await db.runAsync("INSERT INTO WorkoutSets (id, daily_record_id, exercise_id, weight, reps, set_order) VALUES (?, ?, ?, ?, ?, ?)", Crypto.randomUUID(), day2Id, benchId, 100, 10, 1);
        await db.runAsync("INSERT INTO WorkoutSets (id, daily_record_id, exercise_id, weight, reps, set_order) VALUES (?, ?, ?, ?, ?, ?)", Crypto.randomUUID(), day2Id, benchId, 90, 9, 2);

        // Jan 1: Deadlift (100kg x 10, 100kg x 90) -> User said 90 reps? I'll follow it.
        const day1Id = Crypto.randomUUID();
        await db.runAsync("INSERT INTO DailyRecords (id, user_id, date, plant_type) VALUES (?, ?, ?, ?)", day1Id, userId, '2026-01-01', 'tree');
        await db.runAsync("INSERT INTO WorkoutSets (id, daily_record_id, exercise_id, weight, reps, set_order) VALUES (?, ?, ?, ?, ?, ?)", Crypto.randomUUID(), day1Id, deadliftId, 100, 10, 1);
        await db.runAsync("INSERT INTO WorkoutSets (id, daily_record_id, exercise_id, weight, reps, set_order) VALUES (?, ?, ?, ?, ?, ?)", Crypto.randomUUID(), day1Id, deadliftId, 100, 90, 2);
    });
};

export const saveWeight = async (date: string, weight: number): Promise<boolean> => {
    try {
        const id = Crypto.randomUUID();
        await db.runAsync(
            `INSERT OR REPLACE INTO UserWeights (id, date, weight) VALUES (?, ?, ?)`,
            id,
            date,
            weight
        );
        return true;
    } catch (e) {
        console.error("Error saving weight", e);
        return false;
    }
};

export const getLatestWeight = async (): Promise<number | null> => {
    try {
        const result = await db.getAllAsync<{ weight: number }>(
            'SELECT weight FROM UserWeights ORDER BY date DESC LIMIT 1'
        );
        return result[0]?.weight || null;
    } catch (e) {
        console.error("Error getting latest weight", e);
        return null;
    }
};

export type WeightRecord = {
    date: string;
    weight: number;
};

export const getWeightHistory = async (limit: number = 10): Promise<WeightRecord[]> => {
    try {
        return await db.getAllAsync<WeightRecord>(
            'SELECT date, weight FROM UserWeights ORDER BY date DESC LIMIT ?',
            [limit]
        );
    } catch (e) {
        console.error("Error getting weight history", e);
        return [];
    }
};

export const getRecentWorkoutsSummary = async (limit: number = 10): Promise<string> => {
    try {
        const query = `
            SELECT 
                dr.date,
                e.name as exercise_name,
                ws.weight,
                ws.reps
            FROM DailyRecords dr
            JOIN WorkoutSets ws ON dr.id = ws.daily_record_id
            JOIN Exercises e ON ws.exercise_id = e.id
            ORDER BY dr.date DESC, e.id, ws.set_order ASC
        `;
        const result = await db.getAllAsync<{ date: string; exercise_name: string; weight: number; reps: number }>(query);
        
        const summaryMap: Record<string, Record<string, string[]>> = {};
        const targetDates = new Set<string>();

        for (const row of result) {
            if (!targetDates.has(row.date)) {
                if (targetDates.size >= limit) continue;
                targetDates.add(row.date);
            }
            if (!summaryMap[row.date]) {
                summaryMap[row.date] = {};
            }
            if (!summaryMap[row.date][row.exercise_name]) {
                summaryMap[row.date][row.exercise_name] = [];
            }
            summaryMap[row.date][row.exercise_name].push(`${row.weight}kg x ${row.reps}回`);
        }

        const lines: string[] = [];
        const sortedDates = Array.from(targetDates).sort((a, b) => b.localeCompare(a));
        
        for (const date of sortedDates) {
            lines.push(`・${date}:`);
            const dayExercises = summaryMap[date];
            for (const [exercise, sets] of Object.entries(dayExercises)) {
                lines.push(`  - ${exercise}: ${sets.join(', ')}`);
            }
        }

        return lines.join('\n') || 'トレーニング履歴なし';
    } catch (e) {
        console.error("Error generating recent workouts summary", e);
        return 'エラーが発生しました';
    }
};

export const updateUserProfile = async (
    name: string | null,
    gender: string | null,
    age: number | null,
    height: number | null,
    targetWeight: number | null
): Promise<boolean> => {
    try {
        const user = await getUser();
        if (!user) return false;
        
        await db.runAsync(
            'UPDATE Users SET name = ?, gender = ?, age = ?, height = ?, target_weight = ? WHERE id = ?',
            name,
            gender,
            age,
            height,
            targetWeight,
            user.id
        );
        return true;
    } catch (e) {
        console.error("Error updating user profile", e);
        return false;
    }
};

export type WeightProgressRecord = {
    date: string;
    max_weight: number;
    volume: number;
};

export const getExerciseWeightProgress = async (exerciseId: number): Promise<WeightProgressRecord[]> => {
    try {
        const query = `
            SELECT 
                dr.date,
                MAX(ws.weight) as max_weight,
                SUM(ws.weight * ws.reps) as volume
            FROM DailyRecords dr
            JOIN WorkoutSets ws ON dr.id = ws.daily_record_id
            WHERE ws.exercise_id = ?
            GROUP BY dr.date
            ORDER BY dr.date ASC
        `;
        return await db.getAllAsync<WeightProgressRecord>(query, [exerciseId]);
    } catch (e) {
        console.error("Error fetching weight progress", e);
        return [];
    }
};

export const seedExtendedMockData = async () => {
    const user = await getUser();
    if (!user) return;

    console.log("Seeding/updating extended mock data...");

    // Find Exercise IDs
    const benchResult = await db.getAllAsync<{ id: number }>('SELECT id FROM Exercises WHERE name = ? LIMIT 1', ['ベンチプレス']);
    const deadliftResult = await db.getAllAsync<{ id: number }>('SELECT id FROM Exercises WHERE name = ? LIMIT 1', ['デッドリフト']);
    const squatResult = await db.getAllAsync<{ id: number }>('SELECT id FROM Exercises WHERE name = ? LIMIT 1', ['スクワット']);

    const benchId = benchResult[0]?.id;
    const deadliftId = deadliftResult[0]?.id;
    const squatId = squatResult[0]?.id;

    if (!benchId || !deadliftId || !squatId) return;

    // We will seed data over the last 6 weeks (from May 1st to June 7th)
    // Dynamic progression with plateaus and slight drops
    const mockData = [
        // Bench Press Progress: 60kg -> 65kg -> 65kg (plateau) -> 62.5kg (drop) -> 67.5kg -> 70kg
        { date: '2026-05-01', exId: benchId, sets: [{ w: 60, r: 10 }, { w: 60, r: 8 }] },
        { date: '2026-05-08', exId: benchId, sets: [{ w: 65, r: 8 }, { w: 60, r: 10 }] },
        { date: '2026-05-15', exId: benchId, sets: [{ w: 65, r: 9 }, { w: 65, r: 7 }] }, // plateau
        { date: '2026-05-22', exId: benchId, sets: [{ w: 62.5, r: 10 }, { w: 62.5, r: 8 }] }, // drop (fatigue)
        { date: '2026-05-29', exId: benchId, sets: [{ w: 67.5, r: 8 }, { w: 65, r: 10 }] },
        { date: '2026-06-05', exId: benchId, sets: [{ w: 70, r: 6 }, { w: 65, r: 8 }] }, // new PR

        // Deadlift Progress: 80kg -> 85kg -> 85kg (plateau) -> 90kg -> 87.5kg (drop) -> 92.5kg
        { date: '2026-05-03', exId: deadliftId, sets: [{ w: 80, r: 10 }] },
        { date: '2026-05-10', exId: deadliftId, sets: [{ w: 85, r: 8 }] },
        { date: '2026-05-17', exId: deadliftId, sets: [{ w: 85, r: 8 }] }, // plateau
        { date: '2026-05-24', exId: deadliftId, sets: [{ w: 90, r: 6 }] },
        { date: '2026-05-31', exId: deadliftId, sets: [{ w: 87.5, r: 8 }] }, // drop
        { date: '2026-06-04', exId: deadliftId, sets: [{ w: 92.5, r: 5 }] }, // new PR

        // Squat Progress: 70kg -> 75kg -> 72.5kg (drop) -> 77.5kg -> 77.5kg (plateau) -> 82.5kg
        { date: '2026-05-05', exId: squatId, sets: [{ w: 70, r: 10 }] },
        { date: '2026-05-12', exId: squatId, sets: [{ w: 75, r: 8 }] },
        { date: '2026-05-19', exId: squatId, sets: [{ w: 72.5, r: 10 }] }, // drop
        { date: '2026-05-26', exId: squatId, sets: [{ w: 77.5, r: 8 }] },
        { date: '2026-06-02', exId: squatId, sets: [{ w: 77.5, r: 8 }] }, // plateau
        { date: '2026-06-06', exId: squatId, sets: [{ w: 82.5, r: 6 }] }, // new PR
    ];

    const datesToClean = [
        '2026-05-01', '2026-05-03', '2026-05-05',
        '2026-05-08', '2026-05-10', '2026-05-12',
        '2026-05-15', '2026-05-17', '2026-05-19',
        '2026-05-22', '2026-05-24', '2026-05-26',
        '2026-05-29', '2026-05-31', '2026-06-02',
        '2026-06-04', '2026-06-05', '2026-06-06', '2026-06-07'
    ];


    await db.withTransactionAsync(async () => {
        // Clean all old mock sets for specific exercises on mock dates to ensure a fresh, consistent state
        for (const date of datesToClean) {
            const existing = await db.getAllAsync<{ id: string }>('SELECT id FROM DailyRecords WHERE date = ?', [date]);
            if (existing.length > 0) {
                const drId = existing[0].id;
                await db.runAsync(
                    'DELETE FROM WorkoutSets WHERE daily_record_id = ? AND exercise_id IN (?, ?, ?)',
                    drId, benchId, deadliftId, squatId
                );
            }
        }

        for (const record of mockData) {
            let dailyRecordId: string;
            // Get or create DailyRecord
            const existing = await db.getAllAsync<{ id: string }>('SELECT id FROM DailyRecords WHERE date = ?', [record.date]);
            if (existing.length > 0) {
                dailyRecordId = existing[0].id;
            } else {
                dailyRecordId = Crypto.randomUUID();
                await db.runAsync('INSERT INTO DailyRecords (id, user_id, date, plant_type) VALUES (?, ?, ?, ?)', dailyRecordId, user.id, record.date, 'tree');
            }

            // Clean existing sets for this exercise on this day to avoid duplicate seeding crashes if re-run
            await db.runAsync('DELETE FROM WorkoutSets WHERE daily_record_id = ? AND exercise_id = ?', dailyRecordId, record.exId);

            // Insert Sets
            for (let i = 0; i < record.sets.length; i++) {
                const s = record.sets[i];
                await db.runAsync(
                    'INSERT INTO WorkoutSets (id, daily_record_id, exercise_id, weight, reps, set_order) VALUES (?, ?, ?, ?, ?, ?)',
                    Crypto.randomUUID(), dailyRecordId, record.exId, s.w, s.r, i + 1
                );
            }
        }
    });
};

export type WeeklyStats = {
    visits: number;
    volume: number;
};

export const getWeeklyStats = async (): Promise<WeeklyStats> => {
    try {
        const db = getDB();
        
        // Get dates for past 7 days in YYYY-MM-DD local format
        const dates: string[] = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const yyyy = d.getFullYear();
            const mm = (d.getMonth() + 1).toString().padStart(2, '0');
            const dd = d.getDate().toString().padStart(2, '0');
            dates.push(`${yyyy}-${mm}-${dd}`);
        }
        
        const placeholders = dates.map(() => '?').join(',');
        
        // 1. Visits in past 7 days
        const visitsResult = await db.getAllAsync<{ count: number }>(
            `SELECT COUNT(*) as count FROM DailyRecords WHERE date IN (${placeholders})`,
            dates
        );
        const visits = visitsResult[0]?.count || 0;
        
        // 2. Volume in past 7 days
        const volumeResult = await db.getAllAsync<{ volume: number }>(
            `SELECT SUM(ws.weight * ws.reps) as volume 
             FROM WorkoutSets ws 
             JOIN DailyRecords dr ON ws.daily_record_id = dr.id 
             WHERE dr.date IN (${placeholders})`,
            dates
        );
        const volume = volumeResult[0]?.volume || 0;
        
        return { visits, volume };
    } catch (e) {
        console.error("Error fetching weekly stats", e);
        return { visits: 0, volume: 0 };
    }
};
