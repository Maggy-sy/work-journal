<template>
  <div class="report-page">
    <!-- 报表类型选择 -->
    <div class="card">
      <div class="section-title">📊 报表生成</div>
      
      <div class="report-type-selector">
        <div
          v-for="opt in reportTypes"
          :key="opt.value"
          class="report-type-item"
          :class="{ active: reportType === opt.value }"
          @click="switchType(opt.value)"
        >
          <span class="rt-icon">{{ opt.icon }}</span>
          <span class="rt-label">{{ opt.label }}</span>
        </div>
      </div>

      <!-- 日期选择 -->
      <div class="input-group" v-if="reportType === 'daily'">
        <label class="input-label">选择日期</label>
        <input type="date" v-model="dailyDate" class="input-field" />
      </div>

      <div class="input-group" v-if="reportType === 'weekly'">
        <label class="input-label">选择周（周一日期）</label>
        <input type="date" v-model="weeklyStart" class="input-field" />
        <p class="date-hint">所选日期所在周：{{ weeklyStart }} ~ {{ weeklyEnd }}</p>
      </div>

      <div class="input-group" v-if="reportType === 'monthly'">
        <label class="input-label">选择月份</label>
        <div class="month-selector">
          <select v-model="selectedYear" class="select-field" style="flex:1">
            <option v-for="y in years" :key="y" :value="y">{{ y }}年</option>
          </select>
          <select v-model="selectedMonth" class="select-field" style="flex:1">
            <option v-for="m in 12" :key="m" :value="m">{{ m }}月</option>
          </select>
        </div>
      </div>

      <button class="btn btn-primary btn-block" @click="handleGenerate">📈 生成报表</button>
    </div>

    <!-- 报表内容 -->
    <div v-if="reportContent" class="card">
      <div class="section-title">
        📄 报表内容
        <span class="more-btn" @click="copyReport">复制</span>
      </div>
      <div class="report-content">{{ reportContent }}</div>
    </div>

    <!-- 数据可视化 -->
    <div v-if="reportContent" class="card">
      <div class="section-title">📊 数据统计</div>
      <div class="chart-container">
        <canvas ref="chartCanvas" class="chart-canvas"></canvas>
      </div>
    </div>

    <div v-if="toastMsg" class="toast">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { dataManager } from '../utils/dataManager.js'
import { reportGenerator } from '../utils/reportGenerator.js'

const reportTypes = [
  { value: 'daily', label: '日报', icon: '📅' },
  { value: 'weekly', label: '周报', icon: '📋' },
  { value: 'monthly', label: '月报', icon: '📈' }
]

const reportType = ref('daily')
const dailyDate = ref(reportGenerator.getToday())
const weeklyStart = ref(reportGenerator.getWeekStart())
const selectedYear = ref(new Date().getFullYear())
const selectedMonth = ref(new Date().getMonth() + 1)
const reportContent = ref('')
const toastMsg = ref('')
const chartCanvas = ref(null)

const years = computed(() => {
  const current = new Date().getFullYear()
  return [current - 1, current, current + 1]
})

const weeklyEnd = computed(() => {
  return reportGenerator._addDays(weeklyStart.value, 6)
})

const switchType = (type) => {
  reportType.value = type
  reportContent.value = ''
}

const handleGenerate = () => {
  let content = ''
  if (reportType.value === 'daily') {
    content = reportGenerator.generateDailyReport(dailyDate.value)
  } else if (reportType.value === 'weekly') {
    content = reportGenerator.generateWeeklyReport(weeklyStart.value)
  } else {
    content = reportGenerator.generateMonthlyReport(selectedYear.value, selectedMonth.value)
  }
  reportContent.value = content

  // 绘制图表
  nextTick(() => {
    drawChart()
  })
}

const copyReport = async () => {
  try {
    await navigator.clipboard.writeText(reportContent.value)
    showToast('已复制到剪贴板 ✓')
  } catch {
    // 降级方案
    const ta = document.createElement('textarea')
    ta.value = reportContent.value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    showToast('已复制 ✓')
  }
}

const drawChart = () => {
  const canvas = chartCanvas.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  const dpr = window.devicePixelRatio || 1
  const width = canvas.offsetWidth
  const height = 200
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.height = height + 'px'
  ctx.scale(dpr, dpr)

  // 获取数据
  let records = []
  if (reportType.value === 'daily') {
    records = dataManager.getRecordsByDate(dailyDate.value)
  } else if (reportType.value === 'weekly') {
    records = dataManager.getRecordsByDateRange(weeklyStart.value, weeklyEnd.value)
  } else {
    records = dataManager.getRecordsByDateRange(
      `${selectedYear.value}-${String(selectedMonth.value).padStart(2,'0')}-01`,
      `${selectedYear.value}-${String(selectedMonth.value).padStart(2,'0')}-31`
    )
  }

  // 按类型统计
  const typeData = { work: 0, meeting: 0, study: 0 }
  records.forEach(r => {
    if (typeData[r.type] !== undefined) typeData[r.type]++
  })

  const labels = ['工作内容', '会议记录', '学习心得']
  const data = [typeData.work, typeData.meeting, typeData.study]
  const colors = ['#4caf50', '#2196f3', '#ff9800']
  const maxValue = Math.max(...data, 1)

  // 绘制柱状图
  const barWidth = (width - 60) / data.length * 0.6
  const gap = (width - 60) / data.length

  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, width, height)

  // 坐标轴
  ctx.strokeStyle = '#e0e0e0'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(30, 10)
  ctx.lineTo(30, height - 30)
  ctx.lineTo(width - 10, height - 30)
  ctx.stroke()

  // 绘制柱子
  data.forEach((val, i) => {
    const barHeight = val > 0 ? (val / maxValue) * (height - 50) : 0
    const x = 40 + i * gap + (gap - barWidth) / 2
    const y = height - 30 - barHeight

    ctx.fillStyle = colors[i]
    ctx.fillRect(x, y, barWidth, barHeight)

    // 数值
    ctx.fillStyle = '#333'
    ctx.font = 'bold 14px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(val, x + barWidth / 2, y - 6)

    // 标签
    ctx.font = '11px sans-serif'
    ctx.fillStyle = '#666'
    ctx.fillText(labels[i], x + barWidth / 2, height - 12)
  })
}

const showToast = (msg) => {
  toastMsg.value = msg
  setTimeout(() => { toastMsg.value = '' }, 1500)
}
</script>

<style scoped>
.report-type-selector {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

.report-type-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 4px;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.report-type-item.active {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: var(--primary-light);
}

.rt-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.month-selector {
  display: flex;
  gap: 8px;
}

.date-hint {
  font-size: 12px;
  color: var(--text-placeholder);
  margin-top: 4px;
}

.more-btn {
  margin-left: auto;
  font-size: 13px;
  color: var(--primary-color);
  font-weight: normal;
  cursor: pointer;
}

.report-content {
  font-size: 13px;
  line-height: 1.8;
  color: var(--text-primary);
  background: #f9f9f9;
  padding: 12px;
  border-radius: 8px;
  white-space: pre-wrap;
  font-family: 'Menlo', 'Consolas', monospace;
}

.chart-container {
  width: 100%;
  overflow: hidden;
}

.chart-canvas {
  width: 100%;
  height: 200px;
}
</style>
