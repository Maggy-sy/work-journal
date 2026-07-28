<template>
  <div class="index-page">
    <!-- 欢迎卡片 -->
    <div class="welcome-card">
      <div class="welcome-info">
        <h2 class="greeting">{{ greeting }}</h2>
        <p class="date-text">{{ todayText }}</p>
      </div>
      <div class="welcome-icon">📝</div>
    </div>

    <!-- 数据统计 -->
    <div class="stats-grid">
      <div class="stat-card" @click="$router.push('/record')">
        <div class="stat-num">{{ stats.totalRecords }}</div>
        <div class="stat-label">总记录</div>
      </div>
      <div class="stat-card" @click="$router.push('/record')">
        <div class="stat-num">{{ stats.todayRecords }}</div>
        <div class="stat-label">今日记录</div>
      </div>
      <div class="stat-card" @click="$router.push('/sop')">
        <div class="stat-num">{{ stats.totalSops }}</div>
        <div class="stat-label">SOP数量</div>
      </div>
      <div class="stat-card" @click="$router.push('/report')">
        <div class="stat-num">{{ stats.weekRecords }}</div>
        <div class="stat-label">本周记录</div>
      </div>
    </div>

    <!-- 快捷功能 -->
    <div class="card">
      <div class="section-title">🚀 快捷功能</div>
      <div class="quick-grid">
        <div class="quick-item" @click="$router.push('/record')">
          <div class="quick-icon">✏️</div>
          <div class="quick-text">写记录</div>
        </div>
        <div class="quick-item" @click="$router.push('/report')">
          <div class="quick-icon">📊</div>
          <div class="quick-text">看报表</div>
        </div>
        <div class="quick-item" @click="$router.push('/ai')">
          <div class="quick-icon">🤖</div>
          <div class="quick-text">问AI</div>
        </div>
        <div class="quick-item" @click="$router.push('/sop')">
          <div class="quick-icon">📋</div>
          <div class="quick-text">查SOP</div>
        </div>
      </div>
    </div>

    <!-- 最近记录 -->
    <div class="card">
      <div class="section-title">
        📅 最近记录
        <span class="more-btn" @click="$router.push('/record')">全部 →</span>
      </div>
      <div v-if="recentRecords.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <div class="empty-text">暂无记录，快去添加吧</div>
      </div>
      <div v-else>
        <div v-for="record in recentRecords" :key="record.id" class="record-item">
          <div class="record-header">
            <span class="record-type" :class="`type-${record.type}`">{{ typeLabels[record.type] }}</span>
            <span class="record-date">{{ record.date }}</span>
          </div>
          <div class="record-content">{{ record.content }}</div>
          <div v-if="record.tags && record.tags.length" class="record-tags">
            <span v-for="tag in record.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 数据备份 -->
    <div class="card">
      <div class="section-title">💾 数据管理</div>
      <button class="btn btn-outline btn-block" @click="handleBackup">导出备份数据</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { dataManager } from '../utils/dataManager.js'
import { reportGenerator } from '../utils/reportGenerator.js'

const workRecords = ref([])
const sops = ref([])

const typeLabels = {
  work: '工作',
  meeting: '会议',
  study: '学习'
}

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

const todayText = computed(() => {
  const now = new Date()
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 周${weekDays[now.getDay()]}`
})

const stats = computed(() => {
  const today = reportGenerator.getToday()
  const weekStart = reportGenerator.getWeekStart()
  return {
    totalRecords: workRecords.value.length,
    todayRecords: workRecords.value.filter(r => r.date === today).length,
    totalSops: sops.value.length,
    weekRecords: workRecords.value.filter(r => r.date >= weekStart).length
  }
})

const recentRecords = computed(() => workRecords.value.slice(0, 5))

const loadData = () => {
  workRecords.value = dataManager.getWorkRecords()
  sops.value = dataManager.getSops()
}

const handleBackup = () => {
  dataManager.downloadBackup()
}

onMounted(loadData)
</script>

<style scoped>
.welcome-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 16px;
  margin: 12px;
  background: linear-gradient(135deg, var(--primary-color), #5ac8fa);
  border-radius: 14px;
  color: #fff;
  box-shadow: 0 4px 14px rgba(0,122,255,0.25);
}

.welcome-icon {
  font-size: 36px;
}

.greeting {
  font-size: 22px;
  margin-bottom: 6px;
}

.date-text {
  font-size: 13px;
  opacity: 0.85;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 0 12px;
}

.stat-card {
  background: #fff;
  border-radius: 10px;
  padding: 12px 4px;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  cursor: pointer;
}

.stat-num {
  font-size: 22px;
  font-weight: 700;
  color: var(--primary-color);
}

.stat-label {
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 4px;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s;
}

.quick-item:active {
  background: #f0f0f0;
}

.quick-icon {
  font-size: 28px;
  margin-bottom: 6px;
}

.quick-text {
  font-size: 12px;
  color: var(--text-primary);
}

.more-btn {
  margin-left: auto;
  font-size: 13px;
  color: var(--primary-color);
  font-weight: normal;
  cursor: pointer;
}

.record-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.record-item:last-child {
  border-bottom: none;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.record-type {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.type-work { background: #e8f5e9; color: #4caf50; }
.type-meeting { background: #e3f2fd; color: #2196f3; }
.type-study { background: #fff3e0; color: #ff9800; }

.record-date {
  font-size: 12px;
  color: var(--text-placeholder);
}

.record-content {
  font-size: 14px;
  color: var(--text-primary);
  line-height: 1.5;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.record-tags {
  display: flex;
  flex-wrap: wrap;
}
</style>
