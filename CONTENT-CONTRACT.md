# 教材交接格式 v1

你們可以先在共用試算表填寫，下次由我匯入，不需要內容負責人編輯程式。每個單位使用穩定 ID；修改文字時不要重新編 ID，才能保留學習紀錄。

| 資料 | 必填欄位 | 原則 |
|---|---|---|
| 漢字 | character_id、漢字原字形、漢字級別、字表來源列、收錄決策、審核人 | 限 1、1*、2、2*、3、3*；以漢字決定資格 |
| 讀音 | reading_id、character_id、注音、拼音、英文義項、字典版本／字詞號、用途分類、讀音呈現決策 | 每音獨立，不以缺詞刪音；文言／姓氏／又音等先審 |
| 詞 | word_id、reading_id、詞形、整詞拼音／注音、詞級、英文解釋、總詞表來源列 | 限 1–4*；詞級與漢字級別分開 |
| 句 | sentence_id、word_id、原句、目標詞、語料庫名稱、text_id、查詢詞與 query_id／結果序號、來源網址、審核狀態 | 必須實際從 COCT 觀察；保留原文，只另存去除分詞空格的顯示值 |
| 題目 | question_id、character_id、reading_id、題幹、選項、唯一答案、英文解析、來源、審核狀態 | 每字五題；需檢查選項是否有多個合理答案 |

缺詞、缺句、缺題均填「待補」，不要補自造例句，也不要刪除原本符合字級的漢字。國教院基礎詞彙表的教學例句如另行使用，須標成「官方教學例句」，不能標成 COCT 語料原句。

## 例句來源共識（2026-11-13）

平台例句以《臺灣華語文能力基準基礎詞彙表》的例句為優先。若該詞沒有合適的表列例句，再到國教院華語文語料庫（COCT）查找實際用例，並將核可使用的句子補回內容主表，讓平台教材以這份表為單一內容依據。

例句以延伸生詞為對象：單一漢字是本單元的學習目標，不需另配句子；每個符合收錄原則的延伸生詞（兩字以上）才尋找或整理例句。例句須能呈現該詞在句中的實際用法，並連結到相應讀音與詞條。若一個詞含目標字但實際讀音不屬於正在教的讀音，不得用它充當該讀音的例句。

每句都要在表中記錄來源類型（官方教學例句／COCT 語料原句）。COCT 例句須盡可能保留語料庫版本、語料／文本 ID、檢索詞、query ID 或結果序號及來源網址，並保留原文供核對；另設審核狀態。語料候選句須先確認語境、完整性及適合程度，再標為核准或可上線；不得把不完整或不自然的候選句直接當成教材，也不得自行改寫後標示為語料原句。若找不到適合句子，標記「待補」，不自行造句。

審核狀態建議：研究候選 → 待內容審核 → 已核准 → 可上線。網站現有範例皆為 demonstration，不代表已通過你們的教材審查。

同一字可能存在異義分讀、同義異讀、語音／讀音、文言、姓氏專名與語法輕聲。逐音記下處理方式，例如「主線教學／補充說明／先不呈現」，不能只用音數一刀切。漢字的納入決策和讀音的教學呈現決策須分開。

階段總複習與入口測驗請另有題庫；不應正式上線後仍完全重複單字小測驗。現有原型只重用範例題來驗證流程，入口建議僅涵蓋 1／1*／2，並無估計完整 TBCL 能力的效度。

目前程式對應：`CHARACTERS[]` → `readings[]` → `words[]`／`sentences[]`；`QUESTIONS[]` 以 characterId／readingId 關聯。將來教材量增加時可由試算表輸出 JSON，不必重寫畫面與學習紀錄。


手機版音訊欄位：每音 reading:<reading_id>、每詞 word:<reading_id>:<詞形>，不可只以字形當音訊鍵。音訊需有 src、來源／授權、字詞號、對應注音／拼音及聽審狀態。例句可另外提供臺灣華語完整錄音；未提供時以裝置的臺灣華語語音朗讀，無該語音則明確提示。不得為了方便將另一口音標成臺灣口音。

## v3 separate draft banks

`question-bank.mjs` preserves 320 original items, 15 worksheet revisions and 20 starting-check items. These records are team drafts, not a reviewed course inventory. Each retains source URL/row, original wording/key, fingerprint and known flags. Missing keys and the known 多 duó items are unscored; no version borrows keys from another version. Draft activity uses `teamAttempts`, `teamHistory`, and `startingChecks`, never normal `attempts`, `lessons` or `stagePasses`.

Source authored practice sentences are never labelled COCT quotations. Listening tasks require the prompt to start or an explicit unscored written preview. Isolated-sound tasks with no exact recording stay pending. Browser speech is an unvalidated device preview. Optional approved clips use `clean-audio-manifest.json`; the original MOE dictionary narration is excluded at playback.

## TBCL 例句在平台上的呈現（2026-12-03 決定）

- 《臺灣華語文能力基準基礎詞彙表》的官方例句視為可直接上線（使用者決定 (a)），整段顯示；COCT 語料句仍須先核准才顯示。
- 一個詞的例句欄若含多句，依句號／問號／驚嘆號與「;」拆開，各自標示 Sentence 1、Sentence 2…；連續的 A／B 對話合成同一則例句並標示 dialogue。
- 每句附拼音、注音與英文翻譯。來源：`content/sentence-annotations.json`（以中文句子為鍵，欄位 `pinyin`、`en`、`status`），由 `node build-sentence-annotations.mjs` 產生 `dist/sentence-annotations.mjs`，注音由拼音自動轉換。
- 拼音採臺灣讀音、詞內連寫，並標實際念法：「不」「一」依變調規則改調（例如 不是 búshì、一起 yìqǐ）；詞語拼音對齊《華語文詞表》2026 修訂版的實際念法，原調另記在 Sheet「生詞」的「原調（有變調時）」欄。（2026-12-03 決定）拼音與英文為 AI 草稿，狀態 `AI draft · needs review`，平台上註明「drafts under review」，需團隊校對後改為已核對。
- 內容的校稿來源是 Google Sheet「一字多音平台｜學習內容資料庫」的「字與讀音」「生詞」「例句」分頁。Sheet 修改後，把這三個分頁存成 `content/sheet/*.json`，執行 `node apply-sheet.mjs && node build-sentence-annotations.mjs`，就會更新讀音、詞語（拼音、注音、2026 等級、英文）與例句標注；缺少標注的句子仍會顯示中文，但沒有拼音與翻譯。
