(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  const STORAGE_KEY_LANG = 'cubix_dual_lang_v1';

  const DICT = {
    tr: {
      tagline: '8×8 Strateji & Kombo Bulmacası',
      mode_classic: 'Klasik',
      mode_classic_upper: 'KLASİK',
      mode_classic_desc: 'Boş 8×8 tahtada kendi rekorunu kır.',
      mode_adventure: 'Macera',
      mode_adventure_upper: 'MACERA',
      mode_adventure_desc: 'Dolu bölümlerde kristalleri topla ve zorluğu aş.',
      mode_friends: 'Arkadaşlar',
      mode_friends_badge: '⚡ KODLA YARIŞ',
      mode_friends_desc: 'Aynı seed koduyla aynı bölümleri geç, liderlik tablosunda yarış.',
      level_badge: '★ BÖLÜM {n}',
      level_short: 'BÖLÜM {n}',
      level_label: 'Bölüm {n}',
      block_style_title: 'BLOK STİLİ',
      block_style_short: 'Blok Stili',
      menu_btn: 'Menü',
      best_label: 'EN İYİ',
      score_label: 'SKOR',
      total_label: 'TOPLAM',
      total_score_label: 'TOPLAM SKOR',
      cleared_label: 'PATLATILAN',
      max_combo_label: 'EN YÜKSEK KOMBO',
      saved_level_label: 'KAYITLI BÖLÜM',
      level_upper: 'BÖLÜM',
      // Styles
      style_crystal_label: 'Kristal',
      style_crystal_desc: 'Parlak 3D cam & jelibon',
      style_minimal_label: 'Tuş',
      style_minimal_desc: 'Modern mat & 3D kabartma',
      style_neon_label: 'Neon',
      style_neon_desc: 'Koyu cam & ışıklı kenar',
      style_wood_label: 'Ahşap',
      style_wood_desc: 'Sıcak doğal doku',
      // Combo theme names
      combo_0: 'Klasik',
      combo_1: 'Kıvılcım',
      combo_2: 'Dalga',
      combo_3: 'Alev',
      combo_4: 'Aurora',
      combo_5: 'Efsane',
      combo_badge: 'KOMBO x{n} • {theme}',
      // Popups
      pop_all_clear: 'TÜM TAHTA TEMİZ!',
      pop_points: '+{n} PUAN',
      pop_legendary: 'EFSANE!',
      pop_amazing: 'MUHTEŞEM!',
      pop_great: 'HARİKA!',
      pop_combo: 'KOMBO x{n}!',
      pop_new_best: 'YENİ REKOR!',
      pop_joker_unlocked: '🃏 JOKER KAZANDIN!',
      pop_joker_reward: 'Ödüllü Reklam Bonusu',
      pop_joker_rescue: '🃏 JOKER KULLAN!',
      pop_joker_rescue_sub: 'Blok değiştirip devam et',
      // Joker (Rewarded Ad)
      joker_watch_ad: 'REKLAM İZLE • +1 JOKER',
      joker_ad_loading: 'REKLAM YÜKLENİYOR...',
      joker_ad_title: 'Ödüllü Reklam • +1 Joker',
      joker_ad_preview_msg: 'AdMob etkinleştirildiğinde burada kısa bir ödüllü reklam izlenerek +1 Joker kazanılacak. Şu an yerel test modundasın; Joker ekranını denemek için +1 Test Jokeri almak ister misin?',
      joker_ad_preview_ok: 'Test Jokeri Al (+1)',
      joker_ad_failed: 'Reklam şu an hazır değil, biraz sonra tekrar dene.',
      joker_ready: 'JOKER • PARÇA DEĞİŞTİR',
      joker_rescue_btn: 'JOKER KULLAN (KURTAR!)',
      joker_modal_title: '🃏 Parça Değiştir',
      joker_modal_sub: 'Önce değişecek bloğu, sonra yeni bloğu seç',
      joker_step1: '1. DEĞİŞTİRECEĞİN BLOK (TEPSİDEN SEÇ)',
      joker_step2: '2. YENİ BLOK SEÇENEKLERİ (3 SEÇENEK)',
      joker_cancel: 'Vazgeç (Joker Harcanmaz)',
      joker_slot: 'Blok {n}',
      joker_empty: 'Boş',
      joker_opt: 'Seçenek {n}',
      // Friends & Leaderboard
      friends_title: 'Arkadaşlarla Yarış',
      friends_sub: 'Aynı seed kodu = Birebir aynı bölümler ve bloklar',
      player_name_label: 'OYUNCU ADIN',
      player_name_ph: 'Örn: {name}',
      seed_code_label: 'ODA / SEED KODU',
      btn_new_seed: 'Yeni',
      btn_share_seed: 'Paylaş',
      btn_play_seed: 'Bu Kodla Oyna',
      btn_resume_seed: 'Devam Et (Bölüm {lvl} • {score} puan)',
      lb_title: 'LİDERLİK TABLOSU',
      lb_status_cloud: '● Canlı',
      lb_status_wifi: '● Canlı Wi-Fi',
      lb_status_local: '○ Yerel',
      lb_empty: 'Bu kodda henüz skor yok. İlk oynayan sen ol!',
      lb_leader_you: '👑 Oda Lideri: Sen',
      lb_leader_name: '👑 Oda Lideri: {name}',
      lb_reset_btn: 'Odayı Sıfırla',
      lb_reset_confirm: 'Emin misin? Tıkla',
      lb_meta: 'Bölüm {lvl} • Kombo x{combo} • {sec}sn',
      lb_verified_title: 'Anti-Cheat Doğrulanmış',
      lb_hide_title: 'Oyuncuyu gizle / bildir',
      lb_hide_btn: 'Gizle',
      lb_hide_confirm: 'Gizle?',
      lb_kick_btn: 'At',
      lb_kick_title: 'Oyuncuyu odadan at (Lider yetkisi)',
      lb_hidden_msg: '{name} listeden gizlendi.',
      lb_unhide_btn: 'Gizlenen {n} oyuncuyu tekrar göster',
      lb_kicked_ok: '{name} odadan atıldı ve skoru kaldırıldı.',
      lb_kicked_self_notice: 'Oda lideri tarafından bu odadan çıkarıldın.',
      tab_active_room: 'Oda & Sıralama',
      tab_my_rooms: 'Odalarım',
      rooms_hint: 'Birden fazla odaya katılabilir, istediğin zaman kaldığın bölümden geçiş yapabilirsin.',
      rooms_empty: 'Henüz katıldığın bir oda yok. Yeni oda oluştur veya arkadaşının kodunu gir!',
      rooms_create_new: '+ Yeni Oda Oluştur',
      rooms_open_btn: 'Aç',
      rooms_leave_btn: 'Ayrıl',
      rooms_leader_tag: '👑 Lider',
      rooms_saved_meta: 'Bölüm {lvl} • {score} puan',
      rooms_fresh_meta: 'Henüz oynanmadı',
      rooms_players_meta: '{n} oyuncu',
      global_lb_btn: 'Sıralama',
      global_lb_title: '🏆 Global Sıralama',
      global_lb_sub: 'Klasik ve Macera modunda en iyi oyuncular',
      global_classic_heading: 'KLASİK EN İYİLER',
      global_adventure_heading: 'MACERA EN İYİLER',
      global_sync_btn: 'Adı Kaydet',
      global_empty: 'Henüz kayıtlı global skor yok. İlk sen ol!',
      global_sync_ok: 'Skorun global sıralamaya otomatik kaydedildi!',
      global_sync_none: 'Önce bu modda en az 1 hamle oyna.',
      global_classic_meta: '{lines} satır • Kombo x{combo}',
      global_adv_meta: 'Bölüm {lvl} • Kombo x{combo}',
      ad_badge: 'REKLAM',
      ad_banner_label: 'Banner Reklam Alanı • 320×50',
      confirm_cancel: 'Vazgeç',
      confirm_ok: 'Onayla',
      confirm_hide_title: 'Oyuncuyu Gizle',
      confirm_hide_msg: '"{name}" adlı oyuncuyu kendi listenden gizlemek istediğine emin misin? İstediğin zaman alttaki butondan geri açabilirsin.',
      confirm_hide_ok: 'Evet, Gizle',
      confirm_kick_title: 'Oyuncuyu Odadan At',
      confirm_kick_msg: '"{name}" adlı oyuncuyu {seed} odasından atmak istediğine emin misin? Skoru herkesin listesinden kaldırılır ve bu turda tekrar skor gönderemez.',
      confirm_kick_ok: 'Odadan At',
      confirm_reset_title: 'Odayı Sıfırla',
      confirm_reset_msg: '{seed} odasındaki tüm skorlar silinecek ve herkes Bölüm 1\'den yeniden başlayacak. Onaylıyor musun?',
      confirm_reset_ok: 'Odayı Sıfırla',
      confirm_leave_title: 'Odadan Ayrıl',
      confirm_leave_msg: '{seed} odasını Odalarım listenden çıkarmak istediğine emin misin?',
      confirm_leave_ok: 'Odadan Ayrıl',
      import_ph: 'Arkadaşının BB1-... skor kodunu yapıştır',
      btn_import: 'Ekle',
      fb_new_seed: 'Yeni oda kodu oluşturuldu (Oda Lideri sensin): {code}',
      fb_seed_short: 'Önce en az 3 karakterli bir kod gir.',
      fb_invite_shared: 'Davet paylaşıldı!',
      fb_invite_copied: 'Davet kopyalandı! Arkadaşına gönderebilirsin.',
      fb_room_code: 'Oda Kodu: {code}',
      fb_import_empty: 'Yapıştırılacak skor kodu boş.',
      fb_import_rejected: 'Reddedildi: {reason}',
      fb_import_ok: '{name} ({score} puan) doğrulandı ve eklendi!',
      fb_room_reset_done: 'Oda lider tarafından sıfırlandı! Herkes Bölüm 1\'den başlayacak.',
      fb_room_reset_remote: 'Oda lideri bu odayı sıfırladı — Bölüm 1\'den başlanacak.',
      fb_reset_denied: 'Sadece oda lideri sıfırlayabilir.',
      share_invite_title: 'Cubix Dual Oda Daveti',
      share_invite_web: 'Cubix Dual Arkadaş Odası ({code}): {url}',
      share_invite_native: 'Cubix Dual Oda Kodu: {code} — Arkadaşlar modunda bu kodu girip yarışalım!',
      share_score_title: 'Cubix Dual Skorum',
      share_score_body: 'Cubix Dual ({seed} • Bölüm {lvl} • {score} puan)\nSkor Kodu: {code}',
      share_score_done: 'Doğrulanmış skorun paylaşıldı!',
      share_score_copied: 'Doğrulanmış skor kodu kopyalandı! Arkadaşına atabilirsin.',
      share_score_fallback: 'Skor Kodu: {code}',
      // Level Complete
      lc_title: 'Bölüm {n} Geçildi!',
      lc_sub_seeded: 'Oda {seed} • Skorun tabloya kaydedildi!',
      lc_sub_adv: '{title} başarıyla tamamlandı.',
      lc_next_btn: 'Bölüm {n} →',
      lc_view_lb: 'Liderlik Tablosunu Gör',
      lc_replay: 'Bölümü Tekrar Oyna',
      // Game Over
      go_new_best: '★ YENİ REKOR ★',
      go_title_classic: 'Oyun Bitti!',
      go_sub_classic: 'Kalan bloklar için tahtada yer kalmadı.',
      go_title_adv: 'Bölüm Tamamlanamadı',
      go_sub_adv: 'Bölüm {n} için tahtada yer kalmadı.',
      go_title_seeded: 'Bölüm {n} Geçilemedi',
      go_sub_seeded: 'Oda {seed} • İlerlemen korundu, Bölüm {n}\'ten devam edebilirsin.',
      go_play_again: 'Tekrar Oyna',
      go_retry_adv: 'Bölümü Tekrar Dene',
      go_retry_seeded: 'Bölüm {n}\'i Tekrar Dene',
      go_copy_score: 'Skor Kodunu Kopyala (Paylaş)',
      go_view_lb: 'Liderlik Tablosunu Gör',
      go_home: 'Ana Menüye Dön',
      sync_cloud_ok: '✓ Skorun doğrulandı ve Canlı tabloya eklendi!',
      sync_wifi_ok: '✓ Skorun doğrulandı ve Canlı Wi-Fi tablosuna eklendi!',
      sync_local_ok: '✓ Skorun doğrulandı ve cihaz tablosuna kaydedildi.',
      sync_err: 'Anti-Cheat: {reason}',
      // Settings
      settings_title: 'Ayarlar',
      settings_sub_classic: 'Cubix Dual • Klasik',
      settings_sub_adv: 'Cubix Dual • Macera (Bölüm {n})',
      settings_sub_seeded: 'Arkadaşlar • {seed} (Bölüm {n})',
      settings_adv_level: 'Macera Bölümü',
      settings_lang: 'Dil / Language',
      settings_sound: 'Ses Efektleri',
      settings_haptics: 'Titreşim (Haptic)',
      settings_resume: 'Devam Et',
      settings_restart_classic: 'Yeni Oyun Başlat',
      settings_restart_adv: 'Bölümü Yeniden Başlat',
      settings_restart_seeded: 'Bölüm {n}\'i Tekrar Dene',
      settings_home: 'Ana Menüye Dön',
      default_player: 'Oyuncu',
      // Adventure level titles
      lvl_1: 'Başlangıç',
      lvl_2: 'İkiz Bloklar',
      lvl_3: 'Kristal Köprü',
      lvl_4: 'Dört Kale',
      lvl_5: 'Basamaklar',
      lvl_6: 'Kristal Kalp',
      lvl_7: 'İkiz Kapı',
      lvl_8: 'Çerçeve',
      lvl_9: 'Kelebek',
      lvl_10: 'Elmas Kasa',
      lvl_11: 'Surlar',
      lvl_12: 'Kraliyet Taçı',
      lvl_proc_score: 'Skor Mücadelesi',
      lvl_proc_gems: 'Kristal Avı',
      // Anti-cheat messages
      ac_bad_format: 'Geçersiz veri formatı.',
      ac_bad_seed: 'Geçersiz oda/seed kodu.',
      ac_bad_stats: 'Hatalı veya eksik skor istatistikleri.',
      ac_bad_proof: 'Bütünlük imzası uyuşmuyor (değiştirilmiş skor).',
      ac_bad_combo: 'İmkansız kombo sayısı tespit edildi.',
      ac_bad_lines: 'Hamle başına imkansız hat temizleme sayısı.',
      ac_bad_level: 'Hamle sayısıyla uyumsuz bölüm ilerlemesi.',
      ac_bad_speed: 'İnsan dışı hamle hızı tespit edildi.',
      ac_bad_score: 'Matematiksel sınırın üzerinde skor tespit edildi.',
      ac_no_code: 'Geçerli bir BB1 skor kodu bulunamadı.',
      ac_corrupt_code: 'Skor kodu bozuk veya eksik.',
      ac_wrong_room: 'Bu skor kodu farklı bir odaya ({seed}) ait.',
    },
    en: {
      tagline: '8×8 Strategy & Combo Puzzle',
      mode_classic: 'Classic',
      mode_classic_upper: 'CLASSIC',
      mode_classic_desc: 'Beat your high score on an open 8×8 board.',
      mode_adventure: 'Adventure',
      mode_adventure_upper: 'ADVENTURE',
      mode_adventure_desc: 'Collect gems and conquer pre-filled stages.',
      mode_friends: 'Friends',
      mode_friends_badge: '⚡ SEED RACE',
      mode_friends_desc: 'Enter the same seed code, play identical stages, climb the leaderboard.',
      level_badge: '★ LEVEL {n}',
      level_short: 'LEVEL {n}',
      level_label: 'Level {n}',
      block_style_title: 'BLOCK STYLE',
      block_style_short: 'Block Style',
      menu_btn: 'Menu',
      best_label: 'BEST',
      score_label: 'SCORE',
      total_label: 'TOTAL',
      total_score_label: 'TOTAL SCORE',
      cleared_label: 'LINES CLEARED',
      max_combo_label: 'MAX COMBO',
      saved_level_label: 'SAVED LEVEL',
      level_upper: 'LEVEL',
      // Styles
      style_crystal_label: 'Crystal',
      style_crystal_desc: 'Glossy 3D glass & candy',
      style_minimal_label: 'Keycap',
      style_minimal_desc: 'Modern matte 3D keycap',
      style_neon_label: 'Neon',
      style_neon_desc: 'Dark glass & glowing rim',
      style_wood_label: 'Wood',
      style_wood_desc: 'Warm natural craft wood',
      // Combo theme names
      combo_0: 'Classic',
      combo_1: 'Spark',
      combo_2: 'Wave',
      combo_3: 'Blaze',
      combo_4: 'Aurora',
      combo_5: 'Legend',
      combo_badge: 'COMBO x{n} • {theme}',
      // Popups
      pop_all_clear: 'ALL CLEAR!',
      pop_points: '+{n} PTS',
      pop_legendary: 'LEGENDARY!',
      pop_amazing: 'AMAZING!',
      pop_great: 'GREAT!',
      pop_combo: 'COMBO x{n}!',
      pop_new_best: 'NEW BEST!',
      pop_joker_unlocked: '🃏 JOKER EARNED!',
      pop_joker_reward: 'Rewarded Ad Bonus',
      pop_joker_rescue: '🃏 USE JOKER!',
      pop_joker_rescue_sub: 'Swap a block to keep going',
      // Joker (Rewarded Ad)
      joker_watch_ad: 'WATCH AD • +1 JOKER',
      joker_ad_loading: 'LOADING AD...',
      joker_ad_title: 'Rewarded Ad • +1 Joker',
      joker_ad_preview_msg: 'Once AdMob is enabled, watching a short rewarded ad here will grant +1 Joker. You are currently in local preview mode — grant +1 Test Joker to preview the swap sheet?',
      joker_ad_preview_ok: 'Get Test Joker (+1)',
      joker_ad_failed: 'Ad is not ready right now, please try again shortly.',
      joker_ready: 'JOKER • SWAP BLOCK',
      joker_rescue_btn: 'USE JOKER (RESCUE!)',
      joker_modal_title: '🃏 Swap Block',
      joker_modal_sub: 'Pick a tray block, then pick its replacement',
      joker_step1: '1. BLOCK TO REPLACE (FROM TRAY)',
      joker_step2: '2. NEW BLOCK CHOICES (3 OPTIONS)',
      joker_cancel: 'Cancel (Keep Joker)',
      joker_slot: 'Block {n}',
      joker_empty: 'Empty',
      joker_opt: 'Choice {n}',
      // Friends & Leaderboard
      friends_title: 'Race With Friends',
      friends_sub: 'Same seed code = Identical stages & pieces',
      player_name_label: 'YOUR NAME',
      player_name_ph: 'e.g. {name}',
      seed_code_label: 'ROOM / SEED CODE',
      btn_new_seed: 'New',
      btn_share_seed: 'Share',
      btn_play_seed: 'Play This Seed',
      btn_resume_seed: 'Resume (Level {lvl} • {score} pts)',
      lb_title: 'LEADERBOARD',
      lb_status_cloud: '● Live',
      lb_status_wifi: '● Live Wi-Fi',
      lb_status_local: '○ Local',
      lb_empty: 'No scores for this seed yet. Be the first!',
      lb_leader_you: '👑 Room Leader: You',
      lb_leader_name: '👑 Room Leader: {name}',
      lb_reset_btn: 'Reset Room',
      lb_reset_confirm: 'Sure? Tap again',
      lb_meta: 'Level {lvl} • Combo x{combo} • {sec}s',
      lb_verified_title: 'Anti-Cheat Verified',
      lb_hide_title: 'Hide / report player',
      lb_hide_btn: 'Hide',
      lb_hide_confirm: 'Hide?',
      lb_kick_btn: 'Kick',
      lb_kick_title: 'Kick player from room (Leader only)',
      lb_hidden_msg: '{name} hidden from leaderboard.',
      lb_unhide_btn: 'Show {n} hidden player(s)',
      lb_kicked_ok: '{name} was kicked from the room.',
      lb_kicked_self_notice: 'You were removed from this room by the Room Leader.',
      tab_active_room: 'Room & Ranks',
      tab_my_rooms: 'My Rooms',
      rooms_hint: 'Join multiple rooms and switch seamlessly while keeping your saved level in each room.',
      rooms_empty: 'No joined rooms yet. Create a room or enter a friend\'s seed code!',
      rooms_create_new: '+ Create New Room',
      rooms_open_btn: 'Open',
      rooms_leave_btn: 'Leave',
      rooms_leader_tag: '👑 Leader',
      rooms_saved_meta: 'Level {lvl} • {score} pts',
      rooms_fresh_meta: 'Not played yet',
      rooms_players_meta: '{n} players',
      global_lb_btn: 'Ranks',
      global_lb_title: '🏆 Global Ranks',
      global_lb_sub: 'Top players across Classic and Adventure modes',
      global_classic_heading: 'CLASSIC TOP PLAYERS',
      global_adventure_heading: 'ADVENTURE TOP PLAYERS',
      global_sync_btn: 'Save Name',
      global_empty: 'No global scores yet. Be the first!',
      global_sync_ok: 'Your score is synced automatically!',
      global_sync_none: 'Play at least 1 move in this mode first.',
      global_classic_meta: '{lines} lines • Combo x{combo}',
      global_adv_meta: 'Level {lvl} • Combo x{combo}',
      ad_badge: 'AD',
      ad_banner_label: 'Banner Ad Space • 320×50',
      confirm_cancel: 'Cancel',
      confirm_ok: 'Confirm',
      confirm_hide_title: 'Hide Player',
      confirm_hide_msg: 'Hide "{name}" from your leaderboard view? You can restore hidden players anytime from the bottom button.',
      confirm_hide_ok: 'Yes, Hide',
      confirm_kick_title: 'Kick Player from Room',
      confirm_kick_msg: 'Kick "{name}" from room {seed}? Their score will be removed for everyone and blocked from submitting in this round.',
      confirm_kick_ok: 'Kick Player',
      confirm_reset_title: 'Reset Room',
      confirm_reset_msg: 'All scores in room {seed} will be cleared and everyone will restart from Level 1. Continue?',
      confirm_reset_ok: 'Reset Room',
      confirm_leave_title: 'Leave Room',
      confirm_leave_msg: 'Remove room {seed} from your My Rooms list?',
      confirm_leave_ok: 'Leave Room',
      import_ph: 'Paste a friend\'s BB1-... score code',
      btn_import: 'Add',
      fb_new_seed: 'New room created (You are the Leader): {code}',
      fb_seed_short: 'Enter a seed code with at least 3 characters.',
      fb_invite_shared: 'Invite shared!',
      fb_invite_copied: 'Invite copied! Send it to your friends.',
      fb_room_code: 'Room Code: {code}',
      fb_import_empty: 'Paste a score code first.',
      fb_import_rejected: 'Rejected: {reason}',
      fb_import_ok: '{name} ({score} pts) verified and added!',
      fb_room_reset_done: 'Room reset by Leader! Everyone starts at Level 1.',
      fb_room_reset_remote: 'The Room Leader reset this room — starting from Level 1.',
      fb_reset_denied: 'Only the Room Leader can reset this room.',
      share_invite_title: 'Cubix Dual Room Invite',
      share_invite_web: 'Cubix Dual Friends Room ({code}): {url}',
      share_invite_native: 'Cubix Dual Seed Code: {code} — Enter this code in Friends mode to race!',
      share_score_title: 'My Cubix Dual Score',
      share_score_body: 'Cubix Dual ({seed} • Level {lvl} • {score} pts)\nScore Code: {code}',
      share_score_done: 'Verified score shared!',
      share_score_copied: 'Verified score code copied! Share it with friends.',
      share_score_fallback: 'Score Code: {code}',
      // Level Complete
      lc_title: 'Level {n} Cleared!',
      lc_sub_seeded: 'Room {seed} • Score synced to leaderboard!',
      lc_sub_adv: '{title} completed.',
      lc_next_btn: 'Level {n} →',
      lc_view_lb: 'View Leaderboard',
      lc_replay: 'Replay Level',
      // Game Over
      go_new_best: '★ NEW BEST ★',
      go_title_classic: 'Game Over!',
      go_sub_classic: 'No space left on the board.',
      go_title_adv: 'Stage Failed',
      go_sub_adv: 'No space left on Level {n}.',
      go_title_seeded: 'Level {n} Failed',
      go_sub_seeded: 'Room {seed} • Progress saved! Retry from Level {n}.',
      go_play_again: 'Play Again',
      go_retry_adv: 'Retry Level',
      go_retry_seeded: 'Retry Level {n}',
      go_copy_score: 'Copy Score Code (Share)',
      go_view_lb: 'View Leaderboard',
      go_home: 'Back to Menu',
      sync_cloud_ok: '✓ Verified & synced to Live leaderboard!',
      sync_wifi_ok: '✓ Verified & synced to Live Wi-Fi leaderboard!',
      sync_local_ok: '✓ Verified & saved to device leaderboard.',
      sync_err: 'Anti-Cheat: {reason}',
      // Settings
      settings_title: 'Settings',
      settings_sub_classic: 'Cubix Dual • Classic',
      settings_sub_adv: 'Cubix Dual • Adventure (Level {n})',
      settings_sub_seeded: 'Friends • {seed} (Level {n})',
      settings_adv_level: 'Adventure Level',
      settings_lang: 'Language / Dil',
      settings_sound: 'Sound Effects',
      settings_haptics: 'Haptics',
      settings_resume: 'Resume',
      settings_restart_classic: 'Start New Game',
      settings_restart_adv: 'Restart Level',
      settings_restart_seeded: 'Retry Level {n}',
      settings_home: 'Back to Menu',
      default_player: 'Player',
      // Adventure level titles
      lvl_1: 'First Steps',
      lvl_2: 'Twin Blocks',
      lvl_3: 'Crystal Bridge',
      lvl_4: 'Four Keeps',
      lvl_5: 'Stairway',
      lvl_6: 'Crystal Heart',
      lvl_7: 'Twin Gates',
      lvl_8: 'Solid Frame',
      lvl_9: 'Butterfly',
      lvl_10: 'Diamond Vault',
      lvl_11: 'Bastions',
      lvl_12: 'Royal Crown',
      lvl_proc_score: 'Score Rush',
      lvl_proc_gems: 'Gem Hunt',
      // Anti-cheat messages
      ac_bad_format: 'Invalid data format.',
      ac_bad_seed: 'Invalid room/seed code.',
      ac_bad_stats: 'Missing or invalid score statistics.',
      ac_bad_proof: 'Integrity signature mismatch (tampered score).',
      ac_bad_combo: 'Impossible combo count detected.',
      ac_bad_lines: 'Impossible line clears per move.',
      ac_bad_level: 'Level progress does not match move count.',
      ac_bad_speed: 'Inhuman move speed detected.',
      ac_bad_score: 'Score exceeds mathematical maximum.',
      ac_no_code: 'No valid BB1 score code found.',
      ac_corrupt_code: 'Score code is corrupted or incomplete.',
      ac_wrong_room: 'This score code belongs to another room ({seed}).',
    },
  };

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LANG);
      if (saved === 'tr' || saved === 'en') return saved;
    } catch (e) {}
    try {
      const nav = (navigator.language || navigator.userLanguage || 'tr').toLowerCase();
      return nav.indexOf('tr') === 0 ? 'tr' : 'en';
    } catch (e) {
      return 'tr';
    }
  }

  let currentLang = detectInitialLang();

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    const next = lang === 'en' ? 'en' : 'tr';
    currentLang = next;
    try {
      localStorage.setItem(STORAGE_KEY_LANG, next);
    } catch (e) {}
    if (document && document.documentElement) {
      document.documentElement.lang = next;
    }
    applyDomTranslations();
    return next;
  }

  function t(key, vars) {
    const table = DICT[currentLang] || DICT.tr;
    let str = table[key] !== undefined ? table[key] : DICT.tr[key] !== undefined ? DICT.tr[key] : key;
    if (vars) {
      const keys = Object.keys(vars);
      for (let i = 0; i < keys.length; i++) {
        str = str.split('{' + keys[i] + '}').join(String(vars[keys[i]]));
      }
    }
    return str;
  }

  function formatNumber(n) {
    const locale = currentLang === 'en' ? 'en-US' : 'tr-TR';
    return Number(n || 0).toLocaleString(locale);
  }

  // 150 unique, family-friendly rotating sample player names
  const SAMPLE_PLAYER_NAMES = [
    'Ada', 'Akın', 'Alara', 'Alper', 'Alptekin', 'Alya', 'Anıl', 'Aras', 'Arda', 'Arif',
    'Arman', 'Asel', 'Aslı', 'Asya', 'Ata', 'Atakan', 'Atlas', 'Aybüke', 'Ayda', 'Aylin',
    'Azra', 'Bahar', 'Baran', 'Barış', 'Batu', 'Batuhan', 'Begüm', 'Beren', 'Berk', 'Berkay',
    'Berke', 'Berrak', 'Beste', 'Betül', 'Beyza', 'Bilge', 'Bora', 'Burak', 'Burcu', 'Buse',
    'Can', 'Caner', 'Cansu', 'Cem', 'Cemre', 'Ceren', 'Ceyda', 'Ceylin', 'Cihan', 'Çağan',
    'Çağla', 'Çağlar', 'Damla', 'Defne', 'Demir', 'Deniz', 'Derin', 'Derya', 'Dila', 'Dilara',
    'Doğa', 'Doğan', 'Doruk', 'Duru', 'Ebru', 'Ece', 'Ecrin', 'Eda', 'Efe', 'Ege',
    'Egemen', 'Ekin', 'Ela', 'Elif', 'Elvin', 'Emir', 'Emirhan', 'Emre', 'Enes', 'Engin',
    'Eray', 'Eren', 'Erhan', 'Erkan', 'Esila', 'Esma', 'Esra', 'Eylül', 'Ezgi', 'Faruk',
    'Furkan', 'Gamze', 'Gizem', 'Gökçe', 'Gökhan', 'Göktuğ', 'Görkem', 'Gül', 'Güney', 'Hakan',
    'Hande', 'Harun', 'Hazal', 'Helin', 'Hira', 'Ilgın', 'Irmak', 'Işık', 'İdil', 'İlker',
    'İpek', 'İrem', 'Kaan', 'Kadir', 'Kayra', 'Kerem', 'Kıvanç', 'Koray', 'Kuzey', 'Lara',
    'Lina', 'Melih', 'Melis', 'Melisa', 'Mert', 'Mete', 'Mina', 'Mira', 'Miraç', 'Miray',
    'Murat', 'Nehir', 'Nisa', 'Nil', 'Oğuz', 'Okan', 'Onur', 'Orkun', 'Ozan', 'Ömer',
    'Öykü', 'Pelin', 'Poyraz', 'Rüzgar', 'Sarp', 'Selin', 'Sena', 'Sinan', 'Tuna', 'Zeynep',
  ];

  let lastSampleName = '';

  function pickRandomSampleName(excludeName) {
    const avoid = excludeName || lastSampleName;
    let picked = SAMPLE_PLAYER_NAMES[Math.floor(Math.random() * SAMPLE_PLAYER_NAMES.length)];
    if (SAMPLE_PLAYER_NAMES.length > 1 && picked === avoid) {
      const idx = (SAMPLE_PLAYER_NAMES.indexOf(picked) + 1 + Math.floor(Math.random() * (SAMPLE_PLAYER_NAMES.length - 1))) % SAMPLE_PLAYER_NAMES.length;
      picked = SAMPLE_PLAYER_NAMES[idx];
    }
    lastSampleName = picked;
    return picked;
  }

  function getPlayerNamePlaceholder() {
    return t('player_name_ph', { name: pickRandomSampleName() });
  }

  function applyDomTranslations() {
    if (typeof document === 'undefined') return;
    const nodes = document.querySelectorAll('[data-i18n]');
    for (let i = 0; i < nodes.length; i++) {
      const key = nodes[i].getAttribute('data-i18n');
      if (key) nodes[i].textContent = t(key);
    }
    const phNodes = document.querySelectorAll('[data-i18n-ph]');
    for (let j = 0; j < phNodes.length; j++) {
      const key = phNodes[j].getAttribute('data-i18n-ph');
      if (!key) continue;
      const text = key === 'player_name_ph' ? getPlayerNamePlaceholder() : t(key);
      phNodes[j].setAttribute('placeholder', text);
    }
  }

  BlockBlast.i18n = {
    t: t,
    getLang: getLang,
    setLang: setLang,
    formatNumber: formatNumber,
    applyDomTranslations: applyDomTranslations,
    pickRandomSampleName: pickRandomSampleName,
    getPlayerNamePlaceholder: getPlayerNamePlaceholder,
    SAMPLE_PLAYER_NAMES: SAMPLE_PLAYER_NAMES,
    DICT: DICT,
  };
})(window);
