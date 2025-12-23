import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// 請替換為你的 Firebase 配置
// 到 Firebase Console > 專案設定 > 你的應用程式 取得配置
const firebaseConfig = {
  apiKey: "AIzaSyAz209_vpCyf4v8lCjauNWyO3z2rs_WIFw",
  authDomain: "christmas-party-1beea.firebaseapp.com",
  projectId: "christmas-party-1beea",
  storageBucket: "christmas-party-1beea.firebasestorage.app",
  messagingSenderId: "846361096338",
  appId: "1:846361096338:web:a53d89df9c773f9bf5764b",
  measurementId: "G-4R2YJ2NTLM"
};

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const storage = getStorage(app)
