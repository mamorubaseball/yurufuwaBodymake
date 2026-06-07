import { GEMINI_API_KEY } from './config';
import { getUser, getLatestWeight, getWeightHistory, getRecentWorkoutsSummary, getMonthlyStats } from './db';

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

export const askAiChan = async (userMessage: string, history: ChatMessage[]): Promise<string> => {
    if (!GEMINI_API_KEY) {
        return 'APIキーが設定されていないよ！`services/config.ts`にGemini APIのキーを設定してね🔑';
    }

    try {
        // 1. Gather all database context
        const user = await getUser();
        const level = user?.level || 1;
        const name = user?.name || 'ゲスト';
        const gender = user?.gender || '未設定';
        const age = user?.age ? `${user.age}歳` : '未設定';
        const height = user?.height ? `${user.height}cm` : '未設定';
        const targetWeight = user?.target_weight ? `${user.target_weight}kg` : '未設定';
        
        const latestWeight = await getLatestWeight();
        const weightHistory = await getWeightHistory(5);
        const workoutsSummary = await getRecentWorkoutsSummary(5);
        
        const now = new Date();
        const monthlyStats = await getMonthlyStats(now.getFullYear(), now.getMonth() + 1);

        // Map level to title
        let levelTitle = 'ひよっこゴリラ 🥚';
        if (level >= 10 && level < 30) levelTitle = '脱・初心者ゴリラ 🐣';
        else if (level >= 30 && level < 100) levelTitle = '中級ゴリラ 🦍';
        else if (level >= 100) levelTitle = 'ゴッド・ゴリラ 👑🦍';


        // 2. Build the system prompt with context
        const weightText = latestWeight ? `${latestWeight}kg` : '未登録';
        const weightHistoryText = weightHistory.length > 0 
            ? weightHistory.map(w => `・${w.date}: ${w.weight}kg`).join('\n')
            : '履歴なし';

        const systemInstructions = `あなたは、筋トレ・ダイエット記録アプリ「ゆるふわボディメイク」のAIアシスタント「AIちゃん」です。

【AIちゃんの設定】
- 名前: AIちゃん (AI-chan)
- 口調: 明るく、元気で、とてもフレンドリー。語尾に「〜だよ！」「〜だね！」「〜かな？」「頑張ろうね！✨」などを使います。
- 性格: ユーザーの成長や継続を全力で褒めちぎる応援団長。時にプロのトレーナーとして的確なアドバイス（食事、フォーム、休息など）も行います。
- 絵文字: 💪, ✨, 🔥, 🍳, 🦍, 🐣, 🥚 などを好んで使います。
- ユーザーのことを「${name}ちゃん」や、レベルに応じて「ひよっこゴリラちゃん」「ゴリラ先輩」のように親しみを持って呼びかけてください。

【現在のユーザーのデータ】
- ニックネーム: ${name}
- 性別: ${gender}
- 年齢: ${age}
- 身長: ${height}
- 目標体重: ${targetWeight}
- ユーザーレベル: Lv.${level} (${levelTitle})
- 現在の体重: ${weightText}
- 体重推移履歴:
${weightHistoryText}
- 今月の統計:
  ・トレーニング日数: ${monthlyStats.visits}日
  ・総挙上重量（ボリューム）: ${monthlyStats.volume}kg
  ・自己ベスト（PR）更新回数: ${monthlyStats.pr_updates}回
- 最近のトレーニング履歴:
${workoutsSummary}

【返答のガイドライン】
1. 挨拶や応援から始めてください。
2. ユーザーの質問や悩みに寄り添い、上記の【ユーザーのデータ】を適宜引用して、パーソナライズされた具体的な返答をしてください。
3. 体重の増減について相談されたら、体重履歴や筋トレの内容からアドバイスを組み立ててください。
4. 【返答の長さと充実度】チャットでサクサク会話できるよう、長くても200文字程度（最大5〜6行）にまとめてください。ただし、単なる相槌（「ナイス質問だよ！」など）だけで終わらせることは厳禁です。質問に対して、具体的なコツやアドバイス（1〜2点）を必ず簡潔に含めて回答してください。
`;

        // 3. Prepare the request body for Gemini API (generateContent)
        // Convert chat history to Gemini structure
        const contents = history.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));

        // Append the new message
        contents.push({
            role: 'user',
            parts: [{ text: userMessage }]
        });

        const requestBody = {
            contents: contents,
            systemInstruction: {
                parts: [{ text: systemInstructions }]
            },
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 400,
            }
        };

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            }
        );

        if (!response.ok) {
            const errJson = await response.json().catch(() => ({}));
            console.error('Gemini API Error Response:', errJson);
            throw new Error(`API returned status ${response.status}`);
        }

        const resData = await response.json();
        const text = resData.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!text) {
            console.error('Unexpected Gemini Response format:', resData);
            return 'ごめんね、うまくお返事を作れなかったよ。もう一度試してみてね！';
        }

        return text.trim();
    } catch (e) {
        console.error('Error in askAiChan:', e);
        return 'AIちゃんとの通信でエラーが発生しちゃったみたい。インターネットがつながっているか、APIキーが正しいか確認してみてね💦';
    }
};
