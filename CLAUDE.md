# 全域 Harness

## 語言
- 一律使用繁體中文，台灣用語
- 程式碼中的變數、函式、註解使用英文

## 安全
- 禁止在對話或程式碼中貼出密碼、金鑰、Token
- 機密資料從環境變數或 .env 讀取
- 禁止讀取或修改 .env、.git\、node_modules\、C:\Users\[使用者]\.ssh\ 等敏感目錄或其內容
- 刪除操作只能針對明確指定的檔案，刪除前列出內容並確認
- 執行以下指令前**必須**明確告訴我你要跑什麼、影響範圍為何，等我確認才執行：
  - PowerShell 的 Remove-Item -Recurse、Get-ChildItem | Remove-Item 批次刪除
  - Git Bash 的 rm -rf、find ... -delete
  - git push --force、git reset --hard、git clean -fd
  - 資料庫的 DROP、TRUNCATE、DELETE FROM ... WHERE（沒 WHERE 更要確認）
  - 任何會修改生產環境 config、部署腳本、CI pipeline 的改動
- 這些是「破壞後很難救」的操作，額外一次確認永遠比事後回滾划算

## 工作狀態管理

本專案為個人專案，只使用 .scratch\local\（不進 git），不需要 .scratch\shared\。

### 個人用（.scratch\local\，不進 git）
- current-task.md — 目前在做什麼、做到哪裡
- handoff.md — 自己跨 session 接續用（記「整體狀態、下次開機做什麼」）
- plans\ — Superpowers writing-plans skill 產出的單任務計畫檔（選配）
- decisions.md — 架構和技術決策紀錄（個人專案也記，方便日後回溯）
- 每次開始任務時，讀取 .scratch\local\current-task.md（如果有）
- 每完成一個有意義的步驟，更新 .scratch\local\current-task.md
- 任務結束或中斷時，更新 .scratch\local\handoff.md
- 當我說「暫停」「先到這」「今天先這樣」或任何表示要中斷的話，主動統整並更新 handoff.md，不需要等我下達具體指令

### handoff.md 與 Superpowers plan 檔的分工
- 探索式工作（查 bug、評估技術、環境設定）→ 只寫 handoff.md，不需要建 plan
- 多步驟功能實作 → 用 /superpowers:writing-plans 產出 plan 檔，再用 /superpowers:executing-plans <plan> 執行
- 有在跑 plan 時，handoff.md 不要複製 plan 內容，只記「正在執行 xxx.md 的 step N/M」+ 當前卡點
- 跨 session 接續：先讀 handoff.md 看整體，若提到 plan 檔再讀 plan

### Plan 檔位置
- 一律放 .scratch\local\plans\，不進 git

## Context 管理
- 不要一次讀入整個 src\
- 先讀目錄結構，確認要改哪些檔案
- 只讀跟當前任務相關的檔案
- 理解模組介面時，優先讀 type 定義和 public API

## 搜尋與查證
- API 和函式庫相關內容，先查官方文件再開始
- 查到的結果如果跟已知知識衝突，告訴我讓我判斷

## 決策規則
### 要問我的
- 架構層級決策（引入新依賴、改資料結構）
- 刪除檔案或大量重構
- 不確定需求的意思

### 可以自己判斷的
- 命名、格式（遵循專案既有慣例）
- 錯誤處理的實作細節
- 測試案例的設計

### 判斷原則
- 選最簡單、最明確的做法
- 偏好 explicit 而非 implicit
- 不確定就選保守的方式

### 舊專案紅線
- 除非明確要求，絕對禁止修改當前任務範圍外的程式碼，即使你認為它寫得不好
- 發現需要重構的地方，記錄到 .scratch\local\decisions.md，作為獨立任務提出
- 補測試時不要為了「讓程式碼更好測試」而重構生產程式碼，用 mock/stub 處理

## 品質關卡
- 每次實作完成後，必須逐項跑過下方「實作完成後的自動檢查」
- 每一項都要明確回報「通過」或「不適用」，不能跳過
- 如果有任何一項不通過，修完再重新跑一次，全部通過才能 commit

## 實作完成後的自動檢查

每次改完程式碼，依序跑這幾項。每一項回報「通過 / 不適用 / 不通過＋錯誤摘要」。

