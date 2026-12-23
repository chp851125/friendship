# 步驟 1：專案初始化與部署（chore/init-project）
1. 在目前資料夾初始化 Vite React TS 專案（strict）。不得覆蓋 CLAUDE.md、prompts/、public/questions/。若專案已存在就只補齊缺的部分；舊的 public/questions.json 若存在則刪除。
2. `vite.config.ts` 的 `base` 設 `'./'`。
3. index.html：`lang="zh-Hant"`、title「友誼的小船 Friendship」、viewport、`robots noindex, nofollow`。public/robots.txt 全部 Disallow。
4. 刪除範本畫面與資產，App 只顯示標題。
5. 加入 Vitest，`npm test` 使用 `vitest run --passWithNoTests`。
6. 建立 `.github/workflows/deploy.yml`：push main 與 workflow_dispatch 觸發；permissions contents read、pages write、id-token write；Node 22 + npm cache；`npm ci`、`npm test`、`npm run build`；upload-pages-artifact（path: dist）→ deploy-pages（environment github-pages）。各 action 先用 `gh api repos/actions/<名稱>/releases/latest --jq .tag_name` 查最新主版本再填。
7. merge 前啟用 Pages：`gh api -X POST repos/{owner}/{repo}/pages -f build_type=workflow`；已存在則改用 PUT。失敗就停下請我到 Settings → Pages → Source 選 GitHub Actions。
8. merge 後用 `gh run watch` 確認部署成功。
