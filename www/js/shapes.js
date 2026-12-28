(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  /**
   * Modern vibrant jewel palettes.
   * Each combo tier (0..5+) shifts the game's atmosphere AND enriches/transforms
   * the block color spectrum so higher combos feel visibly electric.
   */
  BlockBlast.COMBO_THEMES = [
    // Tier 0: Deep Modern Navy + Crisp Jewel Blocks
    {
      name: 'Klasik',
      bgTop: '#162858',
      bgMid: '#0D1938',
      bgBot: '#070E24',
      frameTop: '#1E3368',
      frameBot: '#101D40',
      frameBorder: 'rgba(130, 178, 255, 0.30)',
      frameGlow: 'rgba(67, 121, 255, 0.0)',
      wellBg: '#0A132C',
      slotA: '#132044',
      slotB: '#16254D',
      colors: {
        red:    { base: '#F43F5E', top: '#FB7185', bot: '#BE123C', rim: '#FDA4AF', glow: 'rgba(244, 63, 94, 0.55)' },
        orange: { base: '#FB923C', top: '#FDBA74', bot: '#C2410C', rim: '#FED7AA', glow: 'rgba(251, 146, 60, 0.55)' },
        yellow: { base: '#FACC15', top: '#FEF08A', bot: '#CA8A04', rim: '#FEF9C3', glow: 'rgba(250, 204, 21, 0.55)' },
        green:  { base: '#22C55E', top: '#86EFAC', bot: '#15803D', rim: '#BBF7D0', glow: 'rgba(34, 197, 94, 0.55)' },
        cyan:   { base: '#06B6D4', top: '#67E8F9', bot: '#0E7490', rim: '#A5F3FC', glow: 'rgba(6, 182, 212, 0.55)' },
        blue:   { base: '#3B82F6', top: '#93C5FD', bot: '#1D4ED8', rim: '#BFDBFE', glow: 'rgba(59, 130, 246, 0.55)' },
        purple: { base: '#A855F7', top: '#D8B4FE', bot: '#7E22CE', rim: '#E9D5FF', glow: 'rgba(168, 85, 247, 0.55)' },
      },
    },
    // Tier 1: Electric Sky Boost (Combo x1)
    {
      name: 'Kıvılcım',
      bgTop: '#16356B',
      bgMid: '#0D2148',
      bgBot: '#07122B',
      frameTop: '#1D3E78',
      frameBot: '#10244D',
      frameBorder: 'rgba(56, 189, 248, 0.45)',
      frameGlow: 'rgba(56, 189, 248, 0.25)',
      wellBg: '#091733',
      slotA: '#11254D',
      slotB: '#152B57',
      colors: {
        red:    { base: '#FF4778', top: '#FF85A6', bot: '#C7174B', rim: '#FFB8CB', glow: 'rgba(255, 71, 120, 0.6)' },
        orange: { base: '#FF8E3C', top: '#FFC08C', bot: '#CC5500', rim: '#FFDFBF', glow: 'rgba(255, 142, 60, 0.6)' },
        yellow: { base: '#FFD829', top: '#FFF394', bot: '#C79200', rim: '#FFF8C4', glow: 'rgba(255, 216, 41, 0.6)' },
        green:  { base: '#1EE07F', top: '#80F7BC', bot: '#0B9952', rim: '#BAFCDB', glow: 'rgba(30, 224, 127, 0.6)' },
        cyan:   { base: '#00D4FF', top: '#80EBFF', bot: '#0088B8', rim: '#BFF5FF', glow: 'rgba(0, 212, 255, 0.6)' },
        blue:   { base: '#4C8DFF', top: '#9EC2FF', bot: '#1E52CC', rim: '#CCE0FF', glow: 'rgba(76, 141, 255, 0.6)' },
        purple: { base: '#B964FF', top: '#DFB0FF', bot: '#7D22D6', rim: '#F0D6FF', glow: 'rgba(185, 100, 255, 0.6)' },
      },
    },
    // Tier 2: Neon Violet & Sunset (Combo x2)
    {
      name: 'Dalga',
      bgTop: '#311E6E',
      bgMid: '#1C1245',
      bgBot: '#0E0929',
      frameTop: '#3B2580',
      frameBot: '#1E144D',
      frameBorder: 'rgba(192, 132, 252, 0.55)',
      frameGlow: 'rgba(168, 85, 247, 0.38)',
      wellBg: '#120C33',
      slotA: '#1E164A',
      slotB: '#241B57',
      colors: {
        red:    { base: '#FF3D8B', top: '#FF85B8', bot: '#C20F5E', rim: '#FFC2DC', glow: 'rgba(255, 61, 139, 0.65)' },
        orange: { base: '#FF7B47', top: '#FFB494', bot: '#CC4114', rim: '#FFD6C4', glow: 'rgba(255, 123, 71, 0.65)' },
        yellow: { base: '#FFE033', top: '#FFF59E', bot: '#CC9A00', rim: '#FFFACC', glow: 'rgba(255, 224, 51, 0.65)' },
        green:  { base: '#2EF2A0', top: '#94FAD0', bot: '#0FA868', rim: '#C7FDE7', glow: 'rgba(46, 242, 160, 0.65)' },
        cyan:   { base: '#26E3FF', top: '#99F3FF', bot: '#0095B8', rim: '#CCF9FF', glow: 'rgba(38, 227, 255, 0.65)' },
        blue:   { base: '#6985FF', top: '#B5C4FF', bot: '#314AD1', rim: '#DBE3FF', glow: 'rgba(105, 133, 255, 0.65)' },
        purple: { base: '#D95CFF', top: '#F0ADFF', bot: '#981CC4', rim: '#F8D4FF', glow: 'rgba(217, 92, 255, 0.65)' },
      },
    },
    // Tier 3: Solar Blaze Crimson-Gold (Combo x3)
    {
      name: 'Alev',
      bgTop: '#591A44',
      bgMid: '#33102C',
      bgBot: '#1A081A',
      frameTop: '#6B2150',
      frameBot: '#38122E',
      frameBorder: 'rgba(251, 146, 60, 0.65)',
      frameGlow: 'rgba(251, 113, 133, 0.45)',
      wellBg: '#210B1F',
      slotA: '#30122D',
      slotB: '#381635',
      colors: {
        red:    { base: '#FF3355', top: '#FF8599', bot: '#BA0B2E', rim: '#FFC2CC', glow: 'rgba(255, 51, 85, 0.7)' },
        orange: { base: '#FF6B1A', top: '#FFAD7A', bot: '#C73F00', rim: '#FFD5BA', glow: 'rgba(255, 107, 26, 0.7)' },
        yellow: { base: '#FFD000', top: '#FFF080', bot: '#C78F00', rim: '#FFF8BF', glow: 'rgba(255, 208, 0, 0.7)' },
        green:  { base: '#62EB46', top: '#B2F7A3', bot: '#2CA617', rim: '#D7FBD0', glow: 'rgba(98, 235, 70, 0.7)' },
        cyan:   { base: '#00E5D4', top: '#80F5EC', bot: '#00998E', rim: '#C2FAF6', glow: 'rgba(0, 229, 212, 0.7)' },
        blue:   { base: '#4D94FF', top: '#A3C8FF', bot: '#1A5BC7', rim: '#D1E4FF', glow: 'rgba(77, 148, 255, 0.7)' },
        purple: { base: '#F04CFF', top: '#F9A3FF', bot: '#AA14BD', rim: '#FCCEFF', glow: 'rgba(240, 76, 255, 0.7)' },
      },
    },
    // Tier 4: Emerald Aurora Plasma (Combo x4)
    {
      name: 'Aurora',
      bgTop: '#0F4D4A',
      bgMid: '#0A2E33',
      bgBot: '#05181E',
      frameTop: '#16635E',
      frameBot: '#0B363A',
      frameBorder: 'rgba(52, 211, 153, 0.72)',
      frameGlow: 'rgba(45, 212, 191, 0.50)',
      wellBg: '#072026',
      slotA: '#0E2E36',
      slotB: '#123842',
      colors: {
        red:    { base: '#FF4F70', top: '#FF9EB0', bot: '#C41A3D', rim: '#FFD1DA', glow: 'rgba(255, 79, 112, 0.72)' },
        orange: { base: '#FF9F29', top: '#FFD08F', bot: '#C96B00', rim: '#FFE6C2', glow: 'rgba(255, 159, 41, 0.72)' },
        yellow: { base: '#EEFF2E', top: '#F7FF99', bot: '#A8B800', rim: '#FBFFCC', glow: 'rgba(238, 255, 46, 0.72)' },
        green:  { base: '#00F08C', top: '#85FAC8', bot: '#00A35E', rim: '#C2FDE4', glow: 'rgba(0, 240, 140, 0.72)' },
        cyan:   { base: '#00F0FF', top: '#8FF8FF', bot: '#009FB0', rim: '#C9FCFF', glow: 'rgba(0, 240, 255, 0.72)' },
        blue:   { base: '#3D9BFF', top: '#99CCFF', bot: '#1261C4', rim: '#CCE5FF', glow: 'rgba(61, 155, 255, 0.72)' },
        purple: { base: '#C76BFF', top: '#E5B8FF', bot: '#8528C7', rim: '#F2DBFF', glow: 'rgba(199, 107, 255, 0.72)' },
      },
    },
    // Tier 5+: Hypernova Gold-Prismatic (Combo x5+)
    {
      name: 'Efsane',
      bgTop: '#4A310E',
      bgMid: '#291A0D',
      bgBot: '#140C09',
      frameTop: '#634114',
      frameBot: '#33200D',
      frameBorder: 'rgba(253, 224, 71, 0.82)',
      frameGlow: 'rgba(250, 204, 21, 0.58)',
      wellBg: '#1C1208',
      slotA: '#2B1C0E',
      slotB: '#332211',
      prismatic: true,
      colors: {
        red:    { base: '#FF3864', top: '#FF94AC', bot: '#BD0D37', rim: '#FFE0E7', glow: 'rgba(255, 56, 100, 0.8)' },
        orange: { base: '#FF8811', top: '#FFC985', bot: '#C45500', rim: '#FFE8C7', glow: 'rgba(255, 136, 17, 0.8)' },
        yellow: { base: '#FFE600', top: '#FFF799', bot: '#C79F00', rim: '#FFFBD4', glow: 'rgba(255, 230, 0, 0.8)' },
        green:  { base: '#1CF57A', top: '#94FCC0', bot: '#0AA84E', rim: '#D1FDE4', glow: 'rgba(28, 245, 122, 0.8)' },
        cyan:   { base: '#1AE5FF', top: '#99F4FF', bot: '#0095B0', rim: '#D4FAFF', glow: 'rgba(26, 229, 255, 0.8)' },
        blue:   { base: '#578AFF', top: '#ADC6FF', bot: '#1E4EC7', rim: '#DCE7FF', glow: 'rgba(87, 138, 255, 0.8)' },
        purple: { base: '#DE59FF', top: '#F2ADFF', bot: '#991AC2', rim: '#F9D9FF', glow: 'rgba(222, 89, 255, 0.8)' },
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
    // Singles & lines (1x1 dot kept rare so gameplay stays strategic)
    { id: 'dot', weight: 0.4, tier: 1, matrix: [[1]] },
    { id: 'h2', weight: 6, tier: 1, matrix: [[1, 1]] },
    { id: 'v2', weight: 6, tier: 1, matrix: [[1], [1]] },
    { id: 'h3', weight: 7, tier: 1, matrix: [[1, 1, 1]] },
    { id: 'v3', weight: 7, tier: 1, matrix: [[1], [1], [1]] },
    { id: 'h4', weight: 5, tier: 2, matrix: [[1, 1, 1, 1]] },
    { id: 'v4', weight: 5, tier: 2, matrix: [[1], [1], [1], [1]] },
    { id: 'h5', weight: 3, tier: 3, matrix: [[1, 1, 1, 1, 1]] },
    { id: 'v5', weight: 3, tier: 3, matrix: [[1], [1], [1], [1], [1]] },

    // Squares & rectangles
    {
      id: 'sq2',
      weight: 8,
      tier: 1,
      matrix: [
        [1, 1],
        [1, 1],
      ],
    },
    {
      id: 'rect2x3',
      weight: 4,
      tier: 2,
      matrix: [
        [1, 1, 1],
        [1, 1, 1],
      ],
    },
    {
      id: 'rect3x2',
      weight: 4,
      tier: 2,
      matrix: [
        [1, 1],
        [1, 1],
        [1, 1],
      ],
    },
    {
      id: 'sq3',
      weight: 3,
      tier: 3,
      matrix: [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
    },

    // Small 2x2 corners (3 cells)
    { id: 'c2_tl', weight: 5, tier: 1, matrix: [[1, 1], [1, 0]] },
    { id: 'c2_tr', weight: 5, tier: 1, matrix: [[1, 1], [0, 1]] },
    { id: 'c2_bl', weight: 5, tier: 1, matrix: [[1, 0], [1, 1]] },
    { id: 'c2_br', weight: 5, tier: 1, matrix: [[0, 1], [1, 1]] },

    // Classic Tetromino L & J
    { id: 'l_1', weight: 4, tier: 2, matrix: [[1, 0], [1, 0], [1, 1]] },
    { id: 'l_2', weight: 4, tier: 2, matrix: [[0, 1], [0, 1], [1, 1]] },
    { id: 'l_3', weight: 4, tier: 2, matrix: [[1, 1], [1, 0], [1, 0]] },
    { id: 'l_4', weight: 4, tier: 2, matrix: [[1, 1], [0, 1], [0, 1]] },
    { id: 'l_5', weight: 4, tier: 2, matrix: [[1, 1, 1], [1, 0, 0]] },
    { id: 'l_6', weight: 4, tier: 2, matrix: [[1, 1, 1], [0, 0, 1]] },
    { id: 'l_7', weight: 4, tier: 2, matrix: [[1, 0, 0], [1, 1, 1]] },
    { id: 'l_8', weight: 4, tier: 2, matrix: [[0, 0, 1], [1, 1, 1]] },

    // Large 3x3 corners (5 cells)
    { id: 'bigL_1', weight: 3, tier: 3, matrix: [[1, 0, 0], [1, 0, 0], [1, 1, 1]] },
    { id: 'bigL_2', weight: 3, tier: 3, matrix: [[0, 0, 1], [0, 0, 1], [1, 1, 1]] },
    { id: 'bigL_3', weight: 3, tier: 3, matrix: [[1, 1, 1], [1, 0, 0], [1, 0, 0]] },
    { id: 'bigL_4', weight: 3, tier: 3, matrix: [[1, 1, 1], [0, 0, 1], [0, 0, 1]] },

    // T-shapes
    { id: 't_down', weight: 4, tier: 2, matrix: [[1, 1, 1], [0, 1, 0]] },
    { id: 't_up', weight: 4, tier: 2, matrix: [[0, 1, 0], [1, 1, 1]] },
    { id: 't_right', weight: 4, tier: 2, matrix: [[1, 0], [1, 1], [1, 0]] },
    { id: 't_left', weight: 4, tier: 2, matrix: [[0, 1], [1, 1], [0, 1]] },

    // S / Z zigzags
    { id: 's_h', weight: 3, tier: 2, matrix: [[0, 1, 1], [1, 1, 0]] },
    { id: 'z_h', weight: 3, tier: 2, matrix: [[1, 1, 0], [0, 1, 1]] },
    { id: 's_v', weight: 3, tier: 2, matrix: [[1, 0], [1, 1], [0, 1]] },
    { id: 'z_v', weight: 3, tier: 2, matrix: [[0, 1], [1, 1], [1, 0]] },

    // Diagonals (3-cell diagonals kept very rare)
    { id: 'diag2_a', weight: 1.2, tier: 2, matrix: [[1, 0], [0, 1]] },
    { id: 'diag2_b', weight: 1.2, tier: 2, matrix: [[0, 1], [1, 0]] },
    { id: 'diag3_a', weight: 0.22, tier: 3, matrix: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
    { id: 'diag3_b', weight: 0.22, tier: 3, matrix: [[0, 0, 1], [0, 1, 0], [1, 0, 0]] },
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
