# FlappyMessageApp PRD / 產品需求文件

## 1) Product Overview 產品概述
- **Concept**: A casual “Flappy-style” mini-game that lets users attach short messages to game runs and share/unlock them with friends. Recipients unlock messages by reaching a target score.
  **概念**：一款輕度「小鳥飛行」玩法的小遊戲，使用者可將短訊息綁定至遊戲成績並分享給朋友；對方需達到指定分數才能解鎖訊息。

- **Problem & Value**: Makes messaging playful and goal-oriented, driving engagement beyond plain text.
  **痛點與價值**：讓訊息傳遞更有趣、有目標，提升互動黏著度。

- **Target Users**: Teens/young adults, casual gamers, friend groups.
  **目標用戶**：青少年/年輕族群、輕度玩家、朋友社交圈。

- **Platforms**: iOS, Android (single codebase via React Native).
  **平台**：iOS、Android（React Native 單一代碼庫）。

## 2) Goals & Non-goals 目標與非目標
- **Goals 目標**
  - Deliver a smooth Flappy mini-game core. 提供順暢的小鳥飛行核心玩法
  - Allow composing a message tied to a target score. 可撰寫訊息並設定解鎖分數
  - Share via deep link/share sheet; recipients can play to unlock. 透過深連結/系統分享，接收方可遊玩解鎖
  - Provide basic inbox/outbox history. 提供基本收件匣/寄件匣歷史
  - No-login prototype first; add account later. 初期免登入雛型，後續再加帳號

- **Non-goals 非目標（V1）**
  - Real-time chat, groups, or media attachments. 非即時聊天、群組、媒體附件
  - Competitive matchmaking/online multiplayer. 非即時對戰或配對
  - Complex moderation tooling. 非進階審核系統

## 3) Scope (V1) 功能範圍
- **Core Gameplay 核心遊戲**
  - Tap-to-fly, avoid pipes, score increases with distance/time. 點擊飛行、避開障礙，距離/時間累積分數
  - Pause/resume, basic sound/haptics. 暫停/恢復、音效/震動回饋

- **Message Compose 訊息建立**
  - Text up to 280 chars; optional emoji. 文字上限 280 字，支援表情
  - Set unlock score (e.g., 5–50). 設定解鎖分數（如 5–50）
  - Visibility: private (via link), public (future). 可見性：私密（連結）、公開（未來）

- **Share & Deep Link 分享與深連結**
  - Generate link `flappymsg://message/{id}` or dynamic link. 產生連結 `flappymsg://message/{id}` 或動態連結
  - System share sheet. 系統分享面板

- **Inbox/Outbox 信件匣**
  - Inbox: received links pending/unlocked. 收件匣：待解鎖/已解鎖
  - Outbox: sent messages with unlock status. 寄件匣：已送出與解鎖狀態

- **Onboarding & Settings 新手導覽與設定**
  - First-run tutorial. 首次使用教學
  - Toggle sound/haptics; clear local data. 音效/震動開關、清除本機資料

## 4) Assumptions 假設
- V1 no account; data primarily local, message IDs persisted in lightweight backend or link payload. V1 無登入，資料以本機為主，訊息 ID 可透過輕量雲端或連結載荷保存
- Network optional; app is playable offline except fetching shared content. 網路非必須，除接收分享內容外可離線運作
- Anti-abuse minimal in V1 (rate-limit share). 濫用防護僅基本限流

## 5) User Stories 使用者故事
- As a user, I can play a quick game and see my score. 我可快速遊玩並看到分數
- As a sender, I can write a message and set an unlock score, then share a link. 我可撰寫訊息、設定解鎖分數，並分享連結
- As a recipient, opening a link shows a locked message and target score; I can play to unlock. 我打開連結看到鎖定訊息與目標分數，並可遊玩解鎖
- As a user, I can revisit inbox/outbox to track messages. 我可在收/寄件匣追蹤訊息狀態
- As a user, I can mute sound/haptics. 我可關閉音效/震動

## 6) UX Flows 互動流程
- **First Run**: Onboarding → Home → Play → Score → Share or Return Home  
  首次使用：導覽 → 主頁 → 遊戲 → 分數 → 分享或返回主頁
- **Compose & Share**: Home → Compose → Set score → Confirm → Share Sheet  
  建立與分享：主頁 → 撰寫 → 設定分數 → 確認 → 系統分享
- **Open Link**: Deep link → Locked screen (show target score) → Play → Unlock → Read  
  開啟連結：深連結 → 鎖定頁（顯示目標）→ 遊玩 → 解鎖 → 閱讀

