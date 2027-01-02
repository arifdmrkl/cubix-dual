(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  function App() {
    this.screenHome = document.getElementById('screen-home');
    this.screenGame = document.getElementById('screen-game');
    this.currentScreen = 'home';

    // Home Menu elements
    this.homeHeaderCanvas = document.getElementById('home-header-canvas');
    this.btnHomeGlobalLb = document.getElementById('btn-home-global-lb');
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

    // Rewarded Ad Joker elements
    this.btnJoker = document.getElementById('btn-joker');
    this.jokerIconEl = document.getElementById('joker-icon');
    this.jokerBtnLabel = document.getElementById('joker-btn-label');
    this.jokerCountBadge = document.getElementById('joker-count-badge');
    this.jokerModal = document.getElementById('modal-joker');
    this.jokerSheetCard = document.getElementById('joker-sheet-card');
    this.jokerSheetHandle = document.getElementById('joker-sheet-handle');
    this.btnJokerPeek = document.getElementById('btn-joker-peek');
    this.btnJokerClose = document.getElementById('btn-joker-close');
    this.btnJokerCancel = document.getElementById('btn-joker-cancel');
    this.jokerTrayGrid = document.getElementById('joker-tray-grid');
    this.jokerOptionsGrid = document.getElementById('joker-options-grid');
    this.selectedJokerTraySlot = -1;
    this.jokerCollapsed = false;
    this.jokerAdBusy = false;
    this.jokerSlide = { active: false, pointerId: null, startY: 0, startOffset: 0, lastY: 0, startTime: 0, currentOffset: 0 };

    // Friends / Seed Lobby, Rooms & Leaderboard modal
    this.friendsModal = document.getElementById('modal-friends');
    this.btnFriendsClose = document.getElementById('btn-friends-close');
    this.tabFriendsActive = document.getElementById('tab-friends-active');
    this.tabFriendsRooms = document.getElementById('tab-friends-rooms');
    this.roomsCountBadge = document.getElementById('rooms-count-badge');
    this.panelFriendsActive = document.getElementById('panel-friends-active');
    this.panelFriendsRooms = document.getElementById('panel-friends-rooms');
    this.roomsList = document.getElementById('rooms-list');
    this.btnRoomsCreate = document.getElementById('btn-rooms-create');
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

    // Global Classic & Adventure Leaderboard modal
    this.globalLbModal = document.getElementById('modal-global-lb');
    this.btnGlobalClose = document.getElementById('btn-global-close');
    this.tabGlobalClassic = document.getElementById('tab-global-classic');
    this.tabGlobalAdventure = document.getElementById('tab-global-adventure');
    this.inputGlobalName = document.getElementById('input-global-name');
    this.btnGlobalSync = document.getElementById('btn-global-sync');
    this.globalListLabel = document.getElementById('global-list-label');
    this.globalStatusPill = document.getElementById('global-status-pill');
    this.btnGlobalRefresh = document.getElementById('btn-global-refresh');
    this.globalLbList = document.getElementById('global-lb-list');
    this.globalFeedback = document.getElementById('global-feedback');

    // Warning Confirmation Pop-Up modal
    this.confirmModal = document.getElementById('modal-confirm');
    this.confirmIcon = document.getElementById('confirm-icon');
    this.confirmTitle = document.getElementById('confirm-title');
    this.confirmMessage = document.getElementById('confirm-message');
    this.btnConfirmCancel = document.getElementById('btn-confirm-cancel');
    this.btnConfirmOk = document.getElementById('btn-confirm-ok');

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
    this.ads = typeof BlockBlast.AdManager === 'function' ? new BlockBlast.AdManager() : null;

    this.displayedScore = 0;
    this.lastGlobalSyncAt = 0;
    this.lastTime = 0;
    this.modalTimer = null;
    this.rafId = null;
    this.headerRafId = null;
    this.headerLastTime = 0;
    this.headerBlocks = [];
    this.headerWidth = 0;
    this.headerHeight = 0;
    this.friendsTab = 'active';
    this.globalLbMode = 'classic';
    this.lastGlobalEntries = [];
    this.lastGlobalSource = 'local';
    this.confirmCallback = null;
    this.lastSeededSubmission = null;
    this.seedInputDebounce = null;
    this.lbPollInterval = null;
    this.namePhInterval = null;
    this.lastFetchedRoom = { seed: '', leader: '', resetEpoch: 1, entries: [], kickedMap: {}, fetchedFromRemote: false };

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
      this._renderLeaderboardList(this.lastFetchedRoom.entries || [], this.leaderboard.onlineMode || 'local', this.lastFetchedRoom);
      this._syncLeaderBar(this.inputSeedCode.value, this.lastFetchedRoom);
      this._syncStartSeededButton(this.inputSeedCode.value, this.lastFetchedRoom.resetEpoch);
      if (this.friendsTab === 'rooms') this._renderRoomsList();
    }
    if (!this.globalLbModal.classList.contains('hidden')) {
      this._setGlobalTab(this.globalLbMode, false);
      this._renderGlobalLeaderboard(this.lastGlobalEntries, this.lastGlobalSource);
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
    this.leaderboard.ensurePlayerName();
    if (this.ads) this.ads.init();
    this._syncLangButtons();
    this._buildStylePickers();
    this._renderHomeLogo();
    this._syncHomeUI();
    this._syncSettingsUI();
    this._bindEvents();
    this._registerServiceWorker();
    // Seed joined-rooms history from last active seed on first run
    const existingSeed = this.leaderboard.getLastSeed();
    if (existingSeed && this.leaderboard.getJoinedRooms().length === 0) {
      const localMeta = this.leaderboard.getLocalRoom(existingSeed);
      this.leaderboard.recordJoinedRoom(existingSeed, {
        leader: localMeta.leader || '',
        playerCount: (localMeta.entries || []).length,
      });
    }
    this._initHomeHeaderMarquee();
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
    if (this.currentScreen === 'home') {
      this._drawHomeHeaderFrame(0);
    } else if (this.currentScreen === 'game') {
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

  /* ==================== MAIN MENU HEADER SCROLLING BLOCKS ==================== */

  App.prototype._initHomeHeaderMarquee = function () {
    const marqueePool = BlockBlast.SHAPES.filter(function (s) {
      return s.cellCount >= 2 && s.cellCount <= 4 && s.id.indexOf('diag') !== 0;
    });
    this._marqueeShapes = marqueePool.length > 0 ? marqueePool : BlockBlast.SHAPES;
    this.headerBlocks = [];
  };

  App.prototype._spawnHomeHeaderBlocks = function (width, height) {
    const shapes = this._marqueeShapes || BlockBlast.SHAPES;
    const colors = BlockBlast.COLOR_IDS;
    const lanes = [
      { yFrac: 0.14, cellSize: 18, speed: 24, alpha: 0.30 },
      { yFrac: 0.44, cellSize: 22, speed: 34, alpha: 0.40 },
      { yFrac: 0.74, cellSize: 19, speed: 28, alpha: 0.34 },
    ];
    const blocks = [];
    const span = Math.max(width + 260, 560);
    let shapeCursor = 0;
    let colorCursor = 0;

    for (let l = 0; l < lanes.length; l++) {
      const lane = lanes[l];
      const spacing = Math.max(118, Math.round(lane.cellSize * 5.6));
      const count = Math.max(4, Math.ceil(span / spacing));
      const step = span / count;
      for (let i = 0; i < count; i++) {
        const shape = shapes[(shapeCursor * 3 + l * 2) % shapes.length];
        const colorId = colors[(colorCursor + l * 2) % colors.length];
        shapeCursor++;
        colorCursor++;
        const jitterX = ((i * 37 + l * 23) % 26) - 13;
        const baseY = Math.round(height * lane.yFrac - (shape.rows * lane.cellSize) / 2);
        blocks.push({
          lane: l,
          shape: shape,
          colorId: colorId,
          cellSize: lane.cellSize,
          speed: lane.speed,
          alpha: lane.alpha,
          x: i * step + l * 46 + jitterX,
          y: Math.max(6, Math.min(height - shape.rows * lane.cellSize - 4, baseY)),
          phase: (i * 0.9 + l * 1.7) % (Math.PI * 2),
        });
      }
    }
    this.headerBlocks = blocks;
  };

  App.prototype._resizeHomeHeaderCanvas = function () {
    if (!this.homeHeaderCanvas || !this.screenHome) return;
    const homeRect = this.screenHome.getBoundingClientRect();
    const w = Math.max(320, Math.round(homeRect.width || window.innerWidth || 390));
    let targetH = 248;
    if (this.btnPlayClassic) {
      const classicRect = this.btnPlayClassic.getBoundingClientRect();
      if (classicRect.top > homeRect.top + 80) {
        targetH = Math.round(classicRect.top - homeRect.top + 10);
      }
    }
    targetH = Math.max(180, Math.min(360, targetH));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.homeHeaderCanvas.style.height = targetH + 'px';
    if (
      this.headerWidth !== w ||
      this.headerHeight !== targetH ||
      this.homeHeaderCanvas.width !== Math.round(w * dpr)
    ) {
      this.headerWidth = w;
      this.headerHeight = targetH;
      this.homeHeaderCanvas.width = Math.round(w * dpr);
      this.homeHeaderCanvas.height = Math.round(targetH * dpr);
      this._spawnHomeHeaderBlocks(w, targetH);
    }
  };

  App.prototype._startHomeHeaderLoop = function () {
    if (!this.homeHeaderCanvas || this.currentScreen !== 'home') return;
    this._stopHomeHeaderLoop();
    const self = this;
    requestAnimationFrame(function () {
      if (self.currentScreen !== 'home') return;
      self._resizeHomeHeaderCanvas();
      self.headerLastTime = performance.now();
      const tick = function (now) {
        self.headerRafId = null;
        if (self.currentScreen !== 'home' || document.hidden) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - self.headerLastTime) / 1000));
        self.headerLastTime = now;
        self._drawHomeHeaderFrame(dt);
        self.headerRafId = requestAnimationFrame(tick);
      };
      self._drawHomeHeaderFrame(0);
      self.headerRafId = requestAnimationFrame(tick);
    });
  };

  App.prototype._stopHomeHeaderLoop = function () {
    if (this.headerRafId !== null) {
      cancelAnimationFrame(this.headerRafId);
      this.headerRafId = null;
    }
  };

  App.prototype._drawHomeHeaderFrame = function (dt) {
    if (!this.homeHeaderCanvas || !this.headerWidth || !this.headerHeight) return;
    const ctx = this.homeHeaderCanvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.sprites.setDpr(dpr);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.headerWidth, this.headerHeight);

    const blocks = this.headerBlocks;
    const shapes = this._marqueeShapes || BlockBlast.SHAPES;
    const colors = BlockBlast.COLOR_IDS;

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      b.x -= b.speed * dt;
      b.phase += dt * 1.1;

      const shapeW = b.shape.cols * b.cellSize;
      if (b.x + shapeW < -24) {
        let rightmost = this.headerWidth + 16;
        for (let k = 0; k < blocks.length; k++) {
          if (blocks[k].lane === b.lane) {
            const edge = blocks[k].x + blocks[k].shape.cols * blocks[k].cellSize;
            if (edge > rightmost) rightmost = edge;
          }
        }
        b.x = rightmost + Math.max(46, Math.round(b.cellSize * 2.5));
        b.shape = shapes[(Math.floor(Math.random() * shapes.length)) % shapes.length];
        b.colorId = colors[(Math.floor(Math.random() * colors.length)) % colors.length];
      }

      if (b.x > this.headerWidth + 20) continue;

      const bobY = Math.sin(b.phase) * 2.5;
      ctx.globalAlpha = b.alpha;
      const cells = b.shape.cells;
      for (let c = 0; c < cells.length; c++) {
        const cell = cells[c];
        const sprite = this.sprites.getBlockSprite(b.cellSize, b.colorId, 0, cell, false);
        ctx.drawImage(
          sprite,
          Math.round(b.x + cell.c * b.cellSize),
          Math.round(b.y + bobY + cell.r * b.cellSize),
          b.cellSize,
          b.cellSize
        );
      }
    }

    ctx.restore();
  };

  App.prototype._showHome = function (saveActiveGame) {
    if (saveActiveGame && this.currentScreen === 'game' && !this.engine.gameOver) {
      this.engine.saveState();
      if (this.engine.mode === 'seeded' && this.engine.runTracker && this.engine.runTracker.movesCount > 0) {
        this._submitCurrentSeededProgress();
      } else if (
        (this.engine.mode === 'classic' || this.engine.mode === 'adventure') &&
        this.engine.piecesPlaced > 0
      ) {
        this._submitGlobalProgress(this.engine.mode, true);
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
    this._startHomeHeaderLoop();
  };

  App.prototype._enterGameMode = function (mode, seedCode, serverResetEpoch, epochConfirmed) {
    this._stopHomeHeaderLoop();
    this.sound.unlock();
    this.sound.playPickup(0);

    if (mode === 'seeded') {
      const norm = BlockBlast.AntiCheat.normalizeSeedCode(seedCode) || BlockBlast.AntiCheat.generateSeedCode();
      this.leaderboard.setLastSeed(norm);
      const localRoom = this.leaderboard.getLocalRoom(norm);
      this.leaderboard.recordJoinedRoom(norm, {
        leader: localRoom.leader || '',
        playerCount: (localRoom.entries || []).length,
      });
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

  /* ==================== WARNING CONFIRMATION POP-UP ==================== */

  App.prototype._showConfirmModal = function (opts) {
    this.confirmIcon.textContent = (opts && opts.icon) || '⚠️';
    this.confirmTitle.textContent = (opts && opts.title) || this._t('confirm_ok');
    this.confirmMessage.textContent = (opts && opts.message) || '';
    this.btnConfirmOk.textContent = (opts && opts.okText) || this._t('confirm_ok');
    this.btnConfirmOk.classList.toggle('warn-tone', !!(opts && opts.tone === 'warn'));
    this.confirmCallback = opts && typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
    this._openModal(this.confirmModal);
  };

  App.prototype._closeConfirmModal = function () {
    this.confirmCallback = null;
    this._closeModal(this.confirmModal);
  };

  /* ==================== GLOBAL CLASSIC & ADVENTURE LEADERBOARDS ==================== */

  App.prototype._openGlobalLeaderboard = function (defaultMode) {
    const self = this;
    const mode = defaultMode === 'adventure' ? 'adventure' : 'classic';
    const savedName = this.leaderboard.ensurePlayerName();
    this.inputGlobalName.value = savedName || '';
    this._setGlobalFeedback('', false);
    this._setGlobalTab(mode, false);
    this._openModal(this.globalLbModal);
    // Automatically register/sync player's latest progress as soon as leaderboard opens!
    this._submitGlobalProgress(mode, true).then(function () {
      if (!self.globalLbModal.classList.contains('hidden') && self.globalLbMode === mode) {
        self._refreshGlobalLeaderboard(mode);
      }
    });
    this._refreshGlobalLeaderboard(mode);
  };

  App.prototype._setGlobalTab = function (mode, shouldFetch) {
    const self = this;
    this.globalLbMode = mode === 'adventure' ? 'adventure' : 'classic';
    const isAdv = this.globalLbMode === 'adventure';
    this.tabGlobalClassic.classList.toggle('active', !isAdv);
    this.tabGlobalClassic.setAttribute('aria-selected', String(!isAdv));
    this.tabGlobalAdventure.classList.toggle('active', isAdv);
    this.tabGlobalAdventure.setAttribute('aria-selected', String(isAdv));
    this.globalListLabel.textContent = isAdv
      ? this._t('global_adventure_heading')
      : this._t('global_classic_heading');
    if (shouldFetch) {
      this._setGlobalFeedback('', false);
      this._submitGlobalProgress(this.globalLbMode, true).then(function () {
        if (!self.globalLbModal.classList.contains('hidden')) {
          self._refreshGlobalLeaderboard(self.globalLbMode);
        }
      });
      this._refreshGlobalLeaderboard(this.globalLbMode);
    }
  };

  App.prototype._setGlobalFeedback = function (msg, isError) {
    if (!msg) {
      this.globalFeedback.classList.add('hidden');
      this.globalFeedback.textContent = '';
      return;
    }
    this.globalFeedback.textContent = msg;
    this.globalFeedback.classList.toggle('error', !!isError);
    this.globalFeedback.classList.remove('hidden');
  };

  App.prototype._refreshGlobalLeaderboard = function (mode) {
    const self = this;
    const m = mode === 'adventure' ? 'adventure' : 'classic';
    this.leaderboard.fetchGlobalBoard(m).then(function (res) {
      if (self.globalLbMode !== m) return;
      self.lastGlobalEntries = (res && res.entries) || [];
      self.lastGlobalSource = (res && res.source) || 'local';
      self._renderGlobalLeaderboard(self.lastGlobalEntries, self.lastGlobalSource);
    });
  };

  App.prototype._submitGlobalProgress = function (modeOverride, silent) {
    const self = this;
    const mode = modeOverride === 'adventure' ? 'adventure' : 'classic';
    const autoName = this.leaderboard.ensurePlayerName();

    const rawName = silent
      ? autoName
      : this.inputGlobalName.value || autoName || this._t('default_player');
    const cleanName = this.leaderboard.setPlayerName(rawName);
    if (!silent) this.inputGlobalName.value = cleanName;

    const submission = this.engine.buildGlobalSubmission(mode, cleanName);
    if (!submission) {
      if (!silent) this._setGlobalFeedback(this._t('global_sync_none'), true);
      return Promise.resolve(null);
    }

    this.lastGlobalSyncAt = Date.now();
    return this.leaderboard.submitGlobalRun(submission).then(function (res) {
      if (!silent) {
        if (!res || !res.ok) {
          self._setGlobalFeedback((res && res.reason) || self._t('global_sync_none'), true);
        } else {
          self.lastGlobalEntries = res.entries || [];
          self.lastGlobalSource = res.source || 'local';
          if (self.globalLbMode === mode) {
            self._renderGlobalLeaderboard(self.lastGlobalEntries, self.lastGlobalSource);
          }
          self._setGlobalFeedback(self._t('global_sync_ok'), false);
        }
      }
      return res;
    });
  };

  App.prototype._renderGlobalLeaderboard = function (entries, source) {
    const self = this;
    const mode = this.globalLbMode;
    this.globalStatusPill.classList.toggle('live', source === 'cloud' || source === 'wifi');
    this.globalStatusPill.textContent =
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
    const hiddenCount = allEntries.length - visibleEntries.length;

    const myName = (this.inputGlobalName.value || this.leaderboard.getPlayerName() || '').trim().toLowerCase();

    this.globalLbList.innerHTML = '';
    if (visibleEntries.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = this._t('global_empty');
      this.globalLbList.appendChild(empty);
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
      meta.textContent =
        mode === 'adventure'
          ? this._t('global_adv_meta', { lvl: e.levelReached || 1, combo: e.maxCombo || 0 })
          : this._t('global_classic_meta', { lines: e.totalLines || 0, combo: e.maxCombo || 0 });

      player.appendChild(nameEl);
      player.appendChild(meta);

      const rightCol = document.createElement('div');
      rightCol.className = 'lb-row-right';

      const scoreEl = document.createElement('div');
      scoreEl.className = 'lb-score';
      scoreEl.textContent =
        mode === 'adventure'
          ? this._t('level_short', { n: e.levelReached || 1 }) + ' • ' + this._fmtNum(e.score || 0)
          : this._fmtNum(e.score || 0);
      rightCol.appendChild(scoreEl);

      const isSelf = myName && String(e.playerName || '').trim().toLowerCase() === myName;
      if (!isSelf) {
        const actions = document.createElement('div');
        actions.className = 'lb-row-actions';
        const hideBtn = document.createElement('button');
        hideBtn.type = 'button';
        hideBtn.className = 'lb-action-btn lb-btn-hide';
        hideBtn.title = this._t('lb_hide_title');
        hideBtn.textContent = '👁 ' + this._t('lb_hide_btn');
        (function (pName) {
          hideBtn.addEventListener('click', function () {
            self._showConfirmModal({
              icon: '👁️',
              title: self._t('confirm_hide_title'),
              message: self._t('confirm_hide_msg', { name: pName }),
              okText: self._t('confirm_hide_ok'),
              tone: 'warn',
              onConfirm: function () {
                self._hidePlayer(pName);
                self._setGlobalFeedback(self._t('lb_hidden_msg', { name: pName }), false);
                self._renderGlobalLeaderboard(entries, source);
              },
            });
          });
        })(e.playerName);
        actions.appendChild(hideBtn);
        rightCol.appendChild(actions);
      }

      row.appendChild(rank);
      row.appendChild(player);
      row.appendChild(rightCol);
      this.globalLbList.appendChild(row);
    }

    if (hiddenCount > 0) {
      const unhideBtn = document.createElement('button');
      unhideBtn.type = 'button';
      unhideBtn.className = 'btn-secondary';
      unhideBtn.style.marginTop = '6px';
      unhideBtn.style.padding = '7px 10px';
      unhideBtn.style.fontSize = '12px';
      unhideBtn.textContent = this._t('lb_unhide_btn', { n: hiddenCount });
      unhideBtn.addEventListener('click', function () {
        try { localStorage.removeItem('cubix_dual_hidden_players_v1'); } catch (err) {}
        self._renderGlobalLeaderboard(entries, source);
      });
      this.globalLbList.appendChild(unhideBtn);
    }
  };

  /* ==================== FRIENDS MODAL, MULTI-ROOMS & LEADERBOARD ==================== */

  App.prototype._setFriendsTab = function (tab) {
    this.friendsTab = tab === 'rooms' ? 'rooms' : 'active';
    const isRooms = this.friendsTab === 'rooms';
    this.tabFriendsActive.classList.toggle('active', !isRooms);
    this.tabFriendsActive.setAttribute('aria-selected', String(!isRooms));
    this.tabFriendsRooms.classList.toggle('active', isRooms);
    this.tabFriendsRooms.setAttribute('aria-selected', String(isRooms));
    this.panelFriendsActive.classList.toggle('hidden', isRooms);
    this.panelFriendsRooms.classList.toggle('hidden', !isRooms);
    this._syncRoomsCountBadge();
    if (isRooms) {
      this._renderRoomsList();
    }
  };

  App.prototype._syncRoomsCountBadge = function () {
    if (!this.roomsCountBadge) return;
    const rooms = this.leaderboard.getJoinedRooms();
    this.roomsCountBadge.textContent = String(rooms.length);
  };

  App.prototype._renderRoomsList = function () {
    const self = this;
    const rooms = this.leaderboard.getJoinedRooms();
    this._syncRoomsCountBadge();
    this.roomsList.innerHTML = '';

    if (rooms.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = this._t('rooms_empty');
      this.roomsList.appendChild(empty);
      return;
    }

    const activeSeed = BlockBlast.AntiCheat.normalizeSeedCode(this.inputSeedCode.value);
    const myName = this.inputPlayerName.value || this.leaderboard.getPlayerName() || '';

    for (let i = 0; i < rooms.length; i++) {
      const room = rooms[i];
      const localRoom = this.leaderboard.getLocalRoom(room.seed);
      const saved = this.engine.getSavedSeedSummary(room.seed, 0);
      const isLeader = this.leaderboard.canPlayerKick(room.seed, myName, {
        leader: room.leader || localRoom.leader || '',
      });

      const card = document.createElement('div');
      card.className = 'room-card' + (room.seed === activeSeed ? ' current' : '');

      const info = document.createElement('div');
      info.className = 'room-card-info';

      const head = document.createElement('div');
      head.className = 'room-card-head';

      const codeEl = document.createElement('span');
      codeEl.className = 'room-code-text';
      codeEl.textContent = room.seed;
      head.appendChild(codeEl);

      if (isLeader) {
        const badge = document.createElement('span');
        badge.className = 'room-leader-pill';
        badge.textContent = this._t('rooms_leader_tag');
        head.appendChild(badge);
      }

      const meta = document.createElement('div');
      meta.className = 'room-card-meta';
      const progressText =
        saved && (saved.moves > 0 || saved.level > 1 || saved.score > 0)
          ? this._t('rooms_saved_meta', { lvl: saved.level, score: this._fmtNum(saved.score) })
          : this._t('rooms_fresh_meta');
      const pCount = Math.max(room.playerCount || 0, (localRoom.entries || []).length);
      meta.textContent =
        pCount > 0 ? progressText + ' • ' + this._t('rooms_players_meta', { n: pCount }) : progressText;

      info.appendChild(head);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'room-card-actions';

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'room-open-btn';
      openBtn.textContent = this._t('rooms_open_btn');
      (function (seedCode) {
        openBtn.addEventListener('click', function () {
          self.sound.playPickup(0);
          self.inputSeedCode.value = seedCode;
          self.leaderboard.setLastSeed(seedCode);
          self._setFriendsTab('active');
          self._setFriendsFeedback('', false);
          self._syncStartSeededButton(seedCode);
          self._refreshLeaderboard(seedCode);
        });
      })(room.seed);

      const leaveBtn = document.createElement('button');
      leaveBtn.type = 'button';
      leaveBtn.className = 'room-leave-btn';
      leaveBtn.textContent = this._t('rooms_leave_btn');
      (function (seedCode) {
        leaveBtn.addEventListener('click', function () {
          self._showConfirmModal({
            icon: '🚪',
            title: self._t('confirm_leave_title'),
            message: self._t('confirm_leave_msg', { seed: seedCode }),
            okText: self._t('confirm_leave_ok'),
            tone: 'danger',
            onConfirm: function () {
              self.leaderboard.leaveJoinedRoom(seedCode);
              self._renderRoomsList();
            },
          });
        });
      })(room.seed);

      actions.appendChild(openBtn);
      actions.appendChild(leaveBtn);

      card.appendChild(info);
      card.appendChild(actions);
      this.roomsList.appendChild(card);
    }
  };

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
    this._setFriendsTab('active');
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
      if (!self.friendsModal.classList.contains('hidden') && self.friendsTab === 'active') {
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

  App.prototype._syncLeaderBar = function (seed, room) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed || this.inputSeedCode.value);
    const r = room || this.lastFetchedRoom || { leader: '', resetEpoch: 1, entries: [] };
    const topName = r.entries && r.entries.length > 0 ? r.entries[0].playerName : '';
    const displayLeader = r.leader || topName || '';
    this.lbLeaderLabel.textContent = displayLeader
      ? this._t('lb_leader_name', { name: displayLeader })
      : this._t('lb_leader_you');

    const currentName = this.inputPlayerName.value || this.leaderboard.getPlayerName() || '';
    const canReset = norm.length >= 3 && this.leaderboard.canPlayerResetRoom(norm, currentName, r);
    this.btnResetRoom.classList.toggle('hidden', !canReset);
  };

  App.prototype._refreshLeaderboard = function (seed) {
    const self = this;
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed || this.inputSeedCode.value);
    if (!norm) {
      this.lastFetchedRoom = { seed: '', leader: '', resetEpoch: 1, entries: [], kickedMap: {}, fetchedFromRemote: false };
      this._renderLeaderboardList([], 'local', this.lastFetchedRoom);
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
        kickedMap: res.kickedMap || {},
        fetchedFromRemote: isCloudOrWifi,
      };
      if (room.entries.length > 0 || room.leader || self.leaderboard.isSeedCreatedLocally(norm)) {
        self.leaderboard.recordJoinedRoom(norm, {
          leader: room.leader,
          playerCount: room.entries.length,
        });
        self._syncRoomsCountBadge();
      }
      if (!currentInputNorm || currentInputNorm === norm) {
        self.lastFetchedRoom = room;
        self._renderLeaderboardList(room.entries, res.source || 'local', room);
        self._syncLeaderBar(norm, room);
        const myName = self.inputPlayerName.value || self.leaderboard.getPlayerName() || '';
        if (myName && self.leaderboard.isPlayerKicked(myName, room.kickedMap)) {
          self._setFriendsFeedback(self._t('lb_kicked_self_notice'), true);
        }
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

  App.prototype._renderLeaderboardList = function (entries, source, roomMeta) {
    const self = this;
    const room = roomMeta || this.lastFetchedRoom || { seed: '', leader: '', resetEpoch: 1 };
    const activeSeed = BlockBlast.AntiCheat.normalizeSeedCode(this.inputSeedCode.value || room.seed);
    const currentRawName = this.inputPlayerName.value || this.leaderboard.getPlayerName() || '';
    const currentLower = currentRawName.trim().toLowerCase();
    const canKick =
      activeSeed.length >= 3 &&
      this.leaderboard.canPlayerKick(activeSeed, currentRawName, room);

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

      const rightCol = document.createElement('div');
      rightCol.className = 'lb-row-right';

      const scoreEl = document.createElement('div');
      scoreEl.className = 'lb-score';
      scoreEl.textContent = this._fmtNum(e.score || 0);
      rightCol.appendChild(scoreEl);

      const isSelf = currentLower && String(e.playerName || '').trim().toLowerCase() === currentLower;
      if (!isSelf) {
        const actions = document.createElement('div');
        actions.className = 'lb-row-actions';

        const hideBtn = document.createElement('button');
        hideBtn.type = 'button';
        hideBtn.className = 'lb-action-btn lb-btn-hide';
        hideBtn.title = this._t('lb_hide_title');
        hideBtn.textContent = '👁 ' + this._t('lb_hide_btn');
        (function (pName) {
          hideBtn.addEventListener('click', function () {
            self._showConfirmModal({
              icon: '👁️',
              title: self._t('confirm_hide_title'),
              message: self._t('confirm_hide_msg', { name: pName }),
              okText: self._t('confirm_hide_ok'),
              tone: 'warn',
              onConfirm: function () {
                self._hidePlayer(pName);
                self._setFriendsFeedback(self._t('lb_hidden_msg', { name: pName }), false);
                self._renderLeaderboardList(entries, source, room);
              },
            });
          });
        })(e.playerName);
        actions.appendChild(hideBtn);

        if (canKick) {
          const kickBtn = document.createElement('button');
          kickBtn.type = 'button';
          kickBtn.className = 'lb-action-btn lb-btn-kick';
          kickBtn.title = this._t('lb_kick_title');
          kickBtn.textContent = '🚫 ' + this._t('lb_kick_btn');
          (function (pName) {
            kickBtn.addEventListener('click', function () {
              self._showConfirmModal({
                icon: '🚫',
                title: self._t('confirm_kick_title'),
                message: self._t('confirm_kick_msg', { name: pName, seed: activeSeed }),
                okText: self._t('confirm_kick_ok'),
                tone: 'danger',
                onConfirm: function () {
                  const leaderName = self.inputPlayerName.value || self.leaderboard.getPlayerName() || room.leader || self._t('default_player');
                  self.leaderboard.kickPlayer(activeSeed, pName, leaderName).then(function (res) {
                    if (!res || !res.ok) {
                      self._setFriendsFeedback((res && res.reason) || self._t('fb_reset_denied'), true);
                      return;
                    }
                    self.lastFetchedRoom = {
                      seed: activeSeed,
                      leader: res.leader || room.leader || leaderName,
                      resetEpoch: res.resetEpoch || room.resetEpoch || 1,
                      entries: res.entries || [],
                      kickedMap: res.kickedMap || {},
                      fetchedFromRemote: res.source === 'cloud',
                    };
                    self._renderLeaderboardList(self.lastFetchedRoom.entries, res.source || source, self.lastFetchedRoom);
                    self._syncLeaderBar(activeSeed, self.lastFetchedRoom);
                    self._setFriendsFeedback(self._t('lb_kicked_ok', { name: pName }), false);
                  });
                },
              });
            });
          })(e.playerName);
          actions.appendChild(kickBtn);
        }

        rightCol.appendChild(actions);
      }

      row.appendChild(rank);
      row.appendChild(player);
      row.appendChild(rightCol);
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
        self._renderLeaderboardList(entries, source, room);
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

    // Main Menu Global Leaderboard button & mode cards
    if (this.btnHomeGlobalLb) {
      this.btnHomeGlobalLb.addEventListener('click', function () {
        self.sound.unlock();
        self.sound.playPickup(0);
        self._openGlobalLeaderboard('classic');
      });
    }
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

    // Global Leaderboard modal controls
    this.btnGlobalClose.addEventListener('click', function () {
      self._closeModal(self.globalLbModal);
    });
    this.globalLbModal.addEventListener('click', function (e) {
      if (e.target === self.globalLbModal) self._closeModal(self.globalLbModal);
    });
    this.tabGlobalClassic.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._setGlobalTab('classic', true);
    });
    this.tabGlobalAdventure.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._setGlobalTab('adventure', true);
    });
    this.btnGlobalRefresh.addEventListener('click', function () {
      self._refreshGlobalLeaderboard(self.globalLbMode);
    });
    this.btnGlobalSync.addEventListener('click', function () {
      self.sound.playPickup(1);
      self._submitGlobalProgress(self.globalLbMode, false);
    });

    // Warning Confirmation Pop-Up controls
    this.btnConfirmCancel.addEventListener('click', function () {
      self._closeConfirmModal();
    });
    this.confirmModal.addEventListener('click', function (e) {
      if (e.target === self.confirmModal) self._closeConfirmModal();
    });
    this.btnConfirmOk.addEventListener('click', function () {
      const cb = self.confirmCallback;
      self._closeConfirmModal();
      if (cb) cb();
    });

    // Friends modal tabs & controls
    this.tabFriendsActive.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._setFriendsTab('active');
    });
    this.tabFriendsRooms.addEventListener('click', function () {
      self.sound.playPickup(0);
      self._setFriendsTab('rooms');
    });
    this.btnRoomsCreate.addEventListener('click', function () {
      const code = BlockBlast.AntiCheat.generateSeedCode();
      const myName = self.inputPlayerName.value || self.leaderboard.getPlayerName() || '';
      self.leaderboard.markSeedCreatedLocally(code);
      self.leaderboard.recordJoinedRoom(code, { leader: myName, playerCount: 0 });
      self.inputSeedCode.value = code;
      self.sound.playPickup(1);
      self._setFriendsTab('active');
      self._setFriendsFeedback(self._t('fb_new_seed', { code: code }), false);
      self._syncStartSeededButton(code, 1);
      self._refreshLeaderboard(code);
    });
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
      const myName = self.inputPlayerName.value || self.leaderboard.getPlayerName() || '';
      self.leaderboard.markSeedCreatedLocally(code);
      self.leaderboard.recordJoinedRoom(code, { leader: myName, playerCount: 0 });
      self.inputSeedCode.value = code;
      self.sound.playPickup(1);
      self._syncRoomsCountBadge();
      self._setFriendsFeedback(self._t('fb_new_seed', { code: code }), false);
      self._syncStartSeededButton(code, 1);
      self._refreshLeaderboard(code);
    });
    this.inputPlayerName.addEventListener('input', function () {
      self._syncLeaderBar(self.inputSeedCode.value, self.lastFetchedRoom);
      self._renderLeaderboardList(self.lastFetchedRoom.entries || [], self.leaderboard.onlineMode || 'local', self.lastFetchedRoom);
    });
    this.btnResetRoom.addEventListener('click', function () {
      const seed = BlockBlast.AntiCheat.normalizeSeedCode(self.inputSeedCode.value);
      const name = self.leaderboard.setPlayerName(self.inputPlayerName.value || self._t('default_player'));
      if (!seed || seed.length < 3) return;

      self._showConfirmModal({
        icon: '⚠️',
        title: self._t('confirm_reset_title'),
        message: self._t('confirm_reset_msg', { seed: seed }),
        okText: self._t('confirm_reset_ok'),
        tone: 'danger',
        onConfirm: function () {
          self.leaderboard.resetRoom(seed, name).then(function (res) {
            if (!res.ok) {
              self._setFriendsFeedback(res.reason || self._t('fb_reset_denied'), true);
              return;
            }
            self.engine.clearSavedState('seeded', seed);
            self.lastFetchedRoom = { seed: seed, leader: res.leader || name, resetEpoch: res.resetEpoch || 2, entries: [], kickedMap: {}, fetchedFromRemote: true };
            self._renderLeaderboardList([], res.source || 'local', self.lastFetchedRoom);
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
        },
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
      self.leaderboard.recordJoinedRoom(seed, {
        leader: matchesFetched ? self.lastFetchedRoom.leader : localRoom.leader || name,
        playerCount: matchesFetched ? (self.lastFetchedRoom.entries || []).length : (localRoom.entries || []).length,
      });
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
      self._stopHomeHeaderLoop();
      self._stopLeaderboardPolling();
      self.sound.suspend();
      if (self.currentScreen === 'game' && !self.engine.gameOver) {
        self.engine.saveState();
      }
    });
    window.addEventListener('pageshow', function () {
      self.sound.resume();
      if (self.currentScreen === 'game') self._requestRender();
      else if (self.currentScreen === 'home') self._startHomeHeaderLoop();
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
        self._stopHomeHeaderLoop();
        self._stopLeaderboardPolling();
        self.sound.suspend();
        if (self.currentScreen === 'game' && !self.engine.gameOver) {
          self.engine.saveState();
        }
      } else {
        self.sound.resume();
        if (self.currentScreen === 'game') {
          self._requestRender();
        } else if (self.currentScreen === 'home') {
          self._startHomeHeaderLoop();
        }
        if (!self.friendsModal.classList.contains('hidden')) {
          if (self.friendsTab === 'active') self._refreshLeaderboard(self.inputSeedCode.value);
          self._stopLeaderboardPolling();
          self.lbPollInterval = setInterval(function () {
            if (!self.friendsModal.classList.contains('hidden') && self.friendsTab === 'active') {
              self._refreshLeaderboard(self.inputSeedCode.value);
            }
          }, 4000);
        }
      }
    });

    // In-game leaderboard buttons (Friends room in Seeded mode, Global Leaderboard in Classic/Adventure)
    this.btnLeaderboard.addEventListener('click', function () {
      self.sound.playPickup(0);
      if (self.engine.mode === 'seeded') {
        self._openFriendsModal(self.engine.seedCode);
      } else {
        self._openGlobalLeaderboard(self.engine.mode);
      }
    });
    this.gameModeChip.addEventListener('click', function () {
      self.sound.playPickup(0);
      if (self.engine.mode === 'seeded') {
        self._openFriendsModal(self.engine.seedCode);
      } else {
        self._openGlobalLeaderboard(self.engine.mode);
      }
    });

    // Rewarded Ad Joker modal & interactive slide-down sheet controls
    this.btnJoker.addEventListener('click', function () {
      if (self.engine.gameOver || self.engine.levelComplete || self.engine.isTrayEmpty() || self.jokerAdBusy) return;
      self.sound.unlock();
      if (self.engine.jokerCharges > 0) {
        self.sound.playPickup(self.engine.combo);
        self._openJokerModal();
      } else {
        self.sound.playPickup(0);
        self._requestRewardedJoker();
      }
    });
    if (this.btnJokerPeek) {
      this.btnJokerPeek.addEventListener('click', function (e) {
        e.stopPropagation();
        self.sound.playPickup(0);
        self._setJokerCollapsed(!self.jokerCollapsed);
      });
    }
    this._bindJokerSheetSlide();
    this.btnJokerClose.addEventListener('click', function () {
      self._closeJokerModal();
    });
    this.btnJokerCancel.addEventListener('click', function () {
      self._closeJokerModal();
    });
    this.jokerModal.addEventListener('click', function (e) {
      if (e.target === self.jokerModal) {
        self._closeJokerModal();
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
      if (self.engine.mode === 'seeded') {
        self._openFriendsModal(self.engine.seedCode);
      } else {
        self._openGlobalLeaderboard(self.engine.mode);
      }
    });

    window.addEventListener('resize', function () {
      if (self.currentScreen === 'game') {
        self._handleResize();
        self._requestRender();
      } else if (self.currentScreen === 'home') {
        self._resizeHomeHeaderCanvas();
        self._drawHomeHeaderFrame(0);
      }
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () {
        if (self.currentScreen === 'game') {
          self._handleResize();
          self._requestRender();
        } else if (self.currentScreen === 'home') {
          self._resizeHomeHeaderCanvas();
          self._drawHomeHeaderFrame(0);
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

    // Strict bounds: block must be positioned directly over board cells (no jumping from outside!)
    if (
      floatCol < -0.46 ||
      floatRow < -0.46 ||
      floatCol > BlockBlast.BOARD_SIZE - shape.cols + 0.46 ||
      floatRow > BlockBlast.BOARD_SIZE - shape.rows + 0.46
    ) {
      return null;
    }

    const baseRow = Math.round(floatRow);
    const baseCol = Math.round(floatCol);

    // Subtle anti-jitter lock only while still directly over the previous target cell
    if (
      prevSnap &&
      this.engine.canPlace(shape, prevSnap.row, prevSnap.col) &&
      Math.abs(prevSnap.row - floatRow) <= 0.36 &&
      Math.abs(prevSnap.col - floatCol) <= 0.36
    ) {
      return { row: prevSnap.row, col: prevSnap.col };
    }

    // Direct cell alignment: snap ONLY when overlapping the exact target cells
    if (
      Math.abs(baseRow - floatRow) <= 0.48 &&
      Math.abs(baseCol - floatCol) <= 0.48 &&
      this.engine.canPlace(shape, baseRow, baseCol)
    ) {
      return { row: baseRow, col: baseCol };
    }

    // Micro border tolerance (<= 0.44 cell) so hovering right on a cell edge still feels crisp without magnetic jumping
    let best = null;
    let bestDist = Infinity;
    const maxRadius = 0.44;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const r = baseRow + dr;
        const c = baseCol + dc;
        if (r < 0 || c < 0 || r + shape.rows > BlockBlast.BOARD_SIZE || c + shape.cols > BlockBlast.BOARD_SIZE) {
          continue;
        }
        const dist = Math.hypot(r - floatRow, c - floatCol);
        if (dist > maxRadius) continue;
        if (!this.engine.canPlace(shape, r, c)) continue;
        if (dist < bestDist) {
          bestDist = dist;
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

    // Tight liftoff tremor guard: only accept if directly over the valid cell within the last 75ms
    const inTrayCancelZone = pt.y > L.trayY + L.trayHeight * 0.45;
    if (
      !snap &&
      !inTrayCancelZone &&
      this.drag.lastValidSnap &&
      performance.now() - this.drag.lastValidSnapTime <= 75 &&
      this.engine.canPlace(this.drag.piece.shape, this.drag.lastValidSnap.row, this.drag.lastValidSnap.col)
    ) {
      const shape = this.drag.piece.shape;
      const snapCx = L.gridX + (this.drag.lastValidSnap.col + shape.cols * 0.5) * L.cellSize;
      const snapCy = L.gridY + (this.drag.lastValidSnap.row + shape.rows * 0.5) * L.cellSize;
      if (Math.hypot(this.drag.targetX - snapCx, this.drag.targetY - snapCy) <= L.cellSize * 0.42) {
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

    // Live cloud sync in Seeded mode AND automatic global leaderboard sync in Classic/Adventure!
    if (
      this.engine.mode === 'seeded' &&
      !res.levelComplete &&
      !res.gameOver &&
      (res.linesCleared > 0 || (this.engine.piecesPlaced % 3 === 0))
    ) {
      this._submitCurrentSeededProgress();
    } else if (
      (this.engine.mode === 'classic' || this.engine.mode === 'adventure') &&
      !res.levelComplete &&
      !res.gameOver &&
      (res.brokeBestNow || res.allClear || (res.linesCleared > 0 && Date.now() - this.lastGlobalSyncAt >= 5000))
    ) {
      this._submitGlobalProgress(this.engine.mode, true);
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

    // Auto-submit verified progress in Seeded Friends mode or Global Adventure leaderboard!
    if (this.engine.mode === 'seeded') {
      this._submitCurrentSeededProgress();
    } else if (this.engine.mode === 'adventure') {
      this._submitGlobalProgress('adventure', true);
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
    let globalSubmitPromise = Promise.resolve(null);
    if (isSeeded) {
      submitPromise = this._submitCurrentSeededProgress();
    } else {
      globalSubmitPromise = this._submitGlobalProgress(isAdv ? 'adventure' : 'classic', true);
    }

    this.modalTimer = setTimeout(function () {
      self.goSyncNote.classList.add('hidden');
      self.btnGoShare.classList.toggle('hidden', !isSeeded);
      self.btnGoLeaderboard.classList.remove('hidden');

      if (!isSeeded) {
        globalSubmitPromise.then(function (res) {
          if (!res || !res.ok) return;
          self.goSyncNote.textContent =
            res.source === 'cloud'
              ? self._t('sync_cloud_ok')
              : res.source === 'wifi'
              ? self._t('sync_wifi_ok')
              : self._t('sync_local_ok');
          self.goSyncNote.classList.remove('error', 'hidden');
        });
      }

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

    this.btnLeaderboard.classList.remove('hidden');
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
    const canInteract = hasPieces && !this.engine.gameOver && !this.engine.levelComplete && !this.jokerAdBusy;
    const ready = charges > 0 && canInteract;
    const adOffer = charges === 0 && canInteract;
    const rescue = ready && !this.engine.hasAnyValidMove();

    this.btnJoker.disabled = !canInteract;
    this.btnJoker.classList.toggle('ready', ready);
    this.btnJoker.classList.toggle('ad-offer', adOffer);
    this.btnJoker.classList.toggle('locked', !canInteract);
    this.btnJoker.classList.toggle('rescue', rescue);

    if (this.jokerAdBusy) {
      if (this.jokerIconEl) this.jokerIconEl.textContent = '⏳';
      this.jokerBtnLabel.textContent = this._t('joker_ad_loading');
      this.jokerCountBadge.classList.add('hidden');
    } else if (ready) {
      if (this.jokerIconEl) this.jokerIconEl.textContent = '🃏';
      this.jokerBtnLabel.textContent = rescue ? this._t('joker_rescue_btn') : this._t('joker_ready');
      this.jokerCountBadge.textContent = '×' + charges;
      this.jokerCountBadge.classList.remove('hidden');
    } else {
      if (this.jokerIconEl) this.jokerIconEl.textContent = '🎬';
      this.jokerBtnLabel.textContent = this._t('joker_watch_ad');
      this.jokerCountBadge.classList.add('hidden');
    }
  };

  App.prototype._grantJokerAndOpen = function () {
    const L = this.renderer.layout;
    this.engine.grantRewardedJoker();
    this.sound.playJokerUnlock();
    this.particles.spawnPopup(
      L.boardX + L.boardSize / 2,
      L.boardY + L.boardSize * 0.34,
      this._t('pop_joker_unlocked'),
      this._t('pop_joker_reward'),
      '#FDE047',
      1.08
    );
    this._syncHUD(false);
    this._requestRender();
    this._openJokerModal();
  };

  App.prototype._requestRewardedJoker = function () {
    const self = this;
    if (this.jokerAdBusy) return;

    // Live native AdMob Rewarded Video path (activates automatically once AdMob is enabled)
    if (this.ads && typeof this.ads.isRewardedReadyToUse === 'function' && this.ads.isRewardedReadyToUse()) {
      this.jokerAdBusy = true;
      this._syncJokerButton();
      this.ads.showRewardedJoker().then(function (res) {
        self.jokerAdBusy = false;
        self._syncJokerButton();
        if (res && res.rewarded) {
          self._grantJokerAndOpen();
        } else if (res && res.reason === 'load_failed') {
          const L = self.renderer.layout;
          self.particles.spawnPopup(
            L.boardX + L.boardSize / 2,
            L.boardY + L.boardSize * 0.45,
            self._t('joker_ad_failed'),
            '',
            '#FDE047',
            0.85
          );
          self._requestRender();
        }
      });
      return;
    }

    // Local / pre-AdMob preview dialog so the Rewarded Joker flow & slide sheet can be tested cleanly
    this._showConfirmModal({
      icon: '🎬',
      title: this._t('joker_ad_title'),
      message: this._t('joker_ad_preview_msg'),
      okText: this._t('joker_ad_preview_ok'),
      tone: 'warn',
      onConfirm: function () {
        self._grantJokerAndOpen();
      },
    });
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

    this._setJokerCollapsed(false);
    this._openModal(this.jokerModal);
  };

  App.prototype._getJokerCollapsedOffset = function () {
    const h = this.jokerSheetCard ? this.jokerSheetCard.offsetHeight : 340;
    return Math.max(180, h - 68);
  };

  App.prototype._setJokerCollapsed = function (collapsed) {
    this.jokerCollapsed = !!collapsed;
    this.jokerModal.classList.toggle('collapsed', this.jokerCollapsed);
    if (this.btnJokerPeek) this.btnJokerPeek.classList.toggle('active', this.jokerCollapsed);
    if (this.jokerSheetCard) {
      this.jokerSheetCard.classList.remove('dragging');
      this.jokerSheetCard.style.transform = this.jokerCollapsed
        ? 'translateY(' + this._getJokerCollapsedOffset() + 'px)'
        : '';
    }
  };

  App.prototype._closeJokerModal = function () {
    this.jokerCollapsed = false;
    this.jokerSlide.active = false;
    this.jokerModal.classList.remove('collapsed');
    if (this.btnJokerPeek) this.btnJokerPeek.classList.remove('active');
    if (this.jokerSheetCard) {
      this.jokerSheetCard.classList.remove('dragging');
      this.jokerSheetCard.style.transform = '';
    }
    this._closeModal(this.jokerModal);
  };

  App.prototype._bindJokerSheetSlide = function () {
    const self = this;
    const card = this.jokerSheetCard;
    if (!card) return;

    const headEl = card.querySelector('.joker-head');
    const startDrag = function (e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (self.jokerModal.classList.contains('hidden')) return;
      const collapsedY = self._getJokerCollapsedOffset();
      self.jokerSlide.active = true;
      self.jokerSlide.pointerId = e.pointerId;
      self.jokerSlide.startY = e.clientY;
      self.jokerSlide.lastY = e.clientY;
      self.jokerSlide.startOffset = self.jokerCollapsed ? collapsedY : 0;
      self.jokerSlide.currentOffset = self.jokerSlide.startOffset;
      self.jokerSlide.startTime = performance.now();
      card.classList.add('dragging');
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
    };

    const moveDrag = function (e) {
      if (!self.jokerSlide.active || e.pointerId !== self.jokerSlide.pointerId) return;
      const dy = e.clientY - self.jokerSlide.startY;
      self.jokerSlide.lastY = e.clientY;
      const maxOffset = self._getJokerCollapsedOffset() + 90;
      const next = Math.max(-14, Math.min(maxOffset, self.jokerSlide.startOffset + dy));
      self.jokerSlide.currentOffset = next;
      card.style.transform = 'translateY(' + Math.round(next) + 'px)';
    };

    const endDrag = function (e) {
      if (!self.jokerSlide.active || e.pointerId !== self.jokerSlide.pointerId) return;
      self.jokerSlide.active = false;
      card.classList.remove('dragging');
      const dy = e.clientY - self.jokerSlide.startY;
      const elapsed = Math.max(1, performance.now() - self.jokerSlide.startTime);
      const velocity = dy / elapsed; // px per ms

      // Short tap on handle/header toggles slide down / slide up smoothly
      if (Math.abs(dy) < 9 && elapsed < 300) {
        self.sound.playPickup(0);
        self._setJokerCollapsed(!self.jokerCollapsed);
        return;
      }

      if (self.jokerCollapsed) {
        if (dy < -32 || velocity < -0.35) {
          self.sound.playPickup(0);
          self._setJokerCollapsed(false);
        } else if (dy > 62 || velocity > 0.55) {
          self._closeJokerModal();
        } else {
          self._setJokerCollapsed(true);
        }
      } else {
        if (dy > 240) {
          self._closeJokerModal();
        } else if (dy > 44 || velocity > 0.38) {
          self.sound.playPickup(0);
          self._setJokerCollapsed(true);
        } else {
          self._setJokerCollapsed(false);
        }
      }
    };

    if (this.jokerSheetHandle) {
      this.jokerSheetHandle.addEventListener('pointerdown', startDrag);
      this.jokerSheetHandle.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          self._setJokerCollapsed(!self.jokerCollapsed);
        }
      });
    }
    if (headEl) {
      headEl.addEventListener('pointerdown', startDrag);
    }
    window.addEventListener('pointermove', moveDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  };

  App.prototype._applyJokerChoice = function (optionIndex) {
    const slot = this.selectedJokerTraySlot;
    const res = this.engine.applyJokerSwap(slot, optionIndex);
    if (!res) return;

    this._closeJokerModal();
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
