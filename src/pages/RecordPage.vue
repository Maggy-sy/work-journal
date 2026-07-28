<template>
  <div class="record-page">
    <!-- 记录表单 -->
    <div class="card">
      <div class="section-title">✏️ 新增记录</div>
      
      <div class="input-group">
        <label class="input-label">记录类型</label>
        <div class="type-selector">
          <div
            v-for="opt in typeOptions"
            :key="opt.value"
            class="type-option"
            :class="{ active: form.type === opt.value }"
            @click="form.type = opt.value"
          >
            <span class="type-emoji">{{ opt.icon }}</span>
            <span>{{ opt.label }}</span>
          </div>
        </div>
      </div>

      <div class="input-group">
        <label class="input-label">日期</label>
        <input type="date" v-model="form.date" class="input-field" />
      </div>

      <div class="input-group">
        <label class="input-label">详细内容</label>
        <textarea
          v-model="form.content"
          class="textarea-field"
          placeholder="记录今天的工作内容、会议要点或学习心得..."
          maxlength="2000"
        ></textarea>
        <div class="char-count">{{ form.content.length }}/2000</div>
      </div>

      <div class="input-group">
        <label class="input-label">标签</label>
        <div class="tags-container">
          <span
            v-for="tag in allTags"
            :key="tag"
            class="tag"
            :class="{ 'tag-selected': form.tags.includes(tag) }"
            @click="toggleTag(tag)"
          >{{ tag }}</span>
        </div>
        <div class="add-tag-row" v-if="showAddTag">
          <input
            v-model="newTag"
            class="input-field"
            placeholder="输入新标签"
            @keyup.enter="confirmAddTag"
          />
          <button class="btn btn-primary btn-sm" @click="confirmAddTag">添加</button>
        </div>
        <button class="btn btn-outline btn-sm" @click="showAddTag = !showAddTag">
          {{ showAddTag ? '取消' : '+ 新标签' }}
        </button>
      </div>

      <button class="btn btn-primary btn-block" @click="handleSave">💾 保存记录</button>
    </div>

    <!-- 历史记录列表 -->
    <div class="card">
      <div class="section-title">📅 历史记录（{{ records.length }}）</div>
      <div v-if="records.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <div class="empty-text">暂无记录</div>
      </div>
      <div v-else>
        <div v-for="record in records" :key="record.id" class="record-item">
          <div class="record-header">
            <span class="record-type" :class="`type-${record.type}`">{{ typeLabels[record.type] }}</span>
            <span class="record-date">{{ record.date }}</span>
          </div>
          <div class="record-content">{{ record.content }}</div>
          <div v-if="record.tags && record.tags.length" class="record-tags">
            <span v-for="tag in record.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
          <div class="record-actions">
            <button class="btn btn-danger btn-sm" @click="handleDelete(record.id)">删除</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="toastMsg" class="toast">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { dataManager } from '../utils/dataManager.js'
import { reportGenerator } from '../utils/reportGenerator.js'

const typeOptions = [
  { value: 'work', label: '工作内容', icon: '💼' },
  { value: 'meeting', label: '会议记录', icon: '👥' },
  { value: 'study', label: '学习心得', icon: '📚' }
]

const typeLabels = {
  work: '工作',
  meeting: '会议',
  study: '学习'
}

const form = ref({
  type: 'work',
  date: reportGenerator.getToday(),
  content: '',
  tags: []
})

const records = ref([])
const allTags = ref([])
const showAddTag = ref(false)
const newTag = ref('')
const toastMsg = ref('')

const loadData = () => {
  records.value = dataManager.getWorkRecords()
  allTags.value = dataManager.getTags()
}

const toggleTag = (tag) => {
  const idx = form.value.tags.indexOf(tag)
  if (idx >= 0) {
    form.value.tags.splice(idx, 1)
  } else {
    form.value.tags.push(tag)
  }
}

const confirmAddTag = () => {
  const tag = newTag.value.trim()
  if (tag) {
    dataManager.addTag(tag)
    allTags.value = dataManager.getTags()
    form.value.tags.push(tag)
    newTag.value = ''
    showAddTag.value = false
    showToast('标签已添加')
  }
}

const handleSave = () => {
  if (!form.value.content.trim()) {
    showToast('请输入记录内容')
    return
  }
  dataManager.addWorkRecord({
    type: form.value.type,
    date: form.value.date,
    content: form.value.content.trim(),
    tags: [...form.value.tags]
  })
  showToast('保存成功 ✓')
  // 重置表单
  form.value.content = ''
  form.value.tags = []
  loadData()
}

const handleDelete = (id) => {
  if (confirm('确认删除这条记录？')) {
    dataManager.deleteWorkRecord(id)
    loadData()
    showToast('已删除')
  }
}

const showToast = (msg) => {
  toastMsg.value = msg
  setTimeout(() => { toastMsg.value = '' }, 1500)
}

onMounted(loadData)
</script>

<style scoped>
.type-selector {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
}

.type-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 4px;
  border: 2px solid var(--border-color);
  border-radius: 8px;
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.type-option.active {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background: var(--primary-light);
}

.type-emoji {
  font-size: 22px;
  margin-bottom: 4px;
}

.char-count {
  text-align: right;
  font-size: 12px;
  color: var(--text-placeholder);
  margin-top: 4px;
}

.tags-container {
  margin-bottom: 8px;
}

.add-tag-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}

.add-tag-row .input-field {
  flex: 1;
}

.record-item {
  padding: 14px 0;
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
  margin-bottom: 8px;
  white-space: pre-wrap;
}

.record-tags {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.record-actions {
  display: flex;
  justify-content: flex-end;
}
</style>
