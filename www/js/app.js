(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  function App() {
    this.screenHome = document.getElementById('screen-home');
    this.screenGame = document.getElementById('screen-game');
    this.currentScreen = 'home';

    // Home Menu elements
    this.btnHomeLangTr = document.getElementById('btn-home-lang-tr');
    this.btnHomeLangEn = document.getElementById('btn-home-lang-en');
    this.homeLogoCanvas = document.getElementById('home-logo-canvas');
    this.btnPlayClassic = document.getElementById('btn-play-classic');
    this.btnPlayAdventure = document.getElementById('btn-play-adventure');
    this.btnPlayFriends = document.getElementById('btn-play-friends');
    this.homeClassicBest = document.getElementById('home-classic-best');
    this.homeAdventureLevel = document.getElementById('home-adventure-level');
    this.homeFriendsSeed = document.getElementById('home-friends-seed');
    this.homeStyleDesc = document.getElementById('home-style-desc');
    this.homeStyleGrid = document.getElementById('home-style-grid');

    // Gameplay stage & top bar
    this.canvas = document.getElementById('game-canvas');
    this.stageEl = document.getElementById('stage');
    this.btnHome = document.getElementById('btn-home');
    this.gameModeChip = document.getElementById('game-mode-chip');
    this.btnLeaderboard = document.getElementById('btn-leaderboard');
    this.soundBtn = document.getElementById('btn-sound');
    this.menuBtn = document.getElementById('btn-menu');

    // HUD elements
    this.hudBestBox = document.getElementById('hud-best-box');
    this.hudLevelBox = document.getElementById('hud-level-box');
    this.hudLevelIcon = document.getElementById('hud-level-icon');
    this.hudAdvScore = document.getElementById('hud-adv-score');
    this.advScoreLabel = document.getElementById('adv-score-label');
    this.hudRightSpacer = document.getElementById('hud-right-spacer');
    this.classicScoreWrap = document.getElementById('classic-score-wrap');
    this.adventureGoalWrap = document.getElementById('adventure-goal-wrap');

    this.scoreEl = document.getElementById('score-value');
    this.advScoreEl = document.getElementById('adv-score-value');
    this.bestEl = document.getElementById('best-value');
    this.levelNumLabel = document.getElementById('level-num-label');
    this.levelTitleVal = document.getElementById('level-title-val');
    this.goalIconEl = document.getElementById('goal-icon');
    this.goalTextEl = document.getElementById('goal-text');
    this.goalBarFillEl = document.getElementById('goal-bar-fill');

    this.comboPillEl = document.getElementById('combo-pill');
    this.comboTextEl = document.getElementById('combo-text');
    this.comboDotsEl = document.getElementById('combo-dots');

    // Combo x4 Joker elements
    this.btnJoker = document.getElementById('btn-joker');
    this.jokerBtnLabel = document.getElementById('joker-btn-label');
    this.jokerCountBadge = document.getElementById('joker-count-badge');
    this.jokerModal = document.getElementById('modal-joker');
    this.btnJokerPeek = document.getElementById('btn-joker-peek');
    this.btnJokerClose = document.getElementById('btn-joker-close');
    this.btnJokerCancel = document.getElementById('btn-joker-cancel');
    this.jokerTrayGrid = document.getElementById('joker-tray-grid');
    this.jokerOptionsGrid = document.getElementById('joker-options-grid');
    this.selectedJokerTraySlot = -1;

    // Friends / Seed Lobby & Leaderboard modal
    this.friendsModal = document.getElementById('modal-friends');
    this.btnFriendsClose = document.getElementById('btn-friends-close');
    this.inputPlayerName = document.getElementById('input-player-name');
    this.inputSeedCode = document.getElementById('input-seed-code');
    this.btnGenSeed = document.getElementById('btn-gen-seed');
    this.btnCopySeed = document.getElementById('btn-copy-seed');
    this.btnStartSeeded = document.getElementById('btn-start-seeded');
    this.lbStatusPill = document.getElementById('lb-status-pill');
    this.btnLbRefresh = document.getElementById('btn-lb-refresh');
    this.lbList = document.getElementById('lb-list');
    this.lbLeaderLabel = document.getElementById('lb-leader-label');
    this.btnResetRoom = document.getElementById('btn-reset-room');
    this.inputShareCode = document.getElementById('input-share-code');
    this.btnImportCode = document.getElementById('btn-import-code');
    this.friendsFeedback = document.getElementById('friends-feedback');

    // Level Complete modal
    this.levelCompleteModal = document.getElementById('modal-level-complete');
    this.lcTitleEl = document.getElementById('lc-title');
    this.lcSubtitleEl = document.getElementById('lc-subtitle');
    this.lcScoreLabel = document.getElementById('lc-score-label');
    this.lcScoreEl = document.getElementById('lc-score');
    this.lcComboEl = document.getElementById('lc-combo');
    this.btnNextLevel = document.getElementById('btn-next-level');
    this.btnReplayLevel = document.getElementById('btn-replay-level');

    // Game Over modal
    this.gameOverModal = document.getElementById('modal-gameover');
    this.goTitleEl = document.getElementById('go-title');
    this.goSubtitleEl = document.getElementById('go-subtitle');
    this.goSyncNote = document.getElementById('go-sync-note');
    this.goSecondLabelEl = document.getElementById('go-second-label');
    this.goScoreEl = document.getElementById('go-score');
    this.goBestEl = document.getElementById('go-best');
    this.goLinesEl = document.getElementById('go-lines');
    this.goComboEl = document.getElementById('go-combo');
    this.goNewBestBadge = document.getElementById('go-new-best');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnGoShare = document.getElementById('btn-go-share');
    this.btnGoLeaderboard = document.getElementById('btn-go-leaderboard');
    this.btnGoHome = document.getElementById('btn-go-home');

    // Settings modal
    this.menuModal = document.getElementById('modal-menu');
    this.menuSubtitleEl = document.getElementById('menu-subtitle');
    this.menuLevelPicker = document.getElementById('menu-level-picker');
    this.btnLvlPrev = document.getElementById('btn-lvl-prev');
    this.btnLvlNext = document.getElementById('btn-lvl-next');
    this.lblLvlSelect = document.getElementById('lbl-lvl-select');
    this.menuStylePills = document.getElementById('menu-style-pills');
    this.btnMenuLangTr = document.getElementById('btn-menu-lang-tr');
    this.btnMenuLangEn = document.getElementById('btn-menu-lang-en');
    this.toggleSound = document.getElementById('toggle-sound');
    this.toggleHaptics = document.getElementById('toggle-haptics');
    this.btnRestart = document.getElementById('btn-restart');
    this.btnResume = document.getElementById('btn-resume');
    this.btnMenuHome = document.getElementById('btn-menu-home');

    // Core systems
    this.engine = new BlockBlast.GameEngine();
    this.leaderboard = new BlockBlast.LeaderboardService();
    if (typeof BlockBlast.createFirebaseProvider === 'function') {
      this.leaderboard.setCloudProvider(BlockBlast.createFirebaseProvider());
    }
    this.sound = new BlockBlast.SoundManager();
    this.sprites = new BlockBlast.SpriteCache();
    this.particles = new BlockBlast.ParticleSystem();
    this.renderer = new BlockBlast.GameRenderer(this.canvas, this.engine, this.particles, this.sprites);

    this.displayedScore = 0;
    this.lastTime = 0;
    this.modalTimer = null;
    this.rafId = null;
    this.lastSeededSubmission = null;
    this.seedInputDebounce = null;
    this.lbPollInterval = null;
    this.namePhInterval = null;
    this.lastFetchedRoom = { seed: '', leader: '', resetEpoch: 1, entries: [], fetchedFromRemote: false };
    this.resetConfirmArmed = false;
    this.resetConfirmTimer = null;

    this.drag = {
      active: false,
      pointerId: null,
      pointerType: 'mouse',
      trayIndex: -1,
      piece: null,
      grabStartX: 0,
      grabStartY: 0,
      pointerX: 0,
      pointerY: 0,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      scale: 0.74,
      liftY: 0,
      startTime: 0,
      snap: null,
      lastValidSnap: null,
      lastValidSnapTime: 0,
      potentialClears: null,
    };

    this._init();
  }

  App.prototype._t = function (key, vars) {
    return BlockBlast.i18n.t(key, vars);
  };

  App.prototype._fmtNum = function (n) {
    return BlockBlast.i18n.formatNumber(n);
  };

  App.prototype._setLanguage = function (lang) {
    BlockBlast.i18n.setLang(lang);
    this._syncLangButtons();
    this._buildStylePickers();
    this._syncHomeUI();
    this._syncModeUI();
    this._syncHUD(true);
    this._syncSettingsUI();
    if (!this.friendsModal.classList.contains('hidden')) {
      this._renderLeaderboardList(this.lastFetchedRoom.entries || [], this.leaderboard.onlineMode || 'local');
      this._syncLeaderBar(this.inputSeedCode.value, this.lastFetchedRoom);
      this._syncStartSeededButton(this.inputSeedCode.value, this.lastFetchedRoom.resetEpoch);
    }
  };

  App.prototype._syncLangButtons = function () {
    const lang = BlockBlast.i18n.getLang();
    this.btnHomeLangTr.classList.toggle('active', lang === 'tr');
    this.btnHomeLangEn.classList.toggle('active', lang === 'en');
    this.btnMenuLangTr.classList.toggle('active', lang === 'tr');
    this.btnMenuLangEn.classList.toggle('active', lang === 'en');
  };

  App.prototype._init = function () {
    BlockBlast.i18n.setLang(BlockBlast.i18n.getLang());
    this.sound.setBlockStyle(this.sprites.style);
    this._initNativeCapacitor();
    this._syncLangButtons();
    this._buildStylePickers();
    this._renderHomeLogo();
    this._syncHomeUI();
    this._syncSettingsUI();
    this._bindEvents();
    this._registerServiceWorker();
    this._showHome(false);

    // Check URL invite parameter (?seed=ABCD-1234) and open Friends modal automatically!
    const params = new URLSearchParams(location.search || '');
    const urlSeed = BlockBlast.AntiCheat.normalizeSeedCode(params.get('seed') || '');
    if (urlSeed && urlSeed.length >= 3) {
      this.leaderboard.setLastSeed(urlSeed);
      this._openFriendsModal(urlSeed);
    }
  };

  App.prototype._initNativeCapacitor = function () {
    try {
      const cap = global.Capacitor;
      if (!cap || !cap.Plugins) return;
      if (cap.Plugins.StatusBar && typeof cap.Plugins.StatusBar.setStyle === 'function') {
        cap.Plugins.StatusBar.setStyle({ style: 'DARK' });
      }
      if (cap.Plugins.SplashScreen && typeof cap.Plugins.SplashScreen.hide === 'function') {
        setTimeout(function () {
          cap.Plugins.SplashScreen.hide();
        }, 120);
      }
    } catch (e) {}
  };

  App.prototype._registerServiceWorker = function () {
    // Skip Service Worker inside Capacitor native iOS/Android WebView (assets are bundled locally)
    if (global.Capacitor && typeof global.Capacitor.isNativePlatform === 'function' && global.Capacitor.isNativePlatform()) {
      return;
    }
    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  };

  App.prototype._buildStylePickers = function () {
    const self = this;
    this.homeStyleGrid.innerHTML = '';
    this.menuStylePills.innerHTML = '';

    BlockBlast.BLOCK_STYLES.forEach(function (st) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'style-option';
      btn.dataset.styleId = st.id;
      const cv = document.createElement('canvas');
      const label = document.createElement('span');
      label.textContent = self._t('style_' + st.id + '_label');
      btn.appendChild(cv);
      btn.appendChild(label);
      self.sprites.renderStylePreview(cv, st.id);
      btn.addEventListener('click', function () {
        self._selectBlockStyle(st.id);
      });
      self.homeStyleGrid.appendChild(btn);

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'menu-style-pill';
      pill.dataset.styleId = st.id;
      pill.textContent = self._t('style_' + st.id + '_label');
      pill.addEventListener('click', function () {
        self._selectBlockStyle(st.id);
      });
      self.menuStylePills.appendChild(pill);
    });

    this._syncStylePickerUI();
  };

  App.prototype._selectBlockStyle = function (styleId) {
    this.sprites.setStyle(styleId);
    this.sound.setBlockStyle(styleId);
    this.sound.unlock();
    this.sound.playPlace(1, 3);
    this._syncStylePickerUI();
    this._renderHomeLogo();
    if (this.currentScreen === 'game') {
      this._requestRender();
    }
  };

  App.prototype._syncStylePickerUI = function () {
    const activeId = this.sprites.style;
    const activeInfo = BlockBlast.BLOCK_STYLES.find(function (s) {
      return s.id === activeId;
    });
    if (activeInfo) this.homeStyleDesc.textContent = this._t('style_' + activeInfo.id + '_desc');

    const cards = this.homeStyleGrid.children;
    for (let i = 0; i < cards.length; i++) {
      cards[i].classList.toggle('active', cards[i].dataset.styleId === activeId);
    }
    const pills = this.menuStylePills.children;
    for (let i = 0; i < pills.length; i++) {
      pills[i].classList.toggle('active', pills[i].dataset.styleId === activeId);
    }
  };

  App.prototype._renderHomeLogo = function () {
    const canvas = this.homeLogoCanvas;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 88;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    this.sprites.setDpr(dpr);
    const cell = 27;
    const ox = 3;
    const oy = 3;
    const logoBlocks = [
      { r: 0, c: 0, color: 'red' },
      { r: 0, c: 1, color: 'orange' },
      { r: 1, c: 0, color: 'yellow' },
      { r: 1, c: 1, color: 'green' },
      { r: 1, c: 2, color: 'cyan' },
      { r: 2, c: 1, color: 'purple' },
      { r: 2, c: 2, color: 'blue' },
    ];
    for (let i = 0; i < logoBlocks.length; i++) {
      const b = logoBlocks[i];
      const sprite = this.sprites.getBlockSprite(cell, b.color, 1, null, false);
      ctx.drawImage(sprite, ox + b.c * cell, oy + b.r * cell, cell, cell);
    }
  };

  App.prototype._syncHomeUI = function () {
    this.homeClassicBest.textContent = this._fmtNum(this.engine.bestScore);
    this.homeAdventureLevel.textContent = this._t('level_badge', { n: this.engine.highestAdventureLevel });
    const lastSeed = this.leaderboard.getLastSeed();
    this.homeFriendsSeed.textContent = lastSeed ? '⚡ ' + lastSeed : this._t('mode_friends_badge');
  };

  App.prototype._showHome = function (saveActiveGame) {
    if (saveActiveGame && this.currentScreen === 'game' && !this.engine.gameOver) {
      this.engine.saveState();
      if (this.engine.mode === 'seeded' && this.engine.runTracker && this.engine.runTracker.movesCount > 0) {
        this._submitCurrentSeededProgress();
      }
    }
    if (this.modalTimer) {
      clearTimeout(this.modalTimer);
      this.modalTimer = null;
    }
    this._stopLoop();
    this._resetDrag();
    this._closeModalInstant(this.menuModal);
    this._closeModalInstant(this.gameOverModal);
    this._closeModalInstant(this.levelCompleteModal);
    this._closeModalInstant(this.jokerModal);

    this.currentScreen = 'home';
    document.body.setAttribute('data-combo-tier', '0');
    this.screenGame.classList.add('hidden');
    this.screenHome.classList.remove('hidden');
    this._syncHomeUI();
    this._renderHomeLogo();
  };

  App.prototype._enterGameMode = function (mode, seedCode, serverResetEpoch, epochConfirmed) {
    this.sound.unlock();
    this.sound.playPickup(0);

    if (mode === 'seeded') {
      const norm = BlockBlast.AntiCheat.normalizeSeedCode(seedCode) || BlockBlast.AntiCheat.generateSeedCode();
      this.leaderboard.setLastSeed(norm);
      const localRoom = this.leaderboard.getLocalRoom(norm);
      const epoch = Math.max(serverResetEpoch || 1, localRoom.resetEpoch || 1);
      const restored = this.engine.loadStateForMode('seeded', norm, epoch, !!epochConfirmed);
      if (!restored) {
        this.engine.startSeededRun(norm, epoch, !!epochConfirmed);
      }
      this.displayedScore = this.engine.seededTotalScore;
    } else {
      const restored = this.engine.loadStateForMode(mode);
      if (!restored) {
        if (mode === 'adventure') {
          this.engine.startAdventureLevel(this.engine.highestAdventureLevel);
        } else {
          this.engine.startClassic();
        }
      }
      this.displayedScore = this.engine.score;
    }

    this.currentScreen = 'game';
    this.particles.clear();
    this._resetDrag();
    this.lastSeededSubmission = null;

    this.screenHome.classList.add('hidden');
    this.screenGame.classList.remove('hidden');

    this._syncModeUI();
    this._syncHUD(true);
    this._syncSettingsUI();
    this._handleResize();
    this._requestRender();
  };

  /* ==================== FRIENDS MODAL & LEADERBOARD ==================== */

  App.prototype._openFriendsModal = function (prefillSeed) {
    const self = this;
    const savedName = this.leaderboard.getPlayerName();
    this.inputPlayerName.value = savedName || '';
    const seed =
      BlockBlast.AntiCheat.normalizeSeedCode(prefillSeed) ||
      (this.engine.mode === 'seeded' && this.engine.seedCode) ||
      this.leaderboard.getLastSeed() ||
      BlockBlast.AntiCheat.generateSeedCode();
    this.inputSeedCode.value = seed;
    this.inputShareCode.value = '';
    this._setFriendsFeedback('', false);
    this._syncStartSeededButton(seed);
    this._openModal(this.friendsModal);

    // Immediately fetch live scores for the current seed so user doesn't wait on submit round-trips!
    this._refreshLeaderboard(seed);

    // If currently in an active seeded run with moves made, also push latest score and refresh live input seed!
    if (
      this.currentScreen === 'game' &&
      this.engine.mode === 'seeded' &&
      this.engine.runTracker &&
      this.engine.runTracker.movesCount > 0
    ) {
      this._submitCurrentSeededProgress().then(function () {
        if (!self.friendsModal.classList.contains('hidden')) {
          self._refreshLeaderboard(self.inputSeedCode.value);
        }
      });
    }

    // Live auto-refresh every 4 seconds while modal is open so Wi-Fi friends update automatically!
    this._stopLeaderboardPolling();
    this._rotatePlayerNamePlaceholder();
    this.namePhInterval = setInterval(function () {
      if (!self.friendsModal.classList.contains('hidden') && !self.inputPlayerName.value) {
        self._rotatePlayerNamePlaceholder();
      }
    }, 2400);
    this.lbPollInterval = setInterval(function () {
      if (!self.friendsModal.classList.contains('hidden')) {
        self._refreshLeaderboard(self.inputSeedCode.value);
      }
    }, 4000);
  };

  App.prototype._rotatePlayerNamePlaceholder = function () {
    if (BlockBlast.i18n && typeof BlockBlast.i18n.getPlayerNamePlaceholder === 'function') {
      this.inputPlayerName.setAttribute('placeholder', BlockBlast.i18n.getPlayerNamePlaceholder());
    }
  };

  App.prototype._stopLeaderboardPolling = function () {
    if (this.lbPollInterval) {
      clearInterval(this.lbPollInterval);
      this.lbPollInterval = null;
    }
    if (this.namePhInterval) {
      clearInterval(this.namePhInterval);
      this.namePhInterval = null;
    }
  };

  App.prototype._setFriendsFeedback = function (msg, isError) {
    if (!msg) {
      this.friendsFeedback.classList.add('hidden');
      this.friendsFeedback.textContent = '';
      return;
    }
    this.friendsFeedback.textContent = msg;
    this.friendsFeedback.classList.toggle('error', !!isError);
    this.friendsFeedback.classList.remove('hidden');
  };

  App.prototype._syncStartSeededButton = function (seed, currentEpoch) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed || this.inputSeedCode.value);
    const epoch = currentEpoch || (this.leaderboard.getLocalRoom(norm).resetEpoch || 1);
    const saved = this.engine.getSavedSeedSummary(norm, epoch);
    if (saved && (saved.moves > 0 || saved.level > 1 || saved.score > 0)) {
      this.btnStartSeeded.textContent = this._t('btn_resume_seed', {
        lvl: saved.level,
        score: this._fmtNum(saved.score),
      });
    } else {
      this.btnStartSeeded.textContent = this._t('btn_play_seed');
    }
  };

  App.prototype._disarmResetButton = function () {
    this.resetConfirmArmed = false;
    if (this.resetConfirmTimer) {
      clearTimeout(this.resetConfirmTimer);
      this.resetConfirmTimer = null;
    }
    this.btnResetRoom.classList.remove('confirming');
    this.btnResetRoom.textContent = this._t('lb_reset_btn');
  };

  App.prototype._syncLeaderBar = function (seed, room) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed || this.inputSeedCode.value);
    const r = room || this.lastFetchedRoom || { leader: '', resetEpoch: 1, entries: [] };
    const topName = r.entries && r.entries.length > 0 ? r.entries[0].playerName : '';
    const displayLeader = topName || r.leader || '';
    this.lbLeaderLabel.textContent = displayLeader
      ? this._t('lb_leader_name', { name: displayLeader })
      : this._t('lb_leader_you');

    const currentName = this.inputPlayerName.value || this.leaderboard.getPlayerName() || '';
    const canReset = norm.length >= 3 && this.leaderboard.canPlayerResetRoom(norm, currentName, r);
    this.btnResetRoom.classList.toggle('hidden', !canReset);
    if (!canReset) this._disarmResetButton();
  };

  App.prototype._refreshLeaderboard = function (seed) {
    const self = this;
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed || this.inputSeedCode.value);
    if (!norm) {
      this.lastFetchedRoom = { seed: '', leader: '', resetEpoch: 1, entries: [], fetchedFromRemote: false };
      this._renderLeaderboardList([], 'local');
      this._syncLeaderBar('', this.lastFetchedRoom);
      return;
    }
    this.leaderboard.fetchBoard(norm).then(function (res) {
      // Ignore stale responses if the user already typed a different seed code!
      const currentInputNorm = BlockBlast.AntiCheat.normalizeSeedCode(self.inputSeedCode.value);
      const isCloudOrWifi = res.source === 'cloud' || res.source === 'wifi';
      const room = {
        seed: norm,
        leader: res.leader || '',
        resetEpoch: res.resetEpoch || 1,
        entries: res.entries || [],
        fetchedFromRemote: isCloudOrWifi,
      };
      if (!currentInputNorm || currentInputNorm === norm) {
        self.lastFetchedRoom = room;
        self._renderLeaderboardList(room.entries, res.source || 'local');
        self._syncLeaderBar(norm, room);
      }

      const saved = self.engine.getSavedSeedSummary(norm, 0);
      if (saved && isCloudOrWifi) {
        if ((saved.resetEpoch || 1) < room.resetEpoch) {
          if (saved.epochConfirmed) {
            // Room leader genuinely reset this room AFTER the player synced to the prior epoch!
            self.engine.clearSavedState('seeded', norm);
            self._setFriendsFeedback(self._t('fb_room_reset_remote'), false);
            if (self.currentScreen === 'game' && self.engine.mode === 'seeded' && self.engine.seedCode === norm) {
              self.engine.startSeededRun(norm, room.resetEpoch, true);
              self.displayedScore = 0;
              self._syncHUD(true);
              self._requestRender();
            }
          } else {
            // Player started playing before initial cloud fetch finished — adopt room's current epoch without wiping!
            self.engine.adoptSeededEpoch(norm, room.resetEpoch);
          }
        } else if (!saved.epochConfirmed) {
          self.engine.adoptSeededEpoch(norm, room.resetEpoch);
        }
      }
      if (!currentInputNorm || currentInputNorm === norm) {
        self._syncStartSeededButton(norm, room.resetEpoch);
      }
    });
  };

  App.prototype._getHiddenPlayers = function () {
    try {
      const raw = localStorage.getItem('cubix_dual_hidden_players_v1');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  };

  App.prototype._hidePlayer = function (name) {
    const key = String(name || '').toLowerCase().trim();
    if (!key) return;
    try {
      const map = this._getHiddenPlayers();
      map[key] = true;
      localStorage.setItem('cubix_dual_hidden_players_v1', JSON.stringify(map));
    } catch (e) {}
  };

  App.prototype._renderLeaderboardList = function (entries, source) {
    const self = this;
    this.lbStatusPill.classList.toggle('live', source === 'wifi' || source === 'cloud');
    this.lbStatusPill.textContent =
      source === 'cloud'
        ? this._t('lb_status_cloud')
        : source === 'wifi'
        ? this._t('lb_status_wifi')
        : this._t('lb_status_local');

    const hiddenMap = this._getHiddenPlayers();
    const allEntries = entries || [];
    const visibleEntries = allEntries.filter(function (e) {
      return e && e.playerName && !hiddenMap[String(e.playerName).toLowerCase().trim()];
    });
    const hiddenInRoom = allEntries.length - visibleEntries.length;

    this.lbList.innerHTML = '';
    if (visibleEntries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = this._t('lb_empty');
      this.lbList.appendChild(empty);
    }

    const medals = ['🥇', '🥈', '🥉'];
    for (let i = 0; i < visibleEntries.length; i++) {
      const e = visibleEntries[i];
      const row = document.createElement('div');
      row.className = 'lb-row' + (i === 0 ? ' top1' : '');

      const rank = document.createElement('div');
      rank.className = 'lb-rank';
      rank.textContent = i < 3 ? medals[i] : String(i + 1);

      const player = document.createElement('div');
      player.className = 'lb-player';

      const nameEl = document.createElement('div');
      nameEl.className = 'lb-player-name';
      nameEl.textContent = e.playerName || this._t('default_player');
      if (e.verified) {
        const badge = document.createElement('span');
        badge.className = 'lb-verified';
        badge.title = this._t('lb_verified_title');
        badge.textContent = '✓';
        nameEl.appendChild(badge);
      }

      const meta = document.createElement('div');
      meta.className = 'lb-player-meta';
      const secs = Math.max(1, Math.round((e.durationMs || 0) / 1000));
      meta.textContent = this._t('lb_meta', {
        lvl: e.levelReached || 1,
        combo: e.maxCombo || 0,
        sec: secs,
      });

      player.appendChild(nameEl);
      player.appendChild(meta);

      const scoreEl = document.createElement('div');
      scoreEl.className = 'lb-score';
      scoreEl.textContent = this._fmtNum(e.score || 0);

      const hideBtn = document.createElement('button');
      hideBtn.type = 'button';
      hideBtn.className = 'lb-hide-btn';
      hideBtn.title = this._t('lb_hide_title');
      hideBtn.textContent = '✕';
      (function (pName, btn) {
        let armed = false;
        let timer = null;
        btn.addEventListener('click', function () {
          if (!armed) {
            armed = true;
            btn.textContent = '?';
            btn.title = self._t('lb_hide_confirm');
            timer = setTimeout(function () {
              armed = false;
              btn.textContent = '✕';
            }, 3000);
            return;
          }
          if (timer) clearTimeout(timer);
          self._hidePlayer(pName);
          self._setFriendsFeedback(self._t('lb_hidden_msg', { name: pName }), false);
          self._renderLeaderboardList(entries, source);
        });
      })(e.playerName, hideBtn);

      row.appendChild(rank);
      row.appendChild(player);
      row.appendChild(scoreEl);
      row.appendChild(hideBtn);
      this.lbList.appendChild(row);
    }

    if (hiddenInRoom > 0) {
      const unhideBtn = document.createElement('button');
      unhideBtn.type = 'button';
      unhideBtn.className = 'btn-secondary';
      unhideBtn.style.marginTop = '6px';
      unhideBtn.style.padding = '7px 10px';
      unhideBtn.style.fontSize = '12px';
      unhideBtn.textContent = this._t('lb_unhide_btn', { n: hiddenInRoom });
      unhideBtn.addEventListener('click', function () {
        try { localStorage.removeItem('cubix_dual_hidden_players_v1'); } catch (err) {}
        self._renderLeaderboardList(entries, source);
      });
      this.lbList.appendChild(unhideBtn);
    }
  };

  App.prototype._shareText = function (title, text) {
    const self = this;
    try {
      const cap = global.Capacitor;
      if (cap && cap.Plugins && cap.Plugins.Share && typeof cap.Plugins.Share.share === 'function') {
        return cap.Plugins.Share.share({ title: title, text: text }).then(
          function () { return 'shared'; },
          function () { return self._copyToClipboard(text).then(function (ok) { return ok ? 'copied' : 'fallback'; }); }
        );
      }
    } catch (e) {}
    return this._copyToClipboard(text).then(function (ok) {
      return ok ? 'copied' : 'fallback';
    });
  };

  App.prototype._copyToClipboard = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return false; }
      );
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Promise.resolve(ok);
    } catch (e) {
      return Promise.resolve(false);
    }
  };

  App.prototype._submitCurrentSeededProgress = function () {
    const self = this;
    if (this.engine.mode !== 'seeded') return Promise.resolve(null);
    const playerName = this.leaderboard.getPlayerName() || this._t('default_player');
    const submission = this.engine.buildSeededSubmission(playerName);
    if (!submission) return Promise.resolve(null);
    this.lastSeededSubmission = submission;
    return this.leaderboard.submitRun(submission).then(function (res) {
      if (res && res.ok && (res.source === 'cloud' || res.source === 'wifi') && res.resetEpoch) {
        self.engine.adoptSeededEpoch(submission.seed, res.resetEpoch);
      }
      return { res: res, submission: submission };
    });
  };

  App.prototype._bindEvents = function () {
    const self = this;

    // Language switcher buttons (Main Menu + Settings)
    this.btnHomeLangTr.addEventListener('click', function () {
      self.sound.unlock();
      self.sound.playPickup(0);
      self._setLanguage('tr');
    });
    this.btnHomeLangEn.addEventListener('click', function () {
      self.sound.unlock();
      self.sound.playPickup(0);
      self._setLanguage('en');
    });
    this.btnMenuLangTr.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._setLanguage('tr');
    });
    this.btnMenuLangEn.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._setLanguage('en');
    });

    // Main Menu mode cards
    this.btnPlayClassic.addEventListener('click', function () {
      self._enterGameMode('classic');
    });
    this.btnPlayAdventure.addEventListener('click', function () {
      self._enterGameMode('adventure');
    });
    this.btnPlayFriends.addEventListener('click', function () {
      self.sound.unlock();
      self.sound.playPickup(0);
      self._openFriendsModal();
    });

    // Friends modal controls
    this.btnFriendsClose.addEventListener('click', function () {
      self._stopLeaderboardPolling();
      self._closeModal(self.friendsModal);
    });
    this.friendsModal.addEventListener('click', function (e) {
      if (e.target === self.friendsModal) {
        self._stopLeaderboardPolling();
        self._closeModal(self.friendsModal);
      }
    });
    this.btnGenSeed.addEventListener('click', function () {
      const code = BlockBlast.AntiCheat.generateSeedCode();
      self.leaderboard.markSeedCreatedLocally(code);
      self.inputSeedCode.value = code;
      self.sound.playPickup(1);
      self._disarmResetButton();
      self._setFriendsFeedback(self._t('fb_new_seed', { code: code }), false);
      self._syncStartSeededButton(code, 1);
      self._refreshLeaderboard(code);
    });
    this.inputPlayerName.addEventListener('input', function () {
      self._syncLeaderBar(self.inputSeedCode.value, self.lastFetchedRoom);
    });
    this.btnResetRoom.addEventListener('click', function () {
      const seed = BlockBlast.AntiCheat.normalizeSeedCode(self.inputSeedCode.value);
      const name = self.leaderboard.setPlayerName(self.inputPlayerName.value || self._t('default_player'));
      if (!seed || seed.length < 3) return;

      if (!self.resetConfirmArmed) {
        self.resetConfirmArmed = true;
        self.btnResetRoom.classList.add('confirming');
        self.btnResetRoom.textContent = self._t('lb_reset_confirm');
        self.resetConfirmTimer = setTimeout(function () {
          self._disarmResetButton();
        }, 4000);
        return;
      }

      self._disarmResetButton();
      self.leaderboard.resetRoom(seed, name).then(function (res) {
        if (!res.ok) {
          self._setFriendsFeedback(res.reason || self._t('fb_reset_denied'), true);
          return;
        }
        self.engine.clearSavedState('seeded', seed);
        self.lastFetchedRoom = { seed: seed, leader: res.leader || name, resetEpoch: res.resetEpoch || 2, entries: [], fetchedFromRemote: true };
        self._renderLeaderboardList([], res.source || 'local');
        self._syncLeaderBar(seed, self.lastFetchedRoom);
        self._syncStartSeededButton(seed, res.resetEpoch);
        if (self.currentScreen === 'game' && self.engine.mode === 'seeded' && self.engine.seedCode === seed) {
          self.engine.startSeededRun(seed, res.resetEpoch, true);
          self.displayedScore = 0;
          self._syncHUD(true);
          self._requestRender();
        }
        self._setFriendsFeedback(self._t('fb_room_reset_done'), false);
      });
    });
    this.inputSeedCode.addEventListener('input', function () {
      const raw = self.inputSeedCode.value;
      const norm = BlockBlast.AntiCheat.normalizeSeedCode(raw);
      // If user pasted an entire invite message or 8-char code without dash, normalize input cleanly
      if (raw.length > 16 || (raw.replace(/[^A-Za-z0-9]/g, '').length === 8 && raw.indexOf('-') === -1 && norm.indexOf('-') === 4)) {
        self.inputSeedCode.value = norm;
      }
      self._syncStartSeededButton(norm);
      if (self.seedInputDebounce) clearTimeout(self.seedInputDebounce);
      self.seedInputDebounce = setTimeout(function () {
        if (norm.length >= 3) {
          self._refreshLeaderboard(norm);
        } else {
          self._renderLeaderboardList([], self.leaderboard.onlineMode || 'local');
        }
      }, 180);
    });
    this.inputSeedCode.addEventListener('change', function () {
      const norm = BlockBlast.AntiCheat.normalizeSeedCode(self.inputSeedCode.value);
      self.inputSeedCode.value = norm;
      self._syncStartSeededButton(norm);
      if (norm.length >= 3) self._refreshLeaderboard(norm);
    });
    this.btnCopySeed.addEventListener('click', function () {
      const norm = BlockBlast.AntiCheat.normalizeSeedCode(self.inputSeedCode.value);
      if (norm.length < 3) {
        self._setFriendsFeedback(self._t('fb_seed_short'), true);
        return;
      }
      const isWebHttp =
        (location.protocol === 'http:' || location.protocol === 'https:') &&
        !(global.Capacitor && typeof global.Capacitor.isNativePlatform === 'function' && global.Capacitor.isNativePlatform());
      const shareText = isWebHttp
        ? self._t('share_invite_web', { code: norm, url: location.origin + location.pathname + '?seed=' + norm })
        : self._t('share_invite_native', { code: norm });
      self._shareText(self._t('share_invite_title'), shareText).then(function (status) {
        self._setFriendsFeedback(
          status === 'shared'
            ? self._t('fb_invite_shared')
            : status === 'copied'
            ? self._t('fb_invite_copied')
            : self._t('fb_room_code', { code: norm }),
          false
        );
      });
    });
    this.btnLbRefresh.addEventListener('click', function () {
      self._refreshLeaderboard(self.inputSeedCode.value);
    });
    this.btnImportCode.addEventListener('click', function () {
      const code = self.inputShareCode.value.trim();
      const seed = BlockBlast.AntiCheat.normalizeSeedCode(self.inputSeedCode.value);
      if (!code) {
        self._setFriendsFeedback(self._t('fb_import_empty'), true);
        return;
      }
      self.leaderboard.importShareCode(code, seed).then(function (res) {
        if (!res.ok) {
          self._setFriendsFeedback(self._t('fb_import_rejected', { reason: res.reason || '' }), true);
          return;
        }
        self.inputShareCode.value = '';
        self._renderLeaderboardList(res.entries || [], res.source || 'local');
        self._setFriendsFeedback(
          self._t('fb_import_ok', {
            name: res.importedEntry.playerName,
            score: self._fmtNum(res.importedEntry.score),
          }),
          false
        );
      });
    });
    this.btnStartSeeded.addEventListener('click', function () {
      const name = self.leaderboard.setPlayerName(self.inputPlayerName.value || self._t('default_player'));
      let seed = BlockBlast.AntiCheat.normalizeSeedCode(self.inputSeedCode.value);
      if (seed.length < 3) {
        seed = BlockBlast.AntiCheat.generateSeedCode();
        self.leaderboard.markSeedCreatedLocally(seed);
      }
      self.inputPlayerName.value = name;
      self.inputSeedCode.value = seed;
      const matchesFetched = self.lastFetchedRoom && self.lastFetchedRoom.seed === seed;
      const localRoom = self.leaderboard.getLocalRoom(seed);
      const epoch = matchesFetched ? (self.lastFetchedRoom.resetEpoch || 1) : (localRoom.resetEpoch || 1);
      const epochConfirmed = matchesFetched && !!self.lastFetchedRoom.fetchedFromRemote;
      self._disarmResetButton();
      self._stopLeaderboardPolling();
      self._closeModalInstant(self.friendsModal);
      self._enterGameMode('seeded', seed, epoch, epochConfirmed);
    });

    // Block iOS WKWebView pinch-to-zoom gestures globally
    document.addEventListener(
      'gesturestart',
      function (e) {
        e.preventDefault();
      },
      { passive: false }
    );

    // Auto-save, pause rAF/polling, and suspend/resume Web Audio on app backgrounding (iOS lifecycle)
    window.addEventListener('pagehide', function () {
      self._stopLoop();
      self._stopLeaderboardPolling();
      self.sound.suspend();
      if (self.currentScreen === 'game' && !self.engine.gameOver) {
        self.engine.saveState();
      }
    });
    window.addEventListener('pageshow', function () {
      self.sound.resume();
      if (self.currentScreen === 'game') self._requestRender();
    });
    window.addEventListener('focus', function () {
      self.sound.resume();
      if (self.currentScreen === 'game') self._requestRender();
    });
    // iOS WKWebView requires a user gesture to recover from 'interrupted' AudioContext after screen lock
    document.addEventListener(
      'touchstart',
      function () {
        if (self.sound.wasInterrupted || (self.sound.ctx && self.sound.ctx.state !== 'running')) {
          self.sound.unlock();
        }
      },
      { passive: true }
    );
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        self._stopLoop();
        self._stopLeaderboardPolling();
        self.sound.suspend();
        if (self.currentScreen === 'game' && !self.engine.gameOver) {
          self.engine.saveState();
        }
      } else {
        self.sound.resume();
        if (self.currentScreen === 'game') {
          self._requestRender();
        }
        if (!self.friendsModal.classList.contains('hidden')) {
          self._refreshLeaderboard(self.inputSeedCode.value);
          self._stopLeaderboardPolling();
          self.lbPollInterval = setInterval(function () {
            if (!self.friendsModal.classList.contains('hidden')) {
              self._refreshLeaderboard(self.inputSeedCode.value);
            }
          }, 4000);
        }
      }
    });

    // In-game leaderboard buttons
    this.btnLeaderboard.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._openFriendsModal(self.engine.seedCode);
    });
    this.gameModeChip.addEventListener('click', function () {
      if (self.engine.mode === 'seeded') {
        self.sound.playPickup(0);
        self._openFriendsModal(self.engine.seedCode);
      }
    });

    // Combo x4 Joker modal & button controls
    this.btnJoker.addEventListener('click', function () {
      if (self.engine.jokerCharges <= 0 || self.engine.gameOver || self.engine.levelComplete) return;
      self.sound.unlock();
      self.sound.playPickup(self.engine.combo);
      self._openJokerModal();
    });
    if (this.btnJokerPeek) {
      this.btnJokerPeek.addEventListener('click', function () {
        const peeking = self.jokerModal.classList.toggle('peeking');
        self.btnJokerPeek.classList.toggle('active', peeking);
      });
    }
    this.btnJokerClose.addEventListener('click', function () {
      self.jokerModal.classList.remove('peeking');
      if (self.btnJokerPeek) self.btnJokerPeek.classList.remove('active');
      self._closeModal(self.jokerModal);
    });
    this.btnJokerCancel.addEventListener('click', function () {
      self.jokerModal.classList.remove('peeking');
      if (self.btnJokerPeek) self.btnJokerPeek.classList.remove('active');
      self._closeModal(self.jokerModal);
    });
    this.jokerModal.addEventListener('click', function (e) {
      if (e.target === self.jokerModal) {
        self.jokerModal.classList.remove('peeking');
        if (self.btnJokerPeek) self.btnJokerPeek.classList.remove('active');
        self._closeModal(self.jokerModal);
      }
    });

    // Return to Main Menu buttons
    this.btnHome.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._showHome(true);
    });
    this.btnGoHome.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._showHome(false);
    });
    this.btnMenuHome.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._showHome(true);
    });

    this.btnGoShare.addEventListener('click', function () {
      if (!self.lastSeededSubmission) return;
      const code = BlockBlast.AntiCheat.encodeShareCode(self.lastSeededSubmission);
      const msg = self._t('share_score_body', {
        seed: self.lastSeededSubmission.seed,
        lvl: self.lastSeededSubmission.levelReached,
        score: self._fmtNum(self.lastSeededSubmission.score),
        code: code,
      });
      self._shareText(self._t('share_score_title'), msg).then(function (status) {
        self.goSyncNote.textContent =
          status === 'shared'
            ? self._t('share_score_done')
            : status === 'copied'
            ? self._t('share_score_copied')
            : self._t('share_score_fallback', { code: code });
        self.goSyncNote.classList.remove('hidden', 'error');
      });
    });

    this.btnGoLeaderboard.addEventListener('click', function () {
      self._closeModal(self.gameOverModal);
      self._openFriendsModal(self.engine.seedCode);
    });

    window.addEventListener('resize', function () {
      if (self.currentScreen === 'game') {
        self._handleResize();
        self._requestRender();
      }
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () {
        if (self.currentScreen === 'game') {
          self._handleResize();
          self._requestRender();
        }
      }, 150);
    });

    this.stageEl.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
    this.stageEl.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

    this.stageEl.addEventListener('pointerdown', this._onPointerDown.bind(this));
    window.addEventListener('pointermove', this._onPointerMove.bind(this));
    window.addEventListener('pointerup', this._onPointerUp.bind(this));
    window.addEventListener('pointercancel', this._onPointerCancel.bind(this));

    this.soundBtn.addEventListener('click', function () {
      self.sound.setSoundEnabled(!self.sound.soundEnabled);
      if (self.sound.soundEnabled) self.sound.playPickup(0);
      self._syncSettingsUI();
    });

    this.menuBtn.addEventListener('click', function () {
      self.sound.unlock();
      self._syncSettingsUI();
      self._openModal(self.menuModal);
    });

    this.btnResume.addEventListener('click', function () {
      self._closeModal(self.menuModal);
    });

    this.btnRestart.addEventListener('click', function () {
      self._closeModal(self.menuModal);
      self._restartGame();
    });

    this.btnPlayAgain.addEventListener('click', function () {
      self._closeModal(self.gameOverModal);
      self._restartGame();
    });

    this.btnNextLevel.addEventListener('click', function () {
      self._closeModal(self.levelCompleteModal);
      if (self.engine.mode === 'seeded') {
        self.particles.clear();
        self.engine.advanceSeededLevel();
        self.sound.playPickup(1);
        self._syncModeUI();
        self._syncHUD(true);
        self._syncSettingsUI();
        self._requestRender();
      } else {
        self._startAdventureLevel(self.engine.adventureLevel + 1);
      }
    });

    this.btnReplayLevel.addEventListener('click', function () {
      self._closeModal(self.levelCompleteModal);
      if (self.engine.mode === 'seeded') {
        self._openFriendsModal(self.engine.seedCode);
      } else {
        self._startAdventureLevel(self.engine.adventureLevel);
      }
    });

    this.btnLvlPrev.addEventListener('click', function () {
      if (self.engine.mode === 'adventure' && self.engine.adventureLevel > 1) {
        self._closeModal(self.menuModal);
        self._startAdventureLevel(self.engine.adventureLevel - 1);
      }
    });

    this.btnLvlNext.addEventListener('click', function () {
      if (self.engine.mode === 'adventure' && self.engine.adventureLevel < self.engine.highestAdventureLevel) {
        self._closeModal(self.menuModal);
        self._startAdventureLevel(self.engine.adventureLevel + 1);
      }
    });

    this.toggleSound.addEventListener('change', function () {
      self.sound.setSoundEnabled(self.toggleSound.checked);
      if (self.sound.soundEnabled) self.sound.playPickup(0);
      self._syncSettingsUI();
    });

    this.toggleHaptics.addEventListener('change', function () {
      self.sound.setHapticsEnabled(self.toggleHaptics.checked);
      if (self.sound.hapticsEnabled) self.sound.haptic('light');
      self._syncSettingsUI();
    });

    this.menuModal.addEventListener('click', function (e) {
      if (e.target === self.menuModal) self._closeModal(self.menuModal);
    });
  };

  App.prototype._startAdventureLevel = function (lvl) {
    if (this.modalTimer) {
      clearTimeout(this.modalTimer);
      this.modalTimer = null;
    }
    this._resetDrag();
    this.particles.clear();
    this.engine.startAdventureLevel(lvl);
    this.displayedScore = 0;
    this.sound.playPickup(0);
    this._syncModeUI();
    this._syncHUD(true);
    this._syncSettingsUI();
    this._requestRender();
  };

  App.prototype._handleResize = function () {
    const rect = this.stageEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.renderer.resize(rect.width, rect.height);
    }
  };

  App.prototype._getCanvasPoint = function (e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  App.prototype._hitTestTray = function (x, y) {
    const L = this.renderer.layout;
    // Generous touch area: starts 38px above tray and extends to the full bottom of the stage
    if (y < L.trayY - 38 || y > this.renderer.height + 32) return -1;

    // 1. Direct lane hit: tapping anywhere in a piece's 1/3 column grabs it immediately!
    const rawLane = Math.floor((x - L.boardX) / L.slotWidth);
    const lane = Math.max(0, Math.min(2, rawLane));
    if (this.engine.tray[lane]) {
      return lane;
    }

    // 2. Smart fallback when touched lane is empty: grab nearest remaining piece comfortably
    let bestSlot = -1;
    let bestDist = Infinity;
    const maxFallbackDist = L.slotWidth * 1.18;
    for (let i = 0; i < 3; i++) {
      if (!this.engine.tray[i]) continue;
      const center = L.slotCenters[i];
      const dx = x - center.x;
      const dy = (y - center.y) * 0.65;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist && Math.abs(dx) <= maxFallbackDist) {
        bestDist = dist;
        bestSlot = i;
      }
    }
    return bestSlot;
  };

  App.prototype._computeSnap = function (piece, centerX, centerY, prevSnap) {
    const L = this.renderer.layout;
    const shape = piece.shape;
    const topLeftX = centerX - (shape.cols * L.cellSize) / 2;
    const topLeftY = centerY - (shape.rows * L.cellSize) / 2;

    const floatCol = (topLeftX - L.gridX) / L.cellSize;
    const floatRow = (topLeftY - L.gridY) / L.cellSize;

    // Reject if dragged well outside the board bounds
    if (
      floatCol < -1.6 ||
      floatRow < -1.6 ||
      floatCol > BlockBlast.BOARD_SIZE - shape.cols + 1.6 ||
      floatRow > BlockBlast.BOARD_SIZE - shape.rows + 1.6
    ) {
      return null;
    }

    const baseRow = Math.round(floatRow);
    const baseCol = Math.round(floatCol);

    // Anti-jitter hysteresis: if still very close to previous valid snap, keep it steady!
    if (
      prevSnap &&
      this.engine.canPlace(shape, prevSnap.row, prevSnap.col) &&
      Math.hypot(prevSnap.row - floatRow, prevSnap.col - floatCol) <= 0.56
    ) {
      return { row: prevSnap.row, col: prevSnap.col };
    }

    // Exact rounded cell check first
    if (this.engine.canPlace(shape, baseRow, baseCol)) {
      return { row: baseRow, col: baseCol };
    }

    // Forgiving magnetic search (+/- 2 cells, up to 1.35 cells radius) with line-clear preference
    let best = null;
    let bestScore = Infinity;
    const maxRadius = 1.35;
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = baseRow + dr;
        const c = baseCol + dc;
        if (r < 0 || c < 0 || r + shape.rows > BlockBlast.BOARD_SIZE || c + shape.cols > BlockBlast.BOARD_SIZE) {
          continue;
        }
        const dist = Math.hypot(r - floatRow, c - floatCol);
        if (dist > maxRadius) continue;
        if (!this.engine.canPlace(shape, r, c)) continue;

        // Slight magnet preference for placements that complete a row/column when nearly equidistant
        const clears = this.engine.getPotentialClears(shape, r, c);
        const clearBonus = clears.rows.length + clears.cols.length > 0 ? 0.14 : 0;
        const score = dist - clearBonus;
        if (score < bestScore) {
          bestScore = score;
          best = { row: r, col: c };
        }
      }
    }
    return best;
  };

  App.prototype._onPointerDown = function (e) {
    if (this.engine.gameOver || this.engine.levelComplete || this.drag.active) return;
    this.sound.unlock();

    const pt = this._getCanvasPoint(e);
    const slotIndex = this._hitTestTray(pt.x, pt.y);
    if (slotIndex === -1) return;

    const piece = this.engine.tray[slotIndex];
    if (!piece) return;

    const L = this.renderer.layout;
    const isTouch = e.pointerType === 'touch';
    // Generous upward lift so block starts right at the board's bottom edge and reaches Row 0 with minimal thumb travel!
    const liftY = isTouch
      ? Math.max(66, L.cellSize * 1.65 + piece.shape.rows * L.cellSize * 0.14)
      : L.cellSize * 0.1;

    const trayCell = this.renderer.getTrayCellSizeForShape(piece.shape);

    this.drag.active = true;
    this.drag.pointerId = e.pointerId;
    this.drag.pointerType = e.pointerType;
    this.drag.trayIndex = slotIndex;
    this.drag.piece = piece;
    this.drag.grabStartX = pt.x;
    this.drag.grabStartY = pt.y;
    this.drag.pointerX = pt.x;
    this.drag.pointerY = pt.y;
    this.drag.liftY = liftY;
    this.drag.startTime = performance.now();
    this.drag.x = L.slotCenters[slotIndex].x;
    this.drag.y = L.slotCenters[slotIndex].y;
    this.drag.targetX = pt.x;
    this.drag.targetY = pt.y - liftY;
    this.drag.scale = trayCell / L.cellSize;
    this.drag.snap = null;
    this.drag.lastValidSnap = null;
    this.drag.lastValidSnapTime = 0;
    this.drag.potentialClears = null;

    try { this.stageEl.setPointerCapture(e.pointerId); } catch (err) {}

    this.sound.playPickup(this.engine.combo);
    this._updateDragSnap(true);
    this._requestRender();
  };

  App.prototype._calcTouchTarget = function (pt) {
    // Accelerated one-handed touch sensitivity (1.26x X, 1.42x Y) so you reach Row 0 from the tray with minimal thumb stretch!
    const sensX = this.drag.pointerType === 'touch' ? 1.26 : 1.0;
    const sensY = this.drag.pointerType === 'touch' ? 1.42 : 1.0;
    return {
      x: this.drag.grabStartX + (pt.x - this.drag.grabStartX) * sensX,
      y: this.drag.grabStartY + (pt.y - this.drag.grabStartY) * sensY - this.drag.liftY,
    };
  };

  App.prototype._onPointerMove = function (e) {
    if (!this.drag.active || e.pointerId !== this.drag.pointerId) return;
    const pt = this._getCanvasPoint(e);
    this.drag.pointerX = pt.x;
    this.drag.pointerY = pt.y;
    const tgt = this._calcTouchTarget(pt);
    this.drag.targetX = tgt.x;
    this.drag.targetY = tgt.y;
    // Instant zero-lag tracking once initial 40ms lift completes
    if (performance.now() - this.drag.startTime >= 40) {
      this.drag.x = tgt.x;
      this.drag.y = tgt.y;
    }
    this._updateDragSnap(false);
    this._requestRender();
  };

  App.prototype._updateDragSnap = function (isPickup) {
    if (!this.drag.active || !this.drag.piece) return;
    const prevSnap = this.drag.snap;
    const snap = this._computeSnap(this.drag.piece, this.drag.targetX, this.drag.targetY, prevSnap);
    this.drag.snap = snap;

    if (snap) {
      this.drag.lastValidSnap = snap;
      this.drag.lastValidSnapTime = performance.now();
      this.drag.potentialClears = this.engine.getPotentialClears(
        this.drag.piece.shape,
        snap.row,
        snap.col
      );
      if (!prevSnap || prevSnap.row !== snap.row || prevSnap.col !== snap.col) {
        const previewLines = this.drag.potentialClears.rows.length + this.drag.potentialClears.cols.length;
        if (previewLines > 0) {
          this.sound.playSnapPreview(previewLines, this.engine.combo);
        }
      }
    } else {
      this.drag.potentialClears = null;
    }
  };

  App.prototype._onPointerUp = function (e) {
    if (!this.drag.active || e.pointerId !== this.drag.pointerId) return;

    const L = this.renderer.layout;
    const pt = this._getCanvasPoint(e);
    const moveOnLift = Math.hypot(pt.x - this.drag.pointerX, pt.y - this.drag.pointerY);

    // Only recompute snap on liftoff if pointer actually moved > 6px (prevents thumb-roll cancellation!)
    if (moveOnLift > 6) {
      const tgt = this._calcTouchTarget(pt);
      this.drag.targetX = tgt.x;
      this.drag.targetY = tgt.y;
      this._updateDragSnap(false);
    }

    const trayIndex = this.drag.trayIndex;
    let snap = this.drag.snap;

    // Liftoff jitter grace: if a valid snap was active within the last 160ms and finger is NOT back in tray cancel zone
    const inTrayCancelZone = pt.y > L.trayY + L.trayHeight * 0.65;
    if (
      !snap &&
      !inTrayCancelZone &&
      this.drag.lastValidSnap &&
      performance.now() - this.drag.lastValidSnapTime <= 160 &&
      this.engine.canPlace(this.drag.piece.shape, this.drag.lastValidSnap.row, this.drag.lastValidSnap.col)
    ) {
      const shape = this.drag.piece.shape;
      const snapCx = L.gridX + (this.drag.lastValidSnap.col + shape.cols * 0.5) * L.cellSize;
      const snapCy = L.gridY + (this.drag.lastValidSnap.row + shape.rows * 0.5) * L.cellSize;
      if (Math.hypot(this.drag.targetX - snapCx, this.drag.targetY - snapCy) <= L.cellSize * 1.75) {
        snap = this.drag.lastValidSnap;
      }
    }

    this._resetDrag();

    if (snap) {
      const result = this.engine.placePiece(trayIndex, snap.row, snap.col);
      if (result) this._handlePlacementResult(result);
    } else {
      this.sound.playReturn();
    }
    this._requestRender();
  };

  App.prototype._onPointerCancel = function (e) {
    if (!this.drag.active || e.pointerId !== this.drag.pointerId) return;
    this._resetDrag();
    this._requestRender();
  };

  App.prototype._resetDrag = function () {
    this.drag.active = false;
    this.drag.pointerId = null;
    this.drag.trayIndex = -1;
    this.drag.piece = null;
    this.drag.snap = null;
    this.drag.lastValidSnap = null;
    this.drag.lastValidSnapTime = 0;
    this.drag.potentialClears = null;
  };

  App.prototype._handlePlacementResult = function (res) {
    const L = this.renderer.layout;
    const combo = res.combo || 0;

    this.particles.addPlaceBounce(res.placedCells);

    if (res.linesCleared > 0) {
      this.sound.playClear(res.linesCleared, combo, res.allClear);

      for (let i = 0; i < res.fullRows.length; i++) {
        this.particles.spawnLineFlash(this.renderer.getLineRect('row', res.fullRows[i]), res.colorId, combo);
      }
      for (let i = 0; i < res.fullCols.length; i++) {
        this.particles.spawnLineFlash(this.renderer.getLineRect('col', res.fullCols[i]), res.colorId, combo);
      }

      let sumX = 0;
      let sumY = 0;
      for (let i = 0; i < res.clearedCells.length; i++) {
        const cell = res.clearedCells[i];
        const center = this.renderer.cellCenter(cell.r, cell.c);
        sumX += center.x;
        sumY += center.y;
        this.particles.spawnBlockShatter(center.x, center.y, L.cellSize, cell.colorId, combo);
        if (cell.gem) this.particles.spawnGemBurst(center.x, center.y, L.cellSize);
      }

      if (res.clearedGems && res.clearedGems.length > 0) {
        this.sound.playGemCollect(combo);
      }

      const avgX = Math.max(L.boardX + 70, Math.min(L.boardX + L.boardSize - 70, sumX / res.clearedCells.length));
      const avgY = Math.max(L.boardY + 50, Math.min(L.boardY + L.boardSize - 50, sumY / res.clearedCells.length));

      const shakeMag = Math.min(10, 2.8 + res.linesCleared * 2 + (combo > 1 ? combo * 0.7 : 0));
      this.particles.triggerShake(shakeMag, 0.20);

      let headline = '+' + res.pointsGained;
      let subtext = '';
      let accent = '#FFD64D';
      let popScale = 1;

      const comboTag = combo > 1 ? this._t('pop_combo', { n: combo }).replace('!', '') + '  •  ' : '';
      if (res.allClear) {
        headline = this._t('pop_all_clear');
        subtext = this._t('pop_points', { n: res.pointsGained });
        accent = '#45E085';
        popScale = 1.12;
      } else if (res.linesCleared >= 4) {
        headline = this._t('pop_legendary');
        subtext = comboTag + '+' + res.pointsGained;
        accent = '#FF5E6C';
        popScale = 1.14;
      } else if (res.linesCleared === 3) {
        headline = this._t('pop_amazing');
        subtext = comboTag + '+' + res.pointsGained;
        accent = '#C084FC';
        popScale = 1.1;
      } else if (res.linesCleared === 2) {
        headline = this._t('pop_great');
        subtext = comboTag + '+' + res.pointsGained;
        accent = '#38BDF8';
        popScale = 1.06;
      } else if (combo >= 2) {
        headline = this._t('pop_combo', { n: combo });
        subtext = '+' + res.pointsGained;
        accent = '#FFD64D';
        popScale = 1.06;
      }

      if (res.clearedGems && res.clearedGems.length > 0 && !res.allClear) {
        subtext = (subtext ? subtext + '  •  ' : '') + '◆ +' + res.clearedGems.length;
      }

      this.particles.spawnPopup(avgX, avgY, headline, subtext, accent, popScale);
    } else {
      this.sound.playPlace(this.engine.combo, res.placedCells.length);
    }

    if (res.brokeBestNow) {
      this.sound.playNewBest();
      this.particles.spawnPopup(L.boardX + L.boardSize / 2, L.boardY + 46, this._t('pop_new_best'), '', '#FFE46B', 1.05);
    }

    if (res.jokerEarned) {
      this.sound.playJokerUnlock();
      this.particles.spawnPopup(
        L.boardX + L.boardSize / 2,
        L.boardY + L.boardSize * 0.34,
        this._t('pop_joker_unlocked'),
        this._t('pop_joker_reward', { n: combo }),
        '#FDE047',
        1.12
      );
    }

    if (res.needsJokerRescue) {
      this.particles.spawnPopup(
        L.boardX + L.boardSize / 2,
        L.boardY + L.boardSize * 0.52,
        this._t('pop_joker_rescue'),
        this._t('pop_joker_rescue_sub'),
        '#FDE047',
        1.05
      );
    }

    this._syncHUD(false);

    // Live cloud sync on every line clear OR every 3rd placement in Seeded mode so friends see live progress right away!
    if (
      this.engine.mode === 'seeded' &&
      !res.levelComplete &&
      !res.gameOver &&
      (res.linesCleared > 0 || (this.engine.piecesPlaced % 3 === 0))
    ) {
      this._submitCurrentSeededProgress();
    }

    if (res.levelComplete) {
      this._triggerLevelComplete();
    } else if (res.gameOver) {
      this._triggerGameOver();
    }
  };

  App.prototype._triggerLevelComplete = function () {
    const self = this;
    if (this.modalTimer) clearTimeout(this.modalTimer);
    this.sound.playLevelComplete();
    this.particles.spawnCelebration(this.renderer.width, this.renderer.height);
    this._requestRender();

    // Auto-submit verified progress in Seeded Friends mode so friends see live rank updates!
    if (this.engine.mode === 'seeded') {
      this._submitCurrentSeededProgress();
    }

    this.modalTimer = setTimeout(function () {
      const isSeeded = self.engine.mode === 'seeded';
      const localizedTitle = BlockBlast.getAdventureLevelTitle(self.engine.adventureLevel, self.engine.goalType);
      self.lcTitleEl.textContent = self._t('lc_title', { n: self.engine.adventureLevel });
      self.lcSubtitleEl.textContent = isSeeded
        ? self._t('lc_sub_seeded', { seed: self.engine.seedCode })
        : self._t('lc_sub_adv', { title: localizedTitle });
      self.lcScoreLabel.textContent = isSeeded ? self._t('total_score_label') : self._t('score_label');
      self.lcScoreEl.textContent = self._fmtNum(isSeeded ? self.engine.seededTotalScore : self.engine.score);
      const mc = isSeeded ? self.engine.seededMaxCombo : self.engine.maxCombo;
      self.lcComboEl.textContent = mc > 0 ? 'x' + mc : '-';
      self.btnNextLevel.textContent = self._t('lc_next_btn', { n: self.engine.adventureLevel + 1 });
      self.btnReplayLevel.textContent = isSeeded ? self._t('lc_view_lb') : self._t('lc_replay');
      self._openModal(self.levelCompleteModal);
    }, 600);
  };

  App.prototype._triggerGameOver = function () {
    const self = this;
    if (this.modalTimer) clearTimeout(this.modalTimer);
    this.sound.playGameOver();

    const isSeeded = this.engine.mode === 'seeded';
    const isAdv = this.engine.mode === 'adventure';
    let submitPromise = Promise.resolve(null);
    if (isSeeded) {
      submitPromise = this._submitCurrentSeededProgress();
    }

    this.modalTimer = setTimeout(function () {
      self.goSyncNote.classList.add('hidden');
      self.btnGoShare.classList.toggle('hidden', !isSeeded);
      self.btnGoLeaderboard.classList.toggle('hidden', !isSeeded);

      if (isSeeded) {
        self.goTitleEl.textContent = self._t('go_title_seeded', { n: self.engine.adventureLevel });
        self.goSubtitleEl.textContent = self._t('go_sub_seeded', {
          seed: self.engine.seedCode,
          n: self.engine.adventureLevel,
        });
        self.goScoreEl.textContent = self._fmtNum(self.engine.seededTotalScore);
        self.goSecondLabelEl.textContent = self._t('saved_level_label');
        self.goBestEl.textContent = String(self.engine.adventureLevel);
        self.goLinesEl.textContent = String(self.engine.seededTotalLines);
        self.goComboEl.textContent = self.engine.seededMaxCombo > 0 ? 'x' + self.engine.seededMaxCombo : '-';
        self.goNewBestBadge.classList.add('hidden');
        self.btnPlayAgain.textContent = self._t('go_retry_seeded', { n: self.engine.adventureLevel });

        submitPromise.then(function (packed) {
          if (!packed || !packed.res) return;
          if (!packed.res.ok) {
            self.goSyncNote.textContent = self._t('sync_err', { reason: packed.res.reason || '' });
            self.goSyncNote.classList.add('error');
            self.goSyncNote.classList.remove('hidden');
          } else {
            self.goSyncNote.textContent =
              packed.res.source === 'cloud'
                ? self._t('sync_cloud_ok')
                : packed.res.source === 'wifi'
                ? self._t('sync_wifi_ok')
                : self._t('sync_local_ok');
            self.goSyncNote.classList.remove('error', 'hidden');
          }
        });
      } else if (isAdv) {
        self.goTitleEl.textContent = self._t('go_title_adv');
        self.goSubtitleEl.textContent = self._t('go_sub_adv', { n: self.engine.adventureLevel });
        self.goScoreEl.textContent = self._fmtNum(self.engine.score);
        self.goSecondLabelEl.textContent = self._t('level_upper');
        self.goBestEl.textContent = String(self.engine.adventureLevel);
        self.goLinesEl.textContent = String(self.engine.totalLinesCleared);
        self.goComboEl.textContent = self.engine.maxCombo > 0 ? 'x' + self.engine.maxCombo : '-';
        self.goNewBestBadge.classList.add('hidden');
        self.btnPlayAgain.textContent = self._t('go_retry_adv');
      } else {
        self.goTitleEl.textContent = self._t('go_title_classic');
        self.goSubtitleEl.textContent = self._t('go_sub_classic');
        self.goScoreEl.textContent = self._fmtNum(self.engine.score);
        self.goSecondLabelEl.textContent = self._t('best_label');
        self.goBestEl.textContent = self._fmtNum(self.engine.bestScore);
        self.goLinesEl.textContent = String(self.engine.totalLinesCleared);
        self.goComboEl.textContent = self.engine.maxCombo > 0 ? 'x' + self.engine.maxCombo : '-';
        self.goNewBestBadge.classList.toggle(
          'hidden',
          !(self.engine.newBestReached || (self.engine.score > 0 && self.engine.score === self.engine.bestScore))
        );
        self.btnPlayAgain.textContent = self._t('go_play_again');
      }

      self._openModal(self.gameOverModal);
    }, 620);
  };

  App.prototype._restartGame = function () {
    if (this.modalTimer) {
      clearTimeout(this.modalTimer);
      this.modalTimer = null;
    }
    this._resetDrag();
    this.particles.clear();
    this.engine.newGame();
    this.displayedScore = this._getActiveDisplayScore();
    this.lastSeededSubmission = null;
    this._syncModeUI();
    this._syncHUD(true);
    this.sound.playPickup(0);
    this._requestRender();
  };

  App.prototype._syncModeUI = function () {
    const isLevel = this.engine.isLevelMode();
    const isSeeded = this.engine.mode === 'seeded';

    this.gameModeChip.classList.remove('adv', 'seeded');
    if (isSeeded) {
      this.gameModeChip.textContent = 'SEED • ' + this.engine.seedCode;
      this.gameModeChip.classList.add('seeded');
    } else if (this.engine.mode === 'adventure') {
      this.gameModeChip.textContent = this._t('mode_adventure_upper');
      this.gameModeChip.classList.add('adv');
    } else {
      this.gameModeChip.textContent = this._t('mode_classic_upper');
    }

    this.btnLeaderboard.classList.toggle('hidden', !isSeeded);
    this.hudLevelIcon.textContent = isSeeded ? '⚡' : '★';
    this.advScoreLabel.textContent = isSeeded ? this._t('total_label') : this._t('score_label');

    this.hudBestBox.classList.toggle('hidden', isLevel);
    this.classicScoreWrap.classList.toggle('hidden', isLevel);
    this.hudRightSpacer.classList.toggle('hidden', isLevel);

    this.hudLevelBox.classList.toggle('hidden', !isLevel);
    this.adventureGoalWrap.classList.toggle('hidden', !isLevel);
    this.hudAdvScore.classList.toggle('hidden', !isLevel);
  };

  App.prototype._getActiveDisplayScore = function () {
    return this.engine.mode === 'seeded' ? this.engine.seededTotalScore : this.engine.score;
  };

  App.prototype._syncHUD = function (instantScore) {
    const comboTier = Math.max(0, Math.min(5, this.engine.combo || 0));
    document.body.setAttribute('data-combo-tier', String(comboTier));

    const targetScore = this._getActiveDisplayScore();
    if (instantScore) {
      this.displayedScore = targetScore;
      this.scoreEl.textContent = this._fmtNum(targetScore);
      this.advScoreEl.textContent = this._fmtNum(targetScore);
    } else if (this.engine.mode === 'classic') {
      this.scoreEl.classList.remove('score-pop');
      void this.scoreEl.offsetWidth;
      this.scoreEl.classList.add('score-pop');
    }

    this.bestEl.textContent = this._fmtNum(this.engine.bestScore);

    if (this.engine.isLevelMode()) {
      this.levelNumLabel.textContent = this._t('level_short', { n: this.engine.adventureLevel });
      this.levelTitleVal.textContent =
        this.engine.mode === 'seeded'
          ? this.engine.seedCode
          : BlockBlast.getAdventureLevelTitle(this.engine.adventureLevel, this.engine.goalType);

      if (this.engine.goalType === 'gems') {
        const pct =
          this.engine.targetGems > 0
            ? Math.min(100, Math.round((this.engine.collectedGems / this.engine.targetGems) * 100))
            : 0;
        this.goalIconEl.textContent = '◆';
        this.goalIconEl.classList.remove('score-mode');
        this.goalTextEl.textContent = this.engine.collectedGems + ' / ' + this.engine.targetGems;
        this.goalBarFillEl.classList.remove('score-mode');
        this.goalBarFillEl.style.width = pct + '%';
      } else {
        const pct =
          this.engine.targetScore > 0
            ? Math.min(100, Math.round((this.engine.score / this.engine.targetScore) * 100))
            : 0;
        this.goalIconEl.textContent = '★';
        this.goalIconEl.classList.add('score-mode');
        this.goalTextEl.textContent = this._fmtNum(this.engine.score) + ' / ' + this._fmtNum(this.engine.targetScore);
        this.goalBarFillEl.classList.add('score-mode');
        this.goalBarFillEl.style.width = pct + '%';
      }
    }

    if (this.engine.combo > 0) {
      const themeName = this._t('combo_' + Math.min(5, this.engine.combo)).toUpperCase();
      this.comboPillEl.classList.remove('hidden');
      this.comboTextEl.textContent = this._t('combo_badge', { n: this.engine.combo, theme: themeName });
      const remaining = Math.max(0, BlockBlast.COMBO_WINDOW - this.engine.movesSinceClear);
      const dots = this.comboDotsEl.children;
      for (let i = 0; i < dots.length; i++) {
        dots[i].classList.toggle('active', i < remaining);
      }
    } else {
      this.comboPillEl.classList.add('hidden');
    }

    this._syncJokerButton();
  };

  App.prototype._syncJokerButton = function () {
    const charges = this.engine.jokerCharges || 0;
    const hasPieces = !this.engine.isTrayEmpty();
    const ready = charges > 0 && hasPieces && !this.engine.gameOver && !this.engine.levelComplete;
    const rescue = ready && !this.engine.hasAnyValidMove();

    this.btnJoker.disabled = !ready;
    this.btnJoker.classList.toggle('ready', ready);
    this.btnJoker.classList.toggle('locked', !ready);
    this.btnJoker.classList.toggle('rescue', rescue);

    if (ready) {
      this.jokerBtnLabel.textContent = rescue ? this._t('joker_rescue_btn') : this._t('joker_ready');
      this.jokerCountBadge.textContent = '×' + charges;
      this.jokerCountBadge.classList.remove('hidden');
    } else {
      const nextStep = (this.engine.combo || 0) % 4;
      this.jokerBtnLabel.textContent =
        nextStep > 0 ? this._t('joker_progress', { n: nextStep }) : this._t('joker_locked');
      this.jokerCountBadge.classList.add('hidden');
    }
  };

  App.prototype._openJokerModal = function () {
    const self = this;
    const options = this.engine.getJokerOptions();
    if (!options || options.length === 0) return;

    // Auto-select the first unplaceable piece if stuck, else first available tray slot
    let defaultSlot = -1;
    for (let i = 0; i < 3; i++) {
      const p = this.engine.tray[i];
      if (p && !this.engine.canPlaceAnywhere(p.shape)) {
        defaultSlot = i;
        break;
      }
    }
    if (defaultSlot === -1) {
      for (let i = 0; i < 3; i++) {
        if (this.engine.tray[i]) {
          defaultSlot = i;
          break;
        }
      }
    }
    if (defaultSlot === -1) return;
    this.selectedJokerTraySlot = defaultSlot;

    // 1. Render current 3 tray slots
    this.jokerTrayGrid.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const piece = this.engine.tray[i];
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'joker-tile' + (!piece ? ' empty-slot' : i === defaultSlot ? ' selected' : '');
      tile.dataset.slot = String(i);
      const cv = document.createElement('canvas');
      const tag = document.createElement('span');
      tag.className = 'joker-tile-tag';

      if (piece) {
        this.sprites.renderPiecePreview(cv, piece, this.engine.combo);
        tag.textContent = this._t('joker_slot', { n: i + 1 });
        (function (slotIdx) {
          tile.addEventListener('click', function () {
            self.selectedJokerTraySlot = slotIdx;
            self.sound.playPickup(self.engine.combo);
            const kids = self.jokerTrayGrid.children;
            for (let k = 0; k < kids.length; k++) {
              kids[k].classList.toggle('selected', Number(kids[k].dataset.slot) === slotIdx);
            }
          });
        })(i);
      } else {
        tile.disabled = true;
        tag.textContent = this._t('joker_empty');
      }

      tile.appendChild(cv);
      tile.appendChild(tag);
      this.jokerTrayGrid.appendChild(tile);
    }

    // 2. Render 3 replacement choices
    this.jokerOptionsGrid.innerHTML = '';
    for (let j = 0; j < options.length; j++) {
      const optPiece = options[j];
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'joker-tile option-tile';
      const cv = document.createElement('canvas');
      this.sprites.renderPiecePreview(cv, optPiece, this.engine.combo);
      const tag = document.createElement('span');
      tag.className = 'joker-tile-tag';
      tag.textContent = this._t('joker_opt', { n: j + 1 });

      (function (optIdx) {
        tile.addEventListener('click', function () {
          self._applyJokerChoice(optIdx);
        });
      })(j);

      tile.appendChild(cv);
      tile.appendChild(tag);
      this.jokerOptionsGrid.appendChild(tile);
    }

    this.jokerModal.classList.remove('peeking');
    if (this.btnJokerPeek) this.btnJokerPeek.classList.remove('active');
    this._openModal(this.jokerModal);
  };

  App.prototype._applyJokerChoice = function (optionIndex) {
    const slot = this.selectedJokerTraySlot;
    const res = this.engine.applyJokerSwap(slot, optionIndex);
    if (!res) return;

    this._closeModal(this.jokerModal);
    this.sound.playJokerSwap();

    // Celebratory sparkles on the swapped tray slot!
    const center = this.renderer.layout.slotCenters[res.trayIndex];
    if (center) {
      this.particles.spawnGemBurst(center.x, center.y, this.renderer.layout.cellSize);
    }

    this._syncHUD(false);
    this._requestRender();

    if (this.engine.gameOver) {
      this._triggerGameOver();
    }
  };

  App.prototype._syncSettingsUI = function () {
    this.toggleSound.checked = this.sound.soundEnabled;
    this.toggleHaptics.checked = this.sound.hapticsEnabled;
    this.soundBtn.setAttribute('aria-pressed', String(this.sound.soundEnabled));
    this.soundBtn.classList.toggle('muted', !this.sound.soundEnabled);

    const isAdv = this.engine.mode === 'adventure';
    const isSeeded = this.engine.mode === 'seeded';
    this.menuSubtitleEl.textContent = isSeeded
      ? this._t('settings_sub_seeded', { seed: this.engine.seedCode, n: this.engine.adventureLevel })
      : isAdv
      ? this._t('settings_sub_adv', { n: this.engine.adventureLevel })
      : this._t('settings_sub_classic');
    this.btnRestart.textContent = isSeeded
      ? this._t('settings_restart_seeded', { n: this.engine.adventureLevel })
      : isAdv
      ? this._t('settings_restart_adv')
      : this._t('settings_restart_classic');

    this.menuLevelPicker.classList.toggle('hidden', !isAdv);
    if (isAdv) {
      this.lblLvlSelect.textContent = this._t('level_label', { n: this.engine.adventureLevel });
      this.btnLvlPrev.disabled = this.engine.adventureLevel <= 1;
      this.btnLvlNext.disabled = this.engine.adventureLevel >= this.engine.highestAdventureLevel;
    }
    this._syncLangButtons();
    this._syncStylePickerUI();
  };

  App.prototype._openModal = function (el) {
    el.classList.remove('hidden');
    requestAnimationFrame(function () {
      el.classList.add('visible');
    });
  };

  App.prototype._closeModal = function (el) {
    el.classList.remove('visible');
    setTimeout(function () {
      el.classList.add('hidden');
    }, 160);
  };

  App.prototype._closeModalInstant = function (el) {
    el.classList.remove('visible');
    el.classList.add('hidden');
  };

  App.prototype._needsNextFrame = function () {
    if (this.currentScreen !== 'game') return false;
    if (this.drag.active) return true;
    if (this.particles.hasActiveEffects()) return true;
    if (this.displayedScore < this._getActiveDisplayScore()) return true;
    if ((this.engine.combo || 0) >= 5) return true;
    for (let i = 0; i < 3; i++) {
      if (this.engine.tray[i] && this.engine.tray[i].spawnAnim < 1) return true;
    }
    return false;
  };

  App.prototype._requestRender = function () {
    if (this.currentScreen !== 'game') return;
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop.bind(this));
  };

  App.prototype._stopLoop = function () {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  App.prototype._loop = function (now) {
    this.rafId = null;
    if (this.currentScreen !== 'game') return;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    const targetScore = this._getActiveDisplayScore();
    if (this.displayedScore < targetScore) {
      const diff = targetScore - this.displayedScore;
      const step = Math.max(1, Math.ceil(diff * Math.min(1, dt * 16)));
      this.displayedScore = Math.min(targetScore, this.displayedScore + step);
      const formatted = this._fmtNum(this.displayedScore);
      this.scoreEl.textContent = formatted;
      this.advScoreEl.textContent = formatted;
    }

    if (this.drag.active) {
      // Crisp 40ms pop-up from tray, then instant zero-lag 1:1 finger tracking (no sluggish mud feel!)
      const pickupElapsed = now - (this.drag.startTime || 0);
      if (pickupElapsed < 40) {
        const follow = 1 - Math.exp(-52 * dt);
        this.drag.x += (this.drag.targetX - this.drag.x) * follow;
        this.drag.y += (this.drag.targetY - this.drag.y) * follow;
      } else {
        this.drag.x = this.drag.targetX;
        this.drag.y = this.drag.targetY;
      }
      this.drag.scale += (1.0 - this.drag.scale) * (1 - Math.exp(-48 * dt));
    }

    this.particles.update(dt);
    this.renderer.render(dt, this.drag);

    if (this._needsNextFrame()) {
      this.rafId = requestAnimationFrame(this._loop.bind(this));
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    global.blockBlastApp = new App();
  });
})(window);
