# Release status — checked 2026-11-30

Current public preview: https://colinkristianti.github.io/reading-paths/
Repository: https://github.com/colinkristianti/reading-paths

## Current release

- Latest main commit: `14818a1fc3f47f5dd7f77fbeb94fde3e00bc0e2a` — “Generalize guided paths for each character”.
- GitHub Pages Actions run `43440412531` completed successfully.
- The user’s GitHub CLI is logged in as `colinkristianti`; Git uses that credential for pushes. The ChatGPT GitHub connector itself returned 403 for writes, so use authenticated local Git CLI for authorized repo changes.

## Included in this deployment

- Learner-facing instructions are generated from the current character and its readings rather than hardcoded for 好.
- The guided sequence is generalized across all five sample characters (好、看、樂、長、行), with reading, meaning, speaking, writing, word preview, listening identification where available, and selected vocabulary practice.
- Mixed practice is dynamically built from words belonging to the character’s readings, when at least two readings have suitable multi-character words.
- The sample paths are capped at 20 steps. Vocabulary practice uses up to two multi-character words per reading; the word preview can show additional available items.
- Sentence cards appear only when the sentence is marked approved. The “sentence pending review” placeholder is no longer part of the generated student path. 樂 currently has no approved sentence step; add one after content review and update the source data.
- Learner resume index is reset to the first step once when the guided-journey version migrates; completed progress remains.
- CI learning checks and GitHub Pages deploy passed for the current build.

## Still open

- The final character sequence and content table still need team content review; current path order is based on the embedded TBCL character list / frequency data.
- Confirm COCT/TBCL example sentences in the shared source sheet before approving them for learners.
- Natural Taiwan Mandarin audio model is undecided. OpenAI TTS has not been integrated and no new AI audio has been generated.
- Mobile visual QA and human pronunciation review remain outstanding.

## Topic-path update — published 2026-12-03

- Pushed to `main` and deployed to GitHub Pages on 2026-12-03. Team content review and phone QA are still pending.
- Current preview source is `dist/`; the local preview server was started at `http://127.0.0.1:8000` for the user's browser. Keep the server running while reviewing, then stop it with Control-C in its terminal session.
- Learning now follows topic → TBCL stage → character → learner-selected reading. Reading completion is tracked separately for each character sound and shared across topics.
- The complete 190-character / 412-reading candidate catalog is connected. Topic mapping is still a draft; 137 characters currently have no assigned topic and remain available through Explore all characters. See [TOPIC-MAPPING-NOTES.md](TOPIC-MAPPING-NOTES.md).
- The instruction page uses a short visual flow. Starting-check responses remain neutral and advance automatically.
- Syntax checks passed for the modified JavaScript modules. Phone/browser visual QA and team editorial review are still needed before any student release.

## Content follows TBCL 2026 + review Sheet — published 2026-12-03

- Merged to `main` as commit `48bdd13`. Actions run `47052900815` passed and deployed. The live files were checked against `dist/`.
- The review Sheet 「一字多音平台｜學習內容資料庫」 has been restructured. Tabs: 總覽, 字與讀音, 生詞, 例句, 分級測驗, 平台介面文案, 主題參考架構. The old tabs were removed after checking that they held no team notes.
- Platform content now comes from the Sheet tabs. Copy them into `content/sheet/*.json` and run `node apply-sheet.mjs && node build-sentence-annotations.mjs`.
- Word pinyin, zhuyin and levels follow the TBCL 華語文詞表 2026 revision (CC BY 4.0). The platform shows the actual pronunciation, including 不/一 sandhi. The original tone is kept in the Sheet.
- 102 reading pinyin got their missing first-tone marks.
- 38 example lines now carry sandhi.
- 8 previously unmatched words are now shown under 不 bù and 車 chē (不必, 不用, 不但, 不見了, 不客氣, 不過, 不錯, 停車場). Their 11 example lines are AI drafts awaiting review.
- Nothing was removed: 190 characters, 412 readings, all earlier words and example lines. Reading IDs are unchanged, so saved progress carries over.
- `tests.mjs`, `ui-flow-tests.mjs` and a full lesson walk-through all pass: 62 lessons, 779 steps.
- Still open:
  - Team proofreading in the Sheet.
  - Proper English meanings for readings.
  - 13 erhua or neutral-tone words marked 待確認.
  - Phone QA.
