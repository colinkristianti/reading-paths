# Team Preview

The team preview is a standalone, mobile-first walkthrough of the current candidate catalog. It is for internal review and is not a student release.

## Open the preview

Open `../output/One_Character_Many_Sounds_Team_Preview.html` in a modern browser. The file embeds the current catalog, so it does not need a web server or network access.

## Walkthrough

1. Start at the welcome screen and visual guide; take the 20-item sample placement check or skip it.
2. Answer choices auto-advance. The check shows no correctness feedback while answering; items without exact listening audio are excluded from its suggested starting points.
3. Choose one of the seven topic entrances or Explore all characters.
4. Follow the topic route to a level, then follow the character route. The route shows a small group of characters at a time; “Keep exploring” reveals more.
5. Choose a character, review its listed-reading count, then choose any reading.
6. Walk through listening, meaning, speaking, writing, vocabulary, and matching practice.
7. Try another reading or return to the topic list. Reading progress is shared across topics in this browser; a character gets a check after at least one sound lesson.

The preview uses Taiwan Mandarin device speech when available. Device voices, example selection, translations, topic links, and placement question keys still need team review. Drag matching is supported with a tap-to-pair alternative. Review feedback uses text and does not rely on red/green colors. The placement quiz and its questions are team drafts; the result is a practice suggestion, not an assessment claim.

## Content status

The bundled data is exported from the Google Sheet **一字多音平台｜學習內容資料庫**. It includes 190 candidate characters, 412 listed readings, all 230 current word entries (208 aligned to a reading and 22 retained as unmatched pending review), and all current topic suggestions. Content lacking a matched TBCL example remains visible as a draft placeholder. The official dictionary example field is preserved for editorial review and is not automatically treated as learner-ready teaching material.

Topic links are provisional and based on the current character-level summary in the sheet. Reviewers should confirm them against the word, its intended meaning, and the teaching context. A character may appear in multiple topics. “Explore all characters” remains the route for candidates without a topic suggestion.

The character-level order is 1 → 1* → 2 → 2* → 3 → 3* → 4 → 4* → 5 → 6 → 7. The current candidate list includes characters at 4*, so the preview retains that level between 4 and 5.

## Refresh after spreadsheet edits

1. Copy the latest `字與讀音`, `生詞`, and `例句` tabs into `content/sheet/<tab>.json` (`{ tab, header, rows }`, rows exactly as in the Sheet).
2. Run `node apply-sheet.mjs && node build-sentence-annotations.mjs && node tests.mjs` from this folder. `apply-sheet.mjs` stops and lists any row it cannot match.
3. Run `node build-team-preview.mjs` from this folder.
4. Share the generated standalone HTML only with the review team.

The companion sheet tab **平台介面文案** contains the draft English interface strings and reviewer notes. The specification and classification rationale remain in `../topic-path-audit/`.
