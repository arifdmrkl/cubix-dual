(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  const STORAGE_KEY_LB = 'block_blast_seeded_lb_v2';
  const STORAGE_KEY_GLOBAL_LB = 'cubix_dual_global_lb_v1';
  const STORAGE_KEY_JOINED_ROOMS = 'cubix_dual_joined_rooms_v1';
  const STORAGE_KEY_PLAYER = 'block_blast_player_name_v1';
  const STORAGE_KEY_LAST_SEED = 'block_blast_last_seed_v1';
  const STORAGE_KEY_OWNED = 'block_blast_owned_seeds_v1';

  function asEntryArray(val) {
    if (Array.isArray(val)) return val;
    if (val && typeof val === 'object' && val.playerName) return [val];
    return [];
  }

  function sortEntries(entries) {
    return entries.slice().sort(function (a, b) {
      if ((b.levelReached || 1) !== (a.levelReached || 1)) {
        return (b.levelReached || 1) - (a.levelReached || 1);
      }
      if ((b.score || 0) !== (a.score || 0)) {
        return (b.score || 0) - (a.score || 0);
      }
      return (a.durationMs || 999999) - (b.durationMs || 999999);
    });
  }

  function mergeEntries(existing, incoming) {
    const byPlayer = Object.create(null);
    const all = (existing || []).concat(incoming || []);
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (!e || !e.playerName) continue;
      const key = e.playerName.toLowerCase();
      const prev = byPlayer[key];
      if (
        !prev ||
        (e.levelReached || 1) > (prev.levelReached || 1) ||
        ((e.levelReached || 1) === (prev.levelReached || 1) && (e.score || 0) > (prev.score || 0))
      ) {
        byPlayer[key] = e;
      }
    }
    return sortEntries(Object.keys(byPlayer).map(function (k) { return byPlayer[k]; })).slice(0, 30);
  }

  function LeaderboardService() {
    this.cloudProvider = null; // Future: Firebase / Supabase adapter
    this.onlineMode = 'local'; // 'wifi' | 'cloud' | 'local'
  }

  LeaderboardService.prototype.setCloudProvider = function (provider) {
    this.cloudProvider = provider || null;
  };

  LeaderboardService.prototype.getPlayerName = function () {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PLAYER);
      return saved ? BlockBlast.AntiCheat.sanitizePlayerName(saved) : '';
    } catch (e) {
      return '';
    }
  };

  LeaderboardService.prototype.setPlayerName = function (name) {
    const clean = BlockBlast.AntiCheat.sanitizePlayerName(name);
    try {
      localStorage.setItem(STORAGE_KEY_PLAYER, clean);
    } catch (e) {}
    return clean;
  };

  LeaderboardService.prototype.ensurePlayerName = function () {
    const existing = this.getPlayerName();
    if (existing) return existing;
    const base =
      BlockBlast.i18n && typeof BlockBlast.i18n.pickRandomSampleName === 'function'
        ? BlockBlast.i18n.pickRandomSampleName()
        : 'Player';
    const tag = String(10 + Math.floor(Math.random() * 90));
    const generated = BlockBlast.AntiCheat.sanitizePlayerName(base + tag);
    return this.setPlayerName(generated);
  };

  LeaderboardService.prototype.getLastSeed = function () {
    try {
      return BlockBlast.AntiCheat.normalizeSeedCode(localStorage.getItem(STORAGE_KEY_LAST_SEED) || '');
    } catch (e) {
      return '';
    }
  };

  LeaderboardService.prototype.setLastSeed = function (seed) {
    const clean = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    if (!clean) return;
    try {
      localStorage.setItem(STORAGE_KEY_LAST_SEED, clean);
    } catch (e) {}
  };

  LeaderboardService.prototype.markSeedCreatedLocally = function (seed) {
    const clean = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    if (!clean) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_OWNED);
      const map = raw ? JSON.parse(raw) : {};
      map[clean] = true;
      localStorage.setItem(STORAGE_KEY_OWNED, JSON.stringify(map));
    } catch (e) {}
  };

  LeaderboardService.prototype.getJoinedRooms = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_JOINED_ROOMS);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list
        .filter(function (r) { return r && r.seed; })
        .sort(function (a, b) { return (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0); });
    } catch (e) {
      return [];
    }
  };

  LeaderboardService.prototype.recordJoinedRoom = function (seed, meta) {
    const clean = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    if (!clean || clean.length < 3) return;
    try {
      const list = this.getJoinedRooms();
      const idx = list.findIndex(function (r) { return r.seed === clean; });
      const prev = idx >= 0 ? list[idx] : { seed: clean, joinedAt: Date.now() };
      const next = {
        seed: clean,
        joinedAt: prev.joinedAt || Date.now(),
        lastPlayedAt: Date.now(),
        leader: (meta && meta.leader) || prev.leader || '',
        playerCount: meta && typeof meta.playerCount === 'number' ? meta.playerCount : prev.playerCount || 0,
      };
      if (idx >= 0) list[idx] = next;
      else list.unshift(next);
      localStorage.setItem(STORAGE_KEY_JOINED_ROOMS, JSON.stringify(list.slice(0, 24)));
    } catch (e) {}
  };

  LeaderboardService.prototype.leaveJoinedRoom = function (seed) {
    const clean = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    if (!clean) return;
    try {
      const list = this.getJoinedRooms().filter(function (r) { return r.seed !== clean; });
      localStorage.setItem(STORAGE_KEY_JOINED_ROOMS, JSON.stringify(list));
    } catch (e) {}
  };

  LeaderboardService.prototype.canPlayerKick = function (seed, playerName, room) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    const name = BlockBlast.AntiCheat.sanitizePlayerName(playerName || this.getPlayerName() || '');
    const r = room || this.getLocalRoom(norm);
    const roomLeader = r.leader || '';
    if (roomLeader && roomLeader.toLowerCase() === name.toLowerCase()) return true;
    if (!roomLeader && this.isSeedCreatedLocally(norm)) return true;
    return false;
  };

  LeaderboardService.prototype.isPlayerKicked = function (playerName, kickedMap) {
    if (!kickedMap || !playerName) return false;
    const key =
      this.cloudProvider && typeof this.cloudProvider.safeDocId === 'function'
        ? this.cloudProvider.safeDocId(playerName)
        : String(playerName).toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    return !!kickedMap[key];
  };

  LeaderboardService.prototype.kickPlayer = function (seed, targetName, leaderName) {
    const self = this;
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    const leader = BlockBlast.AntiCheat.sanitizePlayerName(leaderName || this.getPlayerName() || 'Oyuncu');
    const target = BlockBlast.AntiCheat.sanitizePlayerName(targetName);
    const localRoom = this.getLocalRoom(norm);

    if (this.cloudProvider && typeof this.cloudProvider.kickPlayer === 'function') {
      return this.cloudProvider.kickPlayer(norm, target, leader).then(
        function (res) {
          if (!res || !res.ok) return res || { ok: false, rejected: true };
          self.onlineMode = 'cloud';
          const entries = asEntryArray(res.entries);
          const room = {
            leader: res.leader || localRoom.leader || leader,
            resetEpoch: Math.max(localRoom.resetEpoch, Number(res.resetEpoch) || 1),
            entries: entries,
          };
          self._saveLocalRoom(norm, room);
          return { ok: true, leader: room.leader, resetEpoch: room.resetEpoch, entries: entries, kickedMap: res.kickedMap || {}, source: 'cloud' };
        },
        function () {
          const filtered = localRoom.entries.filter(function (e) {
            return e.playerName && e.playerName.toLowerCase() !== target.toLowerCase();
          });
          self._saveLocalRoom(norm, { leader: localRoom.leader || leader, resetEpoch: localRoom.resetEpoch, entries: filtered });
          return { ok: true, leader: localRoom.leader || leader, resetEpoch: localRoom.resetEpoch, entries: filtered, source: 'local' };
        }
      );
    }

    const filtered = localRoom.entries.filter(function (e) {
      return e.playerName && e.playerName.toLowerCase() !== target.toLowerCase();
    });
    this._saveLocalRoom(norm, { leader: localRoom.leader || leader, resetEpoch: localRoom.resetEpoch, entries: filtered });
    return Promise.resolve({ ok: true, leader: localRoom.leader || leader, resetEpoch: localRoom.resetEpoch, entries: filtered, source: 'local' });
  };

  /* ---- Global Classic & Adventure Leaderboards ---- */

  LeaderboardService.prototype._loadLocalGlobal = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_GLOBAL_LB);
      return raw ? JSON.parse(raw) : { classic: [], adventure: [] };
    } catch (e) {
      return { classic: [], adventure: [] };
    }
  };

  LeaderboardService.prototype._saveLocalGlobal = function (mode, entries) {
    try {
      const all = this._loadLocalGlobal();
      all[mode] = asEntryArray(entries).slice(0, 30);
      localStorage.setItem(STORAGE_KEY_GLOBAL_LB, JSON.stringify(all));
    } catch (e) {}
  };

  function mergeGlobalEntries(mode, existing, incoming) {
    const byPlayer = Object.create(null);
    const all = (existing || []).concat(incoming || []);
    for (let i = 0; i < all.length; i++) {
      const e = all[i];
      if (!e || !e.playerName) continue;
      const key = e.playerName.toLowerCase();
      const prev = byPlayer[key];
      const better =
        !prev ||
        (mode === 'adventure'
          ? (e.levelReached || 1) > (prev.levelReached || 1) ||
            ((e.levelReached || 1) === (prev.levelReached || 1) && (e.score || 0) > (prev.score || 0))
          : (e.score || 0) > (prev.score || 0));
      if (better) byPlayer[key] = e;
    }
    return Object.keys(byPlayer)
      .map(function (k) { return byPlayer[k]; })
      .sort(function (a, b) {
        if (mode === 'adventure' && (b.levelReached || 1) !== (a.levelReached || 1)) {
          return (b.levelReached || 1) - (a.levelReached || 1);
        }
        if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
        return (b.maxCombo || 0) - (a.maxCombo || 0);
      })
      .slice(0, 30);
  }

  LeaderboardService.prototype.fetchGlobalBoard = function (mode) {
    const self = this;
    const m = mode === 'adventure' ? 'adventure' : 'classic';
    const localEntries = asEntryArray(this._loadLocalGlobal()[m]);

    if (this.cloudProvider && typeof this.cloudProvider.fetchGlobalBoard === 'function') {
      return this.cloudProvider.fetchGlobalBoard(m).then(
        function (remote) {
          self.onlineMode = 'cloud';
          const merged = mergeGlobalEntries(m, localEntries, asEntryArray(remote && remote.entries));
          self._saveLocalGlobal(m, merged);
          return { ok: true, entries: merged, source: 'cloud' };
        },
        function () {
          return { ok: true, entries: localEntries, source: 'local' };
        }
      );
    }
    return Promise.resolve({ ok: true, entries: localEntries, source: 'local' });
  };

  LeaderboardService.prototype.submitGlobalRun = function (entry) {
    const self = this;
    const check = BlockBlast.AntiCheat.verifyGlobalSubmission(entry);
    if (!check.ok) {
      return Promise.resolve({ ok: false, rejected: true, reason: check.reason });
    }
    const m = entry.mode === 'adventure' ? 'adventure' : 'classic';
    const localEntries = asEntryArray(this._loadLocalGlobal()[m]);
    const updatedLocal = mergeGlobalEntries(m, localEntries, [entry]);
    this._saveLocalGlobal(m, updatedLocal);

    if (this.cloudProvider && typeof this.cloudProvider.submitGlobalRun === 'function') {
      return this.cloudProvider.submitGlobalRun(entry).then(
        function (res) {
          if (res && res.rejected) {
            return { ok: false, rejected: true, reason: res.reason };
          }
          self.onlineMode = 'cloud';
          const merged = mergeGlobalEntries(m, updatedLocal, asEntryArray(res && res.entries));
          self._saveLocalGlobal(m, merged);
          return { ok: true, entries: merged, source: 'cloud' };
        },
        function () {
          return { ok: true, entries: updatedLocal, source: 'local' };
        }
      );
    }
    return Promise.resolve({ ok: true, entries: updatedLocal, source: 'local' });
  };

  LeaderboardService.prototype.isSeedCreatedLocally = function (seed) {
    const clean = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    if (!clean) return false;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_OWNED);
      const map = raw ? JSON.parse(raw) : {};
      return !!map[clean];
    } catch (e) {
      return false;
    }
  };

  LeaderboardService.prototype._canUseHttpApi = function () {
    return location.protocol === 'http:' || location.protocol === 'https:';
  };

  LeaderboardService.prototype._loadAllLocal = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LB);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  };

  LeaderboardService.prototype._saveLocalRoom = function (seed, room) {
    try {
      const all = this._loadAllLocal();
      all[seed] = {
        leader: room.leader || '',
        resetEpoch: Math.max(1, room.resetEpoch || 1),
        entries: sortEntries(asEntryArray(room.entries)),
      };
      localStorage.setItem(STORAGE_KEY_LB, JSON.stringify(all));
    } catch (e) {}
  };

  LeaderboardService.prototype.getLocalRoom = function (seed) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    if (!norm) return { leader: '', resetEpoch: 1, entries: [] };
    const all = this._loadAllLocal();
    const room = all[norm];
    if (!room) return { leader: '', resetEpoch: 1, entries: [] };
    return {
      leader: room.leader || '',
      resetEpoch: Math.max(1, room.resetEpoch || 1),
      entries: sortEntries(asEntryArray(room.entries)),
    };
  };

  LeaderboardService.prototype.canPlayerResetRoom = function (seed, playerName, room) {
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    const name = BlockBlast.AntiCheat.sanitizePlayerName(playerName || this.getPlayerName() || '');
    const r = room || this.getLocalRoom(norm);
    const entries = asEntryArray(r.entries);
    const topName = entries.length > 0 && entries[0].playerName ? entries[0].playerName : '';
    const roomLeader = r.leader || '';

    if (this.isSeedCreatedLocally(norm)) return true;
    if (!roomLeader && entries.length === 0) return true;
    if (roomLeader && roomLeader.toLowerCase() === name.toLowerCase()) return true;
    if (topName && topName.toLowerCase() === name.toLowerCase()) return true;
    return false;
  };

  LeaderboardService.prototype.fetchBoard = function (seed) {
    const self = this;
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    const localRoom = this.getLocalRoom(norm);
    if (!norm) {
      return Promise.resolve({ ok: true, entries: [], leader: '', resetEpoch: 1, source: 'local' });
    }

    if (this.cloudProvider && typeof this.cloudProvider.fetchBoard === 'function') {
      return this.cloudProvider.fetchBoard(norm).then(
        function (remote) {
          self.onlineMode = 'cloud';
          const remoteEpoch = Math.max(1, (remote && remote.resetEpoch) || 1);
          const remoteEntries = asEntryArray(remote && remote.entries);
          const kickedMap = (remote && remote.kickedMap) || {};
          const filteredLocal = localRoom.entries.filter(function (e) {
            return e && e.playerName && !self.isPlayerKicked(e.playerName, kickedMap);
          });
          const merged = remoteEpoch > localRoom.resetEpoch ? sortEntries(remoteEntries) : mergeEntries(filteredLocal, remoteEntries);
          const room = {
            leader: (remote && remote.leader) || localRoom.leader || '',
            resetEpoch: Math.max(localRoom.resetEpoch, remoteEpoch),
            entries: merged,
          };
          self._saveLocalRoom(norm, room);
          return { ok: true, entries: room.entries, leader: room.leader, resetEpoch: room.resetEpoch, kickedMap: kickedMap, source: 'cloud' };
        },
        function () {
          self.onlineMode = 'local';
          return { ok: true, entries: localRoom.entries, leader: localRoom.leader, resetEpoch: localRoom.resetEpoch, source: 'local' };
        }
      );
    }

    if (!this._canUseHttpApi()) {
      this.onlineMode = 'local';
      return Promise.resolve({
        ok: true,
        entries: localRoom.entries,
        leader: localRoom.leader,
        resetEpoch: localRoom.resetEpoch,
        source: 'local',
      });
    }

    return fetch('./api/leaderboard?seed=' + encodeURIComponent(norm), { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        self.onlineMode = 'wifi';
        const remoteEpoch = Math.max(1, Number(data && data.resetEpoch) || 1);
        const remoteEntries = asEntryArray(data && data.entries);
        // If server epoch advanced (room leader reset the room!), trust server's fresh entries!
        const finalEntries =
          remoteEpoch > localRoom.resetEpoch
            ? sortEntries(remoteEntries)
            : mergeEntries(localRoom.entries, remoteEntries);
        const room = {
          leader: (data && data.leader) || localRoom.leader || '',
          resetEpoch: Math.max(localRoom.resetEpoch, remoteEpoch),
          entries: finalEntries,
        };
        self._saveLocalRoom(norm, room);
        return {
          ok: true,
          entries: room.entries,
          leader: room.leader,
          resetEpoch: room.resetEpoch,
          wasReset: remoteEpoch > localRoom.resetEpoch,
          source: 'wifi',
        };
      })
      .catch(function () {
        self.onlineMode = 'local';
        return {
          ok: true,
          entries: localRoom.entries,
          leader: localRoom.leader,
          resetEpoch: localRoom.resetEpoch,
          source: 'local',
        };
      });
  };

  LeaderboardService.prototype.submitRun = function (entry) {
    const self = this;
    const check = BlockBlast.AntiCheat.verifySubmission(entry);
    if (!check.ok) {
      return Promise.resolve({ ok: false, rejected: true, reason: check.reason });
    }

    const norm = BlockBlast.AntiCheat.normalizeSeedCode(entry.seed);
    const localRoom = this.getLocalRoom(norm);
    const updatedLocal = mergeEntries(localRoom.entries, [entry]);
    const localLeader = localRoom.leader || entry.playerName;
    this._saveLocalRoom(norm, {
      leader: localLeader,
      resetEpoch: localRoom.resetEpoch,
      entries: updatedLocal,
    });

    if (this.cloudProvider && typeof this.cloudProvider.submitRun === 'function') {
      return this.cloudProvider.submitRun(entry).then(
        function (res) {
          if (res && res.rejected) {
            return { ok: false, rejected: true, reason: res.reason || 'Bulut doğrulaması skoru reddetti.' };
          }
          self.onlineMode = 'cloud';
          const entries = asEntryArray(res && res.entries);
          const merged = entries.length > 0 ? mergeEntries(updatedLocal, entries) : updatedLocal;
          const leader = (res && res.leader) || localLeader;
          const epoch = Math.max(localRoom.resetEpoch, Number(res && res.resetEpoch) || localRoom.resetEpoch);
          self._saveLocalRoom(norm, { leader: leader, resetEpoch: epoch, entries: merged });
          return {
            ok: true,
            entries: merged,
            leader: leader,
            resetEpoch: epoch,
            source: 'cloud',
          };
        },
        function () {
          return { ok: true, entries: updatedLocal, leader: localLeader, resetEpoch: localRoom.resetEpoch, source: 'local' };
        }
      );
    }

    if (!this._canUseHttpApi()) {
      this.onlineMode = 'local';
      return Promise.resolve({ ok: true, entries: updatedLocal, leader: localLeader, resetEpoch: localRoom.resetEpoch, source: 'local' });
    }

    return fetch('./api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { status: res.status, data: data };
        });
      })
      .then(function (wrapped) {
        if (wrapped.status === 403 || (wrapped.data && wrapped.data.rejected)) {
          return {
            ok: false,
            rejected: true,
            reason: (wrapped.data && wrapped.data.reason) || 'Sunucu hile kontrolü skoru reddetti.',
          };
        }
        self.onlineMode = 'wifi';
        const remoteEpoch = Math.max(1, Number(wrapped.data && wrapped.data.resetEpoch) || localRoom.resetEpoch);
        const merged = mergeEntries(updatedLocal, asEntryArray(wrapped.data && wrapped.data.entries));
        const leader = (wrapped.data && wrapped.data.leader) || localLeader;
        self._saveLocalRoom(norm, { leader: leader, resetEpoch: remoteEpoch, entries: merged });
        return { ok: true, entries: merged, leader: leader, resetEpoch: remoteEpoch, source: 'wifi' };
      })
      .catch(function () {
        self.onlineMode = 'local';
        return { ok: true, entries: updatedLocal, leader: localLeader, resetEpoch: localRoom.resetEpoch, source: 'local' };
      });
  };

  /**
   * Leader-only room reset: clears leaderboard & bumps resetEpoch so all players on this seed reset cleanly!
   */
  LeaderboardService.prototype.resetRoom = function (seed, playerName) {
    const self = this;
    const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
    const name = BlockBlast.AntiCheat.sanitizePlayerName(playerName || this.getPlayerName() || 'Oyuncu');
    const localRoom = this.getLocalRoom(norm);

    if (this.cloudProvider && typeof this.cloudProvider.resetRoom === 'function') {
      return this.cloudProvider.resetRoom(norm, name).then(
        function (res) {
          if (res && res.rejected) {
            return { ok: false, rejected: true, reason: res.reason || 'Sadece oda lideri odayı sıfırlayabilir.' };
          }
          self.onlineMode = 'cloud';
          const nextEpoch = Math.max(localRoom.resetEpoch + 1, Number(res && res.resetEpoch) || 2);
          const leader = (res && res.leader) || name;
          self._saveLocalRoom(norm, { leader: leader, resetEpoch: nextEpoch, entries: [] });
          return { ok: true, leader: leader, resetEpoch: nextEpoch, entries: [], source: 'cloud' };
        },
        function () {
          const nextEpoch = localRoom.resetEpoch + 1;
          self._saveLocalRoom(norm, { leader: name, resetEpoch: nextEpoch, entries: [] });
          return { ok: true, leader: name, resetEpoch: nextEpoch, entries: [], source: 'local' };
        }
      );
    }

    if (!this._canUseHttpApi()) {
      const nextEpoch = localRoom.resetEpoch + 1;
      this._saveLocalRoom(norm, { leader: name, resetEpoch: nextEpoch, entries: [] });
      return Promise.resolve({ ok: true, leader: name, resetEpoch: nextEpoch, entries: [], source: 'local' });
    }

    return fetch('./api/leaderboard/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seed: norm, playerName: name }),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { status: res.status, data: data };
        });
      })
      .then(function (wrapped) {
        if (wrapped.status === 403 || (wrapped.data && wrapped.data.rejected)) {
          return {
            ok: false,
            rejected: true,
            reason: (wrapped.data && wrapped.data.reason) || 'Sadece oda lideri odayı sıfırlayabilir.',
          };
        }
        const nextEpoch = Math.max(localRoom.resetEpoch + 1, Number(wrapped.data && wrapped.data.resetEpoch) || 2);
        const leader = (wrapped.data && wrapped.data.leader) || name;
        self._saveLocalRoom(norm, { leader: leader, resetEpoch: nextEpoch, entries: [] });
        return { ok: true, leader: leader, resetEpoch: nextEpoch, entries: [], source: 'wifi' };
      })
      .catch(function () {
        const nextEpoch = localRoom.resetEpoch + 1;
        self._saveLocalRoom(norm, { leader: name, resetEpoch: nextEpoch, entries: [] });
        return { ok: true, leader: name, resetEpoch: nextEpoch, entries: [], source: 'local' };
      });
  };

  LeaderboardService.prototype.importShareCode = function (code, expectedSeed) {
    const decoded = BlockBlast.AntiCheat.decodeShareCode(code);
    if (!decoded.ok) {
      return Promise.resolve({ ok: false, rejected: true, reason: decoded.reason });
    }
    const entry = decoded.entry;
    if (expectedSeed) {
      const normExpected = BlockBlast.AntiCheat.normalizeSeedCode(expectedSeed);
      if (entry.seed !== normExpected) {
        const msg = BlockBlast.i18n
          ? BlockBlast.i18n.t('ac_wrong_room', { seed: entry.seed })
          : 'Bu skor kodu farklı bir odaya (' + entry.seed + ') ait.';
        return Promise.resolve({
          ok: false,
          rejected: true,
          reason: msg,
        });
      }
    }
    return this.submitRun(entry).then(function (res) {
      if (!res.ok) return res;
      res.importedEntry = entry;
      return res;
    });
  };

  BlockBlast.LeaderboardService = LeaderboardService;
})(window);
