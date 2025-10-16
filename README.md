# 放課後ジャンケン補習

> 勝てば教えてもらえる、負けたら自力で解く

ビジュアルノベル × ジャンケンゲーム - Electronで動作する甘酸っぱい放課後の物語

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Electron](https://img.shields.io/badge/Electron-28.0.0-blue.svg)](https://www.electronjs.org/)

[🇯🇵 日本語](#-概要) | [🇬🇧 English](#-overview)

---

## 📖 概要

放課後の教室で繰り広げられる、ヒロインとのジャンケン勝負！
5回勝負で勝てば勉強を教えてもらえるが、負けたら自力で解くことに...

**累積勝利数によって4種類のエンディングに分岐**する、短編ビジュアルノベルゲームです。

### ✨ 特徴

- 🎮 **4種類のマルチエンディング** - 勝利数（0〜5勝）に応じて異なる結末
- 📊 **完全CSV外部管理** - 20個のCSVファイルで全データを管理
- 💾 **自動セーブ機能** - LocalStorageで5秒間隔の自動保存
- ✨ **パーティクルエフェクト** - 桜の花びら、キラキラなどの演出
- 🎨 **タイプライター効果** - 会話テキストが1文字ずつ表示
- 🌐 **BOM付きUTF-8対応** - Excelで直接編集しても文字化けなし
- ⚡ **レスポンシブデザイン** - 様々な画面サイズに対応
- ⌨️ **キーボードショートカット** - Enter（会話送り）、1-3（ジャンケン選択）

## 🎯 ゲームフロー

```
タイトル画面
   ↓
オープニング会話
   ↓
ジャンケン5回勝負
   ↓ 勝敗に応じて会話が変化
エンディング判定
   ↓
┌─────────────┬─────────────┐
│ 5勝: エンディングA │ 3-4勝: エンディングB │
│  完全勝利！      │   善戦の証      │
├─────────────┼─────────────┤
│ 1-2勝: エンディングC │ 0勝: エンディングD  │
│  諦めない心     │   再挑戦のチャンス  │
└─────────────┴─────────────┘
```

## 🚀 インストール

### 必要環境

- Node.js v18以上
- npm v9以上

### セットアップ

```bash
# リポジトリをクローン
git clone https://github.com/chikimaru/houkago-janken-hoshuu.git
cd houkago-janken-hoshuu

# 依存関係をインストール
npm install

# 開発モードで起動（DevTools自動起動）
npm run dev

# 通常起動
npm start
```

## 🎮 使い方

### 基本操作

- **マウスクリック**: 会話送り、選択
- **Enter / Space**: 会話送り
- **1 / 2 / 3**: ジャンケン選択（グー / チョキ / パー）
- **Esc**: メニュー開閉

### ゲームの進め方

1. タイトル画面で「はじめから」を選択
2. ヒロイン（明日香）との会話を楽しむ
3. ジャンケンで5回勝負
4. 勝利数に応じたエンディングを迎える
5. エンディングコレクションを埋める！

## 🏗️ プロジェクト構造

```
放課後じゃんけん(補習編)1/
├── data/                    # CSVデータ（20ファイル）
│   ├── scenes.csv          # シーン管理
│   ├── dialogues.csv       # 会話データ
│   ├── endings.csv         # エンディング設定
│   └── ...
├── scripts/                # JavaScriptファイル
│   ├── csv-parser.js       # BOM対応CSVパーサー
│   ├── game-engine.js      # ゲームエンジン
│   ├── particle-system.js  # パーティクルシステム
│   └── main.js             # メインロジック
├── styles/                 # CSSファイル
│   ├── main.css
│   ├── animations.css
│   └── ...
├── assets/                 # 画像・音声（要追加）
│   ├── images/
│   └── audio/
├── index.html              # メインHTML
├── main.js                 # Electronメイン
├── package.json
├── CLAUDE.md               # 開発者向けドキュメント
└── README.md
```

## 📊 CSV外部管理システム

このゲームの最大の特徴は、**プログラムを変更せずにCSV編集のみでゲーム内容を変更できる**ことです。

### 編集可能なCSVファイル（20種類）

| CSV | 内容 | 例 |
|-----|------|-----|
| `dialogues.csv` | 会話内容 | テキスト、感情表現、分岐 |
| `game_balance.csv` | ゲームバランス | AIの勝率、テキスト速度 |
| `endings.csv` | エンディング条件 | 勝利数による分岐設定 |
| `scenes.csv` | シーン設定 | 背景、BGM、時間帯 |
| ... | ... | ... |

### CSV編集方法

**Excelで直接編集**:
```bash
# 1. data/dialogues.csvをダブルクリック
# 2. Excelで開く（BOM付きUTF-8なので文字化けなし）
# 3. 会話内容を編集
# 4. 上書き保存
# 5. ゲームを再起動
```

**VSCodeで編集**:
- 拡張機能「Rainbow CSV」推奨
- エンコーディング: UTF-8 with BOM

詳細は [`CLAUDE.md`](CLAUDE.md) を参照してください。

## 🎨 アセットファイル（画像・音声）

現在、ゲームロジックは完成していますが、以下のアセットファイルは未配置です：

- **背景画像**: 10枚（1280x720px推奨）
- **キャラクター立ち絵**: 15枚（800x1200px、PNG透過）
- **UIボタン**: 24枚
- **アイコン**: 10枚
- **CG**: 4枚（エンディング用）
- **BGM**: 9曲（MP3形式）
- **効果音**: 15個（MP3形式）

### 推奨素材サイト

- **画像**: いらすとや、PAKUTASO、Canva
- **BGM/SE**: 魔王魂、効果音ラボ、DOVA-SYNDROME

アセットを `assets/` ディレクトリに配置してください。

## 🛠️ 開発

### ビルド

```bash
# アプリケーションビルド（dist/に出力）
npm run build
```

### 開発時の注意点

- **CSVファイルはBOM付きUTF-8形式で保存**してください
- 会話の流れは `dialogues.csv` の `next_dialogue_id` で制御
- エンディング条件は `endings.csv` の `win_count_min/max` で設定

詳細な開発ガイドは [`CLAUDE.md`](CLAUDE.md) を参照してください。

## 🐛 トラブルシューティング

### CSVの日本語が文字化けする
- **原因**: BOMが付いていない
- **解決**: テキストエディタでBOM付きUTF-8として保存

### 画像が表示されない
- **原因**: `assets/` ディレクトリに画像が存在しない
- **解決**: 必要なアセットファイルを配置

### 会話が進まない
- **原因**: `dialogues.csv` の `next_dialogue_id` が不正
- **解決**: 会話の流れをCSVで確認（0は終了）

## 📄 ライセンス

MIT License - 詳細は [LICENSE](LICENSE) を参照

## 👤 作者

**chikimaru**

- GitHub: [@chikimaru](https://github.com/chikimaru)

## 🙏 謝辞

このプロジェクトは Claude Code を使用して開発されました。

---

## 🇬🇧 Overview

**Houkago Janken Hoshuu** (After School Rock-Paper-Scissors Supplementary Lessons)

A visual novel × rock-paper-scissors game built with Electron.

### Features

- 🎮 **4 Multiple Endings** - Different outcomes based on wins (0-5)
- 📊 **Complete CSV External Management** - All data managed in 20 CSV files
- 💾 **Auto-save** - LocalStorage saves every 5 seconds
- ✨ **Particle Effects** - Cherry blossoms, sparkles, etc.
- 🌐 **UTF-8 with BOM** - No garbled Japanese text even in Excel

### Quick Start

```bash
git clone https://github.com/chikimaru/houkago-janken-hoshuu.git
cd houkago-janken-hoshuu
npm install
npm start
```

### Game Flow

1. Open title screen
2. Start new game
3. Play 5 rounds of rock-paper-scissors
4. Reach one of 4 endings based on your wins

For detailed documentation, see [CLAUDE.md](CLAUDE.md).

---

**🤖 Generated with Claude Code**
