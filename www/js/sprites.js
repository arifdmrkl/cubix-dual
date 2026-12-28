(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  const STORAGE_KEY_STYLE = 'block_blast_block_style_v3';

  BlockBlast.BLOCK_STYLES = [
    { id: 'crystal', label: 'Kristal', desc: 'Parlak 3D cam & jelibon' },
    { id: 'minimal', label: 'Tuş', desc: 'Modern mat & 3D kabartma' },
    { id: 'neon', label: 'Neon', desc: 'Koyu cam & ışıklı kenar' },
    { id: 'wood', label: 'Ahşap', desc: 'Sıcak doğal doku' },
  ];

  BlockBlast.roundRect = function (ctx, x, y, w, h, r) {
    let tl, tr, br, bl;
    if (typeof r === 'number') {
      const c = Math.max(0, Math.min(r, w / 2, h / 2));
      tl = tr = br = bl = c;
    } else {
      const maxR = Math.min(w / 2, h / 2);
      tl = Math.max(0, Math.min(r.tl || 0, maxR));
      tr = Math.max(0, Math.min(r.tr || 0, maxR));
      br = Math.max(0, Math.min(r.br || 0, maxR));
      bl = Math.max(0, Math.min(r.bl || 0, maxR));
    }
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  };

  /**
   * Offscreen sprite cache: renders rich, multi-layered block textures ONCE
   * into small cached canvases so the 60fps loop only performs ultra-fast drawImage().
   */
  function SpriteCache() {
    this.style = this._loadStyle();
    this.dpr = 1;
    this.cache = new Map();
    this.gemCache = new Map();
  }

  SpriteCache.prototype._loadStyle = function () {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STYLE);
      if (saved && BlockBlast.BLOCK_STYLES.some(function (s) { return s.id === saved; })) {
        return saved;
      }
    } catch (e) {
      // ignore
    }
    return 'crystal';
  };

  SpriteCache.prototype.setStyle = function (styleId) {
    if (!BlockBlast.BLOCK_STYLES.some(function (s) { return s.id === styleId; })) return;
    if (this.style === styleId) return;
    this.style = styleId;
    this.cache.clear();
    try {
      localStorage.setItem(STORAGE_KEY_STYLE, styleId);
    } catch (e) {
      // ignore
    }
  };

  SpriteCache.prototype.setDpr = function (dpr) {
    const clamped = Math.min(dpr || 1, 2);
    if (Math.abs(clamped - this.dpr) > 0.05) {
      this.dpr = clamped;
      this.cache.clear();
      this.gemCache.clear();
    }
  };

  SpriteCache.prototype.clear = function () {
    this.cache.clear();
    this.gemCache.clear();
  };

  SpriteCache.prototype.getBlockSprite = function (size, colorId, combo, join, highlight) {
    const qSize = Math.max(12, Math.round(size));
    const tier = Math.max(0, Math.min(5, combo || 0));
    const jMask = join
      ? (join.top ? 1 : 0) | (join.right ? 2 : 0) | (join.bottom ? 4 : 0) | (join.left ? 8 : 0)
      : 0;
    const key = this.style + '|' + tier + '|' + colorId + '|' + qSize + '|' + jMask + '|' + (highlight ? 1 : 0);

    let canvas = this.cache.get(key);
    if (canvas) return canvas;

    // Prevent unbounded growth across resizes
    if (this.cache.size > 260) {
      this.cache.clear();
    }

    canvas = document.createElement('canvas');
    canvas.width = Math.ceil(qSize * this.dpr);
    canvas.height = Math.ceil(qSize * this.dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(this.dpr, this.dpr);

    this._renderBlockTexture(ctx, qSize, colorId, tier, join, highlight);
    this.cache.set(key, canvas);
    return canvas;
  };

  SpriteCache.prototype._renderBlockTexture = function (ctx, size, colorId, tier, join, highlight) {
    const palette = BlockBlast.getBlockPalette(colorId, tier);
    const pad = join ? 0.5 : Math.max(0.8, size * 0.025);
    const padL = join && join.left ? 0.35 : pad;
    const padR = join && join.right ? 0.35 : pad;
    const padT = join && join.top ? 0.35 : pad;
    const padB = join && join.bottom ? 0.35 : pad;

    const x = padL;
    const y = padT;
    const w = size - padL - padR;
    const h = size - padT - padB;

    const outerR = Math.max(4, size * 0.24);
    const innerR = Math.max(1.2, size * 0.06);
    const radii = join
      ? {
          tl: !join.top && !join.left ? outerR : innerR,
          tr: !join.top && !join.right ? outerR : innerR,
          br: !join.bottom && !join.right ? outerR : innerR,
          bl: !join.bottom && !join.left ? outerR : innerR,
        }
      : outerR;

    if (this.style === 'minimal') {
      this._drawMinimal(ctx, x, y, w, h, size, radii, palette, highlight);
    } else if (this.style === 'neon') {
      this._drawNeon(ctx, x, y, w, h, size, radii, palette, highlight);
    } else if (this.style === 'wood') {
      this._drawWood(ctx, x, y, w, h, size, radii, palette, highlight);
    } else {
      this._drawCrystal(ctx, x, y, w, h, size, radii, palette, highlight);
    }
  };

  /**
   * Style 1: CRYSTAL / JELLY — Plump, juicy 3D candy-jewel with subsurface glow & glass glint.
   */
  SpriteCache.prototype._drawCrystal = function (ctx, x, y, w, h, size, radii, pal, highlight) {
    const lip = Math.max(2.5, h * 0.13);

    // Deep base body (gives tangible 3D thickness at bottom)
    BlockBlast.roundRect(ctx, x, y, w, h, radii);
    ctx.fillStyle = pal.bot;
    ctx.fill();

    // Raised juicy upper body
    const topH = h - lip * 0.65;
    BlockBlast.roundRect(ctx, x, y, w, topH, radii);
    const grad = ctx.createLinearGradient(x, y, x, y + topH);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.42, pal.base);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.fill();

    // Clip inner gloss
    ctx.save();
    BlockBlast.roundRect(ctx, x, y, w, topH, radii);
    ctx.clip();

    // Crisp glossy jelly capsule highlight at top-left
    const shineGrad = ctx.createLinearGradient(x, y, x, y + topH * 0.52);
    shineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    shineGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.14)');
    shineGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = shineGrad;
    BlockBlast.roundRect(ctx, x + w * 0.08, y + h * 0.05, w * 0.84, topH * 0.42, Math.max(3, size * 0.16));
    ctx.fill();

    // Little specular sparkle dot in upper-left corner
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.23, y + topH * 0.18, Math.max(1.5, w * 0.09), Math.max(1, h * 0.045), -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Warm subsurface bounce glow along bottom of upper face
    const subGrad = ctx.createLinearGradient(x, y + topH * 0.68, x, y + topH);
    subGrad.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
    subGrad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
    ctx.fillStyle = subGrad;
    ctx.fillRect(x, y + topH * 0.68, w, topH * 0.32);

    if (highlight) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    // Crisp outer rim
    BlockBlast.roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radii);
    ctx.strokeStyle = highlight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.26)';
    ctx.lineWidth = highlight ? 2 : 1;
    ctx.stroke();
  };

  /**
   * Style 2: MINIMAL / KEYCAP — Ultra-clean tactile matte mechanical-keycap / Apple-flat 3D tile.
   */
  SpriteCache.prototype._drawMinimal = function (ctx, x, y, w, h, size, radii, pal, highlight) {
    const lip = Math.max(3, h * 0.14);

    // Solid bottom keycap skirt
    BlockBlast.roundRect(ctx, x, y, w, h, radii);
    ctx.fillStyle = pal.bot;
    ctx.fill();

    // Crisp matte top cap
    const capH = h - lip;
    BlockBlast.roundRect(ctx, x, y, w, capH, radii);
    const capGrad = ctx.createLinearGradient(x, y, x, y + capH);
    capGrad.addColorStop(0, pal.top);
    capGrad.addColorStop(0.22, pal.base);
    capGrad.addColorStop(1, pal.base);
    ctx.fillStyle = capGrad;
    ctx.fill();

    // Subtle recessed center square (tactile keycap dish)
    const dishPad = Math.max(4, size * 0.17);
    if (w > dishPad * 2.4 && capH > dishPad * 2.2) {
      BlockBlast.roundRect(
        ctx,
        x + dishPad,
        y + dishPad * 0.85,
        w - dishPad * 2,
        capH - dishPad * 1.7,
        Math.max(2, size * 0.1)
      );
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fill();
    }

    if (highlight) {
      BlockBlast.roundRect(ctx, x, y, w, h, radii);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();
    }

    // Razor-thin top edge highlight
    BlockBlast.roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radii);
    ctx.strokeStyle = highlight ? '#FFFFFF' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = highlight ? 2 : 1;
    ctx.stroke();
  };

  /**
   * Style 3: NEON — Dark smoked-glass core with electric luminous frame & inner core glow.
   */
  SpriteCache.prototype._drawNeon = function (ctx, x, y, w, h, size, radii, pal, highlight) {
    // Soft outer color halo (baked once into sprite — zero runtime cost!)
    BlockBlast.roundRect(ctx, x, y, w, h, radii);
    ctx.fillStyle = pal.base;
    ctx.fill();

    // Dark obsidian glass core inside
    const border = Math.max(2.6, size * 0.105);
    BlockBlast.roundRect(
      ctx,
      x + border,
      y + border,
      w - border * 2,
      h - border * 2,
      Math.max(2, size * 0.14)
    );
    const coreGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    coreGrad.addColorStop(0, '#0B1024');
    coreGrad.addColorStop(1, '#141D3D');
    ctx.fillStyle = coreGrad;
    ctx.fill();

    // Subtle colored radial energy core in center
    const cx = x + w / 2;
    const cy = y + h / 2;
    const rad = ctx.createRadialGradient(cx, cy, 1, cx, cy, w * 0.45);
    rad.addColorStop(0, pal.glow);
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rad;
    ctx.fill();

    // Bright neon inner pinstripe
    BlockBlast.roundRect(ctx, x + border * 0.55, y + border * 0.55, w - border * 1.1, h - border * 1.1, radii);
    ctx.strokeStyle = highlight ? '#FFFFFF' : pal.rim;
    ctx.lineWidth = Math.max(1.3, size * 0.045);
    ctx.stroke();

    // Small glowing center diamond pip
    const pip = Math.max(2.2, size * 0.11);
    ctx.fillStyle = highlight ? '#FFFFFF' : pal.top;
    ctx.beginPath();
    ctx.moveTo(cx, cy - pip);
    ctx.lineTo(cx + pip, cy);
    ctx.lineTo(cx, cy + pip);
    ctx.lineTo(cx - pip, cy);
    ctx.closePath();
    ctx.fill();
  };

  /**
   * Style 4: WOOD — Warm painted craft wood with soft chamfer and delicate wood grain.
   */
  SpriteCache.prototype._drawWood = function (ctx, x, y, w, h, size, radii, pal, highlight) {
    const bevel = Math.max(2.5, size * 0.11);

    BlockBlast.roundRect(ctx, x, y, w, h, radii);
    const grad = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(0.5, pal.base);
    grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    BlockBlast.roundRect(ctx, x, y, w, h, radii);
    ctx.clip();

    // Soft organic wood-grain waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = Math.max(1, size * 0.032);
    for (let i = 0; i < 4; i++) {
      const gy = y + h * (0.18 + i * 0.22);
      ctx.beginPath();
      ctx.moveTo(x - 2, gy);
      ctx.bezierCurveTo(x + w * 0.33, gy - 2.2, x + w * 0.66, gy + 2.2, x + w + 2, gy);
      ctx.stroke();
    }

    // Warm dark bottom-right chamfer shadow
    ctx.fillStyle = 'rgba(25, 10, 0, 0.22)';
    ctx.fillRect(x, y + h - bevel, w, bevel);
    ctx.fillStyle = 'rgba(255, 245, 225, 0.26)';
    ctx.fillRect(x, y, w, bevel * 0.85);

    if (highlight) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    // Subtle carved inner frame
    BlockBlast.roundRect(ctx, x + bevel * 0.65, y + bevel * 0.65, w - bevel * 1.3, h - bevel * 1.3, Math.max(2, size * 0.12));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    BlockBlast.roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radii);
    ctx.strokeStyle = highlight ? '#FFFFFF' : 'rgba(40, 18, 0, 0.32)';
    ctx.lineWidth = highlight ? 2 : 1;
    ctx.stroke();
  };

  /**
   * Pre-rendered sparkling diamond gem sprite for Adventure target blocks (zero runtime shadowBlur!).
   */
  SpriteCache.prototype.getGemSprite = function (size) {
    const qSize = Math.max(16, Math.round(size));
    let canvas = this.gemCache.get(qSize);
    if (canvas) return canvas;

    canvas = document.createElement('canvas');
    canvas.width = Math.ceil(qSize * this.dpr);
    canvas.height = Math.ceil(qSize * this.dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(this.dpr, this.dpr);

    const cx = qSize / 2;
    const cy = qSize / 2;
    const r = qSize * 0.34;

    // Baked soft halo
    const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.35);
    halo.addColorStop(0, 'rgba(180, 250, 255, 0.75)');
    halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, qSize, qSize);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.92, -r * 0.16);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.92, -r * 0.16);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.35, '#8EF9FF');
    g.addColorStop(0.75, '#38BDF8');
    g.addColorStop(1, '#1D4ED8');
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.92, -r * 0.16);
    ctx.lineTo(r * 0.92, -r * 0.16);
    ctx.moveTo(-r * 0.36, -r * 0.16);
    ctx.lineTo(0, -r);
    ctx.lineTo(r * 0.36, -r * 0.16);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.36, -r * 0.16);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();

    this.gemCache.set(qSize, canvas);
    return canvas;
  };

  /**
   * Renders a small 2x2 live preview of a block style onto a mini canvas (for Main Menu style cards).
   */
  SpriteCache.prototype.renderStylePreview = function (canvas, styleId) {
    const prevStyle = this.style;
    this.style = styleId;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 44;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cell = 20;
    const ox = 2;
    const oy = 2;
    // Draw a cohesive L-piece preview in 3 cells
    const previewCells = [
      { r: 0, c: 0, color: 'cyan', join: { top: false, right: false, bottom: true, left: false } },
      { r: 1, c: 0, color: 'cyan', join: { top: true, right: true, bottom: false, left: false } },
      { r: 1, c: 1, color: 'cyan', join: { top: false, right: false, bottom: false, left: true } },
    ];
    for (let i = 0; i < previewCells.length; i++) {
      const pc = previewCells[i];
      ctx.save();
      ctx.translate(ox + pc.c * cell, oy + pc.r * cell);
      this._renderBlockTexture(ctx, cell, pc.color, 0, pc.join, false);
      ctx.restore();
    }
    // Single accent cube in top-right
    ctx.save();
    ctx.translate(ox + cell, oy);
    this._renderBlockTexture(ctx, cell, 'orange', 0, null, false);
    ctx.restore();

    this.style = prevStyle;
  };

  /**
   * Renders any Block Blast piece (shape + colorId) crisply onto a small preview canvas
   * (used by the Combo x4 Joker swap modal).
   */
  SpriteCache.prototype.renderPiecePreview = function (canvas, piece, combo) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 66;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);
    if (!piece || !piece.shape) return;

    this.setDpr(dpr);
    const shape = piece.shape;
    const maxSpan = Math.max(shape.rows, shape.cols, 2.2);
    const cell = Math.max(10, Math.floor((size - 10) / maxSpan));
    const pw = shape.cols * cell;
    const ph = shape.rows * cell;
    const ox = Math.floor((size - pw) / 2);
    const oy = Math.floor((size - ph) / 2);
    const tier = Math.max(0, Math.min(5, combo || 0));

    for (let i = 0; i < shape.cells.length; i++) {
      const c = shape.cells[i];
      const sprite = this.getBlockSprite(cell, piece.colorId, tier, c, false);
      ctx.drawImage(sprite, ox + c.c * cell, oy + c.r * cell, cell, cell);
    }
  };

  BlockBlast.SpriteCache = SpriteCache;
})(window);
