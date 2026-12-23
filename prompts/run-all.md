請讀 CLAUDE.md，然後依序執行 prompts/step1.md 到 prompts/step6.md，全部自動完成，中途不用等我確認。

開始前檢查（任一失敗就停下告訴我）：
1. `node -v` 需 20.19 以上或 22.12 以上；`gh auth status` 已登入。
2. 若資料夾不是 git repo，執行 `git init -b main`。
3. 若沒有任何 commit：commit 現有的 CLAUDE.md、prompts/、public/questions/ 到 main。
4. 若沒有 origin：`gh repo create friendship --public --source . --push`；若我的帳號已有 friendship repo，改用 `git remote add origin` 接上後 push。遠端若有本地沒有的 commit，先停下問我。
5. 確保 main 已 push。
6. 看 CLAUDE.md 進度清單，已打勾的步驟跳過（用於中斷後接續）。

規則：
- 每一步都走完 CLAUDE.md 的 Git 流程（含 merge 與刪分支）才做下一步。
- 同一個錯誤修 2 次仍失敗、或需要我在網頁上操作時，停下說明。
- 每步完成只回報一行。

全部完成後：用 `gh run watch` 確認最後一次部署成功，回報網站網址與一份「我要手動測試的項目」清單。
