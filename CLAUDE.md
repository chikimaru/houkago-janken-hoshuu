# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**放課後ジャンケン補習** - ビジュアルノベル × ジャンケンゲーム

- **ジャンル**: ビジュアルノベル × ミニゲーム
- **プラットフォーム**: Electron（Windows/Mac/Linux対応）
- **プレイ時間**: 15-20分（1周）
- **エンディング数**: 4種類（勝利数に応じて分岐）

## Development Commands

### 開発環境のセットアップ
```bash
# 依存関係インストール
npm install

# 開発モードで起動（DevTools自動起動）
npm run dev

# 通常起動
npm start

# アセットリスト生成
npm run generate-images
```

### ビルド
```bash
# アプリケーションビルド（dist/に出力）
npm run build
```

## Architecture

### 完全CSV外部管理システム
このゲームの最大の特徴は、**全てのゲームデータがCSVファイルで管理されている**ことです。

#### CSVファイル構成（20個）
```
data/
├── scenes.csv              # シーン管理（背景、BGM、時間帯）
├── characters.csv          # キャラクター設定
├── dialogues.csv           # 全会話データ
├── character_emotions.csv  # 表情差分管理
├── character_levels.csv    # 勝利数によるキャラ変化
├── endings.csv             # エンディング分岐設定
├── ui_elements.csv         # UI要素の画像・位置
├── ui_panels.csv           # パネル配置
├── ui_icons.csv            # アイコン設定
├── click_areas.csv         # クリック可能領域
├── ui_animations.csv       # アニメーション設定
├── ui_fonts.csv            # フォント・色・影
├── ui_responsive.csv       # レスポンシブ設定
├── game_balance.csv        # 数値バランス
├── sound_effects.csv       # BGM・SE設定
├── janken_patterns.csv     # AIの思考パターン
├── visual_effects.csv      # パーティクルエフェクト
├── transitions.csv         # 画面遷移
├── localization.csv        # 多言語対応（将来用）
└── save_data_structure.csv # セーブデータ構造
```

### BOM付きUTF-8エンコーディング
**重要**: 全てのCSVファイルはBOM付きUTF-8形式で保存されています。

- Excelで直接開いても文字化けしない
- Windows環境での完全互換性
- 非プログラマーでも安心して編集可能

### コアシステム

#### 1. CSV読み込みシステム (`scripts/csv-parser.js`)
```javascript
// BOM（\uFEFF）を自動検出・削除
// カンマ・ダブルクォートを正しく解析
const data = await CSVParser.loadCSV('data/scenes.csv');
```

#### 2. ゲームエンジン (`scripts/game-engine.js`)
- CSVデータの統合管理
- シーン遷移制御
- 会話システム（タイプライター効果）
- ジャンケンロジック（AI思考パターン）
- キャラクター感情表現
- エンディング分岐判定
- LocalStorage自動セーブ

#### 3. パーティクルシステム (`scripts/particle-system.js`)
- Canvas 2D APIを使用
- 桜の花びら、キラキラ、紙吹雪などの演出
- CSV設定ベースの完全制御

#### 4. 自動セーブシステム (`scripts/auto-save-manager.js`)
- 5秒間隔の自動セーブ
- 3スロットの手動セーブ/ロード
- LocalStorage使用

### ゲームフロー
```
タイトル画面
   ↓
オープニング会話（CSV: dialogues.csv）
   ↓
ジャンケン第1回戦
   ↓ 勝敗に応じた会話分岐
第2回戦
   ↓
第3回戦
   ↓
第4回戦
   ↓
最終決戦（第5回戦）
   ↓
エンディング判定（endings.csv）
   ↓ 累積勝利数で4種類に分岐
エンディングA/B/C/D
```

### エンディング分岐ロジック
```javascript
// game-engine.js:243
getEnding() {
  const winCount = this.gameState.winCount;
  // endings.csvから勝利数に基づいて該当エンディングを検索
  // A: 5勝, B: 3-4勝, C: 1-2勝, D: 0勝
}
```

## Important Files

### コア機能
- `scripts/csv-parser.js` - BOM付きUTF-8対応CSVパーサー（**最重要**）
- `scripts/game-engine.js` - ゲームエンジン本体
- `scripts/main.js` - イベントハンドリング・ゲームフロー制御

### UI/スタイル
- `index.html` - 4つの画面レイヤー構造
- `styles/main.css` - 基本スタイル・レイヤー構造
- `styles/animations.css` - アニメーション定義

