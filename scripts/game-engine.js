/**
 * ゲームエンジンのコアクラス
 */
class GameEngine {
  constructor() {
    this.scenes = [];
    this.characters = [];
    this.dialogues = [];
    this.emotions = [];
    this.levels = [];
    this.endings = [];
    this.jankenPatterns = [];
    this.gameBalance = {};
    this.currentScene = null;
    this.currentDialogueId = 0;
    this.currentBGM = null;
    this.gameState = {
      winCount: 0,
      loseCount: 0,
      currentRound: 0,
      playerChoiceHistory: [],
      aiChoiceHistory: [],
      unlockedEndings: [],
      unlockedCGs: [],
      readDialogues: [],
      bgmVolume: 0.7,
      seVolume: 0.8,
      textSpeed: 50,
      autoMode: false,
      skipMode: false
    };
  }

  /**
   * 全CSVデータを読み込み
   */
  async initialize() {
    try {
      console.log('ゲームデータ読み込み開始...');

      // CSV読み込み
      this.scenes = await CSVParser.loadCSV('data/scenes.csv');
      this.characters = await CSVParser.loadCSV('data/characters.csv');
      this.dialogues = await CSVParser.loadCSV('data/dialogues.csv');
      this.emotions = await CSVParser.loadCSV('data/character_emotions.csv');
      this.levels = await CSVParser.loadCSV('data/character_levels.csv');
      this.endings = await CSVParser.loadCSV('data/endings.csv');
      this.jankenPatterns = await CSVParser.loadCSV('data/janken_patterns.csv');

      // ゲームバランス設定を読み込み
      const balanceData = await CSVParser.loadCSV('data/game_balance.csv');
      balanceData.forEach(item => {
        this.gameBalance[item.setting_name] = parseFloat(item.value) || item.value;
      });

      // LocalStorageからセーブデータ読み込み
      this.loadGameState();

      console.log('ゲームデータ読み込み完了');
      console.log(`シーン数: ${this.scenes.length}`);
      console.log(`会話数: ${this.dialogues.length}`);
      console.log(`エンディング数: ${this.endings.length}`);
    } catch (error) {
      console.error('初期化エラー:', error);
    }
  }

  /**
   * シーンを変更
   */
  changeScene(sceneId) {
    const scene = this.scenes.find(s => s.scene_id == sceneId);
    if (scene) {
      this.currentScene = scene;
      this.renderScene();
      console.log(`シーン変更: ${scene.scene_name}`);
    }
  }

  /**
   * シーンを描画
   */
  renderScene() {
    if (!this.currentScene) return;

    // 背景画像を設定
    const background = document.getElementById('background');
    background.style.backgroundImage = `url('assets/images/backgrounds/${this.currentScene.background_image}')`;
  }

  /**
   * 会話表示
   */
  showDialogue(dialogueId) {
    const dialogue = this.dialogues.find(d => d.dialogue_id == dialogueId);
    if (!dialogue) {
      console.warn(`会話ID ${dialogueId} が見つかりません`);
      return;
    }

    this.currentDialogueId = dialogueId;
    const dialogueBox = document.getElementById('dialogue-box');
    const characterName = document.getElementById('character-name');
    const dialogueText = document.getElementById('dialogue-text');

    // キャラクター名を表示
    const character = this.characters.find(c => c.character_id == dialogue.character_id);
    if (character) {
      characterName.textContent = character.display_name;
    }

    // テキストをタイプライター効果で表示
    this.typewriterEffect(dialogueText, dialogue.text, this.gameState.textSpeed);

    // キャラクター表情を変更
    this.updateCharacterEmotion(dialogue.character_id, dialogue.emotion);

    // 会話ボックスを表示
    dialogueBox.classList.remove('hidden');

    // 既読リストに追加
    if (!this.gameState.readDialogues.includes(dialogueId)) {
      this.gameState.readDialogues.push(dialogueId);
    }
  }

  /**
   * タイプライター効果
   */
  typewriterEffect(element, text, speed) {
    element.textContent = '';
    let index = 0;

    const type = () => {
      if (index < text.length) {
        element.textContent += text[index];
        index++;

        // 句読点で停止時間延長
        const char = text[index - 1];
        const delay = (char === '。' || char === '、') ? speed + 100 : speed;

        setTimeout(type, delay);
      }
    };

    type();
  }

  /**
   * キャラクター表情更新
   */
  updateCharacterEmotion(characterId, emotionName) {
    const emotion = this.emotions.find(e =>
      e.character_id == characterId && e.emotion_name === emotionName
    );

    if (emotion) {
      const sprite = document.getElementById('heroine-sprite');
      sprite.src = `assets/images/characters/${emotion.sprite_file}`;
      sprite.classList.remove('hidden');
      sprite.classList.add('fade-transition');
    }
  }

  /**
   * 現在の会話取得
   */
  getCurrentDialogue() {
    return this.dialogues.find(d => d.dialogue_id == this.currentDialogueId);
  }

