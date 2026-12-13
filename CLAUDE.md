# sensory-lab（五感小實驗室）

國小一～三年級跨科多感官教學小遊戲（數學／國語／生活起步）。計畫與裁決在記憶庫 `project_g13_sensory_series_plan`（personal 層），三家詰問紀錄 `D:\agent\core\debates\2026-12-13-g13-sensory-series\summary.md`。

## 技術棧
- 純靜態 Vanilla ES Modules，**不用 build tool、不裝 npm 套件**；一套響應式畫面，只換版面參數（`app/shell.js` 的 `LAYOUTS`：tablet／board），`?mode=class` 班級模式、`?layout=board` 強制大屏參數
- PWA：**線上優先**（使用者 2026-12-13：以線上為主，不然離線很難更新）。`sw.js` 先抓網路、成功就更新快取，斷網才用快取；新版 skipWaiting＋clients.claim 自動接手。**不要改成 cache-first**
- 共用服務在 `app/`：`input.js`（pointerId 狀態機，關卡只訂閱事件、不直接碰 PointerEvent）、`speech.js`（開始鍵 `unlock()` 解鎖音訊；沒有 zh-TW 語音時 `say()` 回傳 false → 關卡改提示老師朗讀）、`feedback.js`（畫面＋音效為主，震動只當加分：iOS 沒有 vibrate）、`scaffold.js`（示範→引導→獨立）
- 關卡放 `levels/<id>/`（M5 才開始），在 `app/shell.js` 的 `LEVELS` 登記

## 視覺設計
- 照 `docs/design-system.md`（使用者 2026-12-13 選定 A 版：手札貼紙風、墨藍硬陰影）；要偏離先問

## 字型管線（注音粉圓 Bpmf Huninn）
- 文字改了就跑：`python tools/build-font.py <BpmfHuninn-Regular.ttf>`（家用機原檔在 `D:\code\playground\art-island-design\fonts-src\`）→ `fonts/bpmf-huninn.woff2`
- 缺漢字會建置失敗（不默默退回沒注音的字型）；保留 IVS，破音字在字後面接 `\u{E01E1}`（第 2 讀音）等，讀音順序查 bpmfvs `phonetic/phonic_table_Z.txt`
- 破音字以教育部《重編國語辭典修訂本》為準；可用 edtech-portfolio 的 `tools/zy-moe-check.py` 篩
- 排版字寬一律用 1.5em 算（名義 1.35em 會斷行）；**禁用 `<ruby>`**
- 語音念之前要拿掉 IVS（`speech.js` 已處理）

## 底線
- 不收姓名、不上傳、沒有第三方追蹤（不放 edtech-portfolio 的 beacon.js）
- 每關都要能只靠畫面＋四色卡＋身體玩完；震動、語音、音效都只是加分
- **沒實測過的不宣稱支援**：多指、長按、pinch、iPad 手勢衝突、大屏可及高度、同時預載都排在 Phase 0（`spike/`）實測
- 兒童觸控尺寸 68 px／大屏 96 px 是暫定值，Phase 0 量完再定

## 部署
- GitHub Pages：`main` 分支根目錄 → https://u8961310.github.io/sensory-lab/
- 本機看：repo 根目錄 `python -m http.server 8790` → http://127.0.0.1:8790/（Service Worker 要 http(s)，`file://` 不註冊）

## 驗收
- 本機：SW 註冊成功、斷網重新整理還打得開；`spike/input.html` 多指各自追蹤；`tools/build-font.py` 缺字會失敗
