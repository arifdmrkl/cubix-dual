(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  const STORAGE_KEY_SETTINGS = 'block_blast_ios_settings_v1';

  // Bright pentatonic ladder across two octaves (C5 .. G6)
  const SCALE = [
    523.25, 587.33, 659.25, 783.99, 880.0,
    1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0,
  ];

  // Semitone transposition steps per combo tier (0..5+) so every streak feels musically ascending
  const COMBO_SEMITONES = [0, 2, 4, 7, 9, 12];

  function shiftSemitones(freq, semis) {
    return freq * Math.pow(2, semis / 12);
  }

  /**
   * Bright, crisp, style-reactive & combo-evolving Web Audio engine.
   * Uses a high-pass + brilliance high-shelf master bus and crisp transient noise bursts
   * so sounds are never muffled ("boğuk") on phone or laptop speakers.
   */
  function SoundManager() {
    this.ctx = null;
    this.masterOut = null;
    this.noiseBuffer = null;
    this.soundEnabled = true;
    this.hapticsEnabled = true;
    this.blockStyle = 'crystal'; // 'crystal' | 'minimal' | 'neon' | 'wood'
    this.wasInterrupted = false;
    this.lastProbeTime = -1;
    this.lastProbeWall = 0;
    this._loadSettings();
  }

  SoundManager.prototype._loadSettings = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (raw) {
        const s = JSON.parse(raw);
        if (typeof s.soundEnabled === 'boolean') this.soundEnabled = s.soundEnabled;
        if (typeof s.hapticsEnabled === 'boolean') this.hapticsEnabled = s.hapticsEnabled;
      }
    } catch (e) {}
  };

  SoundManager.prototype._saveSettings = function () {
    try {
      localStorage.setItem(
        STORAGE_KEY_SETTINGS,
        JSON.stringify({
          soundEnabled: this.soundEnabled,
          hapticsEnabled: this.hapticsEnabled,
        })
      );
    } catch (e) {}
  };

  SoundManager.prototype.setSoundEnabled = function (enabled) {
    this.soundEnabled = !!enabled;
    this._saveSettings();
  };

  SoundManager.prototype.setHapticsEnabled = function (enabled) {
    this.hapticsEnabled = !!enabled;
    this._saveSettings();
  };

  SoundManager.prototype.setBlockStyle = function (styleId) {
    this.blockStyle = styleId || 'crystal';
  };

  SoundManager.prototype._createContext = function () {
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return;
    const self = this;
    this.ctx = new AudioCtx();
    this.wasInterrupted = false;
    this.lastProbeTime = -1;
    this.lastProbeWall = 0;
    this.ctx.onstatechange = function () {
      if (!self.ctx) return;
      if (self.ctx.state === 'interrupted' || self.ctx.state === 'closed') {
        self.wasInterrupted = true;
      } else if (self.ctx.state === 'running') {
        self.wasInterrupted = false;
      }
    };
    this._setupMasterBus();
  };

  SoundManager.prototype._recreateContext = function () {
    try {
      if (this.ctx && this.ctx.state !== 'closed') {
        this.ctx.onstatechange = null;
        this.ctx.close().catch(function () {});
      }
    } catch (e) {}
    this.ctx = null;
    this.masterOut = null;
    this.noiseBuffer = null;
    this._createContext();
  };

  SoundManager.prototype.unlock = function () {
    if (!this.soundEnabled) return;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        this._createContext();
      }
      if (!this.ctx) return;

      // Detect iOS WKWebView frozen/zombie AudioContext (common after screen lock or notification interruption)
      const nowWall = Date.now();
      const isFrozen =
        this.wasInterrupted &&
        this.ctx.state !== 'running';

      const clockStuck =
        this.ctx.state === 'running' &&
        this.lastProbeWall > 0 &&
        nowWall - this.lastProbeWall > 1200 &&
        this.ctx.currentTime === this.lastProbeTime;

      if (isFrozen || clockStuck || this.ctx.state === 'interrupted') {
        this._recreateContext();
      }

      if (this.ctx && this.ctx.state !== 'running') {
        const res = this.ctx.resume();
        if (res && typeof res.catch === 'function') {
          const self = this;
          res.catch(function () {
            self._recreateContext();
          });
        }
      }

      if (this.ctx) {
        this.lastProbeTime = this.ctx.currentTime;
        this.lastProbeWall = nowWall;
      }
    } catch (e) {}
  };

  SoundManager.prototype.suspend = function () {
    try {
      this.wasInterrupted = true;
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(function () {});
      }
    } catch (e) {}
  };

  SoundManager.prototype.resume = function () {
    if (!this.soundEnabled) return;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        this._createContext();
        return;
      }
      // Handle BOTH 'suspended' AND iOS-specific 'interrupted' state!
      if (this.ctx.state !== 'running') {
        const self = this;
        const p = this.ctx.resume();
        if (p && typeof p.then === 'function') {
          p.then(
            function () {
              if (self.ctx && self.ctx.state !== 'running') {
                self._recreateContext();
              } else {
                self.wasInterrupted = false;
              }
            },
            function () {
              self._recreateContext();
            }
          );
        }
      }
    } catch (e) {}
  };

  SoundManager.prototype._setupMasterBus = function () {
    const ctx = this.ctx;

    // Master clarity chain: clean out sub-90Hz mud + add crisp air/presence above 2.4kHz
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 95;

    const shelf = ctx.createBiquadFilter();
    shelf.type = 'highshelf';
    shelf.frequency.value = 2400;
    shelf.gain.value = 4.5;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.12;

    const gain = ctx.createGain();
    gain.gain.value = 0.92;

    hp.connect(shelf);
    shelf.connect(comp);
    comp.connect(gain);
    gain.connect(ctx.destination);
    this.masterOut = hp;

    // Pre-generate reusable crisp white-noise buffer (0.18s) for tactile click/sparkle transients
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  };

  SoundManager.prototype._tone = function (opts) {
    if (!this.soundEnabled) return;
    this.unlock();
    if (!this.ctx || !this.masterOut) return;

    const ctx = this.ctx;
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.14;
    const attack = opts.attack != null ? opts.attack : 0.003; // snappy 3ms attack!

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq || 520, now);
    if (opts.freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(60, opts.freqEnd), now + dur);
    }

    const peak = opts.volume || 0.16;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    let filt = null;
    if (opts.filterFreq) {
      filt = ctx.createBiquadFilter();
      filt.type = opts.filterType || 'bandpass';
      filt.frequency.setValueAtTime(opts.filterFreq, now);
      if (opts.filterFreqEnd) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(80, opts.filterFreqEnd), now + dur);
      }
      filt.Q.value = opts.filterQ || 2.2;
      osc.connect(filt);
      filt.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.masterOut);
    osc.onended = function () {
      try {
        osc.disconnect();
        if (filt) filt.disconnect();
        gain.disconnect();
      } catch (e) {}
    };
    osc.start(now);
    osc.stop(now + dur + 0.02);
  };

  /**
   * Short filtered noise transient — gives glassy clicks, wooden mallet taps,
   * mechanical keycap snaps, or airy combo sparkles with zero muddiness.
   */
  SoundManager.prototype._click = function (opts) {
    if (!this.soundEnabled) return;
    this.unlock();
    if (!this.ctx || !this.masterOut || !this.noiseBuffer) return;

    const ctx = this.ctx;
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = opts.duration || 0.028;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filt = ctx.createBiquadFilter();
    filt.type = opts.filterType || 'bandpass';
    filt.frequency.setValueAtTime(opts.freq || 2600, now);
    if (opts.freqEnd) {
      filt.frequency.exponentialRampToValueAtTime(opts.freqEnd, now + dur);
    }
    filt.Q.value = opts.q || 2.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.volume || 0.12, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filt);
    filt.connect(gain);
    gain.connect(this.masterOut);
    src.onended = function () {
      try {
        src.disconnect();
        filt.disconnect();
        gain.disconnect();
      } catch (e) {}
    };
    src.start(now);
    src.stop(now + dur + 0.01);
  };

  SoundManager.prototype._comboShift = function (combo) {
    const idx = Math.max(0, Math.min(COMBO_SEMITONES.length - 1, combo || 0));
    return COMBO_SEMITONES[idx];
  };

  SoundManager.prototype.haptic = function (style) {
    if (!this.hapticsEnabled) return;
    try {
      const cap = global.Capacitor;
      if (cap && cap.Plugins && cap.Plugins.Haptics) {
        const haptics = cap.Plugins.Haptics;
        if (style === 'light') haptics.impact({ style: 'LIGHT' });
        else if (style === 'medium') haptics.impact({ style: 'MEDIUM' });
        else if (style === 'heavy') haptics.impact({ style: 'HEAVY' });
        else if (style === 'success') haptics.notification({ type: 'SUCCESS' });
        else if (style === 'error') haptics.notification({ type: 'ERROR' });
        return;
      }
      if (navigator && typeof navigator.vibrate === 'function') {
        if (style === 'light') navigator.vibrate(10);
        else if (style === 'medium') navigator.vibrate(18);
        else if (style === 'heavy') navigator.vibrate([22, 18, 32]);
        else if (style === 'success') navigator.vibrate([14, 22, 28]);
        else if (style === 'error') navigator.vibrate([36, 26, 36]);
      }
    } catch (e) {}
  };

  /**
   * Crisp style-matched pickup sound that rises subtly with active combo.
   */
  SoundManager.prototype.playPickup = function (combo) {
    const shift = this._comboShift(combo) * 0.5;
    const style = this.blockStyle;

    if (style === 'wood') {
      // Crisp bamboo / woodblock tap
      this._click({ freq: 2100, q: 4.5, duration: 0.022, volume: 0.14 });
      this._tone({
        type: 'sine',
        freq: shiftSemitones(740, shift),
        freqEnd: shiftSemitones(880, shift),
        duration: 0.055,
        volume: 0.12,
      });
    } else if (style === 'neon') {
      // Punchy cyber-synth pickup: warm low-mid body + resonant neon saw sweep
      this._click({ freq: 2400, freqEnd: 4600, q: 2.0, duration: 0.022, volume: 0.10 });
      this._tone({
        type: 'triangle',
        freq: shiftSemitones(220, shift),
        freqEnd: shiftSemitones(330, shift),
        duration: 0.075,
        volume: 0.19,
      });
      this._tone({
        type: 'sawtooth',
        freq: shiftSemitones(440, shift),
        freqEnd: shiftSemitones(660, shift),
        duration: 0.085,
        volume: 0.14,
        filterType: 'lowpass',
        filterFreq: 2800,
        filterFreqEnd: 1100,
        filterQ: 3.4,
      });
    } else if (style === 'minimal') {
      // Snappy mechanical keycap micro-click
      this._click({ freq: 3200, q: 3.0, duration: 0.016, volume: 0.15 });
      this._tone({
        type: 'sine',
        freq: shiftSemitones(660, shift),
        freqEnd: shiftSemitones(820, shift),
        duration: 0.045,
        volume: 0.11,
      });
    } else {
      // Crystal: sparkling glass droplet ping
      this._click({ freq: 4400, q: 3.5, duration: 0.018, volume: 0.09 });
      this._tone({
        type: 'sine',
        freq: shiftSemitones(880, shift),
        freqEnd: shiftSemitones(1318, shift),
        duration: 0.07,
        volume: 0.12,
      });
    }
    this.haptic('light');
  };

  /**
   * Bright hovering preview chime when dragging over a spot that WILL clear 1+ lines!
   */
  SoundManager.prototype.playSnapPreview = function (linesWouldClear, combo) {
    const shift = this._comboShift(combo);
    const extra = Math.min(3, Math.max(0, (linesWouldClear || 1) - 1)) * 2;
    const f = shiftSemitones(1174.66, shift * 0.5 + extra);
    this._tone({
      type: 'sine',
      freq: f,
      duration: 0.075,
      volume: 0.075,
      attack: 0.002,
    });
    if (linesWouldClear >= 2) {
      this._tone({
        type: 'sine',
        freq: f * 1.25,
        duration: 0.085,
        delay: 0.025,
        volume: 0.065,
      });
    }
    this.haptic('light');
  };

  /**
   * Crisp, non-muddy placement sound adapted to block material + active combo level!
   */
  SoundManager.prototype.playPlace = function (combo, cellCount) {
    const c = combo || 0;
    const shift = this._comboShift(c);
    // Slightly higher pitch for nimble small pieces, fuller tone for big pieces
    const sizeOffset = cellCount && cellCount <= 2 ? 2 : cellCount && cellCount >= 5 ? -2 : 0;
    const style = this.blockStyle;

    if (style === 'wood') {
      // Tuned bright rosewood marimba knock (clear woody resonance, zero mud!)
      this._click({ freq: 2400, q: 4.0, duration: 0.024, volume: 0.18 });
      const base = shiftSemitones(587.33, shift + sizeOffset);
      this._tone({ type: 'sine', freq: base, freqEnd: base * 0.96, duration: 0.095, volume: 0.17 });
      this._tone({ type: 'triangle', freq: base * 2, duration: 0.045, volume: 0.07 });
    } else if (style === 'neon') {
      // Fat, punchy synthwave lock-in ("tok" sub-bass thump + resonant lowpass detuned neon pluck)
      this._click({ freq: 3200, freqEnd: 1400, q: 2.0, duration: 0.024, volume: 0.13 });
      const base = shiftSemitones(329.63, shift + sizeOffset); // Warm E4 synth register
      // Solid low-end synth thump for tactile "tok" weight on phone speakers
      this._tone({
        type: 'sine',
        freq: base * 0.72,
        freqEnd: base * 0.44,
        duration: 0.11,
        volume: 0.25,
        attack: 0.002,
      });
      // Main resonant lowpass sawtooth pluck (sweeps bright -> warm!)
      this._tone({
        type: 'sawtooth',
        freq: base * 1.06,
        freqEnd: base,
        duration: 0.125,
        volume: 0.16,
        filterType: 'lowpass',
        filterFreq: 3200 + c * 320,
        filterFreqEnd: 640 + c * 90,
        filterQ: 3.8,
      });
      // Slight detuned second sawtooth voice (+1.007x) for wide analog neon chorus
      this._tone({
        type: 'sawtooth',
        freq: base * 1.007,
        duration: 0.115,
        volume: 0.11,
        filterType: 'lowpass',
        filterFreq: 2600 + c * 280,
        filterFreqEnd: 580 + c * 80,
        filterQ: 3.2,
      });
    } else if (style === 'minimal') {
      // Ultra-clean tactile keycap "clack-pop"
      this._click({ freq: 3000, freqEnd: 1600, q: 2.2, duration: 0.022, volume: 0.2 });
      const base = shiftSemitones(440, shift + sizeOffset);
      this._tone({ type: 'sine', freq: base * 1.35, freqEnd: base * 0.92, duration: 0.07, volume: 0.16 });
    } else {
      // Crystal: bright glossy glass tap + bell sparkle
      this._click({ freq: 4600, q: 3.2, duration: 0.022, volume: 0.14 });
      const base = shiftSemitones(659.25, shift + sizeOffset);
      this._tone({ type: 'sine', freq: base, duration: 0.11, volume: 0.16 });
      this._tone({ type: 'sine', freq: base * 2.0, duration: 0.075, volume: 0.075 });
    }

    // Active combo sparkle tail on placement so you feel the streak!
    if (c >= 2) {
      this._tone({
        type: 'sine',
        freq: shiftSemitones(1318.51, shift),
        duration: 0.12,
        delay: 0.02,
        volume: Math.min(0.11, 0.045 + c * 0.015),
      });
    }

    this.haptic('medium');
  };

  SoundManager.prototype.playReturn = function () {
    this._click({ freq: 1400, q: 2.5, duration: 0.018, volume: 0.07 });
    this._tone({ type: 'sine', freq: 420, freqEnd: 290, duration: 0.06, volume: 0.08 });
  };

  /**
   * Bright diamond crystal ping for Adventure gem collection.
   */
  SoundManager.prototype.playGemCollect = function (combo) {
    const shift = this._comboShift(combo) * 0.5;
    const notes = [1318.51, 1567.98, 2093.0];
    for (let i = 0; i < notes.length; i++) {
      this._tone({
        type: 'sine',
        freq: shiftSemitones(notes[i], shift),
        duration: 0.22,
        delay: 0.03 + i * 0.045,
        volume: 0.12,
      });
    }
    this._click({ freq: 6200, q: 2.5, duration: 0.045, delay: 0.03, volume: 0.08 });
  };

  /**
   * Evolving combo & style-matched line-clear fanfare!
   * Scales instrumentation, harmonic richness, sparkle, and octave height with combo (1..5+).
   */
  SoundManager.prototype.playClear = function (linesCleared, combo, allClear) {
    const c = Math.max(1, combo || 1);
    const style = this.blockStyle;
    const baseIdx = Math.min(SCALE.length - 5, c - 1);
    const noteCount = Math.min(5, 2 + linesCleared + (c >= 3 ? 1 : 0));

    // Crisp style-matched acoustic burst at clear impact
    if (style === 'neon') {
      this._click({ freq: 1400, freqEnd: 5200, q: 1.6, duration: 0.11, volume: 0.15 });
      // Deep punchy synthwave bass impact at clear moment!
      const bassRoot = SCALE[Math.min(SCALE.length - 5, baseIdx)] * 0.25;
      this._tone({
        type: 'sine',
        freq: Math.max(115, bassRoot * 1.4),
        freqEnd: Math.max(98, bassRoot),
        duration: 0.24,
        volume: 0.25,
        attack: 0.003,
      });
    } else if (style === 'wood') {
      this._click({ freq: 2600, q: 4.0, duration: 0.035, volume: 0.16 });
    } else if (style === 'minimal') {
      this._click({ freq: 3400, q: 2.4, duration: 0.03, volume: 0.17 });
    } else {
      // Crystal airy glass shatter shimmer
      this._click({ freq: 5200, freqEnd: 2800, q: 1.8, duration: 0.085, volume: 0.13 });
    }

    // Main rising melody tailored to active block material
    for (let i = 0; i < noteCount; i++) {
      const freq = SCALE[Math.min(SCALE.length - 1, baseIdx + i)];
      const delay = i * (c >= 4 ? 0.042 : 0.052);

      if (style === 'neon') {
        // Rich analog lowpass synthwave lead + warm octave-down sub layer
        this._tone({
          type: 'sawtooth',
          freq: freq * 0.5,
          duration: 0.26,
          delay: delay,
          volume: 0.16,
          filterType: 'lowpass',
          filterFreq: Math.min(4800, freq * 3.4),
          filterFreqEnd: Math.max(420, freq * 0.85),
          filterQ: 3.6,
        });
        this._tone({
          type: 'sawtooth',
          freq: freq * 0.5035,
          duration: 0.24,
          delay: delay,
          volume: 0.11,
          filterType: 'lowpass',
          filterFreq: Math.min(4400, freq * 3.0),
          filterFreqEnd: Math.max(380, freq * 0.75),
          filterQ: 3.0,
        });
        this._tone({
          type: 'triangle',
          freq: freq,
          duration: 0.20,
          delay: delay + 0.008,
          volume: 0.10,
        });
      } else if (style === 'wood') {
        // Warm bright marimba/xylophone cascade
        this._tone({ type: 'sine', freq: freq, duration: 0.22, delay: delay, volume: 0.17 });
        this._tone({ type: 'triangle', freq: freq * 2, duration: 0.09, delay: delay, volume: 0.07 });
      } else if (style === 'minimal') {
        // Crisp modern synth-bell pop
        this._tone({ type: 'triangle', freq: freq, duration: 0.22, delay: delay, volume: 0.15 });
        this._tone({ type: 'sine', freq: freq * 1.5, duration: 0.16, delay: delay + 0.012, volume: 0.07 });
      } else {
        // Crystal celesta bell chord
        this._tone({ type: 'sine', freq: freq, duration: 0.30, delay: delay, volume: 0.16 });
        this._tone({ type: 'sine', freq: freq * 2, duration: 0.22, delay: delay + 0.008, volume: 0.08 });
      }
    }

    // Combo x2+ Evolution: bright harmony fifth shimmer
    if (c >= 2) {
      const root = SCALE[Math.min(SCALE.length - 3, baseIdx + 1)];
      this._tone({ type: 'sine', freq: root * 1.5, duration: 0.34, delay: 0.09, volume: 0.09 });
    }

    // Combo x3+ Evolution: airy rising shimmer swoosh + crisp octave sparkle
    if (c >= 3) {
      this._click({ freq: 2600, freqEnd: 6800, filterType: 'highpass', q: 1.2, duration: 0.14, delay: 0.05, volume: 0.11 });
      const hi = SCALE[Math.min(SCALE.length - 1, baseIdx + 4)];
      this._tone({ type: 'sine', freq: hi * 1.5, duration: 0.32, delay: 0.14, volume: 0.085 });
    }

    // Combo x5+ (Efsane) Evolution: dazzling diamond high-octave glissando!
    if (c >= 5) {
      const gliss = [1567.98, 1760.0, 2093.0, 2637.02];
      for (let g = 0; g < gliss.length; g++) {
        this._tone({
          type: 'sine',
          freq: gliss[g],
          duration: 0.28,
          delay: 0.12 + g * 0.038,
          volume: 0.085,
        });
      }
    }

    // All Clear special triumphant harp sweep
    if (allClear) {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      for (let j = 0; j < chord.length; j++) {
        this._tone({ type: 'sine', freq: chord[j], duration: 0.42, delay: 0.1 + j * 0.045, volume: 0.13 });
      }
      this.haptic('success');
    } else {
      this.haptic(linesCleared >= 2 || c >= 2 ? 'heavy' : 'medium');
    }
  };

  SoundManager.prototype.playNewBest = function () {
    const notes = [659.25, 783.99, 1046.5, 1318.51];
    for (let i = 0; i < notes.length; i++) {
      this._tone({ type: 'sine', freq: notes[i], duration: 0.28, delay: 0.08 + i * 0.065, volume: 0.14 });
      this._tone({ type: 'sine', freq: notes[i] * 2, duration: 0.16, delay: 0.09 + i * 0.065, volume: 0.05 });
    }
    this.haptic('success');
  };

  SoundManager.prototype.playLevelComplete = function () {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    for (let i = 0; i < notes.length; i++) {
      this._tone({ type: 'sine', freq: notes[i], duration: 0.36, delay: i * 0.065, volume: 0.15 });
      this._tone({ type: 'triangle', freq: notes[i] * 2, duration: 0.18, delay: i * 0.065 + 0.015, volume: 0.055 });
    }
    this.haptic('success');
  };

  SoundManager.prototype.playJokerUnlock = function () {
    const notes = [659.25, 880.0, 1046.5, 1318.51, 1760.0];
    for (let i = 0; i < notes.length; i++) {
      this._tone({ type: 'sine', freq: notes[i], duration: 0.3, delay: i * 0.05, volume: 0.14 });
      this._tone({ type: 'triangle', freq: notes[i] * 2, duration: 0.16, delay: i * 0.05 + 0.01, volume: 0.05 });
    }
    this._click({ freq: 5800, q: 2.0, duration: 0.08, delay: 0.04, volume: 0.1 });
    this.haptic('success');
  };

  SoundManager.prototype.playJokerSwap = function () {
    this._click({ freq: 3800, freqEnd: 6200, q: 2.2, duration: 0.05, volume: 0.14 });
    this._tone({ type: 'sine', freq: 587.33, freqEnd: 1174.66, duration: 0.12, volume: 0.14 });
    this._tone({ type: 'sine', freq: 1318.51, duration: 0.18, delay: 0.06, volume: 0.12 });
    this.haptic('medium');
  };

  SoundManager.prototype.playGameOver = function () {
    const notes = [440.0, 392.0, 329.63, 261.63];
    for (let i = 0; i < notes.length; i++) {
      this._tone({ type: 'sine', freq: notes[i], duration: 0.28, delay: i * 0.1, volume: 0.13 });
    }
    this.haptic('error');
  };

  BlockBlast.SoundManager = SoundManager;
})(window);
