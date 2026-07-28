<template>
  <div class="ai-page">
    <!-- AI 对话区 -->
    <div class="card ai-chat-card">
      <div class="section-title">🤖 AI 助手</div>
      <p class="ai-desc">基于你的工作记录提供智能问答，记录越详细，回答越精准</p>

      <!-- 对话历史 -->
      <div class="chat-history" ref="chatHistory">
        <div v-if="aiHistory.length === 0" class="empty-state">
          <div class="empty-icon">🤖</div>
          <div class="empty-text">向AI助手提问吧！</div>
        </div>
        <div v-for="item in aiHistory" :key="item.id" class="chat-item">
          <div class="chat-msg user-msg">
            <div class="chat-role">我</div>
            <div class="chat-bubble user-bubble">{{ item.question }}</div>
          </div>
          <div class="chat-msg ai-msg">
            <div class="chat-role">AI</div>
            <div class="chat-bubble ai-bubble">{{ item.answer }}</div>
          </div>
        </div>
      </div>

      <!-- 快捷问题 -->
      <div v-if="aiHistory.length === 0" class="quick-questions">
        <div class="section-title" style="font-size:14px">💡 快捷问题</div>
        <div class="quick-q-list">
          <div v-for="q in quickQuestions" :key="q" class="quick-q-item" @click="askQuestion(q)">
            {{ q }}
          </div>
        </div>
      </div>

      <!-- 输入框 -->
      <div class="chat-input-area">
        <input
          v-model="question"
          class="chat-input"
          placeholder="输入你的问题..."
          @keyup.enter="askQuestion(question)"
        />
        <button class="btn btn-primary" @click="askQuestion(question)" :disabled="loading">
          {{ loading ? '思考中...' : '发送' }}
        </button>
      </div>

      <button class="btn btn-outline btn-sm" @click="clearHistory" v-if="aiHistory.length > 0">
        清空记录
      </button>
    </div>

    <div v-if="toastMsg" class="toast">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { dataManager } from '../utils/dataManager.js'

const question = ref('')
const aiHistory = ref([])
const loading = ref(false)
const toastMsg = ref('')
const chatHistory = ref(null)

const quickQuestions = [
  '今天我做了什么？',
  '本周工作总结',
  '我有哪些未完成的工作？',
  '最近参加了哪些会议？',
  '统计我的工作类型分布'
]

const askQuestion = async (q) => {
  if (!q || !q.trim() || loading.value) return
  loading.value = true
  const questionText = q.trim()
  question.value = ''

  // 模拟AI回答（基于本地数据）
  const answer = generateAnswer(questionText)

  dataManager.addAiHistory({
    question: questionText,
    answer
  })
  aiHistory.value = dataManager.getAiHistory()
  loading.value = false

  // 滚动到底部
  nextTick(() => {
    if (chatHistory.value) {
      chatHistory.value.scrollTop = chatHistory.value.scrollHeight
    }
  })
}

const generateAnswer = (q) => {
  const records = dataManager.getWorkRecords()
  const today = new Date().toISOString().slice(0, 10)

  // 简单关键词匹配
  if (q.includes('今天') || q.includes('今日')) {
    const todayRecords = records.filter(r => r.date === today)
    if (todayRecords.length === 0) return '今天还没有记录工作内容哦。点击「记录」页添加吧！'
    return `今天共记录${todayRecords.length}条：\n` + todayRecords.map((r, i) => {
      const typeMap = { work: '工作', meeting: '会议', study: '学习' }
      return `${i+1}. [${typeMap[r.type]||r.type}] ${r.content}`
    }).join('\n')
  }

  if (q.includes('本周') || q.includes('这周')) {
    const now = new Date()
    const day = now.getDay() || 7
    const monday = new Date(now)
    monday.setDate(now.getDate() - day + 1)
    const weekStart = monday.toISOString().slice(0, 10)
    const weekRecords = records.filter(r => r.date >= weekStart)
    if (weekRecords.length === 0) return '本周还没有记录工作内容哦。'
    const typeCount = { work: 0, meeting: 0, study: 0 }
    weekRecords.forEach(r => { if (typeCount[r.type] !== undefined) typeCount[r.type]++ })
    return `本周共记录${weekRecords.length}条。\n工作内容${typeCount.work}条，会议记录${typeCount.meeting}条，学习心得${typeCount.study}条。`
  }

  if (q.includes('会议')) {
    const meetingRecords = records.filter(r => r.type === 'meeting')
    if (meetingRecords.length === 0) return '暂无会议记录。'
    return `共有${meetingRecords.length}条会议记录：\n` + meetingRecords.slice(0, 5).map((r, i) => {
      return `${i+1}. ${r.date} - ${r.content.slice(0, 50)}`
    }).join('\n')
  }

  if (q.includes('统计') || q.includes('分布')) {
    if (records.length === 0) return '暂无记录数据。'
    const typeCount = { work: 0, meeting: 0, study: 0 }
    records.forEach(r => { if (typeCount[r.type] !== undefined) typeCount[r.type]++ })
    const total = records.length
    return `工作记录统计：\n总计：${total}条\n工作内容：${typeCount.work}条（${Math.round(typeCount.work/total*100)}%）\n会议记录：${typeCount.meeting}条（${Math.round(typeCount.meeting/total*100)}%）\n学习心得：${typeCount.study}条（${Math.round(typeCount.study/total*100)}%）`
  }

  if (q.includes('未完成') || q.includes('待办')) {
    return '当前版本暂不支持待办标记功能。建议在记录内容中标注「待办」或「进行中」关键词，后续可搜索查找。'
  }

  // 默认回答
  if (records.length === 0) {
    return '您好！您还没有任何工作记录。请先到「记录」页面添加工作内容，我可以帮您分析和总结。'
  }

  return `您好！您目前共有${records.length}条工作记录。您可以问我：\n- 今天/本周做了什么\n- 参加了哪些会议\n- 工作类型统计分布\n- 等更多问题`
}

const clearHistory = () => {
  if (confirm('确认清空AI对话记录？')) {
    dataManager.clearAiHistory()
    aiHistory.value = []
    showToast('已清空')
  }
}

const showToast = (msg) => {
  toastMsg.value = msg
  setTimeout(() => { toastMsg.value = '' }, 1500)
}

onMounted(() => {
  aiHistory.value = dataManager.getAiHistory()
})
</script>

<style scoped>
.ai-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.chat-history {
  max-height: 400px;
  overflow-y: auto;
  margin-bottom: 12px;
}

.chat-item {
  margin-bottom: 8px;
}

.chat-msg {
  margin-bottom: 10px;
}

.chat-role {
  font-size: 11px;
  color: var(--text-placeholder);
  margin-bottom: 4px;
  padding-left: 4px;
}

.chat-bubble {
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.user-bubble {
  background: var(--primary-color);
  color: #fff;
  margin-left: 40px;
  border-bottom-right-radius: 4px;
}

.ai-bubble {
  background: #f0f0f0;
  color: var(--text-primary);
  margin-right: 40px;
  border-bottom-left-radius: 4px;
}

.quick-questions {
  margin-bottom: 12px;
}

.quick-q-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-q-item {
  padding: 10px 14px;
  background: var(--primary-light);
  color: var(--primary-color);
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: transform 0.1s;
}

.quick-q-item:active {
  transform: scale(0.97);
}

.chat-input-area {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.chat-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid var(--border-color);
  border-radius: 20px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.chat-input:focus {
  border-color: var(--primary-color);
}
</style>
