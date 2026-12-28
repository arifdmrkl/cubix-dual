(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  const MAX_PARTICLES = 90;

  function ParticleSystem() {
    this.particles = [];
    this.flashes = [];
    this.popups = [];
    this.cellAnims = [];
    this.shakeTime = 0;
    this.shakeStrength = 0;
  }

  ParticleSystem.prototype.hasActiveEffects = function () {
    return (
      this.particles.length > 0 ||
      this.flashes.length > 0 ||
      this.popups.length > 0 ||
      this.cellAnims.length > 0 ||
      this.shakeTime > 0
    );
  };

  ParticleSystem.prototype.clear = function () {
    this.particles.length = 0;
    this.flashes.length = 0;
    this.popups.length = 0;
    this.cellAnims.length = 0;
    this.shakeTime = 0;
    this.shakeStrength = 0;
  };

  ParticleSystem.prototype.triggerShake = function (strength, duration) {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
    this.shakeTime = Math.max(this.shakeTime, duration);
  };

  ParticleSystem.prototype.addPlaceBounce = function (cells) {
    for (let i = 0; i < cells.length; i++) {
      this.cellAnims.push({
        r: cells[i].r,
        c: cells[i].c,
        t: 0,
        duration: 0.16,
      });
    }
  };

  ParticleSystem.prototype._pushParticle = function (p) {
    if (this.particles.length >= MAX_PARTICLES) {
      this.particles.shift();
    }
    this.particles.push(p);
  };

  ParticleSystem.prototype.spawnBlockShatter = function (cx, cy, cellSize, colorId, combo) {
    const palette = BlockBlast.getBlockPalette(colorId, combo || 0);
    const count = 5;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.7;
      const speed = 95 + Math.random() * 195;
      const size = cellSize * (0.18 + Math.random() * 0.18);
      this._pushParticle({
        x: cx + (Math.random() - 0.5) * cellSize * 0.4,
        y: cy + (Math.random() - 0.5) * cellSize * 0.4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 95 - Math.random() * 55,
        size: size,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        color: i % 2 === 0 ? palette.top : palette.base,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.22,
        kind: 'shard',
      });
    }
  };

  ParticleSystem.prototype.spawnGemBurst = function (cx, cy, cellSize) {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.25;
      const speed = 110 + Math.random() * 150;
      this._pushParticle({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 105,
        size: cellSize * (0.15 + Math.random() * 0.1),
        rot: 0,
        vrot: 0,
        color: i % 2 === 0 ? '#7CF7FF' : '#FFF3A8',
        life: 0,
        maxLife: 0.5 + Math.random() * 0.22,
        kind: 'sparkle',
      });
    }
  };

  ParticleSystem.prototype.spawnCelebration = function (width, height) {
    const paletteIds = BlockBlast.COLOR_IDS;
    for (let i = 0; i < 36; i++) {
      const pal = BlockBlast.getBlockPalette(paletteIds[i % paletteIds.length], 4);
      const fromLeft = i % 2 === 0;
      this._pushParticle({
        x: fromLeft ? width * 0.18 : width * 0.82,
        y: height * 0.42,
        vx: (fromLeft ? 1 : -1) * (90 + Math.random() * 230) + (Math.random() - 0.5) * 80,
        vy: -220 - Math.random() * 250,
        size: 7 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        color: i % 3 === 0 ? '#FFE66D' : pal.base,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.45,
        kind: i % 4 === 0 ? 'sparkle' : 'shard',
      });
    }
  };

  ParticleSystem.prototype.spawnLineFlash = function (rect, colorId, combo) {
    const palette = BlockBlast.getBlockPalette(colorId, combo || 0);
    this.flashes.push({
      x: rect.x,
      y: rect.y,
      w: rect.w,
      h: rect.h,
      glow: palette.base,
      life: 0,
      maxLife: 0.30,
    });
  };

  ParticleSystem.prototype.spawnPopup = function (x, y, text, subtext, accentColor, scale) {
    this.popups.push({
      x: x,
      y: y,
      vy: -55,
      text: text,
      subtext: subtext || '',
      accent: accentColor || '#FFD64D',
      scale: scale || 1,
      life: 0,
      maxLife: 1.0,
    });
  };

  ParticleSystem.prototype.update = function (dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeStrength = 0;
    }

    for (let i = this.cellAnims.length - 1; i >= 0; i--) {
      const a = this.cellAnims[i];
      a.t += dt;
      if (a.t >= a.duration) this.cellAnims.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 650 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life += dt;
      if (f.life >= f.maxLife) this.flashes.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += dt;
      if (pop.life >= pop.maxLife) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= Math.pow(0.25, dt);
    }
  };

  ParticleSystem.prototype.getCellScale = function (r, c) {
    for (let i = 0; i < this.cellAnims.length; i++) {
      const a = this.cellAnims[i];
      if (a.r === r && a.c === c) {
        const p = a.t / a.duration;
        if (p < 0.55) return 0.8 + (1.06 - 0.8) * (p / 0.55);
        return 1.06 - 0.06 * ((p - 0.55) / 0.45);
      }
    }
    return 1;
  };

  ParticleSystem.prototype.getShakeOffset = function () {
    if (this.shakeTime <= 0 || this.shakeStrength <= 0) return { x: 0, y: 0 };
    const decay = Math.min(1, this.shakeTime / 0.25);
    const mag = this.shakeStrength * decay;
    return {
      x: (Math.random() - 0.5) * 2 * mag,
      y: (Math.random() - 0.5) * 2 * mag,
    };
  };

  ParticleSystem.prototype.render = function (ctx) {
    // 1. Line flashes (zero shadowBlur — layered crisp alpha glow!)
    for (let i = 0; i < this.flashes.length; i++) {
      const f = this.flashes[i];
      const p = f.life / f.maxLife;
      const expand = p * 5;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.42;
      ctx.fillStyle = f.glow;
      ctx.fillRect(f.x - expand - 3, f.y - expand - 3, f.w + (expand + 3) * 2, f.h + (expand + 3) * 2);
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(f.x - expand * 0.4, f.y - expand * 0.4, f.w + expand * 0.8, f.h + expand * 0.8);
      ctx.restore();
    }

    // 2. Fast shard & sparkle particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const prog = p.life / p.maxLife;
      const alpha = 1 - prog * prog;
      const scale = 1 - prog * 0.45;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.x, p.y);
      if (p.rot !== 0) ctx.rotate(p.rot);
      ctx.scale(scale, scale);
      ctx.fillStyle = p.color;

      if (p.kind === 'sparkle') {
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.3, -s * 0.3);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.3, s * 0.3);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.3, s * 0.3);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.3, -s * 0.3);
        ctx.closePath();
        ctx.fill();
      } else {
        const half = p.size / 2;
        ctx.fillRect(-half, -half, p.size, p.size);
      }
      ctx.restore();
    }

    // 3. Floating callout popups
    for (let i = 0; i < this.popups.length; i++) {
      const pop = this.popups[i];
      const prog = pop.life / pop.maxLife;
      const enterScale =
        prog < 0.16
          ? 0.5 + 0.65 * (prog / 0.16)
          : prog < 0.28
          ? 1.15 - 0.15 * ((prog - 0.16) / 0.12)
          : 1;
      const alpha = prog < 0.65 ? 1 : 1 - (prog - 0.65) / 0.35;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(pop.x, pop.y);
      ctx.scale(pop.scale * enterScale, pop.scale * enterScale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.font = '900 25px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", "Segoe UI", Roboto, sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(8, 15, 38, 0.92)';
      ctx.lineJoin = 'round';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.accent;
      ctx.fillText(pop.text, 0, 0);

      if (pop.subtext) {
        ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "SF Pro Rounded", "Segoe UI", Roboto, sans-serif';
        ctx.lineWidth = 3.5;
        ctx.strokeText(pop.subtext, 0, 25);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(pop.subtext, 0, 25);
      }
      ctx.restore();
    }
  };

  BlockBlast.ParticleSystem = ParticleSystem;
})(window);
