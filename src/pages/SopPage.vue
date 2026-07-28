<template>
  <div class="sop-page">
    <!-- SOP 列表 -->
    <div class="card">
      <div class="section-title">
        📋 SOP管理
        <span class="more-btn" @click="showForm = !showForm">{{ showForm ? '取消' : '+ 新增' }}</span>
      </div>

      <!-- 新增/编辑表单 -->
      <div v-if="showForm" class="sop-form">
        <div class="input-group">
          <label class="input-label">标题</label>
          <input v-model="form.title" class="input-field" placeholder="SOP标题" />
        </div>
        <div class="input-group">
          <label class="input-label">内容</label>
          <textarea v-model="form.content" class="textarea-field" placeholder="SOP详细内容..." style="min-height:150px"></textarea>
        </div>
        <div class="input-group">
          <label class="input-label">标签</label>
          <input v-model="form.tag" class="input-field" placeholder="输入标签，如：流程、规范" />
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" @click="handleSave">保存</button>
          <button class="btn btn-outline" v-if="form.id" @click="resetForm">取消编辑</button>
        </div>
      </div>

      <!-- SOP列表 -->
      <div v-if="sops.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-text">暂无SOP，点击右上角添加</div>
      </div>
      <div v-else class="sop-list">
        <div v-for="sop in sops" :key="sop.id" class="sop-item">
          <div class="sop-header">
            <div class="sop-title">{{ sop.title }}</div>
            <div class="sop-actions">
              <button class="btn btn-outline btn-sm" @click="editSop(sop)">编辑</button>
              <button class="btn btn-danger btn-sm" @click="handleDelete(sop.id)">删除</button>
            </div>
          </div>
          <div class="sop-content">{{ sop.content }}</div>
          <div v-if="sop.tag" class="sop-tag-row">
            <span class="tag">{{ sop.tag }}</span>
          </div>
          <div class="sop-date">创建于 {{ formatDate(sop.createdAt) }}</div>
        </div>
      </div>
    </div>

    <div v-if="toastMsg" class="toast">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { dataManager } from '../utils/dataManager.js'

const sops = ref([])
const showForm = ref(false)
const form = ref({ id: null, title: '', content: '', tag: '' })
const toastMsg = ref('')

const loadData = () => {
  sops.value = dataManager.getSops()
}

const resetForm = () => {
  form.value = { id: null, title: '', content: '', tag: '' }
  showForm.value = false
}

const editSop = (sop) => {
  form.value = { id: sop.id, title: sop.title, content: sop.content, tag: sop.tag || '' }
  showForm.value = true
}

const handleSave = () => {
  if (!form.value.title.trim()) {
    showToast('请输入标题')
    return
  }
  if (!form.value.content.trim()) {
    showToast('请输入内容')
    return
  }

  const data = {
    title: form.value.title.trim(),
    content: form.value.content.trim(),
    tag: form.value.tag.trim()
  }

  if (form.value.id) {
    dataManager.updateSop(form.value.id, data)
    showToast('更新成功 ✓')
  } else {
    dataManager.addSop(data)
    showToast('保存成功 ✓')
  }
  resetForm()
  loadData()
}

const handleDelete = (id) => {
  if (confirm('确认删除这个SOP？')) {
    dataManager.deleteSop(id)
    loadData()
    showToast('已删除')
  }
}

const formatDate = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

const showToast = (msg) => {
  toastMsg.value = msg
  setTimeout(() => { toastMsg.value = '' }, 1500)
}

onMounted(loadData)
</script>

<style scoped>
.more-btn {
  margin-left: auto;
  font-size: 14px;
  color: var(--primary-color);
  font-weight: 500;
  cursor: pointer;
}

.sop-form {
  background: #f9f9f9;
  padding: 14px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.form-actions {
  display: flex;
  gap: 8px;
}

.sop-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sop-item {
  padding: 14px;
  background: #f9f9f9;
  border-radius: 10px;
  border: 1px solid var(--border-color);
}

.sop-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.sop-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  flex: 1;
}

.sop-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.sop-content {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  white-space: pre-wrap;
  margin-bottom: 8px;
}

.sop-tag-row {
  margin-bottom: 6px;
}

.sop-date {
  font-size: 11px;
  color: var(--text-placeholder);
}
</style>
