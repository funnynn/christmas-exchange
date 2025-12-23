# 部署指南

## 方法一：Firebase Hosting（推薦）

### 步驟 1：安裝 Firebase CLI
```bash
npm install -g firebase-tools
```

### 步驟 2：登入 Firebase
```bash
firebase login
```

### 步驟 3：初始化專案
在專案目錄執行：
```bash
firebase init hosting
```

選擇：
- 選擇現有的 Firebase 專案
- Public directory: `dist`
- Single-page app: `Yes`
- GitHub 自動部署: `No`

### 步驟 4：建置專案
```bash
npm run build
```

### 步驟 5：部署
```bash
firebase deploy --only hosting
```

部署完成後會得到網址，例如：
`https://your-project.web.app`

---

## 方法二：Vercel（替代方案）

### 步驟 1：安裝 Vercel CLI
```bash
npm install -g vercel
```

### 步驟 2：部署
在專案目錄執行：
```bash
vercel
```

按照指示完成設定。

---

## 方法三：Netlify（替代方案）

### 步驟 1：建置專案
```bash
npm run build
```

### 步驟 2：拖曳部署
1. 前往 [Netlify Drop](https://app.netlify.com/drop)
2. 將 `dist` 資料夾拖曳到頁面
3. 完成部署

或使用 Netlify CLI：
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

---

## 本地測試

開發模式：
```bash
npm run dev
```

建置後預覽：
```bash
npm run build
npm run preview
```

---

## 重要提醒

1. **部署前檢查清單**：
   - ✅ Firebase 配置已填入 `src/firebase.js`
   - ✅ Firestore 和 Storage 已啟用
   - ✅ 安全規則已設定
   - ✅ 管理者密碼已修改（`App.vue` 中的 `ADMIN_PASSWORD`）

2. **活動結束後**：
   - 可以在 Firebase Console 刪除專案
   - 或修改安全規則停止存取

3. **效能優化**（選用）：
   - 圖片建議壓縮後再上傳
   - 可設定 Storage 自動壓縮規則

---

## 故障排除

### 問題：無法連接到 Firebase
- 檢查 `src/firebase.js` 配置是否正確
- 確認瀏覽器沒有阻擋第三方 Cookie

### 問題：圖片無法上傳
- 檢查 Storage 是否已啟用
- 確認 Storage 安全規則允許寫入

### 問題：頁面空白
- 按 F12 開啟開發者工具查看錯誤訊息
- 確認所有 npm 套件已安裝（`npm install`）

---

## 測試網址分享

部署完成後，將網址分享給參加者：
- 可使用短網址服務（如 bit.ly）
- 或製作 QR Code 方便手機掃描
