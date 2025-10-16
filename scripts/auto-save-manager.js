/**
 * 自動セーブマネージャー
 */
class AutoSaveManager {
  constructor(gameEngine) {
    this.gameEngine = gameEngine;
    this.saveInterval = 5000; // 5秒間隔
    this.autoSaveTimer = null;
  }

  /**
   * 自動セーブ開始
   */
  start() {
    if (this.autoSaveTimer) {
      this.stop();
    }

    this.autoSaveTimer = setInterval(() => {
      this.gameEngine.saveGameState();
    }, this.saveInterval);

    console.log('自動セーブ開始');
  }

  /**
   * 自動セーブ停止
   */
  stop() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
      console.log('自動セーブ停止');
    }
  }

  /**
   * 手動セーブ
   */
  manualSave(slotNumber) {
    const saveData = {
      ...this.gameEngine.gameState,
      currentScene: this.gameEngine.currentScene?.scene_id,
      currentDialogueId: this.gameEngine.currentDialogueId,
      saveTimestamp: new Date().toISOString(),
      slotNumber: slotNumber
    };

    localStorage.setItem(`janken_game_slot_${slotNumber}`, JSON.stringify(saveData));
    console.log(`スロット${slotNumber}にセーブ完了`);
  }

  /**
   * 手動ロード
   */
  manualLoad(slotNumber) {
    try {
      const saveData = localStorage.getItem(`janken_game_slot_${slotNumber}`);
      if (saveData) {
        const loaded = JSON.parse(saveData);
        this.gameEngine.gameState = { ...this.gameEngine.gameState, ...loaded };
        if (loaded.currentScene) {
          this.gameEngine.changeScene(loaded.currentScene);
        }
        console.log(`スロット${slotNumber}からロード完了`);
        return true;
      }
    } catch (error) {
      console.error('ロードエラー:', error);
    }
    return false;
  }

  /**
   * セーブデータ削除
   */
  deleteSave(slotNumber) {
    localStorage.removeItem(`janken_game_slot_${slotNumber}`);
    console.log(`スロット${slotNumber}のデータを削除`);
  }

  /**
   * 全セーブデータ取得
   */
  getAllSaves() {
    const saves = [];
    for (let i = 1; i <= 3; i++) {
      const saveData = localStorage.getItem(`janken_game_slot_${i}`);
      if (saveData) {
        saves.push(JSON.parse(saveData));
      } else {
        saves.push(null);
      }
    }
    return saves;
  }
}
