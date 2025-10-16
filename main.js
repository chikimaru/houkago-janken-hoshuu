const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

/**
 * メインウィンドウ作成
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets/icon.png'),
    title: '放課後ジャンケン補習',
    show: false
  });

  // index.html読み込み
  mainWindow.loadFile('index.html');

  // ウィンドウ準備完了後に表示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 開発時はDevToolsを開く
  if (process.argv.includes('--inspect')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * アプリケーション起動
 */
app.on('ready', () => {
  createWindow();
});

/**
 * 全ウィンドウが閉じられた時
 */
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

/**
 * アプリケーション再アクティブ化
 */
app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
