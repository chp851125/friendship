# friendship（友誼的小船）專案規則

2～6 人線上文字默契遊戲：同一題各自打字作答，全員送出後揭曉，由房主判定是否一致。純前端，部署於 GitHub Pages。

## 技術
- Vite + React + TypeScript（strict），測試用 Vitest
- 連線：Trystero（WebRTC P2P），只能在 `src/net/` 內 import；遊戲邏輯透過 `src/net/transport.ts` 介面
- 不使用 cookie / localStorage / sessionStorage
- 不使用外部字型、圖片、音效、CDN；只用系統字型、CSS、自己畫的內嵌 SVG

## 原創與授權守則（重要）
- repo 內任何檔案、commit、PR 不得出現任何既有遊戲/節目的名稱、角色、台詞、美術
- 例外：`questions/` 的題庫名稱、標籤、題目可提及作品與角色名稱，但不得放台詞、歌詞、劇情原文、圖片、Logo；程式、介面、README 仍不得提及
- 題目、圖形、介面全部原創，不模仿任何現有產品的版面
- npm 套件只用 MIT/Apache/ISC/BSD 授權

## 房間
- 房主是權威端：出題、收答案、控制流程、判定
- 房號 6 碼，系統用 crypto.getRandomValues 產生，字元集 `ABCDEFGHJKMNPQRSTUVWXYZ23456789`
- 密碼由房主自己輸入（必填 4～16 字元）
- 加入者輸入「房號 + 密碼 + 暱稱」；網址 `#房號` 只預填房號，密碼不可放進網址
- Trystero `joinRoom({ appId: 'friendship-game-v1', password }, roomId)`
- 密碼錯或房間不存在時不會有錯誤事件：15 秒內沒收到房主回應就顯示「連不上，請確認房號、密碼，或房主是否在線」
- 暱稱 1～8 字，重複自動加數字；上限 6 人含房主；滿員、遊戲已開始都要拒絕並顯示原因
- 一般玩家斷線：移出名單，不再等他的答案；房主斷線：全場結束並提示

## 遊戲規則
- 作答一律是玩家自由輸入文字（1～20 字）。**不得提供任何答案選項、建議或自動完成**
- 流程：大廳 → 出題 → 全員送出 → 揭曉 → 房主按「一致 / 不一致」→ 下一輪或統計
- 送出後、揭曉前可修改
- 作答期間房主只廣播「誰已送出」，揭曉時才廣播答案內容
- 模式 A「一致結束」：同一題重複作答直到房主判定一致，統計嘗試次數
- 模式 B「指定題數」：5 / 10 / 15 題，每題一輪，統計一致數與一致率；題目不重複，題庫不足時以題庫數量為上限
- 結束按鈕：僅房主，任何時間可按（需二次確認）；未判定的回合不算一致、不列入一致率；直接進統計頁
- 統計頁：模式、回合數、一致數（模式 A 顯示嘗試次數）、每回合題目/各人答案/結果；房主按「重新開始」全員回大廳

## 題庫
- 一個題庫 = 根目錄 `questions/<general|anime|game|other>/` 下一個 `.txt`（UTF-8），id 為相對路徑
- 格式：`# 名稱: xxx`、`# 標籤: a, b`，可加 `# 預設: 關`（預設不勾選），之後一行一題；其他 `#` 開頭為註解；空行忽略
- `scripts/build-banks.mjs` 掃描 `questions/`（含一層子資料夾）產生 `public/questions/index.json`（列入 .gitignore，由 predev / prebuild 自動執行）
- 大廳依第一個標籤分類：通用、動漫、遊戲、其他
- 新增題庫只要放入 .txt，不得要求改任何程式

## 視覺風格：紙雕手作
- 色票（CSS 變數，`src/styles/theme.css`）：紙 `#F6EFE0`、墨 `#2D2A26`、黃 `#F2B84B`、珊瑚 `#E8836B`、青 `#7DB7A5`、海藍 `#5E93A8`、白紙 `#FFFDF8`
- 卡片與按鈕：2px 墨色框、圓角 4～6px、實色偏移陰影（如 `4px 4px 0` 墨色，不用模糊陰影）；按下時按鈕下沉
- 畫面像一層層剪紙：底部多層鋸齒/波浪剪紙海面（SVG）、自己畫的紙船 SVG，船輕微搖晃
- 揭曉時答案紙片翻牌、略微不規則傾斜；一致時紙屑彩帶（CSS）
- 手機優先（360px 起），觸控目標至少 44px，桌機內容寬度上限約 560px 置中
- 文字對比清楚；動畫尊重 `prefers-reduced-motion`；介面一律繁體中文（台灣）

## Git 流程（全部由 Claude Code 執行）
- main 是線上版本，除了空 repo 的第一個 commit 外，禁止直接 commit
- 每步：從最新 main 開分支（feat/ fix/ chore/）→ commit → `npm run build`（有測試時加 `npm test`）通過 → push → `gh pr create`（含 title、description：做了什麼、如何驗證）→ `gh pr merge --squash --delete-branch` → `git checkout main && git pull`
- 檢查未通過不得 merge
- 禁止 force push

## 省 token 守則
- 一次只做當前步驟
- 只改需要改的部分，不重貼整份檔案
- 指令輸出過長時只看結尾或錯誤
- 不寫長篇說明與多餘註解，不加未要求的功能

## 進度清單（完成後在同一個分支打勾再 commit）
- [x] 1 專案初始化與部署
- [x] 2 題庫解析
- [x] 3 連線、主題樣式、大廳
- [x] 4 遊戲流程、模式、題庫篩選
- [x] 5 結束、統計、重新開始
- [x] 6 斷線處理、畫面打磨、README
