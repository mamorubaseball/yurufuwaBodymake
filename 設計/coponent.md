I will list the contents of the `設計` (Design/Specs) directory to check if there are documents explaining the roles of the Data and Character components. I will also check the screens themselves.

Listed directory %E8%A8%AD%E8%A8%88

I will view the design document `設計/bottomTab.md` to see the documented roles of the tabs (including Data and Character).

Viewed bottomTab.md

I will view `設計/home.md` to see if it contains information about the character card and other dashboard integrations.

Viewed home.md

I will inspect the source code of the Data screen [app/(tabs)/data.tsx](file:///Users/mamoru/My_Application/yurufuwaBodymake/app/(tabs)/data.tsx) to understand its exact feature set and role.

Viewed data.tsx:1-40

I will view the Character tab screen [app/(tabs)/character.tsx](file:///Users/mamoru/My_Application/yurufuwaBodymake/app/(tabs)/character.tsx) to see what functions and logic are implemented there.

Viewed character.tsx:1-27

I will view the [components/CharacterInfoCard.tsx](file:///Users/mamoru/My_Application/yurufuwaBodymake/components/CharacterInfoCard.tsx) component to see how character info is actually integrated and displayed on the Home screen.

Viewed CharacterInfoCard.tsx:1-89

「データ」と「キャラ」のそれぞれのコンポーネントおよび画面の現在の役割を整理しました。

どちらも筋トレの「継続」と「モチベーション維持」を支える重要な役割を持っています。

---

### 1. データ画面 (`app/(tabs)/data.tsx`)
* **役割**: **これまでの積み上げを数字として可視化・出力する画面**です。
* **現在の機能**:
  * 現状は「準備中」のモック画面（Total、Visits、PRのプレースホルダー）になっていますが、今後トレーニング履歴の推移などを数字で確認できるようになる予定です。
  * 現在は、トレーニングデータを外部に保存・共有するための **「CSVデータエクスポート」機能** が実装されており、ボタンをタップすることでこれまでの記録をCSVとして書き出すことができます。

---

### 2. キャラクター要素
キャラクター要素には、「キャラクター図鑑（タブ画面）」と「ホーム画面で動作しているカード」の2つがあります。

* **キャラ画面 (`app/(tabs)/character.tsx`)**:
  * **キャラクター図鑑機能**: 全100レベル分のキャラクター絵文字、名前、説明がグリッド形式で一覧表示されます。
  * ユーザーの現在のレベルに応じてキャラクターが解放され、未解放のキャラクターは「❓（未解放）」と表示されシルエットになります。
* **キャラ情報カード (`components/CharacterInfoCard.tsx` - ホーム画面の右側)**:
  * **現在すでに連動して動作しているコア機能**です。
  * ユーザーレベルに合わせたキャラクター情報（絵文字・名前・説明）を表示します。
  * **成長・進化システム（100段階）**:
    * Lv.1の「始まりのタマゴ（🥚）」から、Lv.100の「コズミック・ゴリラ（🌌🦍）」まで、レベルごとに異なる100体のユニークなキャラクターが用意されています。
  * **ハイブリッド式・レベルアップ（EXP）＆オーラ基準**:
    1. **アカウントレベル (積立形式 - 下がらない)**:
       * 筋トレの記録を重ねることでEXPが貯まり、レベルが確実に上がります。
       * **経験値（EXP）の獲得ルール**:
         * **トレーニング基本EXP**: 1日のトレーニング記録につき **+50 EXP**
         * **セット数EXP**: 記録したセット数につき **+15 EXP / セット**
         * **マイルストーン達成ボーナス**: 自己ベスト更新などのマイルストーン達成時に **+500 EXP**
       * **次のレベルに必要なEXPの計算式**:
         * `次のレベルに必要なEXP = 現在のレベル × 100` (例: Lv.1→Lv.2は100 EXP、Lv.2→Lv.3は200 EXP)
    2. **週間コンディション・オーラエフェクト (動的変動形式)**:
       * 直近1週間（7日間）のトレーニング頻度と総重量（ボリューム）に基づいて、キャラクターに動的なエフェクト（オーラ）が付与されます。
       * **超覚醒オーラ (🔥)**: 直近7日間で「トレーニング3回以上」または「総重量3,000kg以上」を達成。吹き出しのセリフが「限界突破！超覚醒モード！！」になり、カード背景がゴールドに変化します。
       * **通常オーラ (✨)**: 直近7日間で「トレーニング1〜2回」または「総重量1,000kg以上」を達成。吹き出しが「いい感じ！継続できてるよ！」になり、カード背景がブルーに変化します。
       * **通常状態**: 直近7日間のトレーニングが0回の場合。エフェクトは表示されず、吹き出しは「そろそろ体を動かしてみる？」になります。

---

### 3. 将来の拡張・企画案
* **[AIチャット連動型キャラクター個性化システム](file:///Users/mamoru/My_Application/yurufuwaBodymake/設計/ai_character_customization_plan.md)**:
  * AIちゃんとの会話内容からユーザーの性格や筋トレスタイルを自動分析し、キャラクターに独自の「二つ名（性格属性）」と「専用バッジ（絵文字）」を付与するパーソナライズシステム（企画書として保存済み）。