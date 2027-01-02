(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  // Shared integrity salt (mirrored identically on the local Wi-Fi server verifier)
  const INTEGRITY_SALT = 'BB_AC_V1_9F3A7C2E';

  /**
   * 32-bit FNV-1a hash returning an unsigned 32-bit integer.
   * Deterministic across JavaScript and PowerShell/.NET implementations.
   */
  function hashString32(str) {
    const s = String(str || '');
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i) & 0xff;
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function toHex8(num) {
    return (num >>> 0).toString(16).padStart(8, '0').toUpperCase();
  }

  /**
   * Deterministic PRNG (Mulberry32) for identical boards and piece sequences per seed.
   */
  function createPRNG(seedInt) {
    let a = seedInt >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function normalizeSeedCode(raw) {
    const str = String(raw || '').trim().toUpperCase();
    if (!str) return '';

    // 1. If user pasted a full WhatsApp/SMS invite or URL, extract the XXXX-YYYY seed code directly!
    const inviteMatch = str.match(/(?:SEED=|KODU:\s*|CODE:\s*|\b)([A-Z0-9]{4}-[A-Z0-9]{4})\b/);
    if (inviteMatch && inviteMatch[1]) {
      return inviteMatch[1];
    }

    // 2. Strip spaces/punctuation; if it's an 8-char alphanumeric code typed without dash (e.g. "ga56duyd" or "GA56 DUYD"), format as XXXX-YYYY!
    const alnumOnly = str.replace(/[^A-Z0-9]/g, '');
    if (alnumOnly.length === 8 && str.indexOf('-') === -1) {
      return alnumOnly.slice(0, 4) + '-' + alnumOnly.slice(4);
    }

    const cleaned = str
      .replace(/[^A-Z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 16);
    return cleaned;
  }

  function generateSeedCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing 0/O/1/I
    let part1 = '';
    let part2 = '';
    for (let i = 0; i < 4; i++) {
      part1 += chars.charAt(Math.floor(Math.random() * chars.length));
      part2 += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return part1 + '-' + part2;
  }

  // Basic TR/EN profanity filter for App Store Guideline 1.2 (UGC safety for 4+ rating)
  const BLOCKED_NAME_PATTERNS = [
    /\b(amk|aq|orospu|siktir|sikim|yarrak|pic|piç|got|göt|ibne|kahpe|pezevenk|bok)\b/i,
    /\b(fuck|shit|bitch|cunt|dick|porn|nazi|hitler|slut|whore|asshole)\b/i,
  ];

  function msg(key, vars) {
    return BlockBlast.i18n ? BlockBlast.i18n.t(key, vars) : key;
  }

  function sanitizePlayerName(raw) {
    const clean = String(raw || '')
      .trim()
      .replace(/[^\p{L}\p{N}\s._-]/gu, '')
      .slice(0, 18);
    const fallback = msg('default_player');
    if (!clean) return fallback;
    for (let i = 0; i < BLOCKED_NAME_PATTERNS.length; i++) {
      if (BLOCKED_NAME_PATTERNS[i].test(clean)) return fallback;
    }
    return clean;
  }

  /**
   * Computes a two-lane 64-bit hex integrity token over all run fields.
   * Identical algorithm runs on the local Wi-Fi server and in share-code verification.
   */
  function computeProofToken(entry) {
    const canonical = [
      INTEGRITY_SALT,
      normalizeSeedCode(entry.seed),
      String(entry.playerName || '').trim(),
      Math.floor(Number(entry.score) || 0),
      Math.floor(Number(entry.levelReached) || 1),
      Math.floor(Number(entry.maxCombo) || 0),
      Math.floor(Number(entry.movesCount) || 0),
      Math.floor(Number(entry.totalLines) || 0),
      Math.floor(Number(entry.durationMs) || 0),
      String(entry.moveHash || '00000000').toUpperCase(),
    ].join('|');

    const lane1 = hashString32(canonical);
    const lane2 = hashString32(canonical + '|' + toHex8(lane1) + '|' + INTEGRITY_SALT);
    return toHex8(lane1) + toHex8(lane2);
  }

  function computeGlobalProofToken(entry) {
    const mode = entry.mode === 'adventure' ? 'adventure' : 'classic';
    const canonical = [
      INTEGRITY_SALT,
      'GLOBAL',
      mode,
      String(entry.playerName || '').trim(),
      Math.floor(Number(entry.score) || 0),
      mode === 'adventure' ? Math.floor(Number(entry.levelReached) || 1) : 1,
      Math.floor(Number(entry.maxCombo) || 0),
      Math.floor(Number(entry.movesCount) || 0),
      Math.floor(Number(entry.totalLines) || 0),
      Math.floor(Number(entry.durationMs) || 0),
      String(entry.moveHash || '00000000').toUpperCase(),
    ].join('|');

    const lane1 = hashString32(canonical);
    const lane2 = hashString32(canonical + '|' + toHex8(lane1) + '|' + INTEGRITY_SALT);
    return toHex8(lane1) + toHex8(lane2);
  }

  function verifyGlobalSubmission(entry) {
    if (!entry || typeof entry !== 'object') {
      return { ok: false, reason: msg('ac_bad_format') };
    }
    const mode = entry.mode === 'adventure' ? 'adventure' : entry.mode === 'classic' ? 'classic' : '';
    if (!mode) return { ok: false, reason: msg('ac_bad_format') };

    const score = Math.floor(Number(entry.score));
    const levelReached = mode === 'adventure' ? Math.floor(Number(entry.levelReached)) : 1;
    const maxCombo = Math.floor(Number(entry.maxCombo));
    const movesCount = Math.floor(Number(entry.movesCount));
    const totalLines = Math.floor(Number(entry.totalLines));
    const durationMs = Math.floor(Number(entry.durationMs));

    if (
      !Number.isFinite(score) || score < 0 ||
      !Number.isFinite(levelReached) || levelReached < 1 || levelReached > 500 ||
      !Number.isFinite(maxCombo) || maxCombo < 0 ||
      !Number.isFinite(movesCount) || movesCount < 1 ||
      !Number.isFinite(totalLines) || totalLines < 0 ||
      !Number.isFinite(durationMs) || durationMs < 150
    ) {
      return { ok: false, reason: msg('ac_bad_stats') };
    }

    const expectedToken = computeGlobalProofToken(entry);
    if (String(entry.proofToken || '').toUpperCase() !== expectedToken) {
      return { ok: false, reason: msg('ac_bad_proof') };
    }
    if (maxCombo > totalLines) return { ok: false, reason: msg('ac_bad_combo') };
    if (totalLines > movesCount * 6) return { ok: false, reason: msg('ac_bad_lines') };
    if (mode === 'classic' && movesCount >= 4 && durationMs < movesCount * 150) {
      return { ok: false, reason: msg('ac_bad_speed') };
    }

    const maxScore =
      mode === 'adventure'
        ? movesCount * 12 + totalLines * 260 + maxCombo * totalLines * 40 + levelReached * 500
        : movesCount * 12 + totalLines * 260 + maxCombo * totalLines * 40 + 600;
    if (score > maxScore) return { ok: false, reason: msg('ac_bad_score') };

    return { ok: true, reason: '' };
  }

  /**
   * Multi-layer anti-cheat validation (used both locally on share-code import and server-side).
   */
  function verifySubmission(entry) {
    if (!entry || typeof entry !== 'object') {
      return { ok: false, reason: msg('ac_bad_format') };
    }

    const seed = normalizeSeedCode(entry.seed);
    if (!seed || seed.length < 3) {
      return { ok: false, reason: msg('ac_bad_seed') };
    }

    const score = Math.floor(Number(entry.score));
    const levelReached = Math.floor(Number(entry.levelReached));
    const maxCombo = Math.floor(Number(entry.maxCombo));
    const movesCount = Math.floor(Number(entry.movesCount));
    const totalLines = Math.floor(Number(entry.totalLines));
    const durationMs = Math.floor(Number(entry.durationMs));

    if (
      !Number.isFinite(score) || score < 0 ||
      !Number.isFinite(levelReached) || levelReached < 1 ||
      !Number.isFinite(maxCombo) || maxCombo < 0 ||
      !Number.isFinite(movesCount) || movesCount < 1 ||
      !Number.isFinite(totalLines) || totalLines < 0 ||
      !Number.isFinite(durationMs) || durationMs < 0
    ) {
      return { ok: false, reason: msg('ac_bad_stats') };
    }

    const expectedToken = computeProofToken(entry);
    if (String(entry.proofToken || '').toUpperCase() !== expectedToken) {
      return { ok: false, reason: msg('ac_bad_proof') };
    }

    if (maxCombo > totalLines) {
      return { ok: false, reason: msg('ac_bad_combo') };
    }
    if (totalLines > movesCount * 6) {
      return { ok: false, reason: msg('ac_bad_lines') };
    }
    if (levelReached > Math.max(1, Math.floor(movesCount / 2) + 2)) {
      return { ok: false, reason: msg('ac_bad_level') };
    }

    if (movesCount >= 4 && durationMs < movesCount * 150) {
      return { ok: false, reason: msg('ac_bad_speed') };
    }

    const maxPlausibleScore =
      movesCount * 12 +
      totalLines * 260 +
      maxCombo * totalLines * 40 +
      levelReached * 400;
    if (score > maxPlausibleScore) {
      return { ok: false, reason: msg('ac_bad_score') };
    }

    return { ok: true, reason: '' };
  }

  /**
   * Seals an in-progress seeded run saved in localStorage against manual DevTools tampering.
   */
  function computeSaveSeal(payload) {
    const cp = payload.checkpoint || {};
    const core = [
      INTEGRITY_SALT,
      'SAVE2',
      payload.seedCode || '',
      payload.resetEpoch || 1,
      payload.adventureLevel || 1,
      payload.seededTotalScore || 0,
      payload.score || 0,
      payload.seededMovesCount || 0,
      payload.seededTotalLines || 0,
      payload.seededMaxCombo || 0,
      payload.seededMoveHash || '00000000',
      payload.jokerCharges || 0,
      cp.level || 1,
      cp.totalScore || 0,
      cp.totalLines || 0,
      cp.maxCombo || 0,
      cp.moveHash || '00000000',
      cp.jokerCharges || 0,
    ].join('|');
    return toHex8(hashString32(core));
  }

  /**
   * Tracks every move in a seeded run to generate a tamper-evident move chain digest
   * and replay-ready proof object for future Firebase/Supabase server verification.
   */
  function RunTracker(seedCode) {
    this.seedCode = normalizeSeedCode(seedCode);
    this.startedAt = Date.now();
    this.elapsedMs = 0;
    this.movesCount = 0;
    this.moveHash = toHex8(hashString32('RUN|' + this.seedCode));
    this.recentMoves = []; // compact move log (last 200 moves) for future cloud replay
  }

  RunTracker.prototype.recordMove = function (level, slot, row, col, points, lines, combo) {
    const now = Date.now();
    const dt = Math.max(0, Math.min(60000, now - this.startedAt - this.elapsedMs));
    this.elapsedMs = Math.max(this.elapsedMs + Math.min(dt, 15000), now - this.startedAt);
    this.movesCount++;

    const stepStr = [this.moveHash, level, slot, row, col, points, lines, combo, this.movesCount].join(':');
    this.moveHash = toHex8(hashString32(stepStr));

    if (this.recentMoves.length < 200) {
      this.recentMoves.push([level, slot, row, col, points, lines]);
    }
  };

  RunTracker.prototype.getDurationMs = function () {
    return Math.max(this.elapsedMs, Date.now() - this.startedAt);
  };

  RunTracker.prototype.exportState = function () {
    return {
      seedCode: this.seedCode,
      elapsedMs: this.getDurationMs(),
      movesCount: this.movesCount,
      moveHash: this.moveHash,
      recentMoves: this.recentMoves,
    };
  };

  RunTracker.prototype.restoreState = function (saved) {
    if (!saved) return;
    this.seedCode = normalizeSeedCode(saved.seedCode || this.seedCode);
    this.elapsedMs = Math.max(0, Number(saved.elapsedMs) || 0);
    this.startedAt = Date.now() - this.elapsedMs;
    this.movesCount = Math.max(0, Number(saved.movesCount) || 0);
    this.moveHash = String(saved.moveHash || this.moveHash);
    this.recentMoves = Array.isArray(saved.recentMoves) ? saved.recentMoves.slice(0, 200) : [];
  };

  RunTracker.prototype.buildSubmission = function (playerName, stats) {
    const entry = {
      seed: this.seedCode,
      playerName: sanitizePlayerName(playerName),
      score: Math.floor(stats.score || 0),
      levelReached: Math.max(1, Math.floor(stats.levelReached || 1)),
      maxCombo: Math.max(0, Math.floor(stats.maxCombo || 0)),
      movesCount: Math.max(1, this.movesCount),
      totalLines: Math.max(0, Math.floor(stats.totalLines || 0)),
      durationMs: Math.max(200, Math.floor(this.getDurationMs())),
      moveHash: this.moveHash,
      createdAt: Date.now(),
      verified: true,
    };
    entry.proofToken = computeProofToken(entry);
    return entry;
  };

  /**
   * Compact signed share code ("BB1-...") for sharing scores via WhatsApp/chat across networks.
   */
  function encodeShareCode(entry) {
    const compact = {
      s: normalizeSeedCode(entry.seed),
      n: sanitizePlayerName(entry.playerName),
      sc: Math.floor(entry.score || 0),
      lv: Math.floor(entry.levelReached || 1),
      mc: Math.floor(entry.maxCombo || 0),
      mv: Math.floor(entry.movesCount || 1),
      ln: Math.floor(entry.totalLines || 0),
      du: Math.floor(entry.durationMs || 500),
      mh: String(entry.moveHash || '00000000'),
      pt: String(entry.proofToken || ''),
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return 'BB1-' + b64;
  }

  function decodeShareCode(code) {
    const raw = String(code || '').trim();
    const match = raw.match(/BB1-([A-Za-z0-9_-]+)/);
    if (!match) {
      return { ok: false, reason: msg('ac_no_code') };
    }
    try {
      let b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4 !== 0) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      const c = JSON.parse(json);

      const entry = {
        seed: normalizeSeedCode(c.s),
        playerName: sanitizePlayerName(c.n),
        score: c.sc,
        levelReached: c.lv,
        maxCombo: c.mc,
        movesCount: c.mv,
        totalLines: c.ln,
        durationMs: c.du,
        moveHash: c.mh,
        proofToken: c.pt,
        createdAt: Date.now(),
        verified: true,
      };
      const check = verifySubmission(entry);
      if (!check.ok) return check;
      return { ok: true, entry: entry };
    } catch (e) {
      return { ok: false, reason: msg('ac_corrupt_code') };
    }
  }

  BlockBlast.AntiCheat = {
    hashString32: hashString32,
    createPRNG: createPRNG,
    normalizeSeedCode: normalizeSeedCode,
    generateSeedCode: generateSeedCode,
    sanitizePlayerName: sanitizePlayerName,
    computeProofToken: computeProofToken,
    verifySubmission: verifySubmission,
    computeGlobalProofToken: computeGlobalProofToken,
    verifyGlobalSubmission: verifyGlobalSubmission,
    computeSaveSeal: computeSaveSeal,
    RunTracker: RunTracker,
    encodeShareCode: encodeShareCode,
    decodeShareCode: decodeShareCode,
  };
})(window);
