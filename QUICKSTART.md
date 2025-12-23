# 🚀 5 分鐘快速啟動指南

## 步驟 1：安裝依賴（1 分鐘）
```bash
npm install
```

## 步驟 2：設定 Firebase（2 分鐘）

### 2.1 建立 Firebase 專案
1. 前往 https://console.firebase.google.com/
2. 點擊「新增專案」→ 輸入名稱 → 建立

### 2.2 啟用服務
1. **Firestore Database**：點擊「建立資料庫」→ 選擇「測試模式」→ 啟用
2. **Storage**：點擊「開始使用」→ 選擇「測試模式」→ 完成

### 2.3 取得配置
1. 專案總覽 → 點擊「</>」圖示
2. 註冊應用程式
3. 複製 `firebaseConfig` 物件
4. 貼到 `src/firebase.js` 取代現有配置

## 步驟 3：啟動開發伺服器（1 分鐘）
```bash
npm run dev
```

開啟瀏覽器：http://localhost:5173

## 步驟 4：測試功能（1 分鐘）

### 測試「猜猜我是誰」
1. 點擊「+ 新增我的描述」
2. 填寫三句話
3. 送出 → 確認字卡顯示

### 測試「任務卡」
1. 切換到「任務卡」頁面
2. 點擊「+ 新增任務卡」
3. 上傳圖片 + 填寫任務
4. 送出 → 確認圖片顯示

### 測試管理者功能
1. 點擊「👤 管理」
2. 輸入密碼：`christmas2024`
3. 點擊任務卡 → 確認任務顯示

## 步驟 5：部署上線（選用）

### 使用 Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# 選擇專案、Public directory: dist、SPA: Yes
npm run build
firebase deploy --only hosting
```

完成！得到網址例如：`https://your-project.web.app`

---

## ⚠️ 重要提醒

1. **修改管理者密碼**：
   編輯 `src/App.vue`，搜尋 `ADMIN_PASSWORD`，改為你的密碼

2. **活動結束後**：
   - Firebase Console → 專案設定 → 刪除專案
   - 或修改 Firestore/Storage 安全規則停止存取

3. **需要協助？**
   參考完整說明：[README.md](./README.md)

---

🎉 恭喜！你的聖誕交換禮物網站已經準備好了！
