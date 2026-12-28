(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Hand-crafted pre-filled 8x8 Adventure boards ('.' = empty, 'X' = block, 'G' = gem block).
   * Every board is designed with clean 2x2+ breathing pockets so opening moves feel inviting
   * and strategic while progressively increasing in challenge.
   */
  const CURATED_LEVELS = [
    // Level 1: Gentle Center Cross (Collect 4 Gems)
    {
      title: 'Başlangıç',
      goalType: 'gems',
      maxTier: 1,
      colors: ['blue', 'cyan', 'purple'],
      grid: [
        '........',
        '...XX...',
        '..XGGX..',
        '.XX..XX.',
        '.XX..XX.',
        '..XGGX..',
        '...XX...',
        '........',
      ],
    },
    // Level 2: Corner Pillars (Target Score 260)
    {
      title: 'Köşe Sütunları',
      goalType: 'score',
      targetScore: 260,
      maxTier: 2,
      colors: ['orange', 'yellow', 'red'],
      grid: [
        'XX....XX',
        'X......X',
        '..X..X..',
        '...XX...',
        '...XX...',
        '..X..X..',
        'X......X',
        'XX....XX',
      ],
    },
    // Level 3: Twin Islands (Collect 6 Gems)
    {
      title: 'İkiz Adalar',
      goalType: 'gems',
      maxTier: 2,
      colors: ['green', 'cyan', 'blue'],
      grid: [
        '........',
        '.XGX....',
        '.XXX....',
        '.XGX....',
        '....XGX.',
        '....XXX.',
        '....XGX.',
        '........',
      ],
    },
    // Level 4: Diamond Fortress (Collect 6 Gems)
    {
      title: 'Elmas Kale',
      goalType: 'gems',
      maxTier: 2,
      colors: ['purple', 'red', 'orange'],
      grid: [
        '...XX...',
        '..XGX...',
        '.XX..XX.',
        'XG....GX',
        'XG....GX',
        '.XX..XX.',
        '...XGX..',
        '...XX...',
      ],
    },
    // Level 5: Stairway Challenge (Target Score 420)
    {
      title: 'Basamaklar',
      goalType: 'score',
      targetScore: 420,
      maxTier: 2,
      colors: ['yellow', 'green', 'cyan'],
      grid: [
        'XXX.....',
        'XX......',
        'X..XX...',
        '...XXX..',
        '..XXX...',
        '...XX..X',
        '......XX',
        '.....XXX',
      ],
    },
    // Level 6: Checker Heart (Collect 7 Gems)
    {
      title: 'Kristal Kalp',
      goalType: 'gems',
      maxTier: 2,
      colors: ['red', 'purple', 'orange'],
      grid: [
        '.GX..XG.',
        'XXX..XXX',
        'XGX..XGX',
        '.XXGGXX.',
        '..XGGX..',
        '...XX...',
        '........',
        '........',
      ],
    },
    // Level 7: Twin Corridors (Collect 8 Gems — clean open lanes & pockets)
    {
      title: 'İki Koridor',
      goalType: 'gems',
      maxTier: 3,
      colors: ['blue', 'green', 'yellow'],
      grid: [
        '..XGX...',
        '..XXX...',
        '........',
        'GX....XG',
        'GX....XG',
        '........',
        '...XXX..',
        '...XGX..',
      ],
    },
    // Level 8: Outer Ring (Target Score 580)
    {
      title: 'Dış Halka',
      goalType: 'score',
      targetScore: 580,
      maxTier: 3,
      colors: ['cyan', 'blue', 'purple'],
      grid: [
        'XXX..XXX',
        'X......X',
        'X......X',
        '...XX...',
        '...XX...',
        'X......X',
        'X......X',
        'XXX..XXX',
      ],
    },
    // Level 9: Spiral Vault (Collect 8 Gems — generous inner quadrants)
    {
      title: 'Sarmal Kasa',
      goalType: 'gems',
      maxTier: 3,
      colors: ['orange', 'red', 'yellow', 'purple'],
      grid: [
        'XGXXX...',
        '....X...',
        '.GX...G.',
        '.X....X.',
        '.X....X.',
        '.G...XG.',
        '...X....',
        '...XXXGX',
      ],
    },
    // Level 10: Boss Board - Grand Labyrinth (Collect 10 Gems)
    {
      title: 'Büyük Labirent',
      goalType: 'gems',
      maxTier: 3,
      colors: ['red', 'orange', 'yellow', 'green', 'cyan', 'purple'],
      grid: [
        'GX....XG',
        'X..GG..X',
        '..X..X..',
        'XG....GX',
        'XG....GX',
        '..X..X..',
        'X..GG..X',
        'GX....XG',
      ],
    },
  ];

  function countOpen2x2Pockets(grid) {
    let count = 0;
    for (let r = 0; r <= 6; r++) {
      for (let c = 0; c <= 6; c++) {
        if (grid[r][c] === 0 && grid[r][c + 1] === 0 && grid[r + 1][c] === 0 && grid[r + 1][c + 1] === 0) {
          count++;
        }
      }
    }
    return count;
  }

  /**
   * Builds a safe, escalating procedural level for Level 11+:
   * - Smoothly scales density (20..29 pre-filled cells out of 64)
   * - Guarantees at least 2 open 2x2 landing pockets so the opening tray always feels fair
   * - Never pre-fills any row or column above 6 cells
   */
  function generateProceduralLevel(levelNum) {
    const rand = mulberry32(levelNum * 2654435761 + 1013904223);
    const isScoreLevel = levelNum % 3 === 2;
    const difficulty = Math.min(1, (levelNum - 10) / 25);
    const targetFillCount = Math.round(20 + difficulty * 9); // 20..29 cells (leaves 35..44 open)
    const targetGems = isScoreLevel ? 0 : Math.min(12, 8 + Math.floor((levelNum - 10) / 3));
    const targetScore = isScoreLevel ? Math.round(600 + (levelNum - 10) * 80) : 0;

    const shuffledColors = BlockBlast.COLOR_IDS.slice().sort(function () {
      return rand() - 0.5;
    });
    const levelColors = shuffledColors.slice(0, 4);

    const symmetry = levelNum % 3;
    const grid = [];
    for (let r = 0; r < 8; r++) {
      grid.push([0, 0, 0, 0, 0, 0, 0, 0]);
    }

    let placed = 0;
    let guard = 0;
    while (placed < targetFillCount && guard < 400) {
      guard++;
      const r = Math.floor(rand() * 8);
      const c = Math.floor(rand() * 8);
      const coords = [{ r: r, c: c }];
      if (symmetry === 0) {
        coords.push({ r: r, c: 7 - c });
      } else if (symmetry === 1) {
        coords.push({ r: 7 - r, c: c });
      } else {
        coords.push({ r: r, c: 7 - c }, { r: 7 - r, c: c }, { r: 7 - r, c: 7 - c });
      }

      for (let i = 0; i < coords.length; i++) {
        const pt = coords[i];
        if (grid[pt.r][pt.c] === 0 && placed < targetFillCount) {
          grid[pt.r][pt.c] = 1;
          placed++;
        }
      }
    }

    // Guarantee at least two comfortable open 2x2 landing pockets
    if (countOpen2x2Pockets(grid) < 2) {
      const pocketSpots = [
        { r: 3, c: 3 },
        { r: 0, c: 3 },
        { r: 6, c: 3 },
      ];
      for (let p = 0; p < pocketSpots.length && countOpen2x2Pockets(grid) < 2; p++) {
        const pr = pocketSpots[p].r;
        const pc = pocketSpots[p].c;
        grid[pr][pc] = 0;
        grid[pr][pc + 1] = 0;
        grid[pr + 1][pc] = 0;
        grid[pr + 1][pc + 1] = 0;
      }
    }

    // Guarantee no row or column starts with > 6 filled cells
    for (let r = 0; r < 8; r++) {
      let rowSum = 0;
      for (let c = 0; c < 8; c++) rowSum += grid[r][c];
      while (rowSum > 6) {
        const c = Math.floor(rand() * 8);
        if (grid[r][c] === 1) {
          grid[r][c] = 0;
          rowSum--;
        }
      }
    }
    for (let c = 0; c < 8; c++) {
      let colSum = 0;
      for (let r = 0; r < 8; r++) colSum += grid[r][c];
      while (colSum > 6) {
        const r = Math.floor(rand() * 8);
        if (grid[r][c] === 1) {
          grid[r][c] = 0;
          colSum--;
        }
      }
    }

    const filledCoords = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (grid[r][c] === 1) filledCoords.push({ r: r, c: c });
      }
    }
    filledCoords.sort(function () {
      return rand() - 0.5;
    });

    const gemMap = Object.create(null);
    const actualGems = Math.min(targetGems, filledCoords.length);
    for (let i = 0; i < actualGems; i++) {
      gemMap[filledCoords[i].r + ',' + filledCoords[i].c] = true;
    }

    const board = [];
    for (let r = 0; r < 8; r++) {
      const row = [];
      for (let c = 0; c < 8; c++) {
        if (grid[r][c] === 1) {
          const colorIdx = (r + c + Math.floor(rand() * levelColors.length)) % levelColors.length;
          row.push({
            colorId: levelColors[colorIdx],
            gem: !!gemMap[r + ',' + c],
          });
        } else {
          row.push(null);
        }
      }
      board.push(row);
    }

    return {
      level: levelNum,
      title: isScoreLevel ? 'Skor Mücadelesi' : 'Kristal Avı',
      goalType: isScoreLevel ? 'score' : 'gems',
      targetGems: actualGems,
      targetScore: targetScore,
      maxTier: 3,
      difficulty: difficulty,
      board: board,
    };
  }

  BlockBlast.getAdventureLevelTitle = function (levelNum, goalType) {
    const t = BlockBlast.i18n ? BlockBlast.i18n.t : function (k) { return k; };
    const lvl = Math.max(1, Math.floor(levelNum || 1));
    if (lvl <= CURATED_LEVELS.length) {
      return t('lvl_' + lvl);
    }
    return goalType === 'score' ? t('lvl_proc_score') : t('lvl_proc_gems');
  };

  BlockBlast.buildAdventureLevel = function (levelNum) {
    const lvl = Math.max(1, Math.floor(levelNum || 1));

    if (lvl <= CURATED_LEVELS.length) {
      const spec = CURATED_LEVELS[lvl - 1];
      const board = [];
      let gemCount = 0;

      for (let r = 0; r < 8; r++) {
        const row = [];
        const line = spec.grid[r];
        for (let c = 0; c < 8; c++) {
          const ch = line.charAt(c);
          if (ch === 'X' || ch === 'G') {
            const colorId = spec.colors[(r + c) % spec.colors.length];
            const isGem = ch === 'G';
            if (isGem) gemCount++;
            row.push({ colorId: colorId, gem: isGem });
          } else {
            row.push(null);
          }
        }
        board.push(row);
      }

      return {
        level: lvl,
        title: spec.title,
        goalType: spec.goalType,
        targetGems: gemCount,
        targetScore: spec.targetScore || 0,
        maxTier: spec.maxTier || 2,
        difficulty: (lvl - 1) / 10,
        board: board,
      };
    }

    return generateProceduralLevel(lvl);
  };

  /**
   * Builds a 100% deterministic Seeded Friends Adventure level for (seedCode, levelNum).
   * Everyone who enters the same seed code plays the EXACT same boards, gems, and targets!
   */
  BlockBlast.buildSeededLevel = function (seedCode, levelNum) {
    const lvl = Math.max(1, Math.floor(levelNum || 1));
    const normSeed = BlockBlast.AntiCheat
      ? BlockBlast.AntiCheat.normalizeSeedCode(seedCode)
      : String(seedCode || 'SEED').toUpperCase();
    const seedHash = BlockBlast.AntiCheat
      ? BlockBlast.AntiCheat.hashString32(normSeed + ':BOARD:' + lvl)
      : (lvl * 2654435761) >>> 0;
    const rand = mulberry32(seedHash);

    const isScoreLevel = lvl % 3 === 2;
    const difficulty = Math.min(1, (lvl - 1) / 14);
    const targetFillCount = Math.round(16 + difficulty * 13); // 16 (L1) -> 29 (L15+)
    const targetGems = isScoreLevel ? 0 : Math.min(12, 4 + Math.floor(lvl * 0.9));
    const targetScore = isScoreLevel ? Math.round(240 + (lvl - 1) * 95) : 0;

    const shuffledColors = BlockBlast.COLOR_IDS.slice().sort(function () {
      return rand() - 0.5;
    });
    const levelColors = shuffledColors.slice(0, 4);

    const symmetry = Math.floor(rand() * 3);
    const grid = [];
    for (let r = 0; r < 8; r++) {
      grid.push([0, 0, 0, 0, 0, 0, 0, 0]);
    }

    let placed = 0;
    let guard = 0;
    while (placed < targetFillCount && guard < 400) {
      guard++;
      const r = Math.floor(rand() * 8);
      const c = Math.floor(rand() * 8);
      const coords = [{ r: r, c: c }];
      if (symmetry === 0) {
        coords.push({ r: r, c: 7 - c });
      } else if (symmetry === 1) {
        coords.push({ r: 7 - r, c: c });
      } else {
        coords.push({ r: r, c: 7 - c }, { r: 7 - r, c: c }, { r: 7 - r, c: 7 - c });
      }

      for (let i = 0; i < coords.length; i++) {
        const pt = coords[i];
        if (grid[pt.r][pt.c] === 0 && placed < targetFillCount) {
          grid[pt.r][pt.c] = 1;
          placed++;
        }
      }
    }

    // Guarantee at least 3 open 2x2 landing pockets on early levels (2 on harder levels)
    const minPockets = lvl <= 3 ? 3 : 2;
    if (countOpen2x2Pockets(grid) < minPockets) {
      const pocketSpots = [
        { r: 3, c: 3 },
        { r: 0, c: 3 },
        { r: 6, c: 3 },
        { r: 3, c: 0 },
      ];
      for (let p = 0; p < pocketSpots.length && countOpen2x2Pockets(grid) < minPockets; p++) {
        const pr = pocketSpots[p].r;
        const pc = pocketSpots[p].c;
        grid[pr][pc] = 0;
        grid[pr][pc + 1] = 0;
        grid[pr + 1][pc] = 0;
        grid[pr + 1][pc + 1] = 0;
      }
    }

    for (let r = 0; r < 8; r++) {
      let rowSum = 0;
      for (let c = 0; c < 8; c++) rowSum += grid[r][c];
      while (rowSum > 6) {
        const c = Math.floor(rand() * 8);
        if (grid[r][c] === 1) {
          grid[r][c] = 0;
          rowSum--;
        }
      }
    }
    for (let c = 0; c < 8; c++) {
      let colSum = 0;
      for (let r = 0; r < 8; r++) colSum += grid[r][c];
      while (colSum > 6) {
        const r = Math.floor(rand() * 8);
        if (grid[r][c] === 1) {
          grid[r][c] = 0;
          colSum--;
        }
      }
    }

    const filledCoords = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (grid[r][c] === 1) filledCoords.push({ r: r, c: c });
      }
    }
    filledCoords.sort(function () {
      return rand() - 0.5;
    });

    const gemMap = Object.create(null);
    const actualGems = Math.min(targetGems, filledCoords.length);
    for (let i = 0; i < actualGems; i++) {
      gemMap[filledCoords[i].r + ',' + filledCoords[i].c] = true;
    }

    const board = [];
    for (let r = 0; r < 8; r++) {
      const row = [];
      for (let c = 0; c < 8; c++) {
        if (grid[r][c] === 1) {
          const colorIdx = (r + c + Math.floor(rand() * levelColors.length)) % levelColors.length;
          row.push({
            colorId: levelColors[colorIdx],
            gem: !!gemMap[r + ',' + c],
          });
        } else {
          row.push(null);
        }
      }
      board.push(row);
    }

    return {
      level: lvl,
      title: 'Kod: ' + normSeed,
      goalType: isScoreLevel ? 'score' : 'gems',
      targetGems: actualGems,
      targetScore: targetScore,
      maxTier: lvl <= 2 ? 2 : 3,
      difficulty: difficulty,
      board: board,
    };
  };
})(window);
