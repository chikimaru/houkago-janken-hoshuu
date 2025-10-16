/**
 * Electron Preload Script
 * セキュリティのためのプリロードスクリプト
 */

// 現在は特別な機能は不要だが、将来の拡張のために用意
window.addEventListener('DOMContentLoaded', () => {
  console.log('Preload script loaded');
});
