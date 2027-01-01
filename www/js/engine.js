(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  const BOARD_SIZE = 8;
  const COMBO_WINDOW = 3;

  const STORAGE_KEY_CLASSIC = 'block_blast_classic_v2';
  const STORAGE_KEY_ADVENTURE = 'block_blast_adventure_v2';
  const STORAGE_KEY_SEEDED_PREFIX = 'block_blast_seeded_run_v2_';
  const STORAGE_KEY_BEST = 'block_blast_ios_best_v1';
  const STORAGE_KEY_ADV_MAX = 'block_blast_adv_max_lvl_v2';
  const STORAGE_KEY_MODE = 'block_blast_mode_v2';

  let nextPieceUid = 1;

  function createEmptyBoard() {
    const board = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      const row = [];
      for (let c = 0; c < BOARD_SIZE; c++) {
        row.push(null);
      }
      board.push(row);
    }
    return board;
  }

  function cloneBoard(board) {
    return board.map(function (row) {
      return row.map(function (cell) {
        return cell ? { colorId: cell.colorId, gem: !!cell.gem } : null;
      });
    });
  }

  function GameEngine() {
    this.size = BOARD_SIZE;
    this.mode = this._loadLastMode(); // 'classic' | 'adventure' | 'seeded'
    this.board = createEmptyBoard();
    this.tray = [null, null, null];

    this.score = 0;
    this.bestScore = this._loadBestScore();
    this.combo = 0;
    this.maxCombo = 0;
    this.movesSinceClear = 0;
    this.totalLinesCleared = 0;
    this.piecesPlaced = 0;
    this.traysDealt = 0;
    this.jokerCharges = 0;
    this.jokerOffer = null; // Cached 3 swap options (prevents close/reopen reroll scumming)
    this.gameOver = false;
    this.newBestReached = false;

    // Adventure & Seeded shared level fields
    this.adventureLevel = 1;
    this.highestAdventureLevel = this._loadHighestAdventureLevel();
    this.levelTitle = '';
    this.goalType = 'gems'; // 'gems' | 'score'
    this.targetGems = 0;
    this.collectedGems = 0;
    this.targetScore = 0;
    this.levelMaxTier = 3;
    this.levelComplete = false;

    // Seeded Friends Mode state
    this.seedCode = '';
    this.seededTotalScore = 0;
    this.seededMaxCombo = 0;
    this.seededTotalLines = 0;
    this.seededResetEpoch = 1;
    this.seededEpochConfirmed = false;
    this.seededCheckpoint = null; // Sealed snapshot at start of current level (survives Game Over!)
    this.seededRng = null;
    this.runTracker = null;
  }

  GameEngine.prototype._loadLastMode = function () {
    try {
      const m = localStorage.getItem(STORAGE_KEY_MODE);
      if (m === 'adventure' || m === 'seeded') return m;
      return 'classic';
    } catch (e) {
      return 'classic';
    }
  };

  GameEngine.prototype._saveLastMode = function () {
    try {
      localStorage.setItem(STORAGE_KEY_MODE, this.mode);
    } catch (e) {}
  };

  GameEngine.prototype._loadBestScore = function () {
    try {
      const val = parseInt(localStorage.getItem(STORAGE_KEY_BEST), 10);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (e) {
      return 0;
    }
  };

  GameEngine.prototype._saveBestScore = function () {
    try {
      localStorage.setItem(STORAGE_KEY_BEST, String(this.bestScore));
    } catch (e) {}
  };

  GameEngine.prototype._loadHighestAdventureLevel = function () {
    try {
      const val = parseInt(localStorage.getItem(STORAGE_KEY_ADV_MAX), 10);
      return Number.isFinite(val) && val >= 1 ? val : 1;
    } catch (e) {
      return 1;
    }
  };

  GameEngine.prototype._saveHighestAdventureLevel = function () {
    try {
      localStorage.setItem(STORAGE_KEY_ADV_MAX, String(this.highestAdventureLevel));
    } catch (e) {}
  };

  GameEngine.prototype._storageKeyForMode = function (mode, seedCodeOverride) {
    const m = mode || this.mode;
    if (m === 'adventure') return STORAGE_KEY_ADVENTURE;
    if (m === 'seeded') {
      const s = BlockBlast.AntiCheat.normalizeSeedCode(seedCodeOverride || this.seedCode);
      return STORAGE_KEY_SEEDED_PREFIX + (s || 'DEFAULT');
    }
    return STORAGE_KEY_CLASSIC;
  };

  /**
   * Checks if a valid, non-tampered, resumable saved run exists for a given seed code.
   * Even after Game Over, returns the saved level checkpoint unless resetEpoch changed!
   */
  GameEngine.prototype.getSavedSeedSummary = function (seedCode, currentResetEpoch) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seedCode);
    if (!norm) return null;
    try {
      const raw = localStorage.getItem(this._storageKeyForMode('seeded', norm));
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.seedCode !== norm) return null;
      if (currentResetEpoch && data.epochConfirmed && (data.resetEpoch || 1) < currentResetEpoch) return null;
      const expectedSeal = BlockBlast.AntiCheat.computeSaveSeal(data);
      if (!data.seal || data.seal !== expectedSeal) return null;
      if (data.gameOver && data.checkpoint) {
        return {
          level: data.checkpoint.level || 1,
          score: data.checkpoint.totalScore || 0,
          moves: data.checkpoint.movesCount || 0,
          wasGameOver: true,
          resetEpoch: data.resetEpoch || 1,
          epochConfirmed: !!data.epochConfirmed,
        };
      }
      return {
        level: data.levelComplete ? (data.adventureLevel || 1) + 1 : (data.adventureLevel || 1),
        score: data.seededTotalScore || 0,
        moves: data.seededMovesCount || 0,
        wasGameOver: false,
        resetEpoch: data.resetEpoch || 1,
        epochConfirmed: !!data.epochConfirmed,
      };
    } catch (e) {
      return null;
    }
  };

  GameEngine.prototype.isLevelMode = function () {
    return this.mode === 'adventure' || this.mode === 'seeded';
  };

  GameEngine.prototype._rng = function () {
    if (this.mode === 'seeded' && this.seededRng) {
      return this.seededRng();
    }
    return Math.random();
  };

  GameEngine.prototype._initSeededRngForLevel = function (seedCode, levelNum, traysAlreadyDealt) {
    const h = BlockBlast.AntiCheat.hashString32(seedCode + ':TRAY:' + levelNum + ':' + (traysAlreadyDealt || 0));
    this.seededRng = BlockBlast.AntiCheat.createPRNG(h);
  };

  GameEngine.prototype.saveState = function () {
    try {
      const payload = {
        mode: this.mode,
        board: this.board,
        tray: this.tray.map(function (p) {
          return p ? { shapeId: p.shape.id, colorId: p.colorId } : null;
        }),
        score: this.score,
        bestScore: this.bestScore,
        combo: this.combo,
        maxCombo: this.maxCombo,
        movesSinceClear: this.movesSinceClear,
        totalLinesCleared: this.totalLinesCleared,
        piecesPlaced: this.piecesPlaced,
        traysDealt: this.traysDealt,
        jokerCharges: this.jokerCharges,
        gameOver: this.gameOver,
        newBestReached: this.newBestReached,
        adventureLevel: this.adventureLevel,
        levelTitle: this.levelTitle,
        goalType: this.goalType,
        targetGems: this.targetGems,
        collectedGems: this.collectedGems,
        targetScore: this.targetScore,
        levelMaxTier: this.levelMaxTier,
        levelComplete: this.levelComplete,
        seedCode: this.seedCode,
        seededTotalScore: this.seededTotalScore,
        seededMaxCombo: this.seededMaxCombo,
        seededTotalLines: this.seededTotalLines,
        resetEpoch: this.seededResetEpoch || 1,
        epochConfirmed: !!this.seededEpochConfirmed,
        checkpoint: this.seededCheckpoint,
      };

      if (this.mode === 'seeded' && this.runTracker) {
        const tr = this.runTracker.exportState();
        payload.runTracker = tr;
        payload.seededMovesCount = tr.movesCount;
        payload.seededMoveHash = tr.moveHash;
        payload.seal = BlockBlast.AntiCheat.computeSaveSeal(payload);
      }

      localStorage.setItem(this._storageKeyForMode(this.mode, this.seedCode), JSON.stringify(payload));
    } catch (e) {}
  };

  /**
   * Synchronizes the room's confirmed resetEpoch onto a saved/active run without wiping progress
   * when a player started playing before the initial cloud fetch finished.
   */
  GameEngine.prototype.adoptSeededEpoch = function (seedCode, cloudEpoch) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seedCode);
    const epoch = Math.max(1, Number(cloudEpoch) || 1);
    if (!norm) return;
    if (this.mode === 'seeded' && this.seedCode === norm) {
      this.seededResetEpoch = Math.max(this.seededResetEpoch || 1, epoch);
      this.seededEpochConfirmed = true;
      this.saveState();
      return;
    }
    try {
      const key = this._storageKeyForMode('seeded', norm);
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || data.seedCode !== norm) return;
      const expectedSeal = BlockBlast.AntiCheat.computeSaveSeal(data);
      if (!data.seal || data.seal !== expectedSeal) return;
      data.resetEpoch = Math.max(data.resetEpoch || 1, epoch);
      data.epochConfirmed = true;
      data.seal = BlockBlast.AntiCheat.computeSaveSeal(data);
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {}
  };

  GameEngine.prototype.loadStateForMode = function (mode, expectedSeedCode, serverResetEpoch, epochConfirmedFromServer) {
    this.mode = mode === 'adventure' ? 'adventure' : mode === 'seeded' ? 'seeded' : 'classic';
    this._saveLastMode();

    try {
      const normExpected = expectedSeedCode ? BlockBlast.AntiCheat.normalizeSeedCode(expectedSeedCode) : this.seedCode;
      const raw = localStorage.getItem(this._storageKeyForMode(this.mode, normExpected));
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.board) || data.board.length !== BOARD_SIZE) return false;
      if (this.mode !== 'seeded' && (data.gameOver || data.levelComplete)) return false;

      if (this.mode === 'seeded') {
        if (normExpected && data.seedCode !== normExpected) return false;
        const expectedSeal = BlockBlast.AntiCheat.computeSaveSeal(data);
        if (!data.seal || data.seal !== expectedSeal) {
          this.clearSavedState('seeded', normExpected);
          return false;
        }
        // Only wipe if the room was genuinely reset AFTER this save was synced to a confirmed epoch!
        if (serverResetEpoch && epochConfirmedFromServer && data.epochConfirmed && (data.resetEpoch || 1) < serverResetEpoch) {
          this.clearSavedState('seeded', normExpected);
          return false;
        }
        const resolvedEpoch = Math.max(data.resetEpoch || 1, serverResetEpoch || 1);
        this.seededResetEpoch = resolvedEpoch;
        this.seededEpochConfirmed = !!(data.epochConfirmed || epochConfirmedFromServer);

        // If player had Game Over on a Seeded level, NEVER drop back to Level 1!
        // Restore cleanly from the saved checkpoint at the start of their reached level!
        if (data.gameOver && data.checkpoint) {
          this.seedCode = data.seedCode;
          this._restoreSeededFromCheckpoint(data.checkpoint);
          return true;
        }

        // If player had just finished a level, seamlessly advance to next level keeping score & jokers!
        if (data.levelComplete) {
          this.seedCode = data.seedCode;
          this.seededTotalScore = data.seededTotalScore || 0;
          this.seededMaxCombo = data.seededMaxCombo || 0;
          this.seededTotalLines = data.seededTotalLines || 0;
          this.jokerCharges = Math.max(0, Math.min(3, data.jokerCharges || 0));
          this.runTracker = new BlockBlast.AntiCheat.RunTracker(this.seedCode);
          this.runTracker.restoreState(data.runTracker);
          this._loadSeededLevel((data.adventureLevel || 1) + 1);
          return true;
        }
      }

      this.board = data.board;
      this.tray = (data.tray || [null, null, null]).map(function (item) {
        if (!item) return null;
        return {
          uid: nextPieceUid++,
          shape: BlockBlast.getShapeById(item.shapeId),
          colorId: BlockBlast.COLORS[item.colorId] ? item.colorId : 'blue',
          spawnAnim: 1,
        };
      });
      this.score = data.score || 0;
      this.bestScore = Math.max(this._loadBestScore(), data.bestScore || 0);
      this.combo = data.combo || 0;
      this.maxCombo = data.maxCombo || 0;
      this.movesSinceClear = data.movesSinceClear || 0;
      this.totalLinesCleared = data.totalLinesCleared || 0;
      this.piecesPlaced = data.piecesPlaced || 0;
      this.traysDealt = data.traysDealt || 0;
      this.jokerCharges = Math.max(0, Math.min(3, data.jokerCharges || 0));
      this.jokerOffer = null;
      this.gameOver = false;
      this.newBestReached = !!data.newBestReached;

      this.adventureLevel = data.adventureLevel || this.highestAdventureLevel || 1;
      this.levelTitle = data.levelTitle || '';
      this.goalType = data.goalType || 'gems';
      this.targetGems = data.targetGems || 0;
      this.collectedGems = data.collectedGems || 0;
      this.targetScore = data.targetScore || 0;
      this.levelMaxTier = data.levelMaxTier || 3;
      this.levelComplete = false;

      if (this.mode === 'seeded') {
        this.seedCode = data.seedCode || normExpected;
        this.seededTotalScore = data.seededTotalScore || 0;
        this.seededMaxCombo = data.seededMaxCombo || 0;
        this.seededTotalLines = data.seededTotalLines || 0;
        this.seededResetEpoch = Math.max(data.resetEpoch || 1, serverResetEpoch || 1);
        this.seededEpochConfirmed = !!(data.epochConfirmed || epochConfirmedFromServer);
        this.seededCheckpoint = data.checkpoint || this._captureSeededCheckpoint();
        this.runTracker = new BlockBlast.AntiCheat.RunTracker(this.seedCode);
        this.runTracker.restoreState(data.runTracker);
        this._initSeededRngForLevel(this.seedCode, this.adventureLevel, this.traysDealt);
      } else {
        this.seededRng = null;
        this.runTracker = null;
      }

      if (this.isTrayEmpty()) {
        this.dealTray();
      }

      const hasMoves = this.hasAnyValidMove();
      if (!hasMoves && this.jokerCharges > 0) {
        // Keep Joker Rescue active across reloads instead of failing restore!
        this.gameOver = false;
        if (this.mode === 'seeded') this.saveState();
        return true;
      }
      if (!hasMoves && this.mode === 'seeded') {
        // Never wipe a Seeded run back to Level 1 if stuck on reload — restore current level checkpoint!
        this._restoreSeededFromCheckpoint(this.seededCheckpoint);
        return true;
      }

      this.gameOver = !hasMoves;
      if (this.mode === 'seeded' && !this.gameOver) {
        this.saveState();
      }
      return !this.gameOver;
    } catch (e) {
      return false;
    }
  };

  GameEngine.prototype.clearSavedState = function (mode, seedCodeOverride) {
    try {
      localStorage.removeItem(this._storageKeyForMode(mode, seedCodeOverride));
    } catch (e) {}
  };

  GameEngine.prototype.startClassic = function () {
    this.mode = 'classic';
    this._saveLastMode();
    this.seededRng = null;
    this.runTracker = null;
    this.board = createEmptyBoard();
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.movesSinceClear = 0;
    this.totalLinesCleared = 0;
    this.piecesPlaced = 0;
    this.traysDealt = 0;
    this.jokerCharges = 0;
    this.jokerOffer = null;
    this.gameOver = false;
    this.levelComplete = false;
    this.newBestReached = false;
    this.levelMaxTier = 3;
    this.dealTray();
    this.saveState();
  };

  GameEngine.prototype.startAdventureLevel = function (levelNum) {
    this.mode = 'adventure';
    this._saveLastMode();
    this.seededRng = null;
    this.runTracker = null;

    const lvl = Math.max(1, Math.floor(levelNum || this.highestAdventureLevel || 1));
    const built = BlockBlast.buildAdventureLevel(lvl);

    this.adventureLevel = built.level;
    this.levelTitle = built.title;
    this.goalType = built.goalType;
    this.targetGems = built.targetGems;
    this.collectedGems = 0;
    this.targetScore = built.targetScore;
    this.levelMaxTier = built.maxTier;
    this.board = built.board;

    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.movesSinceClear = 0;
    this.totalLinesCleared = 0;
    this.piecesPlaced = 0;
    this.traysDealt = 0;
    this.jokerCharges = 0;
    this.jokerOffer = null;
    this.gameOver = false;
    this.levelComplete = false;
    this.newBestReached = false;

    this.dealTray();
    this.saveState();
  };

  /**
   * Starts a fresh deterministic Seeded Friends Run at Level 1.
   * Only called on a brand-new seed OR when the Room Leader explicitly resets the room!
   */
  GameEngine.prototype.startSeededRun = function (seedCode, resetEpoch, epochConfirmed) {
    this.mode = 'seeded';
    this._saveLastMode();

    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seedCode) || BlockBlast.AntiCheat.generateSeedCode();
    this.seedCode = norm;
    this.seededTotalScore = 0;
    this.seededMaxCombo = 0;
    this.seededTotalLines = 0;
    this.jokerCharges = 0;
    this.jokerOffer = null;
    this.seededResetEpoch = Math.max(1, resetEpoch || 1);
    this.seededEpochConfirmed = !!epochConfirmed;
    this.runTracker = new BlockBlast.AntiCheat.RunTracker(norm);

    this._loadSeededLevel(1);
  };

  GameEngine.prototype._captureSeededCheckpoint = function (levelOverride) {
    const tr = this.runTracker ? this.runTracker.exportState() : null;
    return {
      level: levelOverride || this.adventureLevel || 1,
      totalScore: this.seededTotalScore || 0,
      maxCombo: this.seededMaxCombo || 0,
      totalLines: this.seededTotalLines || 0,
      jokerCharges: this.jokerCharges || 0,
      movesCount: tr ? tr.movesCount : 0,
      moveHash: tr ? tr.moveHash : '00000000',
      runTracker: tr,
    };
  };

  GameEngine.prototype._restoreSeededFromCheckpoint = function (cp) {
    const safeCp = cp || this.seededCheckpoint || { level: 1, totalScore: 0, maxCombo: 0, totalLines: 0, jokerCharges: 0 };
    this.seededTotalScore = safeCp.totalScore || 0;
    this.seededMaxCombo = safeCp.maxCombo || 0;
    this.seededTotalLines = safeCp.totalLines || 0;
    this.jokerCharges = Math.max(0, Math.min(3, safeCp.jokerCharges || 0));
    this.jokerOffer = null;
    this.runTracker = new BlockBlast.AntiCheat.RunTracker(this.seedCode);
    if (safeCp.runTracker) {
      this.runTracker.restoreState(safeCp.runTracker);
    }
    this._loadSeededLevel(safeCp.level || 1);
  };

  /**
   * Retries ONLY the current Seeded level from its saved checkpoint (does NOT reset to Level 1!).
   */
  GameEngine.prototype.retryCurrentSeededLevel = function () {
    if (this.mode !== 'seeded') return;
    this._restoreSeededFromCheckpoint(this.seededCheckpoint);
  };

  GameEngine.prototype.advanceSeededLevel = function () {
    if (this.mode !== 'seeded') return;
    this._loadSeededLevel(this.adventureLevel + 1);
  };

  GameEngine.prototype._loadSeededLevel = function (levelNum) {
    const built = BlockBlast.buildSeededLevel(this.seedCode, levelNum);

    this.adventureLevel = built.level;
    this.levelTitle = built.title;
    this.goalType = built.goalType;
    this.targetGems = built.targetGems;
    this.collectedGems = 0;
    this.targetScore = built.targetScore;
    this.levelMaxTier = built.maxTier;
    this.board = built.board;

    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.movesSinceClear = 0;
    this.totalLinesCleared = 0;
    this.piecesPlaced = 0;
    this.traysDealt = 0;
    this.jokerOffer = null;
    this.gameOver = false;
    this.levelComplete = false;
    this.newBestReached = false;

    // Save clean anti-cheat checkpoint at the start of this level so Game Over retries here!
    this.seededCheckpoint = this._captureSeededCheckpoint(built.level);

    this._initSeededRngForLevel(this.seedCode, this.adventureLevel, 0);
    this.dealTray();
    this.saveState();
  };

  GameEngine.prototype.buildSeededSubmission = function (playerName) {
    if (this.mode !== 'seeded' || !this.runTracker) return null;
    return this.runTracker.buildSubmission(playerName, {
      score: this.seededTotalScore,
      levelReached: this.adventureLevel,
      maxCombo: this.seededMaxCombo,
      totalLines: this.seededTotalLines,
    });
  };

  GameEngine.prototype.newGame = function () {
    if (this.mode === 'adventure') {
      this.startAdventureLevel(this.adventureLevel);
    } else if (this.mode === 'seeded') {
      // Never wipe progress to Level 1 on retry — only retry current checkpoint level!
      this.retryCurrentSeededLevel();
    } else {
      this.startClassic();
    }
  };

  GameEngine.prototype.canPlace = function (shape, startRow, startCol, boardOverride) {
    const board = boardOverride || this.board;
    const cells = shape.cells;
    for (let i = 0; i < cells.length; i++) {
      const r = startRow + cells[i].r;
      const c = startCol + cells[i].c;
      if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return false;
      if (board[r][c] !== null) return false;
    }
    return true;
  };

  GameEngine.prototype.canPlaceAnywhere = function (shape, boardOverride) {
    const board = boardOverride || this.board;
    const maxR = BOARD_SIZE - shape.rows;
    const maxC = BOARD_SIZE - shape.cols;
    for (let r = 0; r <= maxR; r++) {
      for (let c = 0; c <= maxC; c++) {
        if (this.canPlace(shape, r, c, board)) return true;
      }
    }
    return false;
  };

  GameEngine.prototype.hasAnyValidMove = function () {
    for (let i = 0; i < this.tray.length; i++) {
      const piece = this.tray[i];
      if (piece && this.canPlaceAnywhere(piece.shape)) return true;
    }
    return false;
  };

  GameEngine.prototype.isTrayEmpty = function () {
    for (let i = 0; i < this.tray.length; i++) {
      if (this.tray[i] !== null) return false;
    }
    return true;
  };

  GameEngine.prototype.getOccupancyRatio = function () {
    let filled = 0;
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (this.board[r][c] !== null) filled++;
      }
    }
    return filled / (BOARD_SIZE * BOARD_SIZE);
  };

  GameEngine.prototype._simulatePlacement = function (board, shape, startRow, startCol) {
    const copy = cloneBoard(board);
    for (let i = 0; i < shape.cells.length; i++) {
      const r = startRow + shape.cells[i].r;
      const c = startCol + shape.cells[i].c;
      copy[r][c] = { colorId: 'sim', gem: false };
    }
    const fullRows = [];
    const fullCols = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      let full = true;
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (!copy[r][c]) {
          full = false;
          break;
        }
      }
      if (full) fullRows.push(r);
    }
    for (let c = 0; c < BOARD_SIZE; c++) {
      let full = true;
      for (let r = 0; r < BOARD_SIZE; r++) {
        if (!copy[r][c]) {
          full = false;
          break;
        }
      }
      if (full) fullCols.push(c);
    }
    for (let i = 0; i < fullRows.length; i++) {
      for (let c = 0; c < BOARD_SIZE; c++) copy[fullRows[i]][c] = null;
    }
    for (let i = 0; i < fullCols.length; i++) {
      for (let r = 0; r < BOARD_SIZE; r++) copy[r][fullCols[i]] = null;
    }
    return { board: copy, cleared: fullRows.length + fullCols.length };
  };

  GameEngine.prototype._findFirstPlayableSpot = function (board, shape) {
    const maxR = BOARD_SIZE - shape.rows;
    const maxC = BOARD_SIZE - shape.cols;
    let best = null;
    for (let r = 0; r <= maxR; r++) {
      for (let c = 0; c <= maxC; c++) {
        if (this.canPlace(shape, r, c, board)) {
          const sim = this._simulatePlacement(board, shape, r, c);
          if (!best || sim.cleared > best.cleared) {
            best = { r: r, c: c, cleared: sim.cleared, board: sim.board };
            if (best.cleared >= 3) return best;
          }
        }
      }
    }
    return best;
  };

  /**
   * Smart combo-friendly tray dealer:
   * - Deterministic in Seeded Friends mode so all friends get identical pieces
   * - Opening Grace (first 2 trays in Adventure/Seeded): sequentially guarantees ALL 3 pieces fit
   * - Big Combo Opportunity Bias: strongly boosts shapes that can clear 2+ lines (4.5x) or extend active combos (3.2x)
   * - Keeps 1x1 dot and 3-cell diagonals rare
   */
  GameEngine.prototype.dealTray = function () {
    if (this.mode === 'seeded') {
      this._initSeededRngForLevel(this.seedCode, this.adventureLevel, this.traysDealt);
    }

    const rng = this._rng.bind(this);
    const isLevel = this.isLevelMode();
    const isOpeningFirst = this.traysDealt === 0;
    const isOpeningGrace = isLevel && this.traysDealt < 2;

    let maxTier;
    if (isLevel) {
      maxTier = isOpeningFirst ? 2 : this.levelMaxTier || (this.adventureLevel <= 2 ? 1 : this.adventureLevel <= 6 ? 2 : 3);
    } else {
      maxTier = this.score < 120 ? 1 : this.score < 350 ? 2 : 3;
    }

    let basePool = BlockBlast.SHAPES.filter(function (s) {
      return s.tier <= maxTier;
    });

    if (isLevel && isOpeningFirst) {
      const friendlyOpening = basePool.filter(function (s) {
        return s.cellCount <= 4 && s.id.indexOf('diag') !== 0 && s.id !== 'dot';
      });
      if (friendlyOpening.length >= 6) {
        basePool = friendlyOpening;
      }
    }

    const allShapes = BlockBlast.SHAPES;
    const occupancy = this.getOccupancyRatio();
    const advTightness = isLevel ? Math.min(1, (this.adventureLevel - 1) / 14) : 0;
    const chosenShapes = [];
    let simBoard = cloneBoard(this.board);

    for (let slot = 0; slot < 3; slot++) {
      let fittable = basePool.filter(function (shape) {
        return this.canPlaceAnywhere(shape, simBoard);
      }, this);

      if (fittable.length === 0) {
        fittable = allShapes.filter(function (shape) {
          return this.canPlaceAnywhere(shape, simBoard);
        }, this);
      }

      const mustFit =
        isOpeningGrace ||
        isOpeningFirst ||
        slot === 0 ||
        (slot === 1 && occupancy > 0.38 && rng() > advTightness * 0.4);

      let candidatePool = mustFit && fittable.length > 0 ? fittable : basePool;

      const hasSmallCorner = chosenShapes.some(function (chosen) {
        return chosen.id.indexOf('c2_') === 0;
      });
      const uniquePool = candidatePool.filter(function (s) {
        if (hasSmallCorner && s.id.indexOf('c2_') === 0) return false;
        return chosenShapes.every(function (chosen) {
          return chosen.id !== s.id;
        });
      });

      const finalPool = uniquePool.length > 0 ? uniquePool : candidatePool;

      // Compute combo-opportunity weight overrides so big combos (2+ lines & streak extenders) appear more often!
      const weights = finalPool.map(function (shape) {
        let w = shape.weight;
        const spot = this._findFirstPlayableSpot(simBoard, shape);
        if (spot && spot.cleared > 0) {
          if (spot.cleared >= 2) {
            w *= 4.8; // Huge preference for multi-line combo setups!
          } else {
            w *= this.combo >= 1 ? 3.2 : 2.1; // Keep active combo streaks flowing!
          }
          // Extra bonus on Adventure/Seeded opening slot 0 for a satisfying first clear
          if (isLevel && isOpeningFirst && slot === 0) {
            w *= 2.0;
          }
        }
        return w;
      }, this);

      const picked = BlockBlast.pickWeightedShape(finalPool, rng, weights);
      chosenShapes.push(picked);

      const spot = this._findFirstPlayableSpot(simBoard, picked);
      if (spot) {
        simBoard = spot.board;
      }
    }

    for (let i = chosenShapes.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = chosenShapes[i];
      chosenShapes[i] = chosenShapes[j];
      chosenShapes[j] = tmp;
    }

    const usedColors = [];
    this.tray = chosenShapes.map(function (shape) {
      const colorId = BlockBlast.pickRandomColor(usedColors, rng);
      usedColors.push(colorId);
      return {
        uid: nextPieceUid++,
        shape: shape,
        colorId: colorId,
        spawnAnim: 0,
      };
    });

    this.traysDealt++;
    this.gameOver = !this.hasAnyValidMove();
  };

  GameEngine.prototype.getPotentialClears = function (shape, startRow, startCol) {
    if (!this.canPlace(shape, startRow, startCol)) {
      return { valid: false, rows: [], cols: [] };
    }

    const placedSet = Object.create(null);
    for (let i = 0; i < shape.cells.length; i++) {
      const r = startRow + shape.cells[i].r;
      const c = startCol + shape.cells[i].c;
      placedSet[r + ',' + c] = true;
    }

    const rows = [];
    const cols = [];

    for (let r = 0; r < BOARD_SIZE; r++) {
      let full = true;
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (!this.board[r][c] && !placedSet[r + ',' + c]) {
          full = false;
          break;
        }
      }
      if (full) rows.push(r);
    }

    for (let c = 0; c < BOARD_SIZE; c++) {
      let full = true;
      for (let r = 0; r < BOARD_SIZE; r++) {
        if (!this.board[r][c] && !placedSet[r + ',' + c]) {
          full = false;
          break;
        }
      }
      if (full) cols.push(c);
    }

    return { valid: true, rows: rows, cols: cols };
  };

  GameEngine.prototype.placePiece = function (trayIndex, startRow, startCol) {
    const piece = this.tray[trayIndex];
    if (!piece || !this.canPlace(piece.shape, startRow, startCol)) return null;

    const placedCells = [];
    for (let i = 0; i < piece.shape.cells.length; i++) {
      const r = startRow + piece.shape.cells[i].r;
      const c = startCol + piece.shape.cells[i].c;
      this.board[r][c] = { colorId: piece.colorId, gem: false };
      placedCells.push({ r: r, c: c, colorId: piece.colorId });
    }

    this.tray[trayIndex] = null;
    this.jokerOffer = null; // Invalidate cached joker offer after a board move
    this.piecesPlaced++;

    const fullRows = [];
    const fullCols = [];

    for (let r = 0; r < BOARD_SIZE; r++) {
      let full = true;
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (!this.board[r][c]) {
          full = false;
          break;
        }
      }
      if (full) fullRows.push(r);
    }

    for (let c = 0; c < BOARD_SIZE; c++) {
      let full = true;
      for (let r = 0; r < BOARD_SIZE; r++) {
        if (!this.board[r][c]) {
          full = false;
          break;
        }
      }
      if (full) fullCols.push(c);
    }

    const linesCleared = fullRows.length + fullCols.length;
    const clearedCells = [];
    const clearedGems = [];
    const clearedMap = Object.create(null);

    function collectCell(board, r, c) {
      const key = r + ',' + c;
      if (!clearedMap[key] && board[r][c]) {
        clearedMap[key] = true;
        const entry = { r: r, c: c, colorId: board[r][c].colorId, gem: !!board[r][c].gem };
        clearedCells.push(entry);
        if (entry.gem) clearedGems.push(entry);
      }
    }

    for (let i = 0; i < fullRows.length; i++) {
      for (let c = 0; c < BOARD_SIZE; c++) collectCell(this.board, fullRows[i], c);
    }
    for (let i = 0; i < fullCols.length; i++) {
      for (let r = 0; r < BOARD_SIZE; r++) collectCell(this.board, r, fullCols[i]);
    }

    for (let i = 0; i < clearedCells.length; i++) {
      this.board[clearedCells[i].r][clearedCells[i].c] = null;
    }

    let allClear = false;
    if (linesCleared > 0) {
      allClear = true;
      for (let r = 0; r < BOARD_SIZE && allClear; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (this.board[r][c] !== null) {
            allClear = false;
            break;
          }
        }
      }
    }

    let pointsGained = piece.shape.cellCount;
    let clearBonus = 0;
    let jokerEarned = false;

    if (linesCleared > 0) {
      this.combo++;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.movesSinceClear = 0;
      this.totalLinesCleared += linesCleared;

      // Unlock +1 Swap Joker whenever Combo hits x4 (and every multiple of 4: x4, x8, x12...)
      if (this.combo >= 4 && this.combo % 4 === 0 && this.jokerCharges < 3) {
        this.jokerCharges++;
        jokerEarned = true;
      }

      const multiLineBase = linesCleared * 10 * linesCleared;
      const comboBonus = this.combo > 1 ? this.combo * 15 * linesCleared : 0;
      const gemBonus = clearedGems.length * 25;
      clearBonus = multiLineBase + comboBonus + gemBonus + (allClear ? 300 : 0);
      pointsGained += clearBonus;
    } else {
      this.movesSinceClear++;
      if (this.movesSinceClear >= COMBO_WINDOW) {
        this.combo = 0;
      }
    }

    if (clearedGems.length > 0) {
      this.collectedGems = Math.min(this.targetGems, this.collectedGems + clearedGems.length);
    }

    this.score += pointsGained;

    if (this.mode === 'seeded') {
      this.seededTotalScore += pointsGained;
      if (this.combo > this.seededMaxCombo) this.seededMaxCombo = this.combo;
      this.seededTotalLines += linesCleared;
      if (this.runTracker) {
        this.runTracker.recordMove(
          this.adventureLevel,
          trayIndex,
          startRow,
          startCol,
          pointsGained,
          linesCleared,
          this.combo
        );
      }
    }

    let brokeBestNow = false;
    if (this.mode === 'classic') {
      const prevBest = this.bestScore;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this._saveBestScore();
        if (!this.newBestReached && prevBest > 0) {
          this.newBestReached = true;
          brokeBestNow = true;
        }
      }
    }

    // Check Level Completion (Adventure & Seeded)
    let levelCompleteNow = false;
    if (this.isLevelMode()) {
      if (this.goalType === 'gems' && this.targetGems > 0 && this.collectedGems >= this.targetGems) {
        levelCompleteNow = true;
      } else if (this.goalType === 'score' && this.targetScore > 0 && this.score >= this.targetScore) {
        levelCompleteNow = true;
      }

      if (levelCompleteNow) {
        this.levelComplete = true;
        if (this.mode === 'adventure') {
          if (this.adventureLevel + 1 > this.highestAdventureLevel) {
            this.highestAdventureLevel = this.adventureLevel + 1;
            this._saveHighestAdventureLevel();
          }
          this.clearSavedState('adventure');
        }
      }
    }

    let dealtNewTray = false;
    let needsJokerRescue = false;
    if (!this.levelComplete) {
      if (this.isTrayEmpty()) {
        this.dealTray();
        dealtNewTray = true;
      } else {
        this.gameOver = !this.hasAnyValidMove();
      }

      // If stuck with no valid moves BUT player earned a Combo x4 Joker, let them rescue!
      if (this.gameOver && this.jokerCharges > 0) {
        this.gameOver = false;
        needsJokerRescue = true;
      }

      if (this.gameOver) {
        if (this.mode === 'seeded') {
          // Keep sealed checkpoint saved so player resumes at their reached level even after Game Over!
          this.saveState();
        } else {
          this.clearSavedState();
        }
      } else {
        this.saveState();
      }
    } else if (this.mode === 'seeded') {
      // Immediately advance checkpoint to next level upon level completion so progress is locked in!
      this.seededCheckpoint = this._captureSeededCheckpoint(this.adventureLevel + 1);
      this.saveState();
    }

    return {
      placedCells: placedCells,
      clearedCells: clearedCells,
      clearedGems: clearedGems,
      fullRows: fullRows,
      fullCols: fullCols,
      linesCleared: linesCleared,
      allClear: allClear,
      combo: this.combo,
      jokerEarned: jokerEarned,
      jokerCharges: this.jokerCharges,
      pointsGained: pointsGained,
      clearBonus: clearBonus,
      brokeBestNow: brokeBestNow,
      dealtNewTray: dealtNewTray,
      needsJokerRescue: needsJokerRescue,
      levelComplete: this.levelComplete,
      gameOver: this.gameOver,
      colorId: piece.colorId,
    };
  };

  /**
   * Returns 3 smart, board-tailored replacement options for the Swap Joker.
   * Cached per board state to prevent close/reopen reroll scumming.
   */
  GameEngine.prototype.getJokerOptions = function () {
    if (this.jokerCharges <= 0) return [];
    if (this.jokerOffer && this.jokerOffer.length === 3) {
      return this.jokerOffer;
    }

    const rng = this._rng.bind(this);
    const fittable = BlockBlast.SHAPES.filter(function (s) {
      return this.canPlaceAnywhere(s);
    }, this);
    const pool = fittable.length >= 3 ? fittable : BlockBlast.SHAPES;

    const trayShapeIds = this.tray
      .filter(Boolean)
      .map(function (p) { return p.shape.id; });
    const freshPool = pool.filter(function (s) {
      return trayShapeIds.indexOf(s.id) === -1;
    });
    const base = freshPool.length >= 3 ? freshPool : pool;

    const chosen = [];
    function pickFrom(list) {
      const avail = list.filter(function (s) {
        return chosen.every(function (c) { return c.id !== s.id; });
      });
      if (avail.length === 0) return null;
      return avail[Math.floor(rng() * avail.length)];
    }

    // Option 1: Prefer a line-clearing shape for combo chaining
    const clearers = base.filter(function (s) {
      const spot = this._findFirstPlayableSpot(this.board, s);
      return spot && spot.cleared > 0;
    }, this);
    const opt1 =
      pickFrom(clearers) ||
      pickFrom(base.filter(function (s) { return s.cellCount >= 3 && s.cellCount <= 4; })) ||
      pickFrom(base);
    if (opt1) chosen.push(opt1);

    // Option 2: Versatile medium shape (2..4 cells)
    const opt2 =
      pickFrom(base.filter(function (s) { return s.cellCount >= 2 && s.cellCount <= 4 && s.id.indexOf('diag') !== 0; })) ||
      pickFrom(base);
    if (opt2) chosen.push(opt2);

    // Option 3: Nimble precision shape (1..3 cells) for tight spaces
    const opt3 =
      pickFrom(base.filter(function (s) { return s.cellCount <= 3 && s.id.indexOf('diag') !== 0; })) ||
      pickFrom(pool);
    if (opt3) chosen.push(opt3);

    while (chosen.length < 3) {
      const fallback = pickFrom(BlockBlast.SHAPES) || BlockBlast.SHAPES[chosen.length];
      chosen.push(fallback);
    }

    const usedColors = [];
    this.jokerOffer = chosen.map(function (shape) {
      const colorId = BlockBlast.pickRandomColor(usedColors, rng);
      usedColors.push(colorId);
      return {
        uid: nextPieceUid++,
        shape: shape,
        colorId: colorId,
        spawnAnim: 0,
      };
    });

    return this.jokerOffer;
  };

  /**
   * Consumes 1 Joker charge and replaces tray[trayIndex] with jokerOffer[optionIndex].
   */
  GameEngine.prototype.applyJokerSwap = function (trayIndex, optionIndex) {
    if (this.jokerCharges <= 0) return null;
    if (trayIndex < 0 || trayIndex > 2 || !this.tray[trayIndex]) return null;
    const options = this.getJokerOptions();
    const chosen = options[optionIndex];
    if (!chosen) return null;

    this.jokerCharges--;
    this.tray[trayIndex] = {
      uid: nextPieceUid++,
      shape: chosen.shape,
      colorId: chosen.colorId,
      spawnAnim: 0,
    };
    this.jokerOffer = null;
    this.gameOver = !this.hasAnyValidMove();
    this.saveState();

    return {
      trayIndex: trayIndex,
      piece: this.tray[trayIndex],
      remainingCharges: this.jokerCharges,
    };
  };

  BlockBlast.BOARD_SIZE = BOARD_SIZE;
  BlockBlast.COMBO_WINDOW = COMBO_WINDOW;
  BlockBlast.GameEngine = GameEngine;
})(window);