### Electron
- `main.js` - Electronメインプロセス
- `preload.js` - セキュリティ設定

## CSV Data Editing

### CSVファイルの編集方法

1. **Excelで直接編集**:
   - ダブルクリックで開く → 編集 → 上書き保存
   - BOM付きUTF-8なので文字化けしない

2. **VSCodeで編集**:
   - 拡張機能「Rainbow CSV」推奨
   - エンコーディング: UTF-8 with BOM

3. **注意事項**:
   - カンマを含むテキストはダブルクォートで囲む
   - 改行コードはCRLF（`\r\n`）を維持
   - ヘッダー行は変更しない

### よく編集するCSVファイル

#### 会話追加・修正: `data/dialogues.csv`
```csv
dialogue_id,scene_id,character_id,emotion,text,voice_file,next_dialogue_id,condition
1,2,1,smile,"まだ宿題やってるの？",,2,
```
- `emotion`: character_emotions.csvのemotion_nameと対応
- `next_dialogue_id`: 次の会話ID（0で終了）
- `condition`: 分岐条件（win_round_1など）

#### ゲームバランス調整: `data/game_balance.csv`
```csv
setting_id,setting_name,value,unit,description
1,total_rounds,5,回,総勝負回数
6,ai_win_rate_base,45,%,AIの基本勝率
```
- `value`を変更するだけでゲームバランス調整可能

#### エンディング条件変更: `data/endings.csv`
```csv
ending_id,ending_name,win_count_min,win_count_max,title,...
A,perfect_victory,5,5,Perfect Victory - 完全勝利,...
```
- `win_count_min/max`を変更して分岐条件を調整

## Asset Requirements

### 必要なアセットファイル
ゲームを完全に動作させるには、以下のアセットが必要です：

- **背景画像**: 10枚（1280x720px推奨）
- **キャラクター立ち絵**: 15枚（800x1200px、PNG透過）
- **UIボタン**: 24枚（サイズはui_elements.csv参照）
- **アイコン**: 10枚（30x30px、40x40px）
- **CG**: 4枚（1280x720px）
- **パーティクル画像**: 8枚（32x32px、64x64px）
- **BGM**: 9ファイル（MP3形式）
- **SE**: 15ファイル（MP3形式）

詳細リストは `ASSETS_REQUIRED.md` を参照してください。

### アセット配置
```
assets/
├── images/
│   ├── backgrounds/  # 背景画像
│   ├── characters/   # キャラクター立ち絵
│   ├── ui/           # UIボタン
│   ├── icons/        # アイコン
│   ├── cg/           # イベントCG
│   └── particles/    # パーティクル
└── audio/
    ├── bgm/          # BGM
    └── se/           # 効果音
```

## Debugging

### デバッグモード
```bash
npm run dev  # DevToolsが自動的に開きます
```

### よくある問題

1. **CSVの日本語が文字化けする**
   - 原因: BOMが付いていない
   - 解決: テキストエディタでBOM付きUTF-8として保存

2. **画像が表示されない**
   - 原因: assets/ディレクトリに画像が存在しない
   - 解決: `ASSETS_REQUIRED.md`を確認して必要な画像を配置

3. **会話が進まない**
   - 原因: dialogues.csvのnext_dialogue_idが不正
   - 解決: 会話の流れをCSVで確認（0は終了、正の数は次の会話ID）

4. **エンディングに到達しない**
   - 原因: endings.csvの条件範囲が不正
   - 解決: win_count_minとwin_count_maxが重複なく0-5をカバーしているか確認

### コンソールログ
ブラウザのDevTools（F12）で以下のログを確認：
```
✅ ゲームデータ読み込み完了
✅ シーン数: 11
✅ 会話数: XX
✅ エンディング数: 4
```

## Code Style

- **JavaScript**: ES6+、クラスベース
- **CSS**: BEM風命名、アニメーションは animations.css
- **命名規則**: camelCase（JavaScript）、kebab-case（CSS）

## Future Enhancements

### 短期拡張
- フルボイス対応（voice_file列活用）
- エンディングコレクション画面の実装
- 設定画面の実装（音量調整、テキスト速度）

### 中期拡張
- 追加エンディング（隠しエンディング）
- サブキャラクター追加
- CG追加

### 長期拡張
- 多言語対応（localization.csv活用）
- Steam配信
- モバイル版開発
