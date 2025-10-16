/**
 * BOM付きUTF-8対応CSVパーサー
 * Excelで直接開いても文字化けしないCSVを読み込む
 */
class CSVParser {
  /**
   * CSVファイルを読み込み、パースする
   * @param {string} filePath - CSVファイルのパス
   * @returns {Promise<Array<Object>>} - パース結果のオブジェクト配列
   */
  static async loadCSV(filePath) {
    try {
      const response = await fetch(filePath);
      let text = await response.text();

      // BOM（\uFEFF）を削除
      if (text.charCodeAt(0) === 0xFEFF) {
        text = text.slice(1);
      }

      return this.parseCSV(text);
    } catch (error) {
      console.error(`CSV読み込みエラー: ${filePath}`, error);
      return [];
    }
  }

  /**
   * CSVテキストをパースしてオブジェクト配列に変換
   * @param {string} csvText - CSV形式のテキスト
   * @returns {Array<Object>} - パース結果
   */
  static parseCSV(csvText) {
    const lines = csvText.split(/\r?\n/).filter(line => line.trim());
    if (lines.length === 0) return [];

    // ヘッダー行を取得
    const headers = this.parseCSVLine(lines[0]);

    // データ行をパース
    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      data.push(row);
    }

    return data;
  }

  /**
   * CSV行を正しくパース（ダブルクォート・カンマ対応）
   * @param {string} line - CSV行
   * @returns {Array<string>} - パース結果の配列
   */
  static parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // エスケープされたダブルクォート
          current += '"';
          i++;
        } else {
          // クォートの開始/終了
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        // フィールド区切り
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }
}

/**
 * BOM付きUTF-8でCSVを生成
 * Excelで直接開いても文字化けしない
 */
class CSVGenerator {
  /**
   * オブジェクト配列からBOM付きUTF-8のCSVを生成
   * @param {Array<Object>} data - データ配列
   * @param {string} filename - 出力ファイル名
   */
  static generateCSV(data, filename) {
    if (data.length === 0) return;

    // BOM（Byte Order Mark）を先頭に追加
    const BOM = '\uFEFF';

    // ヘッダー行を生成
    const headers = Object.keys(data[0]);
    const headerLine = headers.join(',');

    // データ行を生成
    const dataLines = data.map(row => {
      return headers.map(header => {
        const value = row[header] || '';
        // カンマや改行を含む場合はダブルクォートで囲む
        if (value.includes(',') || value.includes('\n') || value.includes('"')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',');
    });

    // 全行を結合（改行はCRLF）
    const csvContent = BOM + headerLine + '\r\n' + dataLines.join('\r\n');

    // ファイルとしてダウンロード
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  }
}
