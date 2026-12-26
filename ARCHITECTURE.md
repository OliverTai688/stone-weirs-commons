# 架構：多租戶 + BFF + 自帶 AI 金鑰

## 1. BFF（Backend for Frontend）

```
瀏覽器（React Client Components）
   │  只呼叫同網域的 /api/*（不持有任何金鑰、不直連 Supabase / AI）
   ▼
Next.js BFF（src/app/api/* 與 Server Components）
   │  1. 確認身分：src/server/session.ts
   │  2. 套用租戶範圍與治理規則：src/server/repo.ts、qa.ts
   │  3. 代為呼叫外部服務：Supabase（service role）、AI 供應商、Cloudflare R2
   ▼
Supabase（RLS 作為第二道防線） · Anthropic / OpenAI · R2
```

- `src/server/**` 全部 `import "server-only"`，被 client component 引用會直接 build 失敗。
- 會改變狀態的 BFF 路由都檢查 `Origin`（`src/server/guard.ts`），防 CSRF。
- 瀏覽器拿到的永遠是處理過的資料：地理隱私處理後的座標、金鑰只顯示末 4 碼、回答只標明是 AI 還是直接查紀錄。

| BFF 路由 | 用途 |
|---|---|
| `POST /api/ask` | 治理檢索問答（引用驗證、地理隱私防護） |
| `POST /api/interview` | 工具一：訪談一輪 → 抽取實體與關係 → 下一題 |
| `GET/PUT/PATCH/DELETE /api/settings/ai` | 使用者自己的 AI 設定（金鑰只寫不讀） |
| `POST /api/settings/ai/models` | 驗證金鑰並列出可用模型 |

## 2. 多租戶

**租戶 = 在地節點**（`nodes`）。使用者透過 `node_members` 屬於一或多個節點，角色為 `steward`（節點管理者）或 `contributor`（貢獻者）。

| 資料 | 誰看得到 |
|---|---|
| 自己的草稿故事、訪談逐字、草稿實體與關係 | **只有自己** |
| 自己的 AI 金鑰、問答紀錄 | **只有自己**（金鑰連自己都只看得到末 4 碼） |
| 送審中的內容 | 作者 + 該節點的管理者 |
| 已審核公開的紀錄（`approved`） | 所有人（地球、導覽、展場、跨節點問答） |
| 節點成員名單 | 自己的成員資格；節點管理者看得到自己節點的成員 |
| 研究者聯絡名單、稽核紀錄 | 平台管理員 |

執行方式有兩層：
1. **BFF**：每個查詢都由伺服器依 `session.userId` 與 `session.tenantIds` 加上範圍（`assertTenant()`）。
2. **RLS**：`supabase/schema.sql` 的權限規則。就算 BFF 有疏漏，資料庫也不會回傳不屬於呼叫者的資料。已在 PostgreSQL 16 模擬四種角色測試過。

## 3. 自帶 AI 金鑰（BYOK）

- 使用者在 `/settings/ai` 加入 Anthropic 或 OpenAI 金鑰 → BFF 先呼叫供應商的模型清單 API 驗證 → 通過後才儲存，並讓使用者從清單選模型。
- 儲存：AES-256-GCM 加密（`src/server/crypto.ts`），金鑰來自伺服器環境變數 `APP_ENCRYPTION_KEY`。
  - 示範階段：加密後存在 httpOnly、SameSite=Strict 的 cookie，並綁定該瀏覽器的匿名使用者 ID。
  - 接上 Supabase 後：存到 `user_ai_keys`（RLS 開啟但沒有任何 policy → 只有 BFF 的 service role 能存取）。介面不變。
