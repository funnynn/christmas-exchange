<template>
  <div class="container">
    <header class="header">
      <h1>🎄 壹零智聖誕交換禮物 🎁</h1>
      <div class="nav">
        <button 
          @click="showRulesModal = true" 
          class="rules-btn"
        >
          📖 遊戲規則
        </button>
        <button 
          @click="currentPage = 'intro'" 
          :class="{ active: currentPage === 'intro' }"
        >
          猜猜我是誰
        </button>
        <button 
          @click="currentPage = 'tasks'" 
          :class="{ active: currentPage === 'tasks' }"
        >
          任務卡
        </button>
        <button 
          @click="showAdminLogin = true" 
          class="admin-btn"
        >
          👤 管理
        </button>
      </div>
    </header>

    <main class="main">
      <!-- 猜猜我是誰頁面 -->
      <div v-if="currentPage === 'intro'" class="page">
        <div class="add-section">
          <button @click="showIntroForm = !showIntroForm" class="add-btn">
            {{ showIntroForm ? '取消' : '+ 新增我的描述' }}
          </button>
        </div>

        <!-- 新增表單 -->
        <div v-if="showIntroForm" class="form-card">
          <h3>填寫三句描述自己的話</h3>
          <textarea 
            v-model="newIntro.line1" 
            placeholder="第一句話..."
            maxlength="100"
          ></textarea>
          <textarea 
            v-model="newIntro.line2" 
            placeholder="第二句話..."
            maxlength="100"
          ></textarea>
          <textarea 
            v-model="newIntro.line3" 
            placeholder="第三句話..."
            maxlength="100"
          ></textarea>
          <div class="password-field">
            <input 
              :type="showPassword ? 'text' : 'password'"
              v-model="newIntro.password" 
              placeholder="設定密碼（用於修改或刪除）"
              maxlength="20"
              class="password-input"
            >
            <button 
              type="button"
              @click="showPassword = !showPassword" 
              class="password-toggle"
            >
              {{ showPassword ? '👁️' : '👁️‍🗨️' }}
            </button>
          </div>
          <p class="hint">💡 請記住你的密碼，之後修改或刪除時需要使用</p>
          <button @click="submitIntro" class="submit-btn">送出</button>
        </div>

        <!-- 顯示所有字卡（只顯示序號） -->
        <div class="cards-grid">
          <div 
            v-for="(intro, index) in intros" 
            :key="intro.id" 
            class="intro-card-mini"
            @click="openIntroModal(index)"
          >
            <div class="card-number-large">#{{ index + 1 }}</div>
            <div class="click-hint">點擊查看</div>
          </div>
        </div>
      </div>

      <!-- 任務卡頁面 -->
      <div v-if="currentPage === 'tasks'" class="page">
        <div class="add-section">
          <button @click="showTaskForm = !showTaskForm" class="add-btn">
            {{ showTaskForm ? '取消' : '+ 新增任務卡' }}
          </button>
        </div>

        <!-- 新增任務表單 -->
        <div v-if="showTaskForm" class="form-card">
          <h3>上傳禮物照片與任務</h3>
          <div class="file-upload">
            <input 
              type="file" 
              @change="handleFileSelect" 
              accept="image/*"
              id="fileInput"
            >
            <label for="fileInput" class="file-label">
              {{ selectedFile ? selectedFile.name : '選擇圖片...' }}
            </label>
          </div>
          <textarea 
            v-model="newTask.mission" 
            placeholder="任務敘述..."
            maxlength="200"
          ></textarea>
          <button @click="submitTask" class="submit-btn" :disabled="uploading">
            {{ uploading ? '上傳中...' : '送出' }}
          </button>
        </div>

        <!-- 顯示所有任務卡 -->
        <div class="cards-grid">
          <div 
            v-for="task in tasks" 
            :key="task.id" 
            class="task-card"
            :class="{ revealed: revealedTasks.has(task.id) }"
            @click="handleTaskClick(task)"
          >
            <img :src="task.imageUrl" :alt="'任務 ' + task.number">
            <div class="card-number">#{{ task.number }}</div>
            <div v-if="isAdmin && revealedTasks.has(task.id)" class="mission-overlay">
              <div class="mission-text">{{ task.mission }}</div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 字卡放大檢視彈窗 -->
    <div v-if="showIntroModal" class="modal modal-dark" @click.self="closeIntroModal">
      <div class="modal-intro">
        <button class="close-btn" @click="closeIntroModal">✕</button>
        
        <div class="intro-card-large">
          <div class="card-number-display">#{{ currentIntroIndex + 1 }}</div>
          <div class="intro-content">
            <div class="intro-line-large">{{ intros[currentIntroIndex].line1 }}</div>
            <div class="intro-line-large">{{ intros[currentIntroIndex].line2 }}</div>
            <div class="intro-line-large">{{ intros[currentIntroIndex].line3 }}</div>
          </div>
          
          <!-- 編輯/刪除按鈕 -->
          <div class="card-actions">
            <button @click="startEditIntro" class="action-btn edit-btn">✏️ 編輯</button>
            <button @click="startDeleteIntro" class="action-btn delete-btn">🗑️ 刪除</button>
          </div>
        </div>
        
        <!-- 上一張/下一張按鈕 -->
        <div class="nav-buttons">
          <button 
            @click="prevIntro" 
            class="nav-btn"
            :disabled="currentIntroIndex === 0"
          >
            ← 上一張
          </button>
          <span class="page-indicator">{{ currentIntroIndex + 1 }} / {{ intros.length }}</span>
          <button 
            @click="nextIntro" 
            class="nav-btn"
            :disabled="currentIntroIndex === intros.length - 1"
          >
            下一張 →
          </button>
        </div>
      </div>
    </div>

    <!-- 編輯字卡對話框 -->
    <div v-if="showEditModal" class="modal" @click.self="showEditModal = false">
      <div class="modal-content">
        <h3>編輯字卡 #{{ currentIntroIndex + 1 }}</h3>
        <div class="password-field">
          <input 
            :type="showEditPassword ? 'text' : 'password'"
            v-model="editPassword" 
            placeholder="請輸入密碼以進行編輯"
            @keyup.enter="confirmEdit"
          >
          <button 
            type="button"
            @click="showEditPassword = !showEditPassword" 
            class="password-toggle-modal"
          >
            {{ showEditPassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <div v-if="editVerified" class="edit-form">
          <textarea 
            v-model="editIntro.line1" 
            placeholder="第一句話..."
            maxlength="100"
          ></textarea>
          <textarea 
            v-model="editIntro.line2" 
            placeholder="第二句話..."
            maxlength="100"
          ></textarea>
          <textarea 
            v-model="editIntro.line3" 
            placeholder="第三句話..."
            maxlength="100"
          ></textarea>
        </div>
        <div class="modal-buttons">
          <button v-if="!editVerified" @click="confirmEdit" class="submit-btn">驗證密碼</button>
          <button v-if="editVerified" @click="saveEdit" class="submit-btn">儲存修改</button>
          <button @click="cancelEdit" class="cancel-btn">取消</button>
        </div>
        <p v-if="editError" class="error">{{ editError }}</p>
      </div>
    </div>

    <!-- 刪除字卡對話框 -->
    <div v-if="showDeleteModal" class="modal" @click.self="showDeleteModal = false">
      <div class="modal-content">
        <h3>刪除字卡 #{{ currentIntroIndex + 1 }}</h3>
        <p class="warning">⚠️ 刪除後將無法復原</p>
        <div class="password-field">
          <input 
            :type="showDeletePassword ? 'text' : 'password'"
            v-model="deletePassword" 
            placeholder="請輸入密碼以確認刪除"
            @keyup.enter="confirmDelete"
          >
          <button 
            type="button"
            @click="showDeletePassword = !showDeletePassword" 
            class="password-toggle-modal"
          >
            {{ showDeletePassword ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <div class="modal-buttons">
          <button @click="confirmDelete" class="submit-btn delete-confirm-btn">確認刪除</button>
          <button @click="showDeleteModal = false" class="cancel-btn">取消</button>
        </div>
        <p v-if="deleteError" class="error">{{ deleteError }}</p>
      </div>
    </div>

    <!-- 遊戲規則對話框 -->
    <div v-if="showRulesModal" class="modal modal-dark" @click.self="showRulesModal = false">
      <div class="rules-modal-content">
        <button class="close-btn" @click="showRulesModal = false">✕</button>
        
        <h2>🎄 104 第一屆聖誕交換禮物 🎁</h2>
        
        <div class="rules-section">
          <div class="info-box">
            <p><strong>📅 時間：</strong>12/26（五）19:45、交換禮物約 21:45 開始</p>
            <p><strong>📍 地點：</strong>胡博諺家</p>
          </div>
          
          <p class="intro-text">為了讓交換禮物不只是「抽 → 拆 → 結束」，這次設計了一些小規則跟遊戲，希望整個過程更有趣、也更有參與感👇</p>
          
          <div class="rule-block">
            <h3>🎁 交換禮物說明</h3>
            <div class="rule-item">
              <span class="number">1️⃣</span>
              <div class="rule-content">
                <strong>禮物主題：《希望我的高中生活有它》</strong>
                <p>預算約 1,000 元左右，自由發揮，但當天需要簡單說明「為什麼你的禮物符合這個主題」，大家票選出最符合主題 MVP 👉 免付當天餐費</p>
              </div>
            </div>
            <div class="rule-item">
              <span class="number">2️⃣</span>
              <div class="rule-content">
                <strong>Ban 禮物機制（避免雷品）</strong>
                <p>每人可提出 1 樣「自己不想收到的東西」，例：Funny ban 馬克杯、Ann ban 口紅，被 ban 的品項所有人都不能買，沒特別雷的也可以不提</p>
              </div>
            </div>
          </div>
          
          <div class="rule-block">
            <h3>🎲 流程說明</h3>
            <div class="rule-item">
              <span class="number">1️⃣</span>
              <div class="rule-content">
                <strong>猜猜我是誰</strong>
                <p>每人準備 3 個描述自己的敘述（個性 / 喜好 / 討厭 / 做過的事都可），大家完成後，每人會拿到一張作答紙，猜每張敘述是誰，猜對 1 人得 1 分，最高分者享有【優先選禮物權】</p>
              </div>
            </div>
            <div class="rule-item">
              <span class="number">2️⃣</span>
              <div class="rule-content">
                <strong>你以為這禮物是你的嗎</strong>
                <p>中間可能會有一個小環節，有「再次交換禮物」的可能（細節我再想一下 😆）</p>
              </div>
            </div>
            <div class="rule-item">
              <span class="number">3️⃣</span>
              <div class="rule-content">
                <strong>想拆禮物？先解任務</strong>
                <p>每份禮物裡都會有一張 任務卡，內容類似小 challenge / 模仿 / 小任務，約 1 分鐘內可完成、趣味為主，完成後才能拆禮物</p>
                <p class="note">抽到的人請盡量配合，不要讓場面冷掉 🙏</p>
              </div>
            </div>
          </div>
          
          <div class="rule-block">
            <h3>🎒 攜帶物品</h3>
            <ul class="checklist">
              <li>禮物一份</li>
              <li>筆一支</li>
              <li>一顆準備好玩遊戲的心 ❤️</li>
            </ul>
            <div class="warning-box">
              <p><strong>⚠️ 包裝小提醒：</strong></p>
              <p>希望不要一眼看出禮物是誰送的，禮物本身包好後，再用一個「看不到內容的袋子」裝起來</p>
              <p class="example">例如：你去專櫃買飾品，櫃姊除了幫你把飾品裝盒以外，還會拿品牌的紙袋裝，但我不希望大家看到最終包裝好的樣子，所以就再隨便拿塑膠袋包裝帶來</p>
              <ul>
                <li>拍攝的照片會是櫃姐包裝好的樣子</li>
                <li>帶來的時候會是櫃姐包裝好的樣子外加一個看不到禮物的袋子</li>
              </ul>
            </div>
          </div>
          
          <div class="rule-block">
            <h3>📂 事前準備</h3>
            <ul class="checklist">
              <li>上傳「猜猜我是誰」的 3 個敘述</li>
              <li>上傳「你的禮物照片」至「任務卡」處並填寫你的任務內容</li>
            </ul>
          </div>
          
          <div class="rule-block attention-block">
            <h3>⚠️ 注意事項</h3>
            <ul>
              <li>這次沒有主持人，我也是玩家之一，所以請大家先把規則看熟</li>
              <li>我想用手機＋Pocket 3 記錄過程，希望有人能幫忙錄影、也希望有人幫大家拍照 📸</li>
              <li>難得聚在一起、也是我們第一次一起交換禮物，所以花了一些時間想了這些流程，請盡量配合流程，一起留下好回憶！</li>
            </ul>
          </div>
        </div>
        
        <button @click="showRulesModal = false" class="close-rules-btn">知道了！</button>
      </div>
    </div>

    <!-- 管理者登入對話框 -->
    <div v-if="showAdminLogin" class="modal" @click.self="showAdminLogin = false">
      <div class="modal-content">
        <h3>管理者登入</h3>
        <input 
          type="password" 
          v-model="adminPassword" 
          placeholder="請輸入密碼"
          @keyup.enter="checkAdminPassword"
        >
        <div class="modal-buttons">
          <button @click="checkAdminPassword" class="submit-btn">確認</button>
          <button @click="showAdminLogin = false" class="cancel-btn">取消</button>
        </div>
        <p v-if="adminError" class="error">{{ adminError }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import { nextTick } from 'vue'
import { ref, onMounted } from 'vue'
import { db, storage } from './firebase'
import { collection, addDoc, getDocs, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'

export default {
  setup() {
    const currentPage = ref('intro')
    const showIntroForm = ref(false)
    const showTaskForm = ref(false)
    const showAdminLogin = ref(false)
    const showRulesModal = ref(false)
    const isAdmin = ref(false)
    const adminPassword = ref('')
    const adminError = ref('')
    const uploading = ref(false)
    
    // 字卡檢視相關
    const showIntroModal = ref(false)
    const currentIntroIndex = ref(0)
    
    // 編輯相關
    const showEditModal = ref(false)
    const editPassword = ref('')
    const editVerified = ref(false)
    const editIntro = ref({ line1: '', line2: '', line3: '' })
    const editError = ref('')
    
    // 刪除相關
    const showDeleteModal = ref(false)
    const deletePassword = ref('')
    const deleteError = ref('')
    
    // 密碼顯示/隱藏
    const showPassword = ref(false)
    const showEditPassword = ref(false)
    const showDeletePassword = ref(false)
    
    // 管理者密碼（實際使用時可改為環境變數）
    const ADMIN_PASSWORD = 'christmas2024'
    
    // 猜猜我是誰數據
    const intros = ref([])
    const newIntro = ref({
      line1: '',
      line2: '',
      line3: '',
      password: ''
    })
    
    // 任務卡數據
    const tasks = ref([])
    const newTask = ref({
      mission: ''
    })
    const selectedFile = ref(null)
    const revealedTasks = ref(new Set())
    
    // 簡單的密碼加密（使用 base64，實際場景應該用更安全的方式）
    const encryptPassword = (password) => {
      return btoa(password)
    }
    
    const verifyPassword = (inputPassword, storedPassword) => {
      return encryptPassword(inputPassword) === storedPassword
    }
    
    // 載入猜猜我是誰數據
    const loadIntros = async () => {
      try {
        console.log('開始載入猜猜我是誰資料...')
        const q = query(collection(db, 'intros'), orderBy('createdAt', 'asc'))
        const querySnapshot = await getDocs(q)
        console.log('找到', querySnapshot.size, '筆資料')
        intros.value = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }))
        console.log('載入完成，資料：', intros.value)
      } catch (error) {
        console.error('載入失敗詳細錯誤:', error)
        console.error('錯誤訊息:', error.message)
        console.error('錯誤代碼:', error.code)
        alert('⚠️ 載入資料失敗，請檢查：\n1. Firebase 配置是否正確\n2. Firestore 是否已啟用\n3. 瀏覽器控制台的錯誤訊息')
      }
    }
    
    // 載入任務卡數據
    const loadTasks = async () => {
      try {
        console.log('開始載入任務卡資料...')
        const q = query(collection(db, 'tasks'), orderBy('createdAt', 'asc'))
        const querySnapshot = await getDocs(q)
        console.log('找到', querySnapshot.size, '筆任務卡')
        tasks.value = querySnapshot.docs.map((doc, index) => ({
          id: doc.id,
          number: index + 1,
          ...doc.data()
        }))
        console.log('任務卡載入完成')
      } catch (error) {
        console.error('任務卡載入失敗詳細錯誤:', error)
        console.error('錯誤訊息:', error.message)
        console.error('錯誤代碼:', error.code)
      }
    }
        
    // 提交猜猜我是誰
    const submitIntro = async () => {
      if (!newIntro.value.line1 || !newIntro.value.line2 || !newIntro.value.line3) {
        alert('請填寫完整三句話')
        return
      }
      
      if (!newIntro.value.password) {
        alert('請設定密碼')
        return
      }

      console.log('DB 物件:', db)
      console.log('collection:', collection(db, 'intros'))

      try {
        await addDoc(collection(db, 'intros'), {
          line1: newIntro.value.line1,
          line2: newIntro.value.line2,
          line3: newIntro.value.line3,
          password: encryptPassword(newIntro.value.password),
          createdAt: new Date()
        })

        // 重新載入資料
        await loadIntros()
        alert('✅ 新增成功！你的字卡已建立')
        
        // 清空表單
        newIntro.value = { line1: '', line2: '', line3: '', password: '' }

        // 新增成功後再關閉表單
        showIntroForm.value = false
        console.log('click');
      } catch (error) {
        console.error('新增失敗:', error)
        alert('❌ 新增失敗，請重試')
      }
    }
    
    // 打開字卡檢視
    const openIntroModal = (index) => {
      currentIntroIndex.value = index
      showIntroModal.value = true
    }
    
    // 關閉字卡檢視
    const closeIntroModal = () => {
      showIntroModal.value = false
    }
    
    // 上一張
    const prevIntro = () => {
      if (currentIntroIndex.value > 0) {
        currentIntroIndex.value--
      }
    }
    
    // 下一張
    const nextIntro = () => {
      if (currentIntroIndex.value < intros.value.length - 1) {
        currentIntroIndex.value++
      }
    }
    
    // 開始編輯
    const startEditIntro = () => {
      showEditModal.value = true
      editPassword.value = ''
      editVerified.value = false
      editError.value = ''
    }
    
    // 確認編輯密碼
    const confirmEdit = () => {
      const currentIntro = intros.value[currentIntroIndex.value]
      if (verifyPassword(editPassword.value, currentIntro.password)) {
        editVerified.value = true
        editIntro.value = {
          line1: currentIntro.line1,
          line2: currentIntro.line2,
          line3: currentIntro.line3
        }
        editError.value = ''
      } else {
        editError.value = '密碼錯誤'
      }
    }
    
    // 儲存編輯
    const saveEdit = async () => {
      if (!editIntro.value.line1 || !editIntro.value.line2 || !editIntro.value.line3) {
        alert('請填寫完整三句話')
        return
      }
      
      try {
        const currentIntro = intros.value[currentIntroIndex.value]
        const introRef = doc(db, 'intros', currentIntro.id)
        await updateDoc(introRef, {
          line1: editIntro.value.line1,
          line2: editIntro.value.line2,
          line3: editIntro.value.line3
        })
        
        await loadIntros()
        showEditModal.value = false
        alert('修改成功！')
      } catch (error) {
        console.error('修改失敗:', error)
        alert('修改失敗，請重試')
      }
    }
    
    // 取消編輯
    const cancelEdit = () => {
      showEditModal.value = false
      editPassword.value = ''
      editVerified.value = false
      editError.value = ''
    }
    
    // 開始刪除
    const startDeleteIntro = () => {
      showDeleteModal.value = true
      deletePassword.value = ''
      deleteError.value = ''
    }
    
    // 確認刪除
    const confirmDelete = async () => {
      const currentIntro = intros.value[currentIntroIndex.value]
      
      if (!verifyPassword(deletePassword.value, currentIntro.password)) {
        deleteError.value = '密碼錯誤'
        return
      }
      
      try {
        const introRef = doc(db, 'intros', currentIntro.id)
        await deleteDoc(introRef)
        
        await loadIntros()
        showDeleteModal.value = false
        showIntroModal.value = false
        alert('刪除成功！')
      } catch (error) {
        console.error('刪除失敗:', error)
        alert('刪除失敗，請重試')
      }
    }
    
    // 處理文件選擇
    const handleFileSelect = (event) => {
      selectedFile.value = event.target.files[0]
    }
    
    // 提交任務卡
    const submitTask = async () => {
      if (!selectedFile.value || !newTask.value.mission) {
        alert('請上傳圖片並填寫任務')
        return
      }
      
      uploading.value = true
      
      try {
        // 上傳圖片
        const fileRef = storageRef(storage, `tasks/${Date.now()}_${selectedFile.value.name}`)
        await uploadBytes(fileRef, selectedFile.value)
        const imageUrl = await getDownloadURL(fileRef)
        
        // 儲存到 Firestore
        await addDoc(collection(db, 'tasks'), {
          imageUrl,
          mission: newTask.value.mission,
          createdAt: new Date()
        })
        
        newTask.value = { mission: '' }
        selectedFile.value = null
        showTaskForm.value = false
        await loadTasks()
        alert('新增成功！')
      } catch (error) {
        console.error('新增失敗:', error)
        alert('新增失敗，請重試')
      } finally {
        uploading.value = false
      }
    }
    
    // 處理任務卡點擊
    const handleTaskClick = (task) => {
      if (!isAdmin.value) return
      
      if (revealedTasks.value.has(task.id)) {
        revealedTasks.value.delete(task.id)
      } else {
        revealedTasks.value.add(task.id)
      }
    }
    
    // 檢查管理者密碼
    const checkAdminPassword = () => {
      if (adminPassword.value === ADMIN_PASSWORD) {
        isAdmin.value = true
        showAdminLogin.value = false
        adminPassword.value = ''
        adminError.value = ''
        alert('管理者模式已啟用')
      } else {
        adminError.value = '密碼錯誤'
      }
    }
    
    onMounted(() => {
      console.log('=== 應用程式啟動 ===')
      console.log('Firebase DB 配置:', db ? '已設定' : '未設定')
      loadIntros()
      loadTasks()
    })
    
    return {
      currentPage,
      showIntroForm,
      showTaskForm,
      showAdminLogin,
      showRulesModal,
      isAdmin,
      adminPassword,
      adminError,
      uploading,
      intros,
      newIntro,
      tasks,
      newTask,
      selectedFile,
      revealedTasks,
      showIntroModal,
      currentIntroIndex,
      showEditModal,
      editPassword,
      editVerified,
      editIntro,
      editError,
      showDeleteModal,
      deletePassword,
      deleteError,
      showPassword,
      showEditPassword,
      showDeletePassword,
      submitIntro,
      handleFileSelect,
      submitTask,
      handleTaskClick,
      checkAdminPassword,
      openIntroModal,
      closeIntroModal,
      prevIntro,
      nextIntro,
      startEditIntro,
      confirmEdit,
      saveEdit,
      cancelEdit,
      startDeleteIntro,
      confirmDelete
    }
  }
}
</script>

<style>
    body {
      box-sizing: border-box;
      margin: 0;
      padding: 20px;
      font-family: 'Arial', sans-serif;
      background: linear-gradient(135deg, #1a472a 0%, #2d5016 50%, #8b0000 100%);
      min-height: 100vh;
      position: relative;
      overflow-x: hidden;
    }

    body::before {
      content: '❄️';
      position: fixed;
      top: -50px;
      left: 10%;
      font-size: 3rem;
      animation: snowfall 10s linear infinite;
      opacity: 0.6;
    }

    body::after {
      content: '⭐';
      position: fixed;
      top: -50px;
      right: 15%;
      font-size: 2.5rem;
      animation: snowfall 12s linear infinite 2s;
      opacity: 0.7;
    }

    @keyframes snowfall {
      0% {
        transform: translateY(0) rotate(0deg);
        opacity: 0;
      }
      10% {
        opacity: 0.6;
      }
      90% {
        opacity: 0.6;
      }
      100% {
        transform: translateY(100vh) rotate(360deg);
        opacity: 0;
      }
    }

    * {
      box-sizing: border-box;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      background: linear-gradient(135deg, #c41e3a 0%, #165b33 100%);
      border-radius: 20px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3), 0 0 0 3px #ffd700;
      text-align: center;
      position: relative;
      overflow: hidden;
    }

    .header::before {
      content: '🎄';
      position: absolute;
      top: 10px;
      left: 20px;
      font-size: 2.5rem;
      animation: sway 3s ease-in-out infinite;
    }

    .header::after {
      content: '🎁';
      position: absolute;
      top: 10px;
      right: 20px;
      font-size: 2.5rem;
      animation: sway 3s ease-in-out infinite 1.5s;
    }

    @keyframes sway {
      0%, 100% {
        transform: rotate(-5deg);
      }
      50% {
        transform: rotate(5deg);
      }
    }

    .header h1 {
      color: #ffffff;
      margin-bottom: 20px;
      font-size: 2rem;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3), 0 0 20px rgba(255,215,0,0.5);
    }

    .nav {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .nav button {
      padding: 12px 24px;
      border: 2px solid #ffd700;
      border-radius: 10px;
      background: linear-gradient(135deg, #ffffff 0%, #f0e6d2 100%);
      color: #165b33;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s;
      font-weight: 600;
      box-shadow: 0 3px 10px rgba(0,0,0,0.2);
    }

    .nav button:hover {
      background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(255,215,0,0.4);
    }

    .nav button.active {
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      color: white;
      border-color: #ffd700;
      box-shadow: 0 5px 15px rgba(196,30,58,0.4);
    }

    .nav button.admin-btn {
      background: linear-gradient(135deg, #165b33 0%, #0f3d22 100%);
      color: white;
      border-color: #ffd700;
    }

    .nav button.admin-btn:hover {
      background: linear-gradient(135deg, #1a7a42 0%, #134d2a 100%);
    }

    .nav button.rules-btn {
      background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
      color: #165b33;
      border-color: #c41e3a;
      font-weight: 700;
    }

    .nav button.rules-btn:hover {
      background: linear-gradient(135deg, #ffed4e 0%, #ffe066 100%);
      transform: translateY(-3px);
      box-shadow: 0 8px 20px rgba(255,215,0,0.5);
    }

    .main {
      min-height: 400px;
    }

    .add-section {
      text-align: center;
      margin-bottom: 30px;
    }

    .add-btn {
      padding: 15px 40px;
      border: 3px solid #ffd700;
      border-radius: 25px;
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      color: white;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 5px 15px rgba(0,0,0,0.3), 0 0 20px rgba(255,215,0,0.3);
      transition: all 0.3s;
    }

    .add-btn:hover {
      transform: translateY(-3px) scale(1.05);
      box-shadow: 0 8px 20px rgba(0,0,0,0.4), 0 0 30px rgba(255,215,0,0.5);
    }

    .form-card {
      background: linear-gradient(135deg, #ffffff 0%, #fff5e6 100%);
      border-radius: 20px;
      padding: 30px;
      margin-bottom: 30px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2), 0 0 0 3px #c41e3a;
      border: 2px solid #ffd700;
    }

    .form-card h3 {
      color: #165b33;
      margin-bottom: 20px;
      text-align: center;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
    }

    .form-card textarea {
      width: 100%;
      padding: 15px;
      border: 2px solid #c41e3a;
      border-radius: 10px;
      margin-bottom: 15px;
      font-size: 1rem;
      font-family: inherit;
      resize: vertical;
      min-height: 60px;
      background: #ffffff;
    }

    .form-card textarea:focus {
      outline: none;
      border-color: #165b33;
      box-shadow: 0 0 10px rgba(22,91,51,0.3);
    }

    .password-input {
      width: 100%;
      padding: 15px;
      padding-right: 50px;
      border: 2px solid #c41e3a;
      border-radius: 10px;
      margin-bottom: 10px;
      font-size: 1rem;
      font-family: inherit;
      background: #ffffff;
    }

    .password-input:focus {
      outline: none;
      border-color: #165b33;
      box-shadow: 0 0 10px rgba(22,91,51,0.3);
    }

    .password-field {
      position: relative;
      width: 100%;
    }

    .password-field input {
      width: 100%;
      padding-right: 50px;
    }

    .password-toggle {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      padding: 5px 10px;
      line-height: 1;
      transition: all 0.3s;
    }

    .password-toggle:hover {
      transform: translateY(-50%) scale(1.2);
    }

    .password-toggle-modal {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      font-size: 1.3rem;
      cursor: pointer;
      padding: 5px 10px;
      line-height: 1;
      transition: all 0.3s;
    }

    .password-toggle-modal:hover {
      transform: translateY(-50%) scale(1.2);
    }

    .hint {
      color: #c41e3a;
      font-size: 0.9rem;
      margin-bottom: 15px;
      text-align: center;
      font-weight: 500;
    }

    .file-upload {
      margin-bottom: 15px;
    }

    .file-upload input {
      display: none;
    }

    .file-label {
      display: block;
      padding: 15px;
      border: 2px dashed #165b33;
      border-radius: 10px;
      text-align: center;
      cursor: pointer;
      color: #165b33;
      transition: all 0.3s;
      background: #f0fff4;
    }

    .file-label:hover {
      background: #e6ffe6;
      border-color: #c41e3a;
      color: #c41e3a;
    }

    .submit-btn {
      width: 100%;
      padding: 15px;
      border: 2px solid #ffd700;
      border-radius: 10px;
      background: linear-gradient(135deg, #165b33 0%, #0f3d22 100%);
      color: white;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    }

    .submit-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 15px rgba(22,91,51,0.4);
      background: linear-gradient(135deg, #1a7a42 0%, #134d2a 100%);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 20px;
    }

    .page:has(.intro-card-mini) .cards-grid {
      grid-template-columns: repeat(4, 1fr);
      gap: 25px;
    }

    /* 任務卡網格 - 一列2個 */
    .page:has(.task-card) .cards-grid {
      grid-template-columns: repeat(2, 1fr);
      gap: 30px;
    }

    .intro-card-mini {
      background: linear-gradient(135deg, #ffffff 0%, #fff5e6 100%);
      border-radius: 15px;
      padding: 50px 30px;
      min-height: 200px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      border: 2px solid #c41e3a;
      cursor: pointer;
      transition: all 0.3s;
      text-align: center;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .intro-card-mini::before {
      content: '🎅';
      position: absolute;
      top: -10px;
      right: -10px;
      font-size: 2rem;
      opacity: 0.2;
      pointer-events: none;
    }

    .intro-card-mini:hover {
      transform: translateY(-5px) rotate(2deg);
      box-shadow: 0 10px 25px rgba(196,30,58,0.3);
      border-color: #ffd700;
    }

    .intro-card-mini h4 {
      color: #165b33;
      margin: 0 0 10px 0;
      font-size: 1.1rem;
    }

    .intro-card-mini p {
      color: #666;
      margin: 5px 0;
      font-size: 0.9rem;
    }

    .card-number-large {
      font-size: 3.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 10px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
    }

    .click-hint {
      color: #165b33;
      font-size: 0.9rem;
      font-weight: 600;
      margin-top: 5px;
    }

    .card {
      background: linear-gradient(135deg, #ffffff 0%, #fff5e6 100%);
      border-radius: 15px;
      padding: 20px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      border: 2px solid #c41e3a;
      position: relative;
      overflow: hidden;
    }

    .card::after {
      content: '🎄';
      position: absolute;
      bottom: -10px;
      right: -10px;
      font-size: 3rem;
      opacity: 0.1;
    }

    .card h3 {
      color: #165b33;
      margin-top: 0;
      margin-bottom: 15px;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
    }

    .card p {
      color: #333;
      margin: 8px 0;
      line-height: 1.6;
    }

    .card img {
      max-width: 100%;
      border-radius: 10px;
      margin: 10px 0;
      border: 2px solid #ffd700;
    }

    /* 任務卡樣式 */
    .task-card {
      background: white;
      border-radius: 15px;
      overflow: hidden;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      border: 3px solid #c41e3a;
      transition: all 0.3s;
      position: relative;
      cursor: pointer;
    }

    .task-card:hover {
      transform: translateY(-5px) rotate(1deg);
      box-shadow: 0 10px 25px rgba(196,30,58,0.3);
      border-color: #ffd700;
    }

    .task-card img {
      width: 100%;
      height: 500px;
      object-fit: cover;
      display: block;
      border: none;
      margin: 0;
      border-radius: 0;
    }

    .task-card .card-number {
      position: absolute;
      top: 15px;
      right: 15px;
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 700;
      font-size: 1.1rem;
      box-shadow: 0 3px 10px rgba(0,0,0,0.3);
      border: 2px solid #ffd700;
    }

    .task-card.revealed img {
      filter: blur(3px) brightness(0.5);
    }

    .mission-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 30px;
      background: rgba(0,0,0,0.8);
    }

    .mission-text {
      background: transparent;
      color: white;
      font-size: 1.8rem;
      font-weight: 700;
      line-height: 1.8;
      text-align: center;
      text-shadow: 
        0 0 10px rgba(255,215,0,0.8),
        0 0 20px rgba(255,215,0,0.6),
        2px 2px 4px rgba(0,0,0,0.9);
      word-wrap: break-word;
      overflow-wrap: break-word;
      white-space: pre-wrap;
      max-width: 90%;
    }

    .card-actions {
      display: flex;
      gap: 10px;
      margin-top: 15px;
    }

    .card-actions button {
      flex: 1;
      padding: 10px;
      border: 2px solid #ffd700;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
    }

    .edit-btn {
      background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
      color: #165b33;
    }

    .edit-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 10px rgba(255,215,0,0.4);
    }

    .delete-btn {
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      color: white;
    }

    .delete-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 10px rgba(196,30,58,0.4);
    }

    .modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.6);
      backdrop-filter: blur(5px);
      z-index: 1000;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal.show {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-dark {
      background: rgba(0,0,0,0.85);
    }

    /* 字卡彈窗容器 */
    .modal-intro {
      background: transparent;
      max-width: 700px;
      width: 100%;
      position: relative;
    }

    /* 關閉按鈕 */
    .close-btn {
      position: absolute;
      top: -60px;
      right: 0;
      background: white;
      border: none;
      width: 45px;
      height: 45px;
      border-radius: 50%;
      font-size: 1.8rem;
      cursor: pointer;
      color: #333;
      transition: all 0.3s;
      z-index: 10;
      box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 3px solid #c41e3a;
    }

    .close-btn:hover {
      background: #c41e3a;
      color: white;
      transform: rotate(90deg) scale(1.1);
      box-shadow: 0 6px 20px rgba(196,30,58,0.5);
    }

    /* 字卡大卡片 */
    .intro-card-large {
      background: linear-gradient(135deg, #ffffff 0%, #fff5e6 100%);
      border-radius: 20px;
      padding: 50px 40px;
      box-shadow: 
        0 20px 60px rgba(0,0,0,0.4),
        0 0 0 5px #c41e3a,
        0 0 0 8px #ffd700;
      position: relative;
      overflow: hidden;
    }

    .intro-card-large::before {
      content: '🎄';
      position: absolute;
      top: -20px;
      right: -20px;
      font-size: 6rem;
      opacity: 0.1;
      pointer-events: none;
    }

    .intro-card-large::after {
      content: '🎅';
      position: absolute;
      bottom: -20px;
      left: -20px;
      font-size: 6rem;
      opacity: 0.1;
      pointer-events: none;
    }

    /* 字卡序號 */
    .card-number-display {
      text-align: center;
      font-size: 3rem;
      font-weight: 700;
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 30px;
    }

    /* 字卡內容容器 */
    .intro-content {
      margin-bottom: 30px;
    }

    /* 字卡內容行 */
    .intro-line-large {
      padding: 20px 25px;
      color: #333;
      font-size: 1.3rem;
      line-height: 1.8;
      border-bottom: 2px solid #ffd700;
      margin-bottom: 15px;
      background: rgba(255,255,255,0.7);
      border-radius: 10px;
      position: relative;
      transition: all 0.3s;
    }

    .intro-line-large:hover {
      background: rgba(255,247,230,0.9);
      transform: translateX(5px);
      box-shadow: 0 3px 10px rgba(196,30,58,0.2);
    }

    .intro-line-large:last-child {
      border-bottom: none;
      margin-bottom: 0;
    }

    .intro-line-large::before {
      content: '❄️';
      position: absolute;
      left: -5px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 1.2rem;
      opacity: 0.6;
    }

    /* 上一張/下一張按鈕容器 */
    .nav-buttons {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 25px;
      gap: 15px;
    }

    .nav-btn {
      padding: 15px 30px;
      border: 3px solid #ffd700;
      border-radius: 10px;
      background: linear-gradient(135deg, #ffffff 0%, #fff5e6 100%);
      color: #165b33;
      font-size: 1.1rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    }

    .nav-btn:hover:not(:disabled) {
      background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
      color: #165b33;
      transform: scale(1.05);
      box-shadow: 0 6px 15px rgba(255,215,0,0.4);
    }

    .nav-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
      border-color: #ccc;
    }

    .page-indicator {
      color: white;
      font-size: 1.3rem;
      font-weight: 700;
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      padding: 10px 25px;
      border-radius: 20px;
      border: 3px solid #ffd700;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    }

    .modal-content {
      background: linear-gradient(135deg, #ffffff 0%, #fff5e6 100%);
      border-radius: 20px;
      padding: 30px;
      max-width: 600px;
      width: 100%;
      box-shadow: 0 20px 60px rgba(0,0,0,0.4), 0 0 0 3px #ffd700;
      border: 3px solid #c41e3a;
      position: relative;
      max-height: 90vh;
      overflow-y: auto;
    }

    .modal-content::before {
      content: '⭐';
      position: absolute;
      top: 10px;
      left: 20px;
      font-size: 2rem;
      animation: twinkle 2s ease-in-out infinite;
    }

    .modal-content::after {
      content: '⭐';
      position: absolute;
      top: 10px;
      right: 20px;
      font-size: 2rem;
      animation: twinkle 2s ease-in-out infinite 1s;
    }

    @keyframes twinkle {
      0%, 100% {
        opacity: 1;
        transform: scale(1);
      }
      50% {
        opacity: 0.4;
        transform: scale(0.8);
      }
    }

    .modal-content h2 {
      color: #165b33;
      margin-top: 0;
      margin-bottom: 20px;
      text-align: center;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
    }

    .modal-content h3 {
      color: #165b33;
      margin-top: 0;
      margin-bottom: 25px;
      text-align: center;
      font-size: 1.8rem;
      font-weight: 700;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
      position: relative;
      padding-bottom: 15px;
    }

    .modal-content h3::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60px;
      height: 3px;
      background: linear-gradient(90deg, #c41e3a 0%, #ffd700 50%, #c41e3a 100%);
      border-radius: 2px;
    }

    .modal-content input {
      width: 100%;
      padding: 15px 20px;
      border: 3px solid #ffd700;
      border-radius: 12px;
      font-size: 1.1rem;
      margin-bottom: 20px;
      background: white;
      color: #333;
      transition: all 0.3s;
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
    }

    .modal-content input:focus {
      outline: none;
      border-color: #c41e3a;
      box-shadow: 
        inset 0 2px 4px rgba(0,0,0,0.1),
        0 0 0 3px rgba(196,30,58,0.2);
      transform: translateY(-2px);
    }

    .modal-content input::placeholder {
      color: #999;
    }

    .modal-buttons {
      display: flex;
      gap: 15px;
      margin-top: 20px;
    }

    .modal-buttons button {
      flex: 1;
      padding: 15px;
      border: none;
      border-radius: 12px;
      font-size: 1.1rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    }

    .modal-buttons .submit-btn {
      background: linear-gradient(135deg, #165b33 0%, #0f3d22 100%);
      color: white;
      border: 3px solid #ffd700;
    }

    .modal-buttons .submit-btn:hover {
      background: linear-gradient(135deg, #1a7a42 0%, #134d2a 100%);
      transform: translateY(-3px);
      box-shadow: 0 6px 15px rgba(22,91,51,0.4);
    }

    .modal-buttons .cancel-btn {
      background: linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%);
      color: #666;
      border: 3px solid #ddd;
    }

    .modal-buttons .cancel-btn:hover {
      background: linear-gradient(135deg, #f8f8f8 0%, #e8e8e8 100%);
      transform: translateY(-3px);
      box-shadow: 0 6px 15px rgba(0,0,0,0.15);
    }

    .error {
      color: #c41e3a;
      text-align: center;
      margin-top: 15px;
      font-weight: 600;
      font-size: 1rem;
      background: rgba(196,30,58,0.1);
      padding: 12px;
      border-radius: 8px;
      border: 2px solid #c41e3a;
    }

    /* 遊戲規則彈窗樣式 */
    .rules-modal-content {
      background: linear-gradient(135deg, #ffffff 0%, #fff5e6 100%);
      border-radius: 20px;
      padding: 40px;
      max-width: 800px;
      width: 95%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 
        0 20px 60px rgba(0,0,0,0.4),
        0 0 0 5px #c41e3a,
        0 0 0 8px #ffd700;
      position: relative;
    }

    .rules-modal-content h2 {
      text-align: center;
      color: #c41e3a;
      font-size: 1.8rem;
      margin-bottom: 30px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
      padding-bottom: 20px;
      border-bottom: 3px solid #ffd700;
    }

    .rules-section {
      color: #333;
      line-height: 1.8;
    }

    .info-box {
      background: linear-gradient(135deg, #165b33 0%, #0f3d22 100%);
      padding: 20px;
      border-radius: 12px;
      margin-bottom: 25px;
      border: 3px solid #ffd700;
    }

    .info-box p {
      color: white;
      margin: 8px 0;
      font-size: 1.1rem;
    }

    .intro-text {
      background: rgba(255,215,0,0.1);
      padding: 15px;
      border-left: 4px solid #ffd700;
      border-radius: 8px;
      margin-bottom: 25px;
      color: #333;
    }

    .rule-block {
      background: white;
      padding: 25px;
      border-radius: 15px;
      margin-bottom: 20px;
      border: 3px solid #ffd700;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }

    .rule-block h3 {
      color: #165b33;
      font-size: 1.5rem;
      margin-top: 0;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 2px solid #ffd700;
    }

    .rule-item {
      display: flex;
      gap: 15px;
      margin-bottom: 20px;
      align-items: flex-start;
    }

    .rule-item .number {
      font-size: 1.5rem;
      flex-shrink: 0;
    }

    .rule-item .rule-content {
      flex: 1;
    }

    .rule-item .rule-content strong {
      color: #c41e3a;
      display: block;
      margin-bottom: 8px;
      font-size: 1.1rem;
    }

    .rule-item .rule-content p {
      margin: 8px 0;
      color: #555;
    }

    .rule-item .rule-content .note {
      color: #999;
      font-size: 0.95rem;
      font-style: italic;
    }

    .checklist {
      list-style: none;
      padding-left: 0;
    }

    .checklist li {
      padding: 10px 0;
      padding-left: 30px;
      position: relative;
      color: #333;
    }

    .checklist li::before {
      content: '✓';
      position: absolute;
      left: 0;
      color: #165b33;
      font-weight: 700;
      font-size: 1.2rem;
    }

    .warning-box {
      background: rgba(196,30,58,0.05);
      padding: 20px;
      border-radius: 10px;
      border: 2px solid #c41e3a;
      margin-top: 15px;
    }

    .warning-box p {
      margin: 10px 0;
      color: #333;
    }

    .warning-box .example {
      background: white;
      padding: 12px;
      border-radius: 8px;
      margin: 10px 0;
      font-size: 0.95rem;
      color: #666;
    }

    .warning-box ul {
      margin: 10px 0;
      padding-left: 20px;
    }

    .warning-box li {
      color: #555;
      margin: 5px 0;
    }

    .attention-block {
      background: linear-gradient(135deg, #fff5e6 0%, #ffe9cc 100%);
      border-color: #c41e3a;
    }

    .attention-block ul {
      list-style: none;
      padding-left: 0;
    }

    .attention-block li {
      padding: 12px 0;
      padding-left: 35px;
      position: relative;
      color: #333;
      line-height: 1.6;
    }

    .attention-block li::before {
      content: '⚠️';
      position: absolute;
      left: 0;
      font-size: 1.2rem;
    }

    .close-rules-btn {
      width: 100%;
      padding: 18px;
      border: 3px solid #ffd700;
      border-radius: 15px;
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      color: white;
      font-size: 1.2rem;
      font-weight: 700;
      cursor: pointer;
      margin-top: 30px;
      transition: all 0.3s;
      box-shadow: 0 5px 15px rgba(196,30,58,0.3);
    }

    .close-rules-btn:hover {
      background: linear-gradient(135deg, #e02444 0%, #a00000 100%);
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(196,30,58,0.5);
    }

    .modal-content img {
      max-width: 100%;
      border-radius: 10px;
      margin: 15px 0;
      border: 3px solid #ffd700;
    }

    .modal-content p {
      color: #333;
      line-height: 1.8;
      margin: 15px 0;
    }

    .close-modal {
      width: 100%;
      padding: 15px;
      border: 2px solid #ffd700;
      border-radius: 10px;
      background: linear-gradient(135deg, #c41e3a 0%, #8b0000 100%);
      color: white;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      margin-top: 20px;
    }

    .close-modal:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(196,30,58,0.4);
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #ffffff;
    }

    .empty-state .emoji {
      font-size: 4rem;
      margin-bottom: 20px;
      display: block;
    }

    .empty-state h3 {
      color: #ffffff;
      margin-bottom: 10px;
      font-size: 1.5rem;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }

    .empty-state p {
      color: #ffd700;
      font-size: 1.1rem;
    }

    @media (max-width: 768px) {
      /* 手機版字卡 - 2列 */
      .page:has(.intro-card-mini) .cards-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 15px;
      }

      .intro-card-mini {
        padding: 30px 15px;
        min-height: 150px;
      }

      .card-number-large {
        font-size: 2.5rem;
      }
      
      /* 手機版任務卡 - 1列 */
      .page:has(.task-card) .cards-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }

      .task-card img {
        height: 350px;
      }

      .header h1 {
        font-size: 1.5rem;
      }

      .nav {
        flex-direction: column;
      }

      .nav button {
        width: 100%;
      }
    }

    /* 平板版 */
    @media (min-width: 769px) and (max-width: 1024px) {
      /* 平板字卡 - 3列 */
      .page:has(.intro-card-mini) .cards-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
      }

      .intro-card-mini {
        padding: 40px 25px;
        min-height: 180px;
      }
      
      /* 平板任務卡 - 2列 */
      .page:has(.task-card) .cards-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 25px;
      }

      .task-card img {
        height: 400px;
      }
    }
  </style>