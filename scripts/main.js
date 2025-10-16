/**
 * メインゲームロジック
 */

// グローバル変数
let gameEngine;
let particleSystem;
let autoSaveManager;

/**
 * ゲーム初期化
 */
async function initGame() {
  console.log('ゲーム初期化開始...');

  // ゲームエンジン初期化
  gameEngine = new GameEngine();
  await gameEngine.initialize();

  // パーティクルシステム初期化
  particleSystem = new ParticleSystem('particle-canvas');

  // 自動セーブマネージャー初期化
  autoSaveManager = new AutoSaveManager(gameEngine);
  autoSaveManager.start();

  // イベントリスナー設定
  setupEventListeners();

  // タイトル画面表示
  showTitleScreen();

  console.log('ゲーム初期化完了');
}

/**
 * イベントリスナー設定
 */
function setupEventListeners() {
  // タイトル画面ボタン
  document.getElementById('btn-start')?.addEventListener('click', startNewGame);
  document.getElementById('btn-continue')?.addEventListener('click', continueGame);
  document.getElementById('btn-settings')?.addEventListener('click', openSettings);
  document.getElementById('btn-endings')?.addEventListener('click', openEndingCollection);

  // ジャンケンボタン
  document.querySelectorAll('.btn-janken').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const choice = e.currentTarget.dataset.choice;
      playJankenRound(choice);
    });
  });

  // 会話送り
  document.getElementById('dialogue-box')?.addEventListener('click', advanceDialogue);

  // メニューボタン
  document.getElementById('menu-btn')?.addEventListener('click', toggleMenu);

  // コントロールボタン
  document.getElementById('auto-btn')?.addEventListener('click', toggleAutoMode);
  document.getElementById('skip-btn')?.addEventListener('click', toggleSkipMode);
  document.getElementById('log-btn')?.addEventListener('click', openLog);

  // エンディングボタン
  document.getElementById('btn-title-return')?.addEventListener('click', () => {
    hideEnding();
    showTitleScreen();
  });
  document.getElementById('btn-replay')?.addEventListener('click', startNewGame);

  // メニューパネルボタン
  document.getElementById('menu-continue')?.addEventListener('click', () => {
    hideMenu();
  });
  document.getElementById('menu-title')?.addEventListener('click', () => {
    hideMenu();
    showTitleScreen();
  });

  // キーボードショートカット
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      advanceDialogue();
    } else if (e.key === 'Escape') {
      toggleMenu();
    } else if (e.key === '1') {
      playJankenRound('rock');
    } else if (e.key === '2') {
      playJankenRound('scissors');
    } else if (e.key === '3') {
      playJankenRound('paper');
    }
  });
}

/**
 * タイトル画面表示
 */
function showTitleScreen() {
  hideAllScreens();
  gameEngine.changeScene(1); // scene_id = 1 (タイトル画面)

  const titleScreen = document.getElementById('title-screen');
  titleScreen.classList.remove('hidden');

  // 桜の花びらエフェクト開始
  particleSystem.startEffect({
    particleCount: 20,
    spawnRate: 100,
    gravity: 0.5,
    velocityX: 1,
    velocityY: 2,
    lifespan: 5000,
    duration: 60000,
    opacityStart: 1.0,
    opacityEnd: 0.0,
    spawnY: -50
  });
}

/**
 * 新規ゲーム開始
 */
function startNewGame() {
  console.log('新規ゲーム開始');

  // ゲームステートリセット
  gameEngine.resetGameState();

  // オープニングシーンへ
  hideAllScreens();
  gameEngine.changeScene(2); // scene_id = 2 (オープニング)

  // HUD表示
  document.getElementById('hud').classList.remove('hidden');

  // 最初の会話を表示
  gameEngine.showDialogue(1);

  // パーティクル停止
  particleSystem.stop();

  updateHUD();
}

/**
 * 続きから
 */
function continueGame() {
  const saveData = gameEngine.gameState;
  if (saveData.currentScene) {
    hideAllScreens();
    gameEngine.changeScene(saveData.currentScene);
    document.getElementById('hud').classList.remove('hidden');
    console.log('続きから開始');
  } else {
    alert('セーブデータがありません');
  }
}

/**
 * 会話送り
 */
