import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { getDB } from './db';

export const exportWorkoutHistory = async () => {
    try {
        const db = getDB();

        // 1. Fetch all data joined
        const query = `
            SELECT 
                dr.date,
                e.name as exercise,
                ws.weight,
                ws.reps,
                ws.set_order,
                dr.note
            FROM DailyRecords dr
            JOIN WorkoutSets ws ON dr.id = ws.daily_record_id
            JOIN Exercises e ON ws.exercise_id = e.id
            ORDER BY dr.date DESC, e.id, ws.set_order ASC
        `;

        const result = await db.getAllAsync<{ date: string; exercise: string; weight: number; reps: number; set_order: number; note: string | null }>(query);

        if (!result || result.length === 0) {
            alert('エクスポートするデータがありません。');
            return;
        }

        // 2. Format CSV
        // Header
        let csv = 'Date,Exercise,Weight,Reps,Set Order,Note\n';

        // Rows
        result.forEach(row => {
            const note = row.note ? `"${row.note.replace(/"/g, '""')}"` : ''; // Escape quotes
            const line = `${row.date},"${row.exercise}",${row.weight},${row.reps},${row.set_order},${note}`;
            csv += line + '\n';
        });

        // 3. Save to file
        const fileName = 'workout_history.csv';
        const fileUri = FileSystem.documentDirectory + fileName;

        await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: 'utf8' });

        // 4. Share
        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(fileUri, {
                mimeType: 'text/csv',
                dialogTitle: 'トレーニングデータをエクスポート',
                UTI: 'public.comma-separated-values-text'
            });
        } else {
            alert('共有機能が利用できません');
        }

    } catch (e) {
        console.error("Export failed", e);
        alert('エクスポートに失敗しました');
    }
};
