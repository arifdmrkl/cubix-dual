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
   * 12 hand-crafted, cohesive, architectural 8x8 Adventure boards ('.' = empty, 'X' = block, 'G' = gem).
   * Design guarantees:
   * - ZERO isolated 1x1 orphan blocks — every block sits inside a clean solid cluster (2x2, 2x3, bars, etc.)
   * - Clean geometric breathing channels (no random swiss-cheese holes)
   * - Smooth progressive difficulty curve from Level 1 (16 blocks, 4 gems) up to Level 12 (34 blocks, 10 gems)
   */
  const CURATED_LEVELS = [
    // Level 1: Gentle Solid Center Island (16 blocks, 4 gems)
    {
      titleKey: 'lvl_1',
      goalType: 'gems',
      maxTier: 1,
      colors: ['cyan', 'blue', 'purple'],
      grid: [
        '........',
        '........',
        '..XGGX..',
        '..XXXX..',
        '..XXXX..',
        '..XGGX..',
        '........',
        '........',
      ],
    },
    // Level 2: Twin Solid Blocks (16 blocks, Score 260)
    {
      titleKey: 'lvl_2',
      goalType: 'score',
      targetScore: 260,
      maxTier: 1,
      colors: ['orange', 'yellow', 'red'],
      grid: [
        '........',
        '.XXXX...',
        '.XXXX...',
        '........',
        '........',
        '...XXXX.',
        '...XXXX.',
        '........',
      ],
    },
    // Level 3: Crystal Bridge (20 blocks, 5 gems)
    {
      titleKey: 'lvl_3',
      goalType: 'gems',
      maxTier: 2,
      colors: ['green', 'cyan', 'blue'],
      grid: [
        '........',
        '..GGX...',
        '..XXX...',
        '.XXGXX..',
        '..XXX...',
        '...XGG..',
        '...XXX..',
        '........',
      ],
    },
    // Level 4: Four Corner Keeps (20 blocks, 6 gems — crisp 2x2/2x3 solid corners)
    {
      titleKey: 'lvl_4',
      goalType: 'gems',
      maxTier: 2,
      colors: ['purple', 'red', 'orange'],
      grid: [
        'GX....XG',
        'XX....XX',
        '........',
        '...GG...',
        '...XX...',
        '........',
        'XX....XX',
        'GX....XG',
      ],
    },
    // Level 5: Solid Staircase (22 blocks, Score 420 — thick 2-wide steps, zero stray dots)
    {
      titleKey: 'lvl_5',
      goalType: 'score',
      targetScore: 420,
      maxTier: 2,
      colors: ['yellow', 'green', 'cyan'],
      grid: [
        'XXX.....',
        'XXX.....',
        '..XXX...',
        '..XXX...',
        '....XXX.',
        '....XXX.',
        '.....XX.',
        '.....XX.',
      ],
    },
    // Level 6: Crystal Heart (26 blocks, 6 gems — solid sculpted 6-wide heart)
    {
      titleKey: 'lvl_6',
      goalType: 'gems',
      maxTier: 2,
      colors: ['red', 'purple', 'orange'],
      grid: [
        '........',
        '.GX..XG.',
        '.XX..XX.',
        '.XXGGXX.',
        '.XXXXXX.',
        '..XGGX..',
        '...XX...',
        '........',
      ],
    },
    // Level 7: Twin Gates (28 blocks, 6 gems — solid 2x3 vertical pillars + central core)
    {
      titleKey: 'lvl_7',
      goalType: 'gems',
      maxTier: 2,
      colors: ['blue', 'cyan', 'green'],
      grid: [
        '.GX..XG.',
        '.XX..XX.',
        '.XX..XX.',
        '...GG...',
        '...XX...',
        '.XX..XX.',
        '.XX..XX.',
        '.GX..XG.',
      ],
    },
    // Level 8: Solid Frame (28 blocks, Score 580 — thick corner brackets + solid 2x4 center)
    {
      titleKey: 'lvl_8',
      goalType: 'score',
      targetScore: 580,
      maxTier: 3,
      colors: ['cyan', 'blue', 'purple'],
      grid: [
        'XXX..XXX',
        'XX....XX',
        '........',
        '..XXXX..',
        '..XXXX..',
        '........',
        'XX....XX',
        'XXX..XXX',
      ],
    },
    // Level 9: Butterfly Wings (28 blocks, 8 gems — cohesive dual-wing symmetry)
    {
      titleKey: 'lvl_9',
      goalType: 'gems',
      maxTier: 3,
      colors: ['orange', 'red', 'yellow', 'purple'],
      grid: [
        '........',
        'GX....XG',
        'XXG..GXX',
        '.XX..XX.',
        '.XX..XX.',
        'XXG..GXX',
        'GX....XG',
        '........',
      ],
    },
    // Level 10: Diamond Citadel (32 blocks, 8 gems — clean solid center + corner bastions)
    {
      titleKey: 'lvl_10',
      goalType: 'gems',
      maxTier: 3,
      colors: ['purple', 'cyan', 'blue', 'yellow'],
      grid: [
        'XX....XX',
        'XG....GX',
        '..XGGX..',
        '..XXXX..',
        '..XXXX..',
        '..XGGX..',
        'XG....GX',
        'XX....XX',
      ],
    },
    // Level 11: Interlocking Bastions (32 blocks, Score 760 — alternating 2x4 slabs)
    {
      titleKey: 'lvl_11',
      goalType: 'score',
      targetScore: 760,
      maxTier: 3,
      colors: ['green', 'cyan', 'yellow', 'blue'],
      grid: [
        'XXXX....',
        'XXXX....',
        '....XXXX',
        '....XXXX',
        'XXXX....',
        'XXXX....',
        '....XXXX',
        '....XXXX',
      ],
    },
    // Level 12: Royal Crown (34 blocks, 10 gems — boss stage)
    {
      titleKey: 'lvl_12',
      goalType: 'gems',
      maxTier: 3,
      colors: ['red', 'orange', 'yellow', 'purple'],
      grid: [
        'GX....XG',
        'XX.GG.XX',
        'XX.XX.XX',
        '........',
        '..XGGX..',
        '..XXXX..',
        'XX.GG.XX',
        'GX....XG',
      ],
    },
  ];

  /* ---- Architectural Board Helpers (Zero Orphans, Zero Dead Holes, Cohesive Clusters) ---- */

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

  function countOrthoNeighbors(grid, r, c) {
    let n = 0;
    if (r > 0 && grid[r - 1][c] === 1) n++;
    if (r < 7 && grid[r + 1][c] === 1) n++;
    if (c > 0 && grid[r][c - 1] === 1) n++;
    if (c < 7 && grid[r][c + 1] === 1) n++;
    return n;
  }

  function countFilled(grid) {
    let total = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (grid[r][c] === 1) total++;
      }
    }
    return total;
  }

  /**
   * Removes isolated 1x1 orphan blocks (0 orthogonal neighbors) and closes
   * awkward 1x1 trapped holes (4 orthogonal filled neighbors) so every board
   * looks clean, intentional, and sculpted.
   */
  function polishBoardGeometry(grid) {
    for (let pass = 0; pass < 3; pass++) {
      // Remove any isolated 1x1 single block
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (grid[r][c] === 1 && countOrthoNeighbors(grid, r, c) === 0) {
            grid[r][c] = 0;
          }
        }
      }
      // Open any completely enclosed 1x1 dead hole (all 4 orthogonal sides blocked)
      for (let r = 1; r < 7; r++) {
        for (let c = 1; c < 7; c++) {
          if (grid[r][c] === 0 && countOrthoNeighbors(grid, r, c) === 4) {
            grid[r][c] = 1;
          }
        }
      }
    }
  }

  /**
   * Stamps a solid rectangular module (e.g. 2x2, 2x3, 3x2, 2x4) symmetrically onto grid
   * ONLY if placing it keeps every row & column <= 6 filled cells.
   */
  function tryStampRect(grid, r, c, h, w, symmetry) {
    const rects = [{ r: r, c: c, h: h, w: w }];
    if (symmetry === 0) {
      rects.push({ r: r, c: 8 - c - w, h: h, w: w });
    } else if (symmetry === 1) {
      rects.push({ r: 8 - r - h, c: c, h: h, w: w });
    } else if (symmetry === 2) {
      rects.push(
        { r: r, c: 8 - c - w, h: h, w: w },
        { r: 8 - r - h, c: c, h: h, w: w },
        { r: 8 - r - h, c: 8 - c - w, h: h, w: w }
      );
    } else {
      // 180-degree rotational symmetry (great for staircases and zigzags!)
      rects.push({ r: 8 - r - h, c: 8 - c - w, h: h, w: w });
    }

    // Dry-run on scratch copy to ensure no row/col exceeds 6 filled cells
    const copy = grid.map(function (row) { return row.slice(); });
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      if (b.r < 0 || b.c < 0 || b.r + b.h > 8 || b.c + b.w > 8) return false;
      for (let rr = b.r; rr < b.r + b.h; rr++) {
        for (let cc = b.c; cc < b.c + b.w; cc++) {
          copy[rr][cc] = 1;
        }
      }
    }

    for (let rr = 0; rr < 8; rr++) {
      let s = 0;
      for (let cc = 0; cc < 8; cc++) s += copy[rr][cc];
      if (s > 6) return false;
    }
    for (let cc = 0; cc < 8; cc++) {
      let s = 0;
      for (let rr = 0; rr < 8; rr++) s += copy[rr][cc];
      if (s > 6) return false;
    }

    // Commit
    for (let rr = 0; rr < 8; rr++) {
      for (let cc = 0; cc < 8; cc++) grid[rr][cc] = copy[rr][cc];
    }
    return true;
  }

  /**
   * Assigns cohesive cluster colors using flood-fill connected components so each
   * structural island/wing has a clean harmonious palette instead of random noise!
   */
  function colorizeClusters(grid, levelColors, gemMap) {
    const comp = [];
    for (let r = 0; r < 8; r++) comp.push([-1, -1, -1, -1, -1, -1, -1, -1]);

    let nextComp = 0;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (grid[r][c] === 1 && comp[r][c] === -1) {
          const queue = [[r, c]];
          comp[r][c] = nextComp;
          while (queue.length > 0) {
            const cur = queue.shift();
            for (let d = 0; d < 4; d++) {
              const nr = cur[0] + dirs[d][0];
              const nc = cur[1] + dirs[d][1];
              if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && grid[nr][nc] === 1 && comp[nr][nc] === -1) {
                comp[nr][nc] = nextComp;
                queue.push([nr, nc]);
              }
            }
          }
          nextComp++;
        }
      }
    }

    const board = [];
    for (let r = 0; r < 8; r++) {
      const row = [];
      for (let c = 0; c < 8; c++) {
        if (grid[r][c] === 1) {
          // Each connected island gets a crisp primary color (with subtle band variation for huge islands)
          const cid = comp[r][c];
          const colorId = levelColors[cid % levelColors.length];
          row.push({
            colorId: colorId,
            gem: !!gemMap[r + ',' + c],
          });
        } else {
          row.push(null);
        }
      }
      board.push(row);
    }
    return board;
  }

  /**
   * Architectural procedural level builder used for Adventure Level 13+ AND all Seeded Friends levels.
   * Builds cohesive, clean, non-random block structures from solid 2x2 / 2x3 / 3x2 / 2x4 modules
   * with smooth progressive difficulty scaling!
   */
  function buildStructuredLevel(opts) {
    const rand = opts.rand;
    const lvl = opts.level;
    const isScoreLevel = opts.isScoreLevel;
    const targetFill = opts.targetFill;
    const targetGems = opts.targetGems;
    const targetScore = opts.targetScore;
    const maxTier = opts.maxTier;
    const difficulty = opts.difficulty;

    const shuffledColors = BlockBlast.COLOR_IDS.slice().sort(function () {
      return rand() - 0.5;
    });
    const levelColors = shuffledColors.slice(0, 4);

    const grid = [];
    for (let r = 0; r < 8; r++) grid.push([0, 0, 0, 0, 0, 0, 0, 0]);

    // Pick one of 4 crisp symmetry patterns
    const symmetry = Math.floor(rand() * 4);
    // Solid cohesive building modules (NEVER 1x1 single blocks!)
    const modules = [
      { h: 2, w: 2 },
      { h: 2, w: 3 },
      { h: 3, w: 2 },
      { h: 2, w: 4 },
      { h: 4, w: 2 },
      { h: 3, w: 3 },
    ];

    let attempts = 0;
    while (countFilled(grid) < targetFill && attempts < 140) {
      attempts++;
      // Early/medium levels favor crisp 2x2 and 2x3; higher levels unlock 3x3 / 2x4 bastions
      const maxModIdx = difficulty < 0.35 ? 3 : modules.length;
      const mod = modules[Math.floor(rand() * maxModIdx)];
      const r = Math.floor(rand() * (9 - mod.h));
      const c = Math.floor(rand() * (9 - mod.w));
      tryStampRect(grid, r, c, mod.h, mod.w, symmetry);
    }

    // Fallback: guarantee minimum solid mass using clean 2x2 blocks
    let guard = 0;
    while (countFilled(grid) < Math.max(14, targetFill - 6) && guard < 60) {
      guard++;
      const r = Math.floor(rand() * 7);
      const c = Math.floor(rand() * 7);
      tryStampRect(grid, r, c, 2, 2, 3);
    }

    // Guarantee at least 2 comfortable open 2x2 landing pockets (3 on early levels)
    const minPockets = difficulty < 0.3 ? 3 : 2;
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

    // Final architectural polish: zero isolated 1x1 orphan blocks, zero trapped 1x1 dead holes!
    polishBoardGeometry(grid);

    // Safety cap: no row or column > 6 filled cells (trim from edge without creating orphans)
    for (let r = 0; r < 8; r++) {
      let rowSum = 0;
      for (let c = 0; c < 8; c++) rowSum += grid[r][c];
      for (let c = 0; c < 8 && rowSum > 6; c++) {
        if (grid[r][c] === 1) {
          grid[r][c] = 0;
          rowSum--;
        }
      }
    }
    for (let c = 0; c < 8; c++) {
      let colSum = 0;
      for (let r = 0; r < 8; r++) colSum += grid[r][c];
      for (let r = 0; r < 8 && colSum > 6; r++) {
        if (grid[r][c] === 1) {
          grid[r][c] = 0;
          colSum--;
        }
      }
    }
    polishBoardGeometry(grid);

    // Place gems symmetrically / evenly across the solid blocks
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

    const board = colorizeClusters(grid, levelColors, gemMap);

    return {
      level: lvl,
      title: opts.title,
      goalType: isScoreLevel ? 'score' : 'gems',
      targetGems: actualGems,
      targetScore: targetScore,
      maxTier: maxTier,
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
      const grid = [];
      const gemMap = Object.create(null);
      let gemCount = 0;

      for (let r = 0; r < 8; r++) {
        const row = [];
        const line = spec.grid[r];
        for (let c = 0; c < 8; c++) {
          const ch = line.charAt(c);
          if (ch === 'X' || ch === 'G') {
            row.push(1);
            if (ch === 'G') {
              gemMap[r + ',' + c] = true;
              gemCount++;
            }
          } else {
            row.push(0);
          }
        }
        grid.push(row);
      }

      const board = colorizeClusters(grid, spec.colors, gemMap);

      return {
        level: lvl,
        title: BlockBlast.getAdventureLevelTitle(lvl, spec.goalType),
        goalType: spec.goalType,
        targetGems: gemCount,
        targetScore: spec.targetScore || 0,
        maxTier: spec.maxTier || 2,
        difficulty: (lvl - 1) / CURATED_LEVELS.length,
        board: board,
      };
    }

    // Adventure Level 13+: Structured architectural procedural levels with smooth scaling
    const rand = mulberry32(lvl * 2654435761 + 1013904223);
    const isScoreLevel = lvl % 3 === 2;
    const difficulty = Math.min(1, (lvl - 12) / 20);
    return buildStructuredLevel({
      rand: rand,
      level: lvl,
      title: BlockBlast.getAdventureLevelTitle(lvl, isScoreLevel ? 'score' : 'gems'),
      isScoreLevel: isScoreLevel,
      targetFill: Math.round(26 + difficulty * 9), // 26..35 solid clustered blocks
      targetGems: isScoreLevel ? 0 : Math.min(13, 9 + Math.floor((lvl - 12) / 3)),
      targetScore: isScoreLevel ? Math.round(800 + (lvl - 12) * 90) : 0,
      maxTier: 3,
      difficulty: difficulty,
    });
  };

  /**
   * 100% deterministic Seeded Friends Adventure levels using the same cohesive architectural builder.
   * Escalates cleanly from Level 1 (16 solid blocks, 4 gems) up to high-difficulty Level 15+ boards!
   */
  BlockBlast.buildSeededLevel = function (seedCode, levelNum) {
    const lvl = Math.max(1, Math.floor(levelNum || 1));
    const normSeed = BlockBlast.AntiCheat
      ? BlockBlast.AntiCheat.normalizeSeedCode(seedCode)
      : String(seedCode || 'SEED').toUpperCase();
    const seedHash = BlockBlast.AntiCheat
      ? BlockBlast.AntiCheat.hashString32(normSeed + ':STRUCT_V2:' + lvl)
      : (lvl * 2654435761) >>> 0;
    const rand = mulberry32(seedHash);

    const isScoreLevel = lvl % 3 === 2;
    const difficulty = Math.min(1, (lvl - 1) / 14);
    return buildStructuredLevel({
      rand: rand,
      level: lvl,
      title: normSeed,
      isScoreLevel: isScoreLevel,
      targetFill: Math.round(16 + difficulty * 15), // 16 (L1) -> 31 (L15+)
      targetGems: isScoreLevel ? 0 : Math.min(12, 4 + Math.floor(lvl * 0.85)),
      targetScore: isScoreLevel ? Math.round(260 + (lvl - 1) * 95) : 0,
      maxTier: lvl <= 2 ? 2 : 3,
      difficulty: difficulty,
    });
  };
})(window);