## 7) IA & Navigation 資訊架構與導覽
- Screens 頁面
  - `HomeScreen` (Play, Compose, Inbox, Outbox)
  - `GameScreen`
  - `ComposeMessageScreen`
  - `LockedMessageScreen` (from deep link)
  - `MessageDetailScreen`
  - `InboxScreen`, `OutboxScreen`
  - `SettingsScreen`, `OnboardingScreen`
- Navigation: `@react-navigation/native` with `native-stack`.  
  導覽：使用 `@react-navigation/native` 與 `native-stack`

## 8) Functional Requirements 功能需求
- Game: consistent physics, 60 FPS target, pause/resume, score calc, collision detection. 遊戲物理穩定，目標 60 FPS，暫停/恢復、分數計算、碰撞偵測
- Compose: input validation, 280 char limit, score range validation. 輸入驗證、字數與分數範圍檢查
- Share: create deep link including message id/target score; share sheet. 產生包含訊息 ID/分數的深連結；系統分享
- Deep link handling: route to `LockedMessageScreen`. 深連結導引至鎖定頁
- Unlock: compare best score vs target; persist state; reveal content. 解鎖條件為最佳分數達標；狀態保存；內容顯示
- Inbox/Outbox: list, filter, status badges. 清單、篩選、狀態標示
- Settings: toggles, clear local data with confirm. 設定開關、清除資料需確認

## 9) Non-functional Requirements 非功能性需求
- Performance: cold start < 2s on mid-tier devices; gameplay 60 FPS; memory < 200MB. 效能目標
- Offline-first: game runs offline; deep-link content cached. 離線優先
- Accessibility: larger text support, color contrast, VoiceOver/TalkBack basics. 無障礙
- Privacy: store messages locally encrypted at rest (if feasible); no PII without consent. 隱私
- Crash-free rate > 99.5%, ANR minimal. 穩定性

## 10) Data Model 資料模型（V1 建議）
- Message: id, content, targetScore, createdAt, status(pending|unlocked), fromDeviceId.  
  訊息：id、內容、解鎖分數、建立時間、狀態、來源裝置
- Run: id, bestScore, lastScore, updatedAt.  
  成績：id、最佳/最新分數、更新時間
- InboxItem: id(messageId), status, unlockedAt.  
  收件項目：id(訊息ID)、狀態、解鎖時間

> V1 persistence: `AsyncStorage`; Phase 2: backend (Firebase/Supabase) and dynamic links.

## 11) Deep Link & Routing 深連結與路由
- Scheme: `flappymsg://message/{id}` with optional query `ts=targetScore`.
- Open -> route to `LockedMessageScreen` with payload.

## 12) Error Handling 錯誤處理
- Invalid/expired link → friendly error and option to return Home.
- Storage failure → retry with backoff; user notice if persistent.

## 13) Analytics & Metrics 分析與指標
- Events: app_open, start_game, end_game(score), compose_open, message_created, link_shared, deep_link_opened, unlock_success.
- KPIs: D1/D7 retention, messages sent per DAU, unlock rate, avg session length.

## 14) Security & Privacy 安全與隱私
- No personal identifiers in V1; optional nickname later.
- Local encryption recommended for stored messages.

## 15) Localization 本地化
- V1: English, Chinese; later more languages.

## 16) Accessibility 無障礙
- Larger tap targets, haptic cues, screen reader labels.

## 17) Platform Parity 平台差異
- Haptics intensity differences by platform; Android mid-tier performance tuning.

## 18) Technical Constraints 技術約束
- Stack: React Native 0.80, React 19, TypeScript, React Navigation.
- Storage: `@react-native-async-storage/async-storage` (planned for V1).

## 19) Milestones 里程碑
- M0 Prototype (2 weeks): Game core, local best score, basic UI.
- M1 V1 (3–4 weeks): Compose, share deep link, locked screen, inbox/outbox, settings, analytics.
- M2 Online (optional): Backend sync, dynamic links, basic auth.

## 20) Acceptance Criteria 驗收標準
- Gameplay 60 FPS average on target devices.
- Messages can be created, shared, and unlocked via gameplay.
- Deep links route correctly on both iOS/Android.
- Inbox/outbox reflect status changes.
- No critical crashes in 30-minute monkey test.

## 21) Rollout & QA 上線與測試
- Internal alpha → Beta (100 users) → staged rollout.

## 22) Out of Scope (V1) 超出範圍
- Media attachments, friend graph, push notifications (phase 2).
- Real-time multiplayer.

## 23) Open Questions 開放問題
- Message expiration policy after unlock?
- Need reporting/blocking in V1?
- Minimum OS versions? 