function advanceDialogue() {
  const currentDialogue = gameEngine.getCurrentDialogue();
  if (!currentDialogue) return;

  const nextId = parseInt(currentDialogue.next_dialogue_id);

  if (nextId > 0) {
    gameEngine.showDialogue(nextId);
  } else {
    // 会話終了、次のフェーズへ
    proceedToNextPhase();
  }
}

/**
 * 次のフェーズに進む
 */
function proceedToNextPhase() {
  const currentRound = gameEngine.gameState.currentRound;

  if (currentRound < 5) {
    // 次のジャンケン勝負へ
    showJankenUI();
  } else {
    // 全勝負終了、エンディングへ
    showEnding();
  }
}

/**
 * ジャンケンUI表示
 */
function showJankenUI() {
  document.getElementById('dialogue-box').classList.add('hidden');
  document.getElementById('janken-ui').classList.remove('hidden');

  // シーン変更
  const roundSceneId = 3 + gameEngine.gameState.currentRound;
  gameEngine.changeScene(roundSceneId);

  // プログレスバー更新
  const progress = (gameEngine.gameState.currentRound / 5) * 100;
  document.getElementById('progress-fill').style.width = `${progress}%`;
}

/**
 * ジャンケン勝負実行
 */
function playJankenRound(playerChoice) {
  // ボタンを一時的に無効化
  document.querySelectorAll('.btn-janken').forEach(btn => {
    btn.disabled = true;
  });

  // 結果計算
  const jankenResult = gameEngine.playJanken(playerChoice);

  // 結果表示アニメーション
  setTimeout(() => {
    showJankenResult(jankenResult);
  }, 500);
}

/**
 * ジャンケン結果表示
 */
function showJankenResult(jankenResult) {
  const { result, playerChoice, aiChoice } = jankenResult;

  const resultOverlay = document.getElementById('result-overlay');
  const resultText = document.getElementById('result-text');
  const playerHandIcon = document.getElementById('player-hand');
  const aiHandIcon = document.getElementById('ai-hand');

  // 手のアイコン
  const handIcons = {
    'rock': '✊',
    'scissors': '✌️',
    'paper': '✋'
  };

  playerHandIcon.textContent = handIcons[playerChoice];
  aiHandIcon.textContent = handIcons[aiChoice];

  // 結果テキスト設定
  let displayText = '';
  let className = '';

  if (result === 'win') {
    displayText = '勝ち！';
    className = 'win';

    // 勝利エフェクト
    particleSystem.startEffect({
      particleCount: 30,
      spawnRate: 50,
      gravity: 0,
      velocityX: 4,
      velocityY: 4,
      lifespan: 1500,
      duration: 1500,
      opacityStart: 1.0,
      opacityEnd: 0.0,
      spawnX: 640,
      spawnY: 360
    });

  } else if (result === 'lose') {
    displayText = '負け…';
    className = 'lose';
  } else {
    displayText = 'あいこ';
    className = 'draw';
  }

  resultText.textContent = displayText;
  resultText.className = `result-text ${className}`;
  resultOverlay.classList.remove('hidden');

  // HUD更新
  updateHUD();

  // 2秒後に結果を隠す
  setTimeout(() => {
    resultOverlay.classList.add('hidden');

    if (result === 'draw') {
      // あいこの場合は再勝負
      document.querySelectorAll('.btn-janken').forEach(btn => {
        btn.disabled = false;
      });
    } else {
      // 次の会話へ
      document.getElementById('janken-ui').classList.add('hidden');

      // 勝敗に応じた会話を表示
      const condition = result === 'win' ? `win_round_${gameEngine.gameState.currentRound}` :
                                          `lose_round_${gameEngine.gameState.currentRound}`;
      const nextDialogueId = gameEngine.getNextDialogueId(condition);

      if (nextDialogueId > 0) {
        gameEngine.showDialogue(nextDialogueId);
      } else {
        proceedToNextPhase();
      }

      // ボタン再有効化
      document.querySelectorAll('.btn-janken').forEach(btn => {
        btn.disabled = false;
      });
    }
  }, 2000);
}

/**
 * HUD更新
 */
