/**
 * プレースホルダー画像リスト生成スクリプト
 * 必要な画像ファイルのリストを生成します
 */

const fs = require('fs');
const path = require('path');

// 必要な画像リスト
const imageList = {
  backgrounds: [
    'bg_title_sunset_classroom.png',
    'bg_classroom_afternoon.png',
    'bg_classroom_evening.png',
    'bg_classroom_dusk.png',
    'bg_classroom_night.png',
    'bg_classroom_night_dramatic.png',
    'bg_ending_a_night_warm.png',
    'bg_ending_b_sunset.png',
    'bg_ending_c_dim.png',
    'bg_ending_d_night_lonely.png'
  ],
  characters: [
    'sprite_asuka_smile.png',
    'sprite_asuka_blush.png',
    'sprite_asuka_frustrated.png',
    'sprite_asuka_serious.png',
    'sprite_asuka_surprised.png',
    'sprite_asuka_teasing.png',
    'sprite_asuka_confident.png',
    'sprite_asuka_happy.png',
    'sprite_asuka_proud.png',
    'sprite_asuka_encouraging.png',
    'sprite_asuka_playful.png',
    'sprite_asuka_gentle.png',
    'sprite_protagonist_silhouette.png',
    'sprite_asuka_base.png',
    'sprite_asuka_title.png'
  ],
  ui: [
    'btn_start_normal.png',
    'btn_start_hover.png',
    'btn_start_pressed.png',
    'btn_continue_normal.png',
    'btn_continue_hover.png',
    'btn_continue_pressed.png',
    'btn_settings_normal.png',
    'btn_settings_hover.png',
    'btn_settings_pressed.png',
    'btn_endings_normal.png',
    'btn_endings_hover.png',
    'btn_endings_pressed.png',
    'btn_rock_normal.png',
    'btn_rock_hover.png',
    'btn_rock_pressed.png',
    'btn_scissors_normal.png',
    'btn_scissors_hover.png',
    'btn_scissors_pressed.png',
    'btn_paper_normal.png',
    'btn_paper_hover.png',
    'btn_paper_pressed.png',
    'textbox_background.png',
    'panel_menu.png',
    'panel_result.png'
  ],
  icons: [
    'icon_star_filled.png',
    'icon_star_empty.png',
    'icon_star_gold.png',
    'icon_check_green.png',
    'icon_cross_gray.png',
    'icon_menu.png',
    'icon_auto.png',
    'icon_skip.png',
    'icon_log.png',
    'icon_save.png'
  ],
  cg: [
    'cg_ending_a_walking.png',
    'cg_ending_b_profiles.png',
    'cg_ending_c_notebook.png',
    'cg_ending_d_collapsed.png'
  ],
  particles: [
    'particle_sakura.png',
    'particle_star.png',
    'particle_light.png',
    'particle_heart.png',
    'particle_confetti.png',
    'particle_leaf.png',
    'particle_paper.png',
    'particle_star_trail.png'
  ]
};

// 音声ファイルリスト
const audioList = {
  bgm: [
    'bgm_title.mp3',
    'bgm_afternoon.mp3',
    'bgm_tension_low.mp3',
    'bgm_tension_mid.mp3',
    'bgm_tension_high.mp3',
    'bgm_ending_emotional.mp3',
    'bgm_ending_warm.mp3',
    'bgm_ending_gentle.mp3',
    'bgm_ending_comical.mp3'
  ],
  se: [
    'se_click.mp3',
    'se_select.mp3',
    'se_page_turn.mp3',
    'se_win.mp3',
    'se_lose.mp3',
    'se_draw.mp3',
    'se_sparkle.mp3',
    'se_disappointed.mp3',
    'se_menu_open.mp3',
    'se_menu_close.mp3',
    'se_chalk.mp3',
    'se_notebook.mp3',
    'se_hover.mp3',
    'se_transition.mp3',
    'se_dramatic.mp3'
  ]
};

// READMEを生成
let readme = '# 必要なアセットファイルリスト\n\n';
readme += 'このゲームを動作させるには、以下のアセットファイルが必要です。\n\n';

readme += '## 画像ファイル\n\n';
for (const [category, files] of Object.entries(imageList)) {
  readme += `### ${category}/\n`;
  readme += `ファイル数: ${files.length}\n\n`;
  files.forEach(file => {
    readme += `- [ ] ${file}\n`;
  });
  readme += '\n';
}

readme += '## 音声ファイル\n\n';
for (const [category, files] of Object.entries(audioList)) {
  readme += `### ${category}/\n`;
  readme += `ファイル数: ${files.length}\n\n`;
  files.forEach(file => {
    readme += `- [ ] ${file}\n`;
  });
  readme += '\n';
}

readme += '## 推奨素材サイト\n\n';
readme += '- **画像素材**: いらすとや、PAKUTASO、Canva\n';
readme += '- **BGM・SE**: 魔王魂、効果音ラボ、DOVA-SYNDROME\n\n';
readme += '## 注意事項\n\n';
readme += '- 背景画像: 1280x720px推奨\n';
readme += '- キャラクター立ち絵: 800x1200px推奨（PNG透過）\n';
readme += '- UIボタン: サイズは各CSVファイル参照\n';
readme += '- アイコン: 30x30px、40x40px\n';
readme += '- BGM: MP3形式、128kbps推奨\n';
readme += '- SE: MP3形式、短い音源推奨\n';

// READMEを保存
fs.writeFileSync('ASSETS_REQUIRED.md', readme, 'utf8');

console.log('✅ ASSETS_REQUIRED.md を生成しました');
console.log(`必要な画像: ${Object.values(imageList).flat().length}ファイル`);
console.log(`必要な音声: ${Object.values(audioList).flat().length}ファイル`);
