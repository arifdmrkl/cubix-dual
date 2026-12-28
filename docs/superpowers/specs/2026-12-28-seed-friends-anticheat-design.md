# Seeded Friends Mode, Leaderboard & Anti-Cheat Design

**Date:** 2026-12-28  
**Scope:** Balance tuning (`diag3` / `1x1` rarity + combo opportunity boost) + Deterministic Seeded Adventure ("Arkadaşlar" mode) + Hybrid Wi-Fi / Share-Code Leaderboard + Anti-Cheat + Firebase/Supabase-ready provider abstraction.

## 1. Gameplay Balance & Big Combo Tuning
- Lower weights in `www/js/shapes.js`:
  - `dot` (`1x1`): `2` → `0.4`
  - `diag3_a`, `diag3_b`: `1.2` → `0.22`
- Enhance `GameEngine.dealTray()` in `www/js/engine.js`:
  - Evaluate each candidate shape's best clear potential (`cleared` lines) on `simBoard`.
  - Boost selection weight of shapes that clear `2+` lines (`4.5x`) and `1` line (`2.4x`, or `3.2x` during an active combo streak), giving players frequent skill-rewarding big-combo setups while keeping fairness.

## 2. Deterministic Seeded Adventure ("Arkadaşlar" Mode)
- Players enter or generate a short room seed code (e.g. `BLAST-7K4Q`, normalized uppercase alphanumeric).
- Seed string hashes via FNV-1a (`hashSeed`) into a deterministic `mulberry32` PRNG:
  - **Same levels:** `buildSeededLevel(seedStr, levelNum)` produces the exact same 8×8 pre-filled board, gem positions, colors, and goals for everyone using that code.
  - **Same piece order:** `GameEngine` uses a deterministic per-run PRNG stream (`this.rng`) when in `mode === 'seeded'` so everyone gets the **exact same piece deals** on the same board states.
- Run progresses continuously from **Bölüm 1 → Bölüm 2 → Bölüm 3 ...** accumulating `totalScore`, `levelsCleared`, `maxCombo`, and `durationMs` until Game Over (or voluntary submit on menu).

## 3. Anti-Cheat System (`www/js/anticheat.js` + server validation in `iphone-oyna.ps1`)
- **Move Ledger & Run Proof:** Every placement appends `{ lvl, slot, r, c, pts, lines, dtMs }` and rolls a deterministic FNV-1a chain digest (`moveHash`).
- **Sealed Save State:** In-progress seeded runs saved to `localStorage` include an integrity seal; editing score/level in DevTools invalidates the saved run cleanly.
- **Submission Integrity Proof:** Each leaderboard submission carries `{ seed, playerName, score, levelReached, maxCombo, movesCount, totalLines, durationMs, moveHash, proofToken }`.
- **Multi-Layer Verification (runs BOTH in `iphone-oyna.ps1` server AND client share-code import):**
  1. Recomputes and checks `proofToken` signature (blocks casual forged JSON / edited share codes).
  2. Mathematical upper-bound validation on `score` relative to `movesCount`, `totalLines`, and `maxCombo` (blocks arbitrary score injection).
  3. Human timing check (`durationMs >= movesCount * 160` ms when `movesCount >= 4`) to flag automated speed-bots.
  4. Consistency checks (`maxCombo <= totalLines`, `levelReached <= Math.max(1, Math.floor(movesCount / 2) + 1)`).
  5. Future-ready for Firebase/Supabase Edge Function full move-log replay verification.

## 4. Hybrid Leaderboard Architecture (`www/js/leaderboard.js`)
- Clean provider abstraction (`LeaderboardService`) with pluggable `provider`:
  - **Local Wi-Fi Live Provider (`LocalHttpProvider`):** Talks to `GET /api/leaderboard?seed=...` and `POST /api/leaderboard` hosted on `iphone-oyna.ps1` (persisted to `leaderboard-data.json` on the host PC, verified server-side!).
  - **Device Cache + Share Code (`BB1-...`):** Works offline or across different cities — generate a signed share code, send via WhatsApp, friend pastes to import (verified by anti-cheat before accepting!).
  - **Cloud Provider Slot (`CloudProvider` stub):** Drop-in adapter interface (`fetchBoard`, `submitRun`) ready for Supabase/Firebase at App Store launch with zero UI changes.
