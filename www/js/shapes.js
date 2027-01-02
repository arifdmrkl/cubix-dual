(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  /**
   * Modern Apple HIG Dark-Mode Vivid palettes:
   * Rich midnight-slate surfaces paired with punchy, jewel-clear block tones
   * that escalate cleanly across combo tiers (0..5+).
   */
  BlockBlast.COMBO_THEMES = [
    // Tier 0: Rich Midnight-Slate + Vivid Apple HIG Block Palette
    {
      name: 'Klasik',
      bgTop: '#1A2748',
      bgMid: '#0F172A',
      bgBot: '#090D18',
      frameTop: '#1E2942',
      frameBot: '#12192B',
      frameBorder: 'rgba(148, 197, 255, 0.22)',
      frameGlow: 'rgba(56, 189, 248, 0.0)',
      wellBg: '#0A0F1D',
      slotA: '#131C30',
      slotB: '#17223B',
      colors: {
        red:    { base: '#FF375F', top: '#FF7D99', bot: '#C4123D', rim: '#FFB8C8', glow: 'rgba(255, 55, 95, 0.56)' },
        orange: { base: '#FF8A1E', top: '#FFC075', bot: '#CC5200', rim: '#FFDFB5', glow: 'rgba(255, 138, 30, 0.56)' },
        yellow: { base: '#FFD60A', top: '#FFF082', bot: '#C79600', rim: '#FFF7BF', glow: 'rgba(255, 214, 10, 0.56)' },
        green:  { base: '#30D158', top: '#80F5A0', bot: '#14913A', rim: '#BFFAD0', glow: 'rgba(48, 209, 88, 0.56)' },
        cyan:   { base: '#0AC8F0', top: '#78ECFF', bot: '#0083B0', rim: '#BDF6FF', glow: 'rgba(10, 200, 240, 0.56)' },
        blue:   { base: '#2D7DFF', top: '#82B4FF', bot: '#114EC7', rim: '#C2DBFF', glow: 'rgba(45, 125, 255, 0.56)' },
        purple: { base: '#AF52DE', top: '#DB9EFF', bot: '#7522B0', rim: '#EED1FF', glow: 'rgba(175, 82, 222, 0.56)' },
      },
    },
    // Tier 1: Electric Sky Boost (Combo x1)
    {
      name: 'Kıvılcım',
      bgTop: '#163160',
      bgMid: '#0E1D3B',
      bgBot: '#081022',
      frameTop: '#1B3666',
      frameBot: '#112040',
      frameBorder: 'rgba(56, 189, 248, 0.42)',
      frameGlow: 'rgba(56, 189, 248, 0.24)',
      wellBg: '#091329',
      slotA: '#11203F',
      slotB: '#16284D',
      colors: {
        red:    { base: '#FF3B6B', top: '#FF85A4', bot: '#C71444', rim: '#FFC0D0', glow: 'rgba(255, 59, 107, 0.62)' },
        orange: { base: '#FF8F24', top: '#FFC480', bot: '#CC5600', rim: '#FFE0BA', glow: 'rgba(255, 143, 36, 0.62)' },
        yellow: { base: '#FFDC14', top: '#FFF38A', bot: '#C99B00', rim: '#FFF9C4', glow: 'rgba(255, 220, 20, 0.62)' },
        green:  { base: '#2EE069', top: '#85F7AE', bot: '#129E44', rim: '#C2FCD6', glow: 'rgba(46, 224, 105, 0.62)' },
        cyan:   { base: '#00D4FF', top: '#80EEFF', bot: '#008BB8', rim: '#C2F7FF', glow: 'rgba(0, 212, 255, 0.62)' },
        blue:   { base: '#3B8CFF', top: '#94C0FF', bot: '#1656D1', rim: '#CCE0FF', glow: 'rgba(59, 140, 255, 0.62)' },
        purple: { base: '#BE5EFF', top: '#E2B0FF', bot: '#8024CC', rim: '#F2D6FF', glow: 'rgba(190, 94, 255, 0.62)' },
      },
    },
    // Tier 2: Vivid Violet Pulse (Combo x2)
    {
      name: 'Dalga',
      bgTop: '#2D1B5E',
      bgMid: '#1A113B',
      bgBot: '#0E0922',
      frameTop: '#35206E',
      frameBot: '#1E1445',
      frameBorder: 'rgba(192, 132, 252, 0.48)',
      frameGlow: 'rgba(168, 85, 247, 0.34)',
      wellBg: '#110B2B',
      slotA: '#1C1442',
      slotB: '#22184F',
      colors: {
        red:    { base: '#FF3D85', top: '#FF8AB5', bot: '#C41056', rim: '#FFC4DA', glow: 'rgba(255, 61, 133, 0.66)' },
        orange: { base: '#FF7E38', top: '#FFB88E', bot: '#CC460C', rim: '#FFD9C2', glow: 'rgba(255, 126, 56, 0.66)' },
        yellow: { base: '#FFE026', top: '#FFF594', bot: '#CC9D00', rim: '#FFFACC', glow: 'rgba(255, 224, 38, 0.66)' },
        green:  { base: '#2EF096', top: '#90FACB', bot: '#0FA864', rim: '#C4FDE5', glow: 'rgba(46, 240, 150, 0.66)' },
        cyan:   { base: '#1EE0FF', top: '#8FF3FF', bot: '#0094BA', rim: '#C7F9FF', glow: 'rgba(30, 224, 255, 0.66)' },
        blue:   { base: '#5E85FF', top: '#ADC2FF', bot: '#294ED1', rim: '#D6E0FF', glow: 'rgba(94, 133, 255, 0.66)' },
        purple: { base: '#D459FF', top: '#EEABFF', bot: '#941CC4', rim: '#F7D4FF', glow: 'rgba(212, 89, 255, 0.66)' },
      },
    },
    // Tier 3: Solar Coral Blaze (Combo x3)
    {
      name: 'Alev',
      bgTop: '#4A183B',
      bgMid: '#290E25',
      bgBot: '#150714',
      frameTop: '#591D46',
      frameBot: '#30112A',
      frameBorder: 'rgba(251, 146, 60, 0.56)',
      frameGlow: 'rgba(251, 113, 133, 0.40)',
      wellBg: '#1D0A1B',
      slotA: '#2B1128',
      slotB: '#331530',
      colors: {
        red:    { base: '#FF3358', top: '#FF859B', bot: '#BD0B2E', rim: '#FFC4CF', glow: 'rgba(255, 51, 88, 0.70)' },
        orange: { base: '#FF6E1A', top: '#FFB07D', bot: '#C74200', rim: '#FFD6BA', glow: 'rgba(255, 110, 26, 0.70)' },
        yellow: { base: '#FFD400', top: '#FFF180', bot: '#C79200', rim: '#FFF8BF', glow: 'rgba(255, 212, 0, 0.70)' },
        green:  { base: '#4CE85C', top: '#A0F7A9', bot: '#1FA331', rim: '#D1FBD6', glow: 'rgba(76, 232, 92, 0.70)' },
        cyan:   { base: '#00E5D4', top: '#80F5EC', bot: '#00998E', rim: '#C2FAF6', glow: 'rgba(0, 229, 212, 0.70)' },
        blue:   { base: '#4590FF', top: '#9EC5FF', bot: '#1758C7', rim: '#CFE2FF', glow: 'rgba(69, 144, 255, 0.70)' },
        purple: { base: '#E84CFF', top: '#F6A3FF', bot: '#A414BD', rim: '#FBCEFF', glow: 'rgba(232, 76, 255, 0.70)' },
      },
    },
    // Tier 4: Emerald Aurora (Combo x4)
    {
      name: 'Aurora',
      bgTop: '#0E4244',
      bgMid: '#09262B',
      bgBot: '#051519',
      frameTop: '#135454',
      frameBot: '#0B2F33',
      frameBorder: 'rgba(45, 212, 191, 0.62)',
      frameGlow: 'rgba(45, 212, 191, 0.44)',
      wellBg: '#071D22',
      slotA: '#0E2B32',
      slotB: '#12343D',
      colors: {
        red:    { base: '#FF476B', top: '#FF99AD', bot: '#C4163A', rim: '#FFD1DA', glow: 'rgba(255, 71, 107, 0.72)' },
        orange: { base: '#FF9B26', top: '#FFCE8C', bot: '#C96600', rim: '#FFE6C2', glow: 'rgba(255, 155, 38, 0.72)' },
        yellow: { base: '#EBFF29', top: '#F6FF96', bot: '#A8B800', rim: '#FBFFCC', glow: 'rgba(235, 255, 41, 0.72)' },
        green:  { base: '#00ED8A', top: '#85FAC7', bot: '#00A35E', rim: '#C2FDE4', glow: 'rgba(0, 237, 138, 0.72)' },
        cyan:   { base: '#00EEFF', top: '#8CF8FF', bot: '#009EB0', rim: '#C9FCFF', glow: 'rgba(0, 238, 255, 0.72)' },
        blue:   { base: '#3B9AFF', top: '#99CAFF', bot: '#125EC4', rim: '#CCE4FF', glow: 'rgba(59, 154, 255, 0.72)' },
        purple: { base: '#C466FF', top: '#E3B5FF', bot: '#8224C7', rim: '#F2DBFF', glow: 'rgba(196, 102, 255, 0.72)' },
      },
    },
    // Tier 5+: Hypernova Gold (Combo x5+)
    {
      name: 'Efsane',
      bgTop: '#422D10',
      bgMid: '#24180B',
      bgBot: '#120C07',
      frameTop: '#543914',
      frameBot: '#2E1E0C',
      frameBorder: 'rgba(250, 204, 21, 0.72)',
      frameGlow: 'rgba(250, 204, 21, 0.50)',
      wellBg: '#191108',
      slotA: '#261A0E',
      slotB: '#2E2012',
      prismatic: true,
      colors: {
        red:    { base: '#FF3864', top: '#FF94AC', bot: '#BD0D37', rim: '#FFE0E7', glow: 'rgba(255, 56, 100, 0.78)' },
        orange: { base: '#FF8A14', top: '#FFC985', bot: '#C45500', rim: '#FFE8C7', glow: 'rgba(255, 138, 20, 0.78)' },
        yellow: { base: '#FFE600', top: '#FFF799', bot: '#C79F00', rim: '#FFFBD4', glow: 'rgba(255, 230, 0, 0.78)' },
        green:  { base: '#1CF27A', top: '#94FCC0', bot: '#0AA84E', rim: '#D1FDE4', glow: 'rgba(28, 242, 122, 0.78)' },
        cyan:   { base: '#1AE5FF', top: '#99F4FF', bot: '#0095B0', rim: '#D4FAFF', glow: 'rgba(26, 229, 255, 0.78)' },
        blue:   { base: '#5287FF', top: '#ABC5FF', bot: '#1D4CC7', rim: '#DCE7FF', glow: 'rgba(82, 135, 255, 0.78)' },
        purple: { base: '#DB57FF', top: '#F0ABFF', bot: '#9619C2', rim: '#F9D9FF', glow: 'rgba(219, 87, 255, 0.78)' },
      },
    },
  ];

  BlockBlast.getComboTheme = function (combo) {
    const idx = Math.max(0, Math.min(BlockBlast.COMBO_THEMES.length - 1, combo || 0));
    return BlockBlast.COMBO_THEMES[idx];
  };

  BlockBlast.getBlockPalette = function (colorId, combo) {
    const theme = BlockBlast.getComboTheme(combo);
    return theme.colors[colorId] || theme.colors.blue;
  };

  // Backwards-compatible base COLORS alias
  BlockBlast.COLORS = BlockBlast.COMBO_THEMES[0].colors;
  BlockBlast.COLOR_IDS = Object.keys(BlockBlast.COLORS);

  /**
   * Piece templates with spawn weights and difficulty tier.
   */
  const RAW_SHAPES = [
    // Singles & lines (small crutches reduced; longer tactical bars boosted)
    { id: 'dot', weight: 0.18, tier: 1, matrix: [[1]] },
    { id: 'h2', weight: 3.4, tier: 1, matrix: [[1, 1]] },
    { id: 'v2', weight: 3.4, tier: 1, matrix: [[1], [1]] },
    { id: 'h3', weight: 4.8, tier: 1, matrix: [[1, 1, 1]] },
    { id: 'v3', weight: 4.8, tier: 1, matrix: [[1], [1], [1]] },
    { id: 'h4', weight: 6.2, tier: 2, matrix: [[1, 1, 1, 1]] },
    { id: 'v4', weight: 6.2, tier: 2, matrix: [[1], [1], [1], [1]] },
    { id: 'h5', weight: 4.2, tier: 3, matrix: [[1, 1, 1, 1, 1]] },
    { id: 'v5', weight: 4.2, tier: 3, matrix: [[1], [1], [1], [1], [1]] },

    // Squares & bold rectangles
    {
      id: 'sq2',
      weight: 6.4,
      tier: 1,
      matrix: [
        [1, 1],
        [1, 1],
      ],
    },
    {
      id: 'rect2x3',
      weight: 5.4,
      tier: 2,
      matrix: [
        [1, 1, 1],
        [1, 1, 1],
      ],
    },
    {
      id: 'rect3x2',
      weight: 5.4,
      tier: 2,
      matrix: [
        [1, 1],
        [1, 1],
        [1, 1],
      ],
    },
    {
      id: 'sq3',
      weight: 4.6,
      tier: 3,
      matrix: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
    },

    // Small 2x2 corners (kept controlled so trays stay crisp and tactical)
    { id: 'c2_tl', weight: 1.4, tier: 1, matrix: [[1, 1], [1, 0]] },
    { id: 'c2_tr', weight: 1.4, tier: 1, matrix: [[1, 1], [0, 1]] },
    { id: 'c2_bl', weight: 1.4, tier: 1, matrix: [[1, 0], [1, 1]] },
    { id: 'c2_br', weight: 1.4, tier: 1, matrix: [[0, 1], [1, 1]] },

    // Classic Tetromino L & J
    { id: 'l_1', weight: 4.8, tier: 2, matrix: [[1, 0], [1, 0], [1, 1]] },
    { id: 'l_2', weight: 4.8, tier: 2, matrix: [[0, 1], [0, 1], [1, 1]] },
    { id: 'l_3', weight: 4.8, tier: 2, matrix: [[1, 1], [1, 0], [1, 0]] },
    { id: 'l_4', weight: 4.8, tier: 2, matrix: [[1, 1], [0, 1], [0, 1]] },
    { id: 'l_5', weight: 4.8, tier: 2, matrix: [[1, 1, 1], [1, 0, 0]] },
    { id: 'l_6', weight: 4.8, tier: 2, matrix: [[1, 1, 1], [0, 0, 1]] },
    { id: 'l_7', weight: 4.8, tier: 2, matrix: [[1, 0, 0], [1, 1, 1]] },
    { id: 'l_8', weight: 4.8, tier: 2, matrix: [[0, 0, 1], [1, 1, 1]] },

    // Large 3x3 corners (5 cells — high strategic value)
    { id: 'bigL_1', weight: 4.2, tier: 3, matrix: [[1, 0, 0], [1, 0, 0], [1, 1, 1]] },
    { id: 'bigL_2', weight: 4.2, tier: 3, matrix: [[0, 0, 1], [0, 0, 1], [1, 1, 1]] },
    { id: 'bigL_3', weight: 4.2, tier: 3, matrix: [[1, 1, 1], [1, 0, 0], [1, 0, 0]] },
    { id: 'bigL_4', weight: 4.2, tier: 3, matrix: [[1, 1, 1], [0, 0, 1], [0, 0, 1]] },

    // T-shapes
    { id: 't_down', weight: 4.6, tier: 2, matrix: [[1, 1, 1], [0, 1, 0]] },
    { id: 't_up', weight: 4.6, tier: 2, matrix: [[0, 1, 0], [1, 1, 1]] },
    { id: 't_right', weight: 4.6, tier: 2, matrix: [[1, 0], [1, 1], [1, 0]] },
    { id: 't_left', weight: 4.6, tier: 2, matrix: [[0, 1], [1, 1], [0, 1]] },

    // S / Z zigzags
    { id: 's_h', weight: 3.8, tier: 2, matrix: [[0, 1, 1], [1, 1, 0]] },
    { id: 'z_h', weight: 3.8, tier: 2, matrix: [[1, 1, 0], [0, 1, 1]] },
    { id: 's_v', weight: 3.8, tier: 2, matrix: [[1, 0], [1, 1], [0, 1]] },
    { id: 'z_v', weight: 3.8, tier: 2, matrix: [[0, 1], [1, 1], [1, 0]] },

    // Diagonals (kept rare)
    { id: 'diag2_a', weight: 0.9, tier: 2, matrix: [[1, 0], [0, 1]] },
    { id: 'diag2_b', weight: 0.9, tier: 2, matrix: [[0, 1], [1, 0]] },
    { id: 'diag3_a', weight: 0.16, tier: 3, matrix: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
    { id: 'diag3_b', weight: 0.16, tier: 3, matrix: [[0, 0, 1], [0, 1, 0], [1, 0, 0]] },
  ];

  // Precompute cell coordinates, bounding dimensions, and adjacency flags
  BlockBlast.SHAPES = RAW_SHAPES.map(function (shape) {
    const cells = [];
    const rows = shape.matrix.length;
    const cols = shape.matrix[0].length;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (shape.matrix[r][c]) {
          cells.push({
            r: r,
            c: c,
            top: r > 0 && !!shape.matrix[r - 1][c],
            bottom: r < rows - 1 && !!shape.matrix[r + 1][c],
            left: c > 0 && !!shape.matrix[r][c - 1],
            right: c < cols - 1 && !!shape.matrix[r][c + 1],
          });
        }
      }
    }
    return {
      id: shape.id,
      weight: shape.weight,
      tier: shape.tier,
      matrix: shape.matrix,
      rows: rows,
      cols: cols,
      cells: cells,
      cellCount: cells.length,
    };
  });

  BlockBlast.getShapeById = function (id) {
    for (let i = 0; i < BlockBlast.SHAPES.length; i++) {
      if (BlockBlast.SHAPES[i].id === id) return BlockBlast.SHAPES[i];
    }
    return BlockBlast.SHAPES[0];
  };

  BlockBlast.pickRandomColor = function (excludeIds, rngFn) {
    const rand = rngFn || Math.random;
    const pool = BlockBlast.COLOR_IDS.filter(function (id) {
      return !excludeIds || excludeIds.indexOf(id) === -1;
    });
    const list = pool.length ? pool : BlockBlast.COLOR_IDS;
    return list[Math.floor(rand() * list.length)];
  };

  BlockBlast.pickWeightedShape = function (pool, rngFn, weightOverrides) {
    const rand = rngFn || Math.random;
    let total = 0;
    for (let i = 0; i < pool.length; i++) {
      const w = weightOverrides ? weightOverrides[i] : pool[i].weight;
      total += w;
    }
    let roll = rand() * total;
    for (let i = 0; i < pool.length; i++) {
      const w = weightOverrides ? weightOverrides[i] : pool[i].weight;
      roll -= w;
      if (roll <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  };
})(window);
