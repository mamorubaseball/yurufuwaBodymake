# ゆるふわボディーメイク 🐻

「ガチ勢になりたくないけど、体は変えたい」人のための、継続特化型筋トレ記録アプリ。
数字や効率よりも「今日ジムに行ったこと」自体を肯定し、ゆるく楽しく習慣化をサポートします。

![App Screenshot](https://github.com/mamorubaseball/yurufuwaBodymake/assets/placeholder.png)

## 📱 アプリの特徴

### 1. ゆるふわな世界観 🌿
無骨な黒背景や金属的なデザインではなく、白とパステルカラーを基調とした「ボタニカル」なデザイン。
開くだけで癒やされるUIを目指しました。

### 2. 育てるカレンダー 📅
トレーニングを記録すると、カレンダーの日付に「草」や「木」が生えてきます。
「今月は森になったな〜」と、視覚的に継続を感じられます。

### 3. キャラクター進化 🦍
トレーニングを続けると、ホーム画面のキャラクターが成長・進化します。
最初は「卵」ですが、やがて……？（継続してのお楽しみ！）

### 4. シンプルな記録 & 分析 📊
- **サクサク入力**: 部位 → 種目 → 重量・回数を入力するだけ。
- **履歴参照**: 前回の重量や回数をすぐに確認可能。
- **データ分析**: 月ごとの「ジムに行った回数」「総挙上重量(トン)」を自動集計。
- **CSVエクスポート**: データをCSV形式で出力して、Excelなどでマニアックに分析も可能。

## 🛠 技術スタック

モダンな React Native エコシステムを採用しています。

- **Framework**: [Expo](https://expo.dev/) (SDK 54)
- **Language**: TypeScript
- **UI Framework**: React Native
- **Styling**: [NativeWind](https://www.nativewind.dev/) (Tailwind CSS for RN)
- **Navigation**: [Expo Router](https://docs.expo.dev/router/introduction/) (v3)
- **Database**: [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) (Local SQLite DB)
- **Icons**: Lucide React Native / FontAwesome
- **Formatting**: CSV Export (expo-file-system / expo-sharing)

## 🚀 セットアップ方法

### 1. クローン
```bash
git clone https://github.com/mamorubaseball/yurufuwaBodymake.git
cd yurufuwaBodymake
```

### 2. 依存パッケージのインストール
```bash
npm install
```

### 3. アプリの起動

**iOS Simulator:**
```bash
npx expo run:ios
```

**Android Emulator:**
```bash
npx expo run:android
```

**Expo Go (実機):**
```bash
npx expo start
```

## 📂 ディレクトリ構成

- `app/`: Expo Routerによる画面ファイル [(tabs)でタブ構成]
- `components/`: 再利用可能なUIコンポーネント
- `services/`: DB操作、CSV出力、計算ロジックなど
- `assets/`: 画像やアイコン素材
- `設計/`: 設計ドキュメントやメモ

## 📝 ライセンス

This project is licensed under the MIT License.
