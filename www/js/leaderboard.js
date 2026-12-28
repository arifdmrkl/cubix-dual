(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  const STORAGE_KEY_LB = 'block_blast_seeded_lb_v2';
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
          const merged = remoteEpoch > localRoom.resetEpoch ? sortEntries(remoteEntries) : mergeEntries(localRoom.entries, remoteEntries);
          const room = {
            leader: (remote && remote.leader) || localRoom.leader || '',
            resetEpoch: Math.max(localRoom.resetEpoch, remoteEpoch),
            entries: merged,
          };
          self._saveLocalRoom(norm, room);
          return { ok: true, entries: room.entries, leader: room.leader, resetEpoch: room.resetEpoch, source: 'cloud' };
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
