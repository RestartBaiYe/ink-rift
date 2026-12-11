# Ink Rift · 墨隙：活字改命

> **A Daily Hanzi Alchemy Puzzle & Dual-World Song-Dynasty Noir Mystery**  
> Built for **Meltdown Hacks — "Make It Daily"** · Pure static React + TypeScript + Web Audio · Zero external runtime APIs · Bilingual (**English / 中文**)

---

## What is Ink Rift?

Chinese characters (Hanzi) are living visual puzzles assembled from meaningful roots:

- **Split** a cracked glyph to free hidden elements: `灭 (Quench)` → `一 (Bar)` + `火 (Fire)`
- **Merge** two living woodblock tiles to forge a new concept: `日 (Sun)` + `月 (Moon)` → `明 (Bright)`, `木 (Tree)` + `木 (Tree)` → `林 (Woods)` → `林 + 火 (Fire)` → `焚 (Burn)`
- **Flip Worlds** (`Space` or the Yin-Yang Seal) with zero cooldown between the **Ink World (墨界 · Truth)** and the **Zhu World (朱界 · Vermilion Decree)**

No prior knowledge of Chinese is needed: in **English mode**, every single radical and forged character carries a clear English meaning gloss, turning ancient ideographic etymology into an intuitive, universal **"aha!"** daily puzzle.

---

## Game Modes

### 1. Daily Rift (`每日一隙`) — *"Make It Daily"*
- **Deterministic Daily Seed**: Every calendar day (`YYYY-MM-DD`, synced to local midnight) generates the exact same **3-Trial Hanzi Alchemy Scroll** for all players worldwide:
  - **Trial I · Fracture**: Break a cracked glyph and forge the first target (Par 2)
  - **Trial II · Resonance**: Two-step synthesis chain with decoy radicals (Par 2–3)
  - **Trial III · Grand Seal**: Deep multi-split or 3-tier character alchemy (Par 3–5)
- **Dual-World Deduction**: Read the poetic meaning riddle in the **Ink World**, or press `Space` to wash into the **Zhu World** woodcut blueprint for structural clues.
- **Retention & Shareability**:
  - Tracks **Solved Days**, **Current Streak**, **Best Streak**, and **Gold Par Days** locally
  - Live countdown to next midnight reset
  - **One-click Spoiler-Free Share Card** (Wordle-style medal & par summary)
  - **Archive & Endless Practice Mode** so players and judges can replay past dates or test unlimited runs immediately
- **Unified Progression**: Every valid character forged in Daily Rift also unlocks inside the 51-formula **Type Workshop Lexicon**.

### 2. Five-Act Noir Campaign (`五幕案卷`)
- Five interconnected Song-dynasty midnight mysteries featuring 11 localized 720p cinematic plates, dual-world woodcut overlays, procedural Web Audio soundscapes, an optional hidden river easter egg in Act IV, **two endings** (*Daybreak · 旦* / *Sealed Scroll · 灭*), auto-saved progress, and a procedurally rendered **2048 × 3072 2K PNG Case Seal Plate**.

### 3. Type Workshop (`活字工坊`)
- Freeform sandbox with **16 core radicals** and **51 discoverable Hanzi formulas**, supporting chained multi-step synthesis (`日 + 日 = 昌`, then `日 + 昌 = 晶`) and a persistent Lexicon drawer.

---

## Controls & Shortcuts

| Action | Mouse / Touch | Keyboard |
|---|---|---|
| Split cracked glyph | Tap or pull down | Focus + `Enter` / `Space` |
| Merge two tiles | Tap two in sequence, or drag onto another | Focus + `Enter` |
| Place onto scene hotspot (Story) | Select tile then tap hotspot, or drag directly | — |
| Flip Ink ⇄ Zhu worlds | Click Top-Left Yin-Yang Seal | `Space` |
| Undo last stroke | Click Undo (`撤`) | `Z` |
| Progressive Hint | Click Hint (`窥`) | `H` |
| Close drawer / modal | Click outside or Close (`合`) | `Esc` |

---

## Quick Start

```bash
npm install
npm test        # Runs Story Engine + Daily Rift 365-day solvability & glossary tests
npm run dev     # Local dev server
npm run build   # TypeScript check + production static bundle (dist/)
npm run preview # Preview production build locally
```

### Architecture

- `src/core/dailyEngine.ts` — Pure, deterministic date-seeded Daily Rift generator, 36 curated multi-tier blueprints, context-aware hint solver, streak engine, and spoiler-free share formatter.
- `src/core/gameEngine.ts` — Pure, deterministic 5-act state machine with undo history and validated `localStorage` persistence.
- `src/data/words.ts` & `src/data/acts.ts` — 16 radicals, 51 reversible etymology formulas, and 5-act puzzle definitions.
- `src/i18n/` — Full bilingual localization (`en` / `zh`) and complete English etymology glossary (`GLYPH_GLOSS`) covering 100% of playable characters.
- `src/audio/soundEngine.ts` — Zero-sample procedural Web Audio synthesizer with pentatonic ambience, ink/zhu crossfading, and bfcache-safe lifecycle management.
- `src/ui/` — Interactive split-curtain cover, Daily Rift board & archive drawer, cinematic dual-world stage, chained Workshop, How-to-Play guide, and 2K procedural Canvas seal exporter.

---

## 中文简介

《**墨隙：活字改命**》是一款以**汉字拆解、活字合字与朱墨双界翻转**为核心机制的纯静态解谜作品，包含三大模式：

1. **每日一隙（Daily Rift）**：按日期确定性生成全球统一的每日三试拆合谜题；支持按 `Space` 翻转「墨界意象谜面 / 朱界结构拓片」，内置步数评级、连胜统计、午夜倒计时、无剧透战绩分享、往期归档与无限随机演武。
2. **五幕案卷**：南宋寒江子夜悬疑五幕，11 条本地化电影底片 + 木刻朱界覆层 + 程序化东方声景 + 第四幕隐秘彩蛋 + 双结局与 2048×3072 结案印谱导出。
3. **活字工坊**：16 枚字根层层合成 51 条字理配方，图鉴与每日一隙互通。
