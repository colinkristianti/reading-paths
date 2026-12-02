# 手機版 v2 發布後確認 · 2026-11-05

GitHub Actions 主分支 run 41948473019：prepare 與 deploy 全部成功。部署 URL：https://colinkristianti.github.io/reading-paths/ 。

Chrome 公開頁面實際確認新版首頁「A little learning. One clear next step.」、Learn／Review／Progress 導覽；進入好字 1/10 字音卡，播放按鈕顯示啟動，之後停止並返回首頁。未新增測驗作答。這是公開頁面與播放控制的基本確認，尚非手機實機／全流程或人工聽音審定。

建置音訊：十個 MP3／十四個播放項目可用，二十個複詞網址 404 採臺灣裝置語音備援。下載的建置 ZIP 與每個 MP3 均已依 SHA-256 及長度核對，並同步本機。

---

# 手機版 v2 驗證紀錄 · 2026-11-05

v3 已於 2026-11-05 部署至 GitHub Pages；main commit 82bf3800e9b3bedf09491fd95eeb15d226f20eac，Actions run 41988042209 成功。完整狀態見 RELEASE-STATUS.md。

本機 `node tests.mjs` 通過：既有五題、階段、錯題、備份測試，加上逐字音／逐詞／逐句卡片順序、續學索引、探索與解鎖、舊版學習紀錄相容、統計分母與重考、嚴格臺灣語音選擇、錄音優先、不猜孤立破音字、播放取消競態。app、engine、audio、音檔準備與預覽建置腳本的語法檢查通過。

Chrome 獨立無痕視窗的本機單檔預覽實際觀察：可選起點進入好，顯示單張字音卡、逐詞卡、待補例句卡、第二讀音與詞、最後 COCT「女人好奇的問。」；可到單字完成頁與五題檢核入口。大字級、拼音與注音並列、減少動態控制有反映選取狀態；重新載入仍可看到續學入口及雙標音。

裝置模擬曾觀察到 400 × 414 的窄版畫面及固定下一步按鈕。375 × 812 數值雖已輸入，但擷取與 UI 狀態不同步，不能視為該尺寸完整視覺驗證。原生瀏覽器操作多次發生 native pipe closed、noWindowsAvailable、ScreenCaptureKit 與 elementHasNoFrame 錯誤，因此本次尚未完成五題作答到成績頁、錯題回訪、音檔實際播放、375 × 812 或手機實機的全流程驗證。這些項目不可沿用 v1 操作結果當作 v2 已驗證。

發布檢查：GitHub API 寫入回傳 403；一般 Chrome 新開的 GitHub 頁面空白。新分支與新版 Actions 尚未成功執行；公開站仍為 v1。音檔只有兩個看錄音已取得，其他建置下載與聽校待辦。

---

# 第一版驗證紀錄 · 2026-11-04

公開網站：https://colinkristianti.github.io/reading-paths/

Repository：https://github.com/colinkristianti/reading-paths

本機 `node tests.mjs` 通過：五題題組、漢字和詞級分離、看保留缺詞的另一音、錯題紀錄與回顧排程、4/5與80%通關、保留最佳成績、逐級解鎖、序列化備份與建議起點。

Chrome 公開網站實際操作通過（學習流程使用獨立無痕視窗，未混入一般瀏覽器的學習紀錄）：

- 桌面與窄版排版；大字級、注音、拼音並列及隱藏標音預覽。
- 六題入口檢核：5/6產生樣本階段2建議，可手動改成1；非官方能力結果告知可見。
- 好的不同讀音、對應詞彙、COCT 原句及來源；缺例句的讀音顯示待補。
- 單字檢核4/5通過，答錯的好像／hǎo進入Review；重新練習可記錄正確作答。
- 階段1檢核5/5通過後開啟1*，2仍鎖定。
- 自由探索可進入尚未解鎖的2級「行」，原進度保留。
- Profile重新載入後仍顯示1字檢核、1階段通過、11筆練習作答。

GitHub Actions 已完成實際部署及檢查；第一次在Pages尚未啟用前失敗，設定GitHub Actions為來源後的新部署成功。瀏覽器已實際載入公開頁面。

尚未驗證／尚未完成：手機實機、跨瀏覽器與完整輔助科技測試、備份檔案在瀏覽器內的完整匯入匯出往返（資料序列化已測）、正式分級效度、長期學習成效、完整題庫與句庫、音訊、雲端帳號與跨裝置同步。

本機無法開啟localhost server（執行環境不允許監聽port），因此畫面與流程驗證直接使用GitHub Pages。顯示與字級測試後已將一般瀏覽器偏好恢復為中／拼音；獨立測試視窗已關閉。

## v3 verification — 2026-11-05

Passed source/domain/audio/controller checks: 355 unique imported items (320 + 15 + 20); 64 complete 5-item original groups; original answer preservation; matching; key masking before response; 7 known invalid/missing keys unscored; listening gates; dictionary narration excluded; exact Taiwan locale; no guessed isolated character; cancellation; old records restored with new empty arrays; draft results excluded from normal metrics and unlocks; first-time Profile → 20 starting items → manually chosen stage → Retake entry → mixed 5-item draft set → separate history. Standalone preview modules load in a stub DOM.

Browser observation: Chrome opened the first v3 preview with four menus. Subsequent navigation remained on old content, reload became blank, and native automation timed out. The final single-script preview build was not visually verified. Phone dimensions, large text layout, actual device voices and human pronunciation checks remain pending. No v3 deployment was made.