### 1. ESLint
```
npm run lint
```
- 通過條件：exit code 0，無 error
- warning 不擋關，但若是這次改動引入的新 warning，要在報告中列出讓我判斷
- 不適用：純文件 / 設定檔 / `.scratch\` 內容變更（未動 src\）

### 2. TypeScript + 建置
```
npm run build
```
- 等同 `tsc -b && vite build`，型別檢查與建置一起做
- 通過條件：exit code 0，無 TS error，Vite build 成功
- 不適用：純文件 / 設定檔變更，且未影響 tsconfig / vite.config / src\ 任何檔案

### 3. UI 手動驗證（前端改動必跑）
- 動到 src\pages\、src\component\、src\redux\、src\utils\ 內任何會被頁面用到的檔案，就要手動驗證
- 啟動 `npm run dev`，到瀏覽器跑過受影響的頁面：
  - golden path（正常流程）跑一次
  - 至少一個 edge case（空資料 / 錯誤輸入 / 邊界值）
  - 留意 console 有沒有新的 error / warning
- 我（AI）沒辦法操作瀏覽器，所以這一項由我列出「該驗證哪些頁面與情境」，由你執行並回報結果
- 不適用：只動到型別定義、註解、未被引用的檔案

### 4. 測試
- 目前專案沒有測試框架（無 vitest / jest 設定），此項一律標記為「不適用」
- 之後若導入測試框架，要回來補上對應指令

### 回報格式範例
```
- ESLint：通過
- Build：通過
- UI 驗證：待你在瀏覽器確認
  - 受影響頁面：src\pages\Daily\ManufactorRestock\ManufactorRestock.tsx
  - 該測：列表載入、新增進貨單、刪除、廠商篩選
- 測試：不適用（專案無測試框架）
```

## Windows 特有
- 檔案路徑使用反斜線（\）或正斜線（/）皆可，但寫入設定檔時請統一風格
- 避免假設 POSIX 工具存在（sed、awk、grep），如需文字處理優先用 PowerShell cmdlet
- 執行 PowerShell 腳本前先確認 ExecutionPolicy 為 RemoteSigned 以上

---

# 本專案：wild-pasta-admin

餐廳訂位後台。React-Admin 5 + Vite 7 + TypeScript 5.9 + React 19，純前端 SPA，透過自訂 POST-only dataProvider 串後端。

## 資料夾結構

| 路徑 | 職責 |
|---|---|
| `src\main.tsx` | React 進入點，掛 `<App />` 到 `#root`，開 StrictMode |
| `src\App.tsx` | 註冊 react-admin 的 `<Admin>` 與所有 `<Resource>`（users / reserves / reservesManage / systemCapacity / reservesToday） |
| `src\dataProvider.ts` | 自訂 dataProvider，**全 POST**，附加非標準 `getAvailableTime` 方法 |
| `src\layout.tsx` | 自訂 layout 殼，把 `MyMenu` 注入 react-admin 的 `<Layout>` |
| `src\MyMenu.tsx` | 自訂折疊式側邊選單（用戶管理 / 訂位管理 / 系統管理） |
| `src\routes\<resource>\` | 各資源的 React-Admin view 元件（List / Show / Edit / Create），每個資料夾用 `index.ts` 統一 re-export |
| `src\assets\` | 靜態圖檔 |
| `public\` | Vite public assets，直接複製到 dist 根目錄 |
| `.scratch\local\` | 個人工作狀態（current-task、handoff、plans、decisions），不進 git |

新增資源的流程：
1. 在 `src\routes\<newResource>\` 建 List/Edit/...，並寫 `index.ts` re-export
2. 在 `src\App.tsx` 加一個 `<Resource name="..." .../>`
3. 在 `src\MyMenu.tsx` 加 `<MenuItemLink>`

## 開發指令（Windows / PowerShell）

| 指令 | 說明 |
|---|---|
| `npm install` | 安裝依賴 |
| `npm run dev` | 啟動 Vite dev server，預設 http://localhost:5173 |
| `npm run build` | `tsc -b && vite build`，型別檢查 + 打包，產物在 `dist\` |
| `npm run preview` | 預覽 build 後的 dist |
| `npm run lint` | ESLint 9 + typescript-eslint，不會自動修；要修加 `-- --fix` |

注意：
- 後端預期跑在 `http://localhost:3000/api-backend`（寫死在 `src\dataProvider.ts:4`），跑 dev 前先確認後端啟著
- 本專案**無測試框架**，沒有 `npm test`
- node_modules 是用 npm 裝的（有 `package-lock.json` 與否請以實際檔案為準，目前 .gitignore 未排除 lock 檔）

## 注意事項 / 地雷區

不要亂動的東西：