  /**
   * 次の会話ID取得
   */
  getNextDialogueId(condition = '') {
    const current = this.getCurrentDialogue();
    if (!current) return 0;

    // 条件付き会話を探す
    if (condition) {
      const conditional = this.dialogues.find(d =>
        d.scene_id == current.scene_id && d.condition === condition
      );
      if (conditional) {
        return parseInt(conditional.dialogue_id);
      }
    }

    return parseInt(current.next_dialogue_id);
  }

  /**
   * ジャンケン勝負を実行
   */
  playJanken(playerChoice) {
    const aiChoice = this.getAIChoice();
    const result = this.judgeJanken(playerChoice, aiChoice);

    // 履歴に記録
    this.gameState.playerChoiceHistory.push(playerChoice);
    this.gameState.aiChoiceHistory.push(aiChoice);

    if (result !== 'draw') {
      this.gameState.currentRound++;
    }

    // 結果に応じて処理
    if (result === 'win') {
      this.gameState.winCount++;
    } else if (result === 'lose') {
      this.gameState.loseCount++;
    }

    // キャラクターレベルを更新
    this.updateCharacterLevel();

    // 自動セーブ
    this.saveGameState();

    return { result, playerChoice, aiChoice };
  }

  /**
   * AI思考ロジック（CSV設定に基づく）
   */
  getAIChoice() {
    const currentRound = this.gameState.currentRound + 1;
    const playerStreak = this.calculateStreak();

    // CSVからパターンを検索
    let pattern = this.jankenPatterns.find(p =>
      (p.round_number == currentRound || p.round_number === 'any') &&
      parseInt(p.player_streak) <= playerStreak
    );

    if (!pattern) {
      pattern = this.jankenPatterns[0]; // デフォルト
    }

    // 確率に基づいて選択
    const rand = Math.random() * 100;
    const rockProb = parseFloat(pattern.rock_probability);
    const scissorsProb = parseFloat(pattern.scissors_probability);

    if (rand < rockProb) {
      return 'rock';
    } else if (rand < rockProb + scissorsProb) {
      return 'scissors';
    } else {
      return 'paper';
    }
  }

  /**
   * ジャンケンの勝敗判定
   */
  judgeJanken(player, ai) {
    if (player === ai) return 'draw';

    const winPatterns = {
      'rock': 'scissors',
      'scissors': 'paper',
      'paper': 'rock'
    };

    return winPatterns[player] === ai ? 'win' : 'lose';
  }

  /**
   * 連勝・連敗を計算
   */
  calculateStreak() {
    let streak = 0;
    const history = this.gameState.playerChoiceHistory;
    const aiHistory = this.gameState.aiChoiceHistory;

    for (let i = history.length - 1; i >= 0; i--) {
      const result = this.judgeJanken(history[i], aiHistory[i]);
      if (result === 'win') {
        streak++;
      } else if (result === 'lose') {
        break;
      }
    }

    return streak;
  }

  /**
   * キャラクターレベルを更新
   */
  updateCharacterLevel() {
    const winCount = this.gameState.winCount;
    const level = this.levels.find(l =>
      l.character_id == 1 &&
      winCount >= parseInt(l.win_count_min) &&
      winCount <= parseInt(l.win_count_max)
    );

    if (level) {
      this.currentCharacterLevel = level;
      console.log(`キャラクターレベル: ${level.status_text}`);
    }
  }

  /**
   * エンディング判定
   */
  getEnding() {
    const winCount = this.gameState.winCount;
    const ending = this.endings.find(e =>
      winCount >= parseInt(e.win_count_min) &&
      winCount <= parseInt(e.win_count_max)
    );

    return ending;
  }

  /**
   * LocalStorageへ自動セーブ
   */
  saveGameState() {
    try {
      const saveData = {
        ...this.gameState,
        currentScene: this.currentScene?.scene_id,
        currentDialogueId: this.currentDialogueId,
        saveTimestamp: new Date().toISOString()
      };

      localStorage.setItem('janken_game_save', JSON.stringify(saveData));
      console.log('オートセーブ完了');
    } catch (error) {
      console.error('セーブエラー:', error);
    }
  }

  /**
   * LocalStorageからロード
   */
  loadGameState() {
    try {
      const saveData = localStorage.getItem('janken_game_save');
      if (saveData) {
        const loaded = JSON.parse(saveData);
        this.gameState = { ...this.gameState, ...loaded };
        console.log('セーブデータ読み込み完了');
      }
    } catch (error) {
      console.error('ロードエラー:', error);
    }
  }

  /**
   * ゲーム状態をリセット
   */
  resetGameState() {
    this.gameState = {
      winCount: 0,
      loseCount: 0,
      currentRound: 0,
      playerChoiceHistory: [],
      aiChoiceHistory: [],
      unlockedEndings: this.gameState.unlockedEndings || [],
      unlockedCGs: this.gameState.unlockedCGs || [],
      readDialogues: [],
      bgmVolume: 0.7,
      seVolume: 0.8,
      textSpeed: 50,
      autoMode: false,
      skipMode: false
    };
    this.currentDialogueId = 0;
  }
}