- 使用順序：**使用者自己的金鑰 → 平台金鑰（選用的環境變數）→ 示範引擎**。
- 平台金鑰有每日次數（每人、每個網路、全站，數字在 `src/server/ai/usage.ts`），用完改用示範引擎。次數記在 Supabase 的 `qa_logs`，不存問題內容；正式站沒接 Supabase 時不使用平台金鑰，由示範引擎回答。展場螢幕多人共用，從展場那一頁送來的提問不算每人次數（看瀏覽器回報的頁面網址，只用來分辨共用螢幕，不是身分驗證）。
- 建議題（`demoQuestions`）一律直接用紀錄回答：不問 AI、不計次，伺服器也不記任何 AI 的回答。
- 示範引擎只把紀錄原文拿出來，所以每筆紀錄要在 `answers` 寫明自己答得了哪幾種問題（`src/data/xinwu.ts`）；問的事不在裡面，或題目裡有紀錄沒提到的東西，就說資訊不足（`src/server/answerable.ts`）。匯入新紀錄時一起填，沒填的紀錄只有 AI 會用到。紀錄答得了什麼、一般人會怎麼問，列在 `tests/question-table.mjs`，有資料和沒資料的都有；改問法規則或加紀錄時，先在那裡加題目。
- 不論用哪個模型，伺服器都會驗證兩件事：每個引用都是這次給 AI 的紀錄；回答裡的年代、數字（連單位）、名字和其他有意思的詞，在它引用的紀錄裡都找得到（`src/server/grounded.ts`）。認不得的詞一律當成對不上，所以 AI 換了紀錄沒有的說法也會被擋；常見的換句話說列在同一個檔的 `ALSO`，加紀錄時一起補，例句在 `tests/grounded.test.mjs`。擋不到的是「詞都對、關係講反」（例如把先後順序說反）。不通過就退回示範引擎，並告訴使用者原因。AI 只說「紀錄裡沒有」時，示範引擎答得到就顯示紀錄，答不到才顯示成資訊不足。
- 紀錄提到某件事只是為了說它不對（「客家人不只住在山區」），把那個詞寫進 `denies`；容易被看成別的意思的紀錄（鹹醢飯的材料），把提醒寫進 `caution`，回答後面會附上。
- 問座標、GPS、經緯度、地圖定位、導航一律回「不公開」，不送給 AI；AI 的回答裡有像座標的數字、Plus code 或地圖連結就不採用，改用紀錄回答。
- 是非題猜的跟紀錄不一樣時（「故事館以前是社區中心嗎」），直接說紀錄寫的是什麼。認得哪些猜法寫在 `src/data/guesses.ts`，題目在 `tests/question-table.mjs` 的 `GUESS`。
- 紀錄的 `description` 是給一般訪客看的白話，第一句就要回答問題；怎麼分類、怎麼治理寫在 `note`，畫面上放在出處下面的「學術說明」。
- 論文裡「未治理的 AI」的回答（畫面上寫「一般 AI 的回答」）只對應那四題，問的是同一件事時才並列（`baselineAnswers`）。並列時旁邊一定是紀錄原文，不用 AI 的說法，兩張卡才不會互相矛盾。
- 訪談的內建題目每題只問一次，沒抓到內容就換下一題（`src/lib/interview.ts` 的 `nextQuestion`）。
- 供應商網址可用 `ANTHROPIC_BASE_URL`、`OPENAI_BASE_URL` 覆寫（公司代理、閘道或本機測試）。

## 4. 從示範模式到正式環境要換的地方

| 檔案 | 示範 | 正式 |
|---|---|---|
| `src/server/session.ts` | 匿名 cookie ID | Supabase Auth（Google 登入）＋ `node_members` 帶出 `tenantIds` |
| `src/server/repo.ts` | `src/data/` 靜態資料 | Supabase 查詢（service role，BFF 內加範圍） |
| `src/server/ai/keystore.ts` | 加密 cookie | `user_ai_keys` 資料表 |
| `src/components/auth/*` | localStorage 示範名單 | `/api/admin/*` BFF 路由 |

## 5. 多語系（英文預設、可切換中文）

- 所有頁面在 `src/app/[lang]/` 底下：`/en/...`、`/zh/...`，兩種語言都在 build 時靜態產生。
- `src/proxy.ts`：沒有語言前綴的網址（例如 `/`、`/nodes/xinwu`、舊的 QR code）會導到使用者上次選的語言（cookie `NEXT_LOCALE`），沒有選過就導到英文。
- 介面文字在 `src/i18n/dictionaries.ts`（`en` 定義型別，`zh` 必須完整對應，缺字 build 會失敗）。
  - Server Components：`getDict()`（透過 `next/root-params` 取得語言）。
  - Client Components：`useI18n()`；連結用 `@/i18n/client` 的 `Link`，會自動加上語言前綴。
  - BFF：前端呼叫時帶 `x-ui-lang` 標頭，錯誤訊息依語言回覆。
- 內容（紀錄、節點、關係、標籤、治理欄位）以多語欄位保存，用 `pick(text, lang)` 取值，缺少時退回另一種語言；在地詞彙永遠保留原文。
- AI 問答依「提問的語言」回答；訪談可另外選擇訪談語言。
- 新增語言：在 `config.ts` 的 `locales` 加入代碼，並在 `dictionaries.ts` 加一份完整字典。
