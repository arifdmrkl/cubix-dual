(function (global) {
  'use strict';

  const BlockBlast = (global.BlockBlast = global.BlockBlast || {});

  /**
   * Firebase project configuration (Web client config).
   * Uses Firestore REST API directly — zero external CDN scripts, fast load,
   * works seamlessly on Windows, iPhone Safari PWA, and Capacitor iOS.
   */
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAyyh2F8MigMLNjoVpjj2onlSLJWqc6kIg',
    authDomain: 'ausruch-2e679.firebaseapp.com',
    projectId: 'ausruch-2e679',
    storageBucket: 'ausruch-2e679.firebasestorage.app',
    messagingSenderId: '421321655451',
    appId: '1:421321655451:web:8f2feb7ae12bcdc03db23e',
  };

  const FETCH_TIMEOUT_MS = 9000;

  const DOC_BASE =
    'https://firestore.googleapis.com/v1/projects/' +
    encodeURIComponent(FIREBASE_CONFIG.projectId) +
    '/databases/(default)/documents';

  function apiKeyParam(hasQuery) {
    return (hasQuery ? '&' : '?') + 'key=' + encodeURIComponent(FIREBASE_CONFIG.apiKey);
  }

  function safeDocId(str) {
    return String(str || 'player')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 48) || 'player';
  }

  /* ---- Firestore REST Value Converters ---- */

  function toFsVal(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') {
      return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    }
    return { stringValue: String(v) };
  }

  function toFsFields(obj) {
    const fields = {};
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      fields[keys[i]] = toFsVal(obj[keys[i]]);
    }
    return { fields: fields };
  }

  function fromFsVal(fsVal) {
    if (!fsVal || typeof fsVal !== 'object') return null;
    if ('stringValue' in fsVal) return fsVal.stringValue;
    if ('integerValue' in fsVal) return parseInt(fsVal.integerValue, 10);
    if ('doubleValue' in fsVal) return Number(fsVal.doubleValue);
    if ('booleanValue' in fsVal) return !!fsVal.booleanValue;
    return null;
  }

  function fromFsDoc(doc) {
    if (!doc || !doc.fields) return null;
    const out = {};
    const keys = Object.keys(doc.fields);
    for (let i = 0; i < keys.length; i++) {
      out[keys[i]] = fromFsVal(doc.fields[keys[i]]);
    }
    return out;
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

  function fetchWithTimeout(url, opts) {
    const options = Object.assign({}, opts || {});
    if (typeof AbortController !== 'undefined') {
      const ctrl = new AbortController();
      options.signal = ctrl.signal;
      const timer = setTimeout(function () {
        ctrl.abort();
      }, FETCH_TIMEOUT_MS);
      return fetch(url, options).finally(function () {
        clearTimeout(timer);
      });
    }
    return fetch(url, options);
  }

  function fsGet(path, queryStr) {
    const url = DOC_BASE + path + (queryStr ? '?' + queryStr : '') + apiKeyParam(!!queryStr);
    return fetchWithTimeout(url, { method: 'GET', cache: 'no-store' }).then(function (res) {
      if (res.status === 404) return { notFound: true, status: 404, data: null };
      return res.json().then(function (data) {
        if (!res.ok) {
          const msg = (data && data.error && data.error.message) || 'HTTP ' + res.status;
          const err = new Error(msg);
          err.status = res.status;
          throw err;
        }
        return { notFound: false, status: res.status, data: data };
      });
    });
  }

  function fsPatch(path, obj) {
    const url = DOC_BASE + path + apiKeyParam(false);
    return fetchWithTimeout(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toFsFields(obj)),
    }).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) {
          const msg = (data && data.error && data.error.message) || 'HTTP ' + res.status;
          const err = new Error(msg);
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  /**
   * Firebase Firestore Cloud Provider for BlockBlast.LeaderboardService.
   * Schema:
   *   rooms/{SEED}                        -> { seed, leader, resetEpoch, resetBy, updatedAt }
   *   rooms/{SEED}/epochs/{E}/scores/{ID} -> { seed, playerName, score, levelReached, maxCombo,
   *                                            movesCount, totalLines, durationMs, moveHash,
   *                                            proofToken, verified, createdAt }
   */
  function createFirebaseProvider() {
    function getRoomMeta(seed) {
      return fsGet('/rooms/' + encodeURIComponent(seed), '').then(function (res) {
        if (res.notFound) {
          return { exists: false, seed: seed, leader: '', resetEpoch: 1 };
        }
        const doc = fromFsDoc(res.data) || {};
        return {
          exists: true,
          seed: seed,
          leader: doc.leader || '',
          resetEpoch: Math.max(1, Number(doc.resetEpoch) || 1),
        };
      });
    }

    function listEpochKicked(seed, epoch) {
      const path = '/rooms/' + encodeURIComponent(seed) + '/epochs/' + epoch + '/kicked';
      return fsGet(path, 'pageSize=60').then(
        function (res) {
          const kickedMap = Object.create(null);
          if (res.notFound || !res.data || !Array.isArray(res.data.documents)) {
            return kickedMap;
          }
          for (let i = 0; i < res.data.documents.length; i++) {
            const item = fromFsDoc(res.data.documents[i]);
            if (item && item.playerKey) kickedMap[String(item.playerKey).toLowerCase()] = item;
            if (item && item.playerName) kickedMap[safeDocId(item.playerName)] = item;
          }
          return kickedMap;
        },
        function () {
          return Object.create(null);
        }
      );
    }

    function listEpochScores(seed, epoch) {
      const path = '/rooms/' + encodeURIComponent(seed) + '/epochs/' + epoch + '/scores';
      return Promise.all([fsGet(path, 'pageSize=40'), listEpochKicked(seed, epoch)]).then(function (pair) {
        const res = pair[0];
        const kickedMap = pair[1];
        if (res.notFound || !res.data || !Array.isArray(res.data.documents)) {
          return { entries: [], kickedMap: kickedMap };
        }
        const rawEntries = [];
        for (let i = 0; i < res.data.documents.length; i++) {
          const item = fromFsDoc(res.data.documents[i]);
          if (!item || !item.playerName) continue;
          const pKey = safeDocId(item.playerName);
          if (kickedMap[pKey]) continue;
          // Re-verify every cloud record with client AntiCheat before showing it!
          const check = BlockBlast.AntiCheat.verifySubmission(item);
          if (check.ok) {
            item.verified = true;
            rawEntries.push(item);
          }
        }
        return { entries: sortEntries(rawEntries).slice(0, 30), kickedMap: kickedMap };
      });
    }

    function sortGlobalEntries(mode, entries) {
      return entries.slice().sort(function (a, b) {
        if (mode === 'adventure' && (b.levelReached || 1) !== (a.levelReached || 1)) {
          return (b.levelReached || 1) - (a.levelReached || 1);
        }
        if ((b.score || 0) !== (a.score || 0)) {
          return (b.score || 0) - (a.score || 0);
        }
        return (b.maxCombo || 0) - (a.maxCombo || 0);
      });
    }

    return {
      name: 'Firebase',
      config: FIREBASE_CONFIG,
      safeDocId: safeDocId,

      fetchBoard: function (seed) {
        const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
        return getRoomMeta(norm).then(function (meta) {
          const epoch = meta.exists ? meta.resetEpoch : 1;
          return listEpochScores(norm, epoch).then(function (packed) {
            const entries = packed.entries;
            const topName = entries.length > 0 ? entries[0].playerName : '';
            return {
              leader: meta.leader || topName || '',
              resetEpoch: epoch,
              entries: entries,
              kickedMap: packed.kickedMap,
            };
          });
        });
      },

      submitRun: function (entry) {
        const check = BlockBlast.AntiCheat.verifySubmission(entry);
        if (!check.ok) {
          return Promise.resolve({ ok: false, rejected: true, reason: check.reason });
        }

        const norm = BlockBlast.AntiCheat.normalizeSeedCode(entry.seed);
        const playerKey = safeDocId(entry.playerName);

        return getRoomMeta(norm)
          .then(function (meta) {
            const epoch = meta.resetEpoch || 1;
            const leader = meta.leader || entry.playerName;

            const ensureRoom = meta.exists
              ? Promise.resolve()
              : fsPatch('/rooms/' + encodeURIComponent(norm), {
                  seed: norm,
                  leader: leader,
                  resetEpoch: epoch,
                  resetBy: leader,
                  updatedAt: Date.now(),
                }).catch(function () {
                  // Room may have been created concurrently by a friend — continue writing our score!
                  return null;
                });

            const scorePath =
              '/rooms/' + encodeURIComponent(norm) + '/epochs/' + epoch + '/scores/' + encodeURIComponent(playerKey);

            return ensureRoom
              .then(function () {
                // Only overwrite if new run beats player's previous score in this epoch
                return fsGet(scorePath, '');
              })
              .then(function (prevRes) {
                let shouldWrite = true;
                if (!prevRes.notFound) {
                  const prev = fromFsDoc(prevRes.data);
                  if (
                    prev &&
                    ((prev.levelReached || 1) > entry.levelReached ||
                      ((prev.levelReached || 1) === entry.levelReached && (prev.score || 0) >= entry.score))
                  ) {
                    shouldWrite = false;
                  }
                }
                if (!shouldWrite) return null;

                return fsPatch(scorePath, {
                  seed: norm,
                  playerName: entry.playerName,
                  score: Math.floor(entry.score),
                  levelReached: Math.floor(entry.levelReached),
                  maxCombo: Math.floor(entry.maxCombo),
                  movesCount: Math.floor(entry.movesCount),
                  totalLines: Math.floor(entry.totalLines),
                  durationMs: Math.floor(entry.durationMs),
                  moveHash: String(entry.moveHash || '00000000').toUpperCase(),
                  proofToken: String(entry.proofToken || '').toUpperCase(),
                  verified: true,
                  createdAt: Date.now(),
                });
              })
              .then(function () {
                return listEpochScores(norm, epoch).then(function (packed) {
                  return { ok: true, leader: leader, resetEpoch: epoch, entries: packed.entries, kickedMap: packed.kickedMap };
                });
              });
          })
          .catch(function (err) {
            if (err && err.status === 403) {
              return { ok: false, rejected: true, reason: 'Sunucu güvenlik kuralları skoru reddetti.' };
            }
            throw err;
          });
      },

      resetRoom: function (seed, playerName) {
        const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
        const requester = BlockBlast.AntiCheat.sanitizePlayerName(playerName);

        return getRoomMeta(norm)
          .then(function (meta) {
            return listEpochScores(norm, meta.resetEpoch).then(function (packed) {
              const entries = packed.entries;
              const topName = entries.length > 0 ? entries[0].playerName : '';
              const isCreator = meta.leader && meta.leader.toLowerCase() === requester.toLowerCase();
              const isTop = topName && topName.toLowerCase() === requester.toLowerCase();
              const isNew = !meta.exists || (!meta.leader && entries.length === 0);

              if (!isCreator && !isTop && !isNew) {
                const owner = topName || meta.leader || 'Oda Lideri';
                return {
                  ok: false,
                  rejected: true,
                  reason: 'Sadece oda lideri (' + owner + ') odayı sıfırlayabilir.',
                };
              }

              const nextEpoch = (meta.resetEpoch || 1) + 1;
              return fsPatch('/rooms/' + encodeURIComponent(norm), {
                seed: norm,
                leader: requester,
                resetEpoch: nextEpoch,
                resetBy: requester,
                updatedAt: Date.now(),
              }).then(function () {
                return { ok: true, leader: requester, resetEpoch: nextEpoch, entries: [] };
              });
            });
          })
          .catch(function (err) {
            if (err && err.status === 403) {
              return { ok: false, rejected: true, reason: 'Sunucu kuralları sıfırlamaya izin vermedi.' };
            }
            throw err;
          });
      },

      kickPlayer: function (seed, targetName, leaderName) {
        const norm = BlockBlast.AntiCheat.normalizeSeedCode(seed);
        const requester = BlockBlast.AntiCheat.sanitizePlayerName(leaderName);
        const target = BlockBlast.AntiCheat.sanitizePlayerName(targetName);
        const targetKey = safeDocId(target);

        return getRoomMeta(norm)
          .then(function (meta) {
            if (!meta.exists || !meta.leader || meta.leader.toLowerCase() !== requester.toLowerCase()) {
              return { ok: false, rejected: true, reason: 'Sadece oda lideri oyuncu atabilir.' };
            }
            if (target.toLowerCase() === requester.toLowerCase()) {
              return { ok: false, rejected: true, reason: 'Oda lideri kendini atamaz.' };
            }
            const epoch = meta.resetEpoch || 1;
            const kickPath =
              '/rooms/' + encodeURIComponent(norm) + '/epochs/' + epoch + '/kicked/' + encodeURIComponent(targetKey);
            return fsPatch(kickPath, {
              seed: norm,
              playerKey: targetKey,
              playerName: target,
              kickedBy: requester,
              kickedAt: Date.now(),
            }).then(function () {
              return listEpochScores(norm, epoch).then(function (packed) {
                return { ok: true, leader: meta.leader, resetEpoch: epoch, entries: packed.entries, kickedMap: packed.kickedMap };
              });
            });
          })
          .catch(function (err) {
            if (err && err.status === 403) {
              return { ok: false, rejected: true, reason: 'Sunucu kuralları odadan atma işlemine izin vermedi.' };
            }
            throw err;
          });
      },

      fetchGlobalBoard: function (mode) {
        const m = mode === 'adventure' ? 'adventure' : 'classic';
        const col = m === 'adventure' ? '/global_adventure' : '/global_classic';
        return fsGet(col, 'pageSize=60').then(function (res) {
          if (res.notFound || !res.data || !Array.isArray(res.data.documents)) {
            return { entries: [] };
          }
          const valid = [];
          for (let i = 0; i < res.data.documents.length; i++) {
            const item = fromFsDoc(res.data.documents[i]);
            if (!item || !item.playerName) continue;
            item.mode = m;
            const check = BlockBlast.AntiCheat.verifyGlobalSubmission(item);
            if (check.ok) {
              item.verified = true;
              valid.push(item);
            }
          }
          return { entries: sortGlobalEntries(m, valid).slice(0, 30) };
        });
      },

      submitGlobalRun: function (entry) {
        const check = BlockBlast.AntiCheat.verifyGlobalSubmission(entry);
        if (!check.ok) {
          return Promise.resolve({ ok: false, rejected: true, reason: check.reason });
        }
        const m = entry.mode === 'adventure' ? 'adventure' : 'classic';
        const col = m === 'adventure' ? '/global_adventure' : '/global_classic';
        const playerKey = safeDocId(entry.playerName);
        const docPath = col + '/' + encodeURIComponent(playerKey);

        return fsGet(docPath, '')
          .then(function (prevRes) {
            let shouldWrite = true;
            if (!prevRes.notFound) {
              const prev = fromFsDoc(prevRes.data);
              if (prev) {
                if (m === 'adventure') {
                  if (
                    (prev.levelReached || 1) > entry.levelReached ||
                    ((prev.levelReached || 1) === entry.levelReached && (prev.score || 0) >= entry.score)
                  ) {
                    shouldWrite = false;
                  }
                } else if ((prev.score || 0) >= entry.score) {
                  shouldWrite = false;
                }
              }
            }
            if (!shouldWrite) return null;

            const payload = {
              mode: m,
              playerName: entry.playerName,
              score: Math.floor(entry.score),
              maxCombo: Math.floor(entry.maxCombo),
              totalLines: Math.floor(entry.totalLines),
              movesCount: Math.floor(entry.movesCount),
              durationMs: Math.floor(entry.durationMs),
              moveHash: String(entry.moveHash || '00000000').toUpperCase(),
              proofToken: String(entry.proofToken || '').toUpperCase(),
              verified: true,
              updatedAt: Date.now(),
            };
            if (m === 'adventure') {
              payload.levelReached = Math.floor(entry.levelReached);
            }
            return fsPatch(docPath, payload);
          })
          .then(function () {
            return fsGet(col, 'pageSize=60').then(function (res) {
              const valid = [];
              if (!res.notFound && res.data && Array.isArray(res.data.documents)) {
                for (let i = 0; i < res.data.documents.length; i++) {
                  const item = fromFsDoc(res.data.documents[i]);
                  if (!item || !item.playerName) continue;
                  item.mode = m;
                  if (BlockBlast.AntiCheat.verifyGlobalSubmission(item).ok) {
                    item.verified = true;
                    valid.push(item);
                  }
                }
              }
              return { ok: true, entries: sortGlobalEntries(m, valid).slice(0, 30) };
            });
          })
          .catch(function (err) {
            if (err && err.status === 403) {
              return { ok: false, rejected: true, reason: 'Sunucu kuralları global skoru reddetti.' };
            }
            throw err;
          });
      },
    };
  }

  BlockBlast.FIREBASE_CONFIG = FIREBASE_CONFIG;
  BlockBlast.createFirebaseProvider = createFirebaseProvider;
})(window);