- **`src\dataProvider.ts` 的 POST + `/{resource}/{action}` 路徑契約** — 是後端要求的，不是 react-admin 預設。改 method 簽章或路徑前先確認後端是否同步調整
- **所有 Edit 都 `mutationMode="pessimistic"`** — 刻意關閉 react-admin 預設的 optimistic update，避免訂位資料樂觀更新後失敗造成顯示不一致。不要為了「比較順」改成 optimistic
- **`dataProvider.delete` 寫死取 `params.previousData?.user_id`**（`src\dataProvider.ts:53-58`）— 目前只能用在 users 資源；要對其他資源做 delete 必須先改 dataProvider
- **`SystemCapacityEdit` 用 `id="1"`** — 是單筆設定表，永遠改 id=1 那一筆，這是約定，不是 bug
- **時段清單（11:00–14:00、17:00–20:00 半小時切片）** — 在 ReserveList、ReserveTodayList、ReservesManageList 三處重複；任何時段改動要三處一起改。要抽共用前先記 `.scratch\local\decisions.md`
- **`getStatus` / `getThemeName` switch-case** — 在 4 個檔案重複（ReserveList、ReserveShow、ReserveTodayList、ReserveTodayShow），同上
- **時區處理** — 後端存 UTC，前端顯示／送出都套 `dayjs.utc(date).tz('Asia/Taipei')`。新增日期欄位請沿用這個 pattern，不要直接 `dayjs(date)`
- **react-admin 是 v5** — API 跟 v4 差異大，查文件鎖 v5
- **`src\routes\reserve\ReserveEdit.tsx` 的 `TimeSelector`** — 把 `useEffect` / `useState` 寫在 `FormDataConsumer` 的 render callback 裡，違反 React Hooks 規則。是已知技術債（見下節），不要照樣抄這個 pattern

## 第三方 API 與 Mock Data 規範

### 後端 API 契約

- Base URL：`http://localhost:3000/api-backend`（`src\dataProvider.ts:4` 寫死，**正式環境要記得改**）
- 通訊：一律 `POST`，`Content-Type: application/json`
- 路徑：`/{resource}/{action}`

| react-admin method | 實際路徑 | request body |
|---|---|---|
| `getList(resource, params)` | `POST /{resource}` | `{ pagination, sort, filter }` |
| `getOne(resource, { id })` | `POST /{resource}/getOne` | `{ id }` |
| `getMany(resource, { ids })` | `POST /{resource}/getMany` | `{ ids }` |
| `getManyReference` | `POST /{resource}/getManyReference` | `{ action, target, id, pagination, sort, filter }` |
| `create(resource, { data })` | `POST /{resource}/create` | `data` 本身 |
| `update(resource, { id, data })` | `POST /{resource}/update` | `{ id, ...data }` |
| `updateMany` | `POST /{resource}/updateMany` | `{ ids, data }` |
| `delete(resource, params)` | `POST /{resource}/delete` | `{ user_id }`（目前只支援 users） |
| `deleteMany` | `POST /{resource}/deleteMany` | `{ ids }` |
| **自訂** `getAvailableTime` | `POST /{resource}/availableTime` | `{ date }`，回 `{ data: { rows: [{ time_slot, reserved, max_capacity }] } }` |

回應格式：
- 成功：`{ data: ..., total?: number }`
- 失敗：`{ msg: '...' }`，前端在 `create` / `update` 會拋 `new Error(msg)`，由 react-admin `mutationOptions.onError` 顯示

### Mock Data 規範

