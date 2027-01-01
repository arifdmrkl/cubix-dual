(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  function GameRenderer(canvas, engine, particles, sprites) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.engine = engine;
    this.particles = particles;
    this.sprites = sprites;
    this.dpr = 1;
    this.width = 0;
    this.height = 0;
    this.time = 0;

    // Pre-rendered static board + tray backdrop cache (eliminates 70+ draw calls/frame!)
    this.bgCanvas = document.createElement('canvas');
    this.bgCacheKey = '';

    this.layout = {
      boardX: 0,
      boardY: 0,
      boardSize: 320,
      cellSize: 40,
      boardPad: 9,
      gridX: 9,
      gridY: 9,
      trayY: 360,
      trayHeight: 142,
      slotWidth: 106,
      trayBaseCellSize: 28,
      slotCenters: [
        { x: 0, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 0 },
      ],
    };
  }

  GameRenderer.prototype.invalidateBackground = function () {
    this.bgCacheKey = '';
  };

  GameRenderer.prototype.resize = function (cssWidth, cssHeight) {
    // Cap DPR at 2 for crisp visuals with less than half the pixel fill cost on 3x screens
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.sprites.setDpr(this.dpr);

    this.width = Math.max(260, Math.floor(cssWidth));
    this.height = Math.max(360, Math.floor(cssHeight));

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = this.width + 'px';
    this.canvas.style.height = this.height + 'px';

    const horizMargin = Math.max(10, Math.min(20, this.width * 0.032));
    const maxBoardW = this.width - horizMargin * 2;
    const minTrayH = Math.max(122, Math.min(168, this.height * 0.275));
    const verticalGap = Math.max(12, Math.min(22, this.height * 0.026));
    const maxBoardH = this.height - minTrayH - verticalGap - 10;

    const rawBoardSize = Math.floor(Math.min(maxBoardW, maxBoardH, 468));
    const boardPad = Math.max(8, Math.round(rawBoardSize * 0.025));
    const cellSize = Math.floor((rawBoardSize - boardPad * 2) / BlockBlast.BOARD_SIZE);
    const boardSize = cellSize * BlockBlast.BOARD_SIZE + boardPad * 2;

    const totalContentH = boardSize + verticalGap + minTrayH;
    const startY = Math.max(4, Math.floor((this.height - totalContentH) / 2));

    const boardX = Math.floor((this.width - boardSize) / 2);
    const boardY = startY;
    const trayY = boardY + boardSize + verticalGap;
    const trayHeight = Math.min(minTrayH, this.height - trayY - 4);
    const slotWidth = boardSize / 3;

    const slotCenters = [0, 1, 2].map(function (i) {
      return {
        x: boardX + slotWidth * (i + 0.5),
        y: trayY + trayHeight * 0.5,
      };
    });

    this.layout = {
      boardX: boardX,
      boardY: boardY,
      boardSize: boardSize,
      cellSize: cellSize,
      boardPad: boardPad,
      gridX: boardX + boardPad,
      gridY: boardY + boardPad,
      trayY: trayY,
      trayHeight: trayHeight,
      slotWidth: slotWidth,
      trayBaseCellSize: Math.floor(cellSize * 0.75),
      slotCenters: slotCenters,
    };

    this.bgCacheKey = '';
  };

  GameRenderer.prototype.getTrayCellSizeForShape = function (shape) {
    const L = this.layout;
    const padX = 12;
    const padY = 14;
    const fitW = (L.slotWidth - padX) / Math.max(2.1, shape.cols);
    const fitH = (L.trayHeight - padY) / Math.max(2.1, shape.rows);
    return Math.max(16, Math.floor(Math.min(L.trayBaseCellSize, fitW, fitH)));
  };

  GameRenderer.prototype.cellCenter = function (r, c) {
    const L = this.layout;
    return {
      x: L.gridX + (c + 0.5) * L.cellSize,
      y: L.gridY + (r + 0.5) * L.cellSize,
    };
  };

  GameRenderer.prototype.getLineRect = function (type, index) {
    const L = this.layout;
    if (type === 'row') {
      return {
        x: L.gridX,
        y: L.gridY + index * L.cellSize,
        w: L.cellSize * BlockBlast.BOARD_SIZE,
        h: L.cellSize,
      };
    }
    return {
      x: L.gridX + index * L.cellSize,
      y: L.gridY,
      w: L.cellSize,
      h: L.cellSize * BlockBlast.BOARD_SIZE,
    };
  };

  /**
   * Pre-bakes the board frame, 64 empty grid cells, and tray dock into an offscreen
   * canvas whenever size or combo tier changes (zero per-frame overhead!).
   */
  GameRenderer.prototype._ensureBackgroundCache = function (tier) {
    const key = this.width + 'x' + this.height + '@' + this.dpr + '|t' + tier;
    if (this.bgCacheKey === key) return;
    this.bgCacheKey = key;

    const L = this.layout;
    const theme = BlockBlast.getComboTheme(tier);

    this.bgCanvas.width = Math.round(this.width * this.dpr);
    this.bgCanvas.height = Math.round(this.height * this.dpr);
    const ctx = this.bgCanvas.getContext('2d');
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Soft baked outer shadow / combo glow around board (drawn ONCE, not 60fps!)
    ctx.save();
    if (tier >= 1) {
      ctx.shadowColor = theme.frameGlow;
      ctx.shadowBlur = 18 + tier * 4;
    } else {
      ctx.shadowColor = 'rgba(3, 8, 24, 0.58)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 9;
    }
    BlockBlast.roundRect(ctx, L.boardX, L.boardY, L.boardSize, L.boardSize, 20);
    const frameGrad = ctx.createLinearGradient(L.boardX, L.boardY, L.boardX, L.boardY + L.boardSize);
    frameGrad.addColorStop(0, theme.frameTop);
    frameGrad.addColorStop(1, theme.frameBot);
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.restore();

    // Board rim
    BlockBlast.roundRect(ctx, L.boardX, L.boardY, L.boardSize, L.boardSize, 20);
    ctx.strokeStyle = theme.frameBorder;
    ctx.lineWidth = tier >= 2 ? 2.2 : 1.6;
    ctx.stroke();

    // Recessed grid well
    BlockBlast.roundRect(
      ctx,
      L.gridX - 2,
      L.gridY - 2,
      L.cellSize * BlockBlast.BOARD_SIZE + 4,
      L.cellSize * BlockBlast.BOARD_SIZE + 4,
      13
    );
    ctx.fillStyle = theme.wellBg;
    ctx.fill();

    // All 64 empty slots baked once!
    const slotPad = Math.max(1.2, L.cellSize * 0.036);
    const slotR = Math.max(4, L.cellSize * 0.18);
    const slotW = L.cellSize - slotPad * 2;
    for (let r = 0; r < BlockBlast.BOARD_SIZE; r++) {
      for (let c = 0; c < BlockBlast.BOARD_SIZE; c++) {
        const x = L.gridX + c * L.cellSize + slotPad;
        const y = L.gridY + r * L.cellSize + slotPad;
        BlockBlast.roundRect(ctx, x, y, slotW, slotW, slotR);
        ctx.fillStyle = (r + c) % 2 === 0 ? theme.slotA : theme.slotB;
        ctx.fill();
      }
    }

    // Frosted obsidian-slate tray dock baked once!
    BlockBlast.roundRect(ctx, L.boardX, L.trayY, L.boardSize, L.trayHeight, 20);
    ctx.fillStyle = 'rgba(15, 20, 34, 0.72)';
    ctx.fill();
    ctx.strokeStyle = theme.frameBorder;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 1;
    for (let s = 1; s <= 2; s++) {
      const dx = L.boardX + L.slotWidth * s;
      ctx.beginPath();
      ctx.moveTo(dx, L.trayY + 18);
      ctx.lineTo(dx, L.trayY + L.trayHeight - 18);
      ctx.stroke();
    }
  };

  /**
   * High-performance 60fps render pass — zero shadowBlur, zero gradient allocations!
   */
  GameRenderer.prototype.render = function (dt, dragState) {
    this.time += dt;
    const ctx = this.ctx;
    const L = this.layout;
    const engine = this.engine;
    const combo = engine.combo || 0;
    const tier = Math.max(0, Math.min(5, combo));

    this._ensureBackgroundCache(tier);

    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    const shake = this.particles.getShakeOffset();
    if (shake.x !== 0 || shake.y !== 0) {
      ctx.translate(shake.x, shake.y);
    }

    // 1. Blit pre-rendered board frame, 64 grid slots, and tray dock in ONE call!
    ctx.drawImage(this.bgCanvas, 0, 0, this.width, this.height);

    // Subtle animated rainbow border ONLY at combo >= 5 (single cheap stroke, no shadowBlur)
    if (tier >= 5) {
      BlockBlast.roundRect(ctx, L.boardX, L.boardY, L.boardSize, L.boardSize, 20);
      ctx.strokeStyle = 'hsl(' + Math.floor((this.time * 95) % 360) + ', 92%, 68%)';
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }

    // Determine potential clears while dragging
    const highlightRows = Object.create(null);
    const highlightCols = Object.create(null);
    let hasPreviewClear = false;
    let previewColorId = null;

    if (dragState && dragState.active && dragState.snap && dragState.potentialClears) {
      const pc = dragState.potentialClears;
      if (pc.rows.length > 0 || pc.cols.length > 0) {
        hasPreviewClear = true;
        previewColorId = dragState.piece.colorId;
        for (let i = 0; i < pc.rows.length; i++) highlightRows[pc.rows[i]] = true;
        for (let i = 0; i < pc.cols.length; i++) highlightCols[pc.cols[i]] = true;
      }
    }

    // 2. Draw placed blocks via ultra-fast cached drawImage()
    const gemSprite = engine.isLevelMode() ? this.sprites.getGemSprite(L.cellSize) : null;
    for (let r = 0; r < BlockBlast.BOARD_SIZE; r++) {
      const rowArr = engine.board[r];
      const y = L.gridY + r * L.cellSize;
      const rowClearing = !!highlightRows[r];
      for (let c = 0; c < BlockBlast.BOARD_SIZE; c++) {
        const cell = rowArr[c];
        if (!cell) continue;
        const x = L.gridX + c * L.cellSize;
        const isClearing = rowClearing || !!highlightCols[c];
        const colorToUse = isClearing && previewColorId ? previewColorId : cell.colorId;
        const sprite = this.sprites.getBlockSprite(L.cellSize, colorToUse, tier, null, isClearing);
        const animScale = this.particles.getCellScale(r, c);

        if (animScale !== 1) {
          const d = L.cellSize * animScale;
          const off = (L.cellSize - d) * 0.5;
          ctx.drawImage(sprite, x + off, y + off, d, d);
        } else {
          ctx.drawImage(sprite, x, y, L.cellSize, L.cellSize);
        }

        if (cell.gem && gemSprite) {
          ctx.drawImage(gemSprite, x, y, L.cellSize, L.cellSize);
        }
      }
    }

    // 3. Fast glowing outline on rows/columns about to clear (zero shadowBlur!)
    if (hasPreviewClear && previewColorId) {
      const pal = BlockBlast.getBlockPalette(previewColorId, tier);
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 10);
      const pc = dragState.potentialClears;

      ctx.save();
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 3;
      ctx.globalAlpha = pulse;
      for (let i = 0; i < pc.rows.length; i++) {
        const rect = this.getLineRect('row', pc.rows[i]);
        BlockBlast.roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 9);
        ctx.stroke();
      }
      for (let i = 0; i < pc.cols.length; i++) {
        const rect = this.getLineRect('col', pc.cols[i]);
        BlockBlast.roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 9);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Crisp, unmistakably clear ghost preview of snapped piece
    if (dragState && dragState.active && dragState.snap) {
      const piece = dragState.piece;
      const snap = dragState.snap;
      ctx.save();
      ctx.globalAlpha = hasPreviewClear ? 0.68 : 0.48;
      for (let i = 0; i < piece.shape.cells.length; i++) {
        const cell = piece.shape.cells[i];
        const gx = L.gridX + (snap.col + cell.c) * L.cellSize;
        const gy = L.gridY + (snap.row + cell.r) * L.cellSize;
        const sprite = this.sprites.getBlockSprite(L.cellSize, piece.colorId, tier, cell, hasPreviewClear);
        ctx.drawImage(sprite, gx, gy, L.cellSize, L.cellSize);
      }
      // Subtle bright landing outline so player sees exact drop lock at a glance
      ctx.globalAlpha = hasPreviewClear ? 0.92 : 0.65;
      ctx.strokeStyle = hasPreviewClear ? '#FFF7B0' : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2;
      for (let i = 0; i < piece.shape.cells.length; i++) {
        const cell = piece.shape.cells[i];
        const gx = L.gridX + (snap.col + cell.c) * L.cellSize + 1.5;
        const gy = L.gridY + (snap.row + cell.r) * L.cellSize + 1.5;
        BlockBlast.roundRect(ctx, gx, gy, L.cellSize - 3, L.cellSize - 3, Math.max(4, L.cellSize * 0.16));
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Big connected tray pieces (pure drawImage!)
    this._drawTrayPieces(ctx, L, dt, dragState, tier);

    // 6. Particles & callouts
    this.particles.render(ctx);

    // 7. Dragged piece floating on top (cheap drop shadow + drawImage!)
    if (dragState && dragState.active && dragState.piece) {
      this._drawDraggedPiece(ctx, L, dragState, tier);
    }

    ctx.restore();
  };

  GameRenderer.prototype._drawTrayPieces = function (ctx, L, dt, dragState, tier) {
    const engine = this.engine;

    for (let i = 0; i < 3; i++) {
      const piece = engine.tray[i];
      if (!piece) continue;
      if (dragState && dragState.active && dragState.trayIndex === i) continue;

      if (piece.spawnAnim < 1) {
        piece.spawnAnim = Math.min(1, piece.spawnAnim + dt * 5);
      }
      let animScale = 1;
      if (piece.spawnAnim < 1) {
        const x = piece.spawnAnim - 1;
        animScale = Math.max(0.01, 1 + 2.70158 * x * x * x + 1.70158 * x * x);
      }

      const canFit = engine.canPlaceAnywhere(piece.shape);
      const center = L.slotCenters[i];
      const cell = this.getTrayCellSizeForShape(piece.shape);
      const pw = piece.shape.cols * cell;
      const ph = piece.shape.rows * cell;

      ctx.save();
      ctx.translate(center.x, center.y);
      if (animScale !== 1) ctx.scale(animScale, animScale);
      if (!canFit) ctx.globalAlpha = 0.36;

      const startX = -pw / 2;
      const startY = -ph / 2;

      for (let k = 0; k < piece.shape.cells.length; k++) {
        const c = piece.shape.cells[k];
        const sprite = this.sprites.getBlockSprite(cell, piece.colorId, tier, c, false);
        ctx.drawImage(sprite, startX + c.c * cell, startY + c.r * cell, cell, cell);
      }
      ctx.restore();
    }
  };

  GameRenderer.prototype._drawDraggedPiece = function (ctx, L, dragState, tier) {
    const piece = dragState.piece;
    const cell = L.cellSize * dragState.scale;
    const pw = piece.shape.cols * cell;
    const ph = piece.shape.rows * cell;
    const startX = dragState.x - pw / 2;
    const startY = dragState.y - ph / 2;

    // Fast fake drop shadow (zero shadowBlur!)
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    for (let k = 0; k < piece.shape.cells.length; k++) {
      const c = piece.shape.cells[k];
      BlockBlast.roundRect(ctx, startX + c.c * cell + 3, startY + c.r * cell + 9, cell - 2, cell - 2, cell * 0.22);
      ctx.fill();
    }
    ctx.restore();

    // Crisp full-resolution cached sprites scaled smoothly
    for (let k = 0; k < piece.shape.cells.length; k++) {
      const c = piece.shape.cells[k];
      const sprite = this.sprites.getBlockSprite(L.cellSize, piece.colorId, tier, c, false);
      ctx.drawImage(sprite, startX + c.c * cell, startY + c.r * cell, cell, cell);
    }
  };

  BlockBlast.GameRenderer = GameRenderer;
})(window);
