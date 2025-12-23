# Firebase 設置指南

## 1. 建立 Firebase 專案

1. 前往 [Firebase Console](https://console.firebase.google.com/)
2. 點擊「新增專案」
3. 輸入專案名稱（例如：christmas-exchange）
4. 選擇性啟用 Google Analytics（建議關閉，因為是短期活動）
5. 點擊「建立專案」

## 2. 啟用 Firestore Database

1. 在左側選單選擇「Firestore Database」
2. 點擊「建立資料庫」
3. 選擇「測試模式」（允許讀寫 30 天）
4. 選擇位置（建議：asia-east1 或 asia-northeast1）
5. 點擊「啟用」

## 3. 啟用 Storage

1. 在左側選單選擇「Storage」
2. 點擊「開始使用」
3. 選擇「測試模式」
4. 點擊「完成」

## 4. 設定安全規則（測試模式）

### Firestore 規則
在 Firestore > 規則，貼上以下內容：

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 1, 31);
    }
  }
}
```

### Storage 規則
在 Storage > 規則，貼上以下內容：

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.time < timestamp.date(2025, 1, 31);
    }
  }
}
```

## 5. 取得 Firebase 配置

1. 在專案總覽頁面，點擊「</> 網頁」圖示
2. 註冊應用程式（輸入名稱，不需勾選 Firebase Hosting）
3. 複製 firebaseConfig 物件
4. 將配置貼到 `src/firebase.js` 檔案中

範例：
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

## 6. 資料結構

### Firestore Collections

#### `intros` (猜猜我是誰)
```
{
  line1: string,      // 第一句話
  line2: string,      // 第二句話
  line3: string,      // 第三句話
  createdAt: timestamp
}
```

#### `tasks` (任務卡)
```
{
  imageUrl: string,   // 圖片網址
  mission: string,    // 任務敘述
  createdAt: timestamp
}
```

### Storage 結構
```
/tasks
  ├── 1234567890_image1.jpg
  ├── 1234567891_image2.jpg
  └── ...
```

## 完成！

設置完成後，執行 `npm install` 和 `npm run dev` 即可開始使用。