function updateHUD() {
  const winCount = gameEngine.gameState.winCount;
  const currentRound = gameEngine.gameState.currentRound;
  const remainingRounds = 5 - currentRound;

  // 勝利数を星アイコンで表示
  const winStars = document.getElementById('win-stars');
  winStars.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const star = document.createElement('span');
    star.textContent = i < winCount ? '★' : '☆';
    star.style.color = i < winCount ? '#F1C40F' : '#7F8C8D';
    star.style.fontSize = '20px';
    winStars.appendChild(star);
  }

  // 残り回数更新
  document.getElementById('remaining-rounds').textContent = remainingRounds;
}

/**
 * エンディング表示
 */
function showEnding() {
  const ending = gameEngine.getEnding();
  if (!ending) {
    console.error('エンディングが見つかりません');
    return;
  }

  // エンディング解放
  if (!gameEngine.gameState.unlockedEndings.includes(ending.ending_id)) {
    gameEngine.gameState.unlockedEndings.push(ending.ending_id);
  }

  hideAllScreens();
  gameEngine.changeScene(8 + gameEngine.endings.indexOf(ending));

  const endingScreen = document.getElementById('ending-screen');
  const endingTitle = document.getElementById('ending-title');
  const endingTextBox = document.getElementById('ending-text-box');

  endingTitle.textContent = ending.title;

  // エンディングテキスト
  const endingTexts = {
    'A': 'まさか全部勝つなんて…。\n今日の君、ちょっとかっこよかったかも。\n\n帰り道、二人の距離は少し近くなっていた。',
    'B': 'いい勝負だったね。\n今日はここまで教えてあげる。\n\nまた明日も、こんな放課後が続くといいな。',
    'C': '残念…でも、頑張ったご褒美に\nここまで教えてあげるね。\n\n明日は自力で頑張ろう…いや、また勝負しよう。',
    'D': '全敗…って、運なさすぎでしょ。\nもういいよ、特別に全部教えてあげる。\n\n次はもっと真剣勝負しようね。'
  };

  endingTextBox.textContent = endingTexts[ending.ending_id] || '';

  endingScreen.classList.remove('hidden');

  gameEngine.saveGameState();
}

/**
 * エンディング非表示
 */
function hideEnding() {
  document.getElementById('ending-screen').classList.add('hidden');
}

/**
 * 全画面非表示
 */
function hideAllScreens() {
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('dialogue-box').classList.add('hidden');
  document.getElementById('janken-ui').classList.add('hidden');
  document.getElementById('ending-screen').classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('result-overlay').classList.add('hidden');
}

/**
 * メニュー切り替え
 */
function toggleMenu() {
  const menu = document.getElementById('menu-panel');
  menu.classList.toggle('hidden');

  if (!menu.classList.contains('hidden')) {
    autoSaveManager.stop();
  } else {
    autoSaveManager.start();
  }
}

/**
 * メニュー非表示
 */
function hideMenu() {
  document.getElementById('menu-panel').classList.add('hidden');
  autoSaveManager.start();
}

/**
 * 設定画面を開く
 */
function openSettings() {
  console.log('設定画面を開く（未実装）');
  alert('設定画面は未実装です');
}

/**
 * エンディングコレクションを開く
 */
function openEndingCollection() {
  console.log('エンディングコレクションを開く（未実装）');
  const unlocked = gameEngine.gameState.unlockedEndings;
  alert(`解放済みエンディング: ${unlocked.length}/4\n${unlocked.join(', ')}`);
}

/**
 * 自動モード切り替え
 */
function toggleAutoMode() {
  gameEngine.gameState.autoMode = !gameEngine.gameState.autoMode;
  document.getElementById('auto-btn').classList.toggle('active');
  console.log('自動モード:', gameEngine.gameState.autoMode ? 'ON' : 'OFF');
}

/**
 * スキップモード切り替え
 */
function toggleSkipMode() {
  gameEngine.gameState.skipMode = !gameEngine.gameState.skipMode;
  document.getElementById('skip-btn').classList.toggle('active');
  console.log('スキップモード:', gameEngine.gameState.skipMode ? 'ON' : 'OFF');
}

/**
 * ログを開く
 */
function openLog() {
  console.log('ログを開く（未実装）');
}

// ゲーム開始
window.addEventListener('DOMContentLoaded', () => {
  initGame();
});
