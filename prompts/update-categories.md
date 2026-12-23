建議模型：Sonnet（先 /clear）。請在 run-all 全部步驟完成後執行。

請讀 CLAUDE.md，開分支 feat/question-categories，完成後走完 Git 流程（含 merge、刪分支、確認部署）。根目錄 questions/ 的題目內容不要修改，也不要整份讀出來（省 token）。

1. 更新 CLAUDE.md「題庫」與守則：
   - 題庫改放根目錄 `questions/<general|anime|game|other>/*.txt`，index.json 仍輸出到 `public/questions/index.json`。
   - 檔頭可加 `# 預設: 關`（預設不勾選）。
   - 例外：`questions/` 的名稱、標籤、題目可提及作品與角色名稱；不得放台詞、歌詞、劇情原文、圖片、Logo。程式、介面、README 仍不得提及。
2. 刪除 public/questions/ 底下所有舊的 .txt 與子資料夾（只保留自動產生的 index.json 機制）。
3. build-banks.mjs 改掃描根目錄 questions/（含一層子資料夾）；id 用相對路徑；支援 `# 預設: 關`。
4. 大廳題庫依標籤分類：通用、動漫、遊戲、其他（每個題庫第一個標籤即分類），每組可展開收合與整組勾選；保留標籤篩選與已選題數。
5. 更新測試與 README 的新增題庫說明。