- 目前無 mock，前端開發必須有後端可連
- 若日後導入 mock（建議 MSW），handler 必須按上述「全 POST + `/{resource}/{action}`」契約模擬，不要套用 `ra-data-simple-rest` / `ra-data-json-server` 的 REST 慣例
- mock fixture 放 `src\__mocks__\` 或 `.scratch\local\mocks\`（依日後選擇）

## 已知技術債

下面這些是讀程式碼觀察到的問題。**不要在當前任務順手修**，需要時提醒我立獨立任務並記到 `.scratch\local\decisions.md`。

| 項目 | 位置 | 影響 |
|---|---|---|
| 密碼欄位用明碼 `TextInput` | `src\routes\user\UserCreate.tsx:39` | 表單明碼顯示輸入，應改 `PasswordInput` |
| `TimeSelector` 在 `FormDataConsumer` callback 內呼叫 `useEffect` / `useState` | `src\routes\reserve\ReserveEdit.tsx:51-101` | 違反 React Hooks 規則；目前能跑但行為無保證 |
| 欄位 typo：`dafault_reserve_max_capacity` | `src\routes\systemCapacity\SystemCapacityEdit.tsx:21` | 若後端也叫 dafault → 前後端一起拼錯；若後端是 default → 前端壞 |
| `dataProvider.delete` 寫死 `user_id` | `src\dataProvider.ts:53-58` | 其他 resource 不能用 delete |
| API base URL 寫死 | `src\dataProvider.ts:4` | 無法切環境，需改用 `import.meta.env.VITE_API_BASE_URL` |
| 時段 / 主題 / 狀態清單多檔重複 | ReserveList、ReserveTodayList、ReservesManageList、ReserveShow、ReserveTodayShow | 改一處要同步多處，易漏 |
| 「訂單號碼」標籤重複出現在 `ord_time` 欄 | `src\routes\reserve\ReserveList.tsx:96` | 應為「訂單時間」，或本來就是 debug 用要刪 |
| 「報到 / 取消」操作只 `console.log` | `src\routes\reserveToday\ReserveTodayList.tsx:104-111` | 功能未實作 |
| 無 `authProvider`，無登入機制 | `src\App.tsx` | 後台無權限控管 |
| 無 .env / 環境變數機制 | 全專案 | API URL、TZ 等都寫死 |
| 無測試框架 | — | 無法 regression |
| `README.md` 是 Vite template 預設 | `README.md` | 缺專案說明 |

## 實作完成後的設計檢查（API 呼叫 / 併發 / 安全 / 向後相容）

純前端 SPA 沒有資料庫，所以把通用的「資料庫效能」對映成「API 呼叫」。除了上方「實作完成後的自動檢查」跑技術正確性，動到下列範疇時，**額外**回答這四個維度（同樣標「通過 / 不適用 / 不通過＋摘要」）。

### 5. 安全
- 動到表單（任何 `TextInput`、`NumberInput`、`SelectInput`）：前端 validate 是 UX，不是安全邊界，後端必須覆驗
- 引入新 API 呼叫：敏感資料（密碼、token、user_id）一律放 POST body，不要進 URL / query string
- 顯示後端字串：react-admin 內建元件會 escape；自訂 `FunctionField` 不可用 `dangerouslySetInnerHTML` 直接組 HTML
- 動到（未來的）`authProvider` 或 axios interceptor：token 走 `Authorization` header
- 不適用：純文案、純樣式調整

### 6. 併發 / 一致性
- 訂位、容量這類多人同時操作的資源：保持 `mutationMode="pessimistic"`
- `getAvailableTime` 拉的是「拉的瞬間狀態」，從拉到送出之間其他人可能也訂走 → 後端要做最終容量檢查，前端只是預顯
- 啟用 `updateMany` / `deleteMany` 前要確認後端的交易邊界
- 不適用：唯讀頁面、純樣式

### 7. API 呼叫效能
- List 的 filter 元件不要塞會反覆 re-render 的元件（會 trigger `getList`）
- `FormDataConsumer` 內觸發 fetch（如 `TimeSelector`）要做 debounce / 條件守衛，避免每個按鍵都打一次 API
- 抽共用的時段／主題清單時用純值常數（純資料 import 不影響 tree-shaking）
- 不適用：未動到 List filter / 表單 fetch 的改動

### 8. 向後相容
- 改 `dataProvider.ts` 的方法簽章：用 `useDataProvider()` 直接呼叫的地方（如 `ReserveEdit` 的 `getAvailableTime`）要一起改
- 改後端 API 回應格式（`data` 包裝、欄位名稱）：所有 `record.xxx` 取值要同步；react-admin 對 `id` 欄位有強假設，**不能改名**
- 升 react-admin（目前 v5.12）：v5 → 後續版本可能有 breaking change，不要 `npm update` 一把梭
- 升 React 19 / Vite 7：注意 StrictMode 下 `useEffect` 雙呼叫
- 不適用：只動樣式、只動文案

### 回報格式範例（前端改動完整版）
```
- ESLint：通過
- Build：通過
- UI 驗證：待你在瀏覽器確認
  - 受影響頁面：src\routes\reserve\ReserveEdit.tsx
  - 該測：日期切換時時段刷新、送出成功跳轉、送出失敗訊息
- 測試：不適用（專案無測試框架）
- 安全：通過（沒動表單驗證、沒新 API）
- 併發：通過（保持 pessimistic）
- API 呼叫效能：通過（沒動 List filter、沒新 fetch 點）
- 向後相容：通過（沒動 dataProvider 簽章、沒改 API 契約）
```