# 步驟 2：題庫解析（feat/question-banks）
1. `scripts/build-banks.mjs`：掃描 public/questions/*.txt，依 CLAUDE.md 格式解析，輸出 index.json：`{ banks: [{ id(檔名), name, tags[], questions[] }] }`。
2. 容錯：移除 BOM；冒號、逗號接受全形與半形（含「、」）；缺名稱用檔名；缺標籤給空陣列；同題庫重複題目去除；沒有題目的檔案略過並警告；完全沒有題庫則失敗。
3. package.json 加 predev、prebuild；.gitignore 加 index.json。
4. `src/game/banks.ts`：載入（用 import.meta.env.BASE_URL）、型別、依標籤篩選、合併所選題庫並去重。
5. 解析與篩選寫少量 Vitest 測試。
