/**
 * 数据管理工具
 * 替代微信小程序的 wx.getStorageSync / wx.setStorageSync
 * 使用 localStorage 实现持久化存储
 */

const STORAGE_KEYS = {
  WORK_RECORDS: 'workRecords',
  SOPS: 'sops',
  TAGS: 'tags',
  AI_HISTORY: 'aiHistory'
}

// 内存缓存，避免频繁读写 localStorage
let cache = {
  workRecords: null,
  sops: null,
  tags: null,
  aiHistory: null
}

export const dataManager = {
  /**
   * 初始化数据结构
   * 对应小程序 app.js 中的 initData()
   */
  initData() {
    if (!localStorage.getItem(STORAGE_KEYS.WORK_RECORDS)) {
      localStorage.setItem(STORAGE_KEYS.WORK_RECORDS, JSON.stringify([]))
    }
    if (!localStorage.getItem(STORAGE_KEYS.SOPS)) {
      localStorage.setItem(STORAGE_KEYS.SOPS, JSON.stringify([]))
    }
    if (!localStorage.getItem(STORAGE_KEYS.TAGS)) {
      const defaultTags = ['日常工作', '会议', '学习', '项目', '沟通', '文档']
      localStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(defaultTags))
    }
    if (!localStorage.getItem(STORAGE_KEYS.AI_HISTORY)) {
      localStorage.setItem(STORAGE_KEYS.AI_HISTORY, JSON.stringify([]))
    }
    // 加载到缓存
    cache.workRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.WORK_RECORDS) || '[]')
    cache.sops = JSON.parse(localStorage.getItem(STORAGE_KEYS.SOPS) || '[]')
    cache.tags = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAGS) || '[]')
    cache.aiHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.AI_HISTORY) || '[]')

    console.log('[工作记录助手] 数据初始化完成')
  },

  // ===== 工作记录 =====
  getWorkRecords() {
    if (!cache.workRecords) {
      cache.workRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.WORK_RECORDS) || '[]')
    }
    return cache.workRecords
  },

  addWorkRecord(record) {
    const records = this.getWorkRecords()
    const newRecord = {
      id: Date.now().toString(),
      ...record,
      createdAt: new Date().toISOString()
    }
    records.unshift(newRecord)
    cache.workRecords = records
    localStorage.setItem(STORAGE_KEYS.WORK_RECORDS, JSON.stringify(records))
    return newRecord
  },

  deleteWorkRecord(id) {
    let records = this.getWorkRecords()
    records = records.filter(r => r.id !== id)
    cache.workRecords = records
    localStorage.setItem(STORAGE_KEYS.WORK_RECORDS, JSON.stringify(records))
  },

  getRecordsByDate(date) {
    return this.getWorkRecords().filter(r => r.date === date)
  },

  getRecordsByDateRange(startDate, endDate) {
    return this.getWorkRecords().filter(r => r.date >= startDate && r.date <= endDate)
  },

  // ===== SOP =====
  getSops() {
    if (!cache.sops) {
      cache.sops = JSON.parse(localStorage.getItem(STORAGE_KEYS.SOPS) || '[]')
    }
    return cache.sops
  },

  addSop(sop) {
    const sops = this.getSops()
    const newSop = {
      id: Date.now().toString(),
      ...sop,
      createdAt: new Date().toISOString()
    }
    sops.unshift(newSop)
    cache.sops = sops
    localStorage.setItem(STORAGE_KEYS.SOPS, JSON.stringify(sops))
    return newSop
  },

  deleteSop(id) {
    let sops = this.getSops()
    sops = sops.filter(s => s.id !== id)
    cache.sops = sops
    localStorage.setItem(STORAGE_KEYS.SOPS, JSON.stringify(sops))
  },

  updateSop(id, updates) {
    const sops = this.getSops()
    const idx = sops.findIndex(s => s.id === id)
    if (idx >= 0) {
      sops[idx] = { ...sops[idx], ...updates, updatedAt: new Date().toISOString() }
      cache.sops = sops
      localStorage.setItem(STORAGE_KEYS.SOPS, JSON.stringify(sops))
    }
  },

  // ===== 标签 =====
  getTags() {
    if (!cache.tags) {
      cache.tags = JSON.parse(localStorage.getItem(STORAGE_KEYS.TAGS) || '[]')
    }
    return cache.tags
  },

  addTag(tag) {
    const tags = this.getTags()
    if (!tags.includes(tag)) {
      tags.push(tag)
      cache.tags = tags
      localStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(tags))
    }
  },

  // ===== AI 历史 =====
  getAiHistory() {
    if (!cache.aiHistory) {
      cache.aiHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.AI_HISTORY) || '[]')
    }
    return cache.aiHistory
  },

  addAiHistory(item) {
    const history = this.getAiHistory()
    history.unshift({
      id: Date.now().toString(),
      ...item,
      createdAt: new Date().toISOString()
    })
    // 只保留最近50条
    if (history.length > 50) history.length = 50
    cache.aiHistory = history
    localStorage.setItem(STORAGE_KEYS.AI_HISTORY, JSON.stringify(history))
  },

  clearAiHistory() {
    cache.aiHistory = []
    localStorage.setItem(STORAGE_KEYS.AI_HISTORY, JSON.stringify([]))
  },

  // ===== 数据导出 =====
  exportAllData() {
    return {
      workRecords: this.getWorkRecords(),
      sops: this.getSops(),
      tags: this.getTags(),
      aiHistory: this.getAiHistory(),
      exportDate: new Date().toISOString()
    }
  },

  /**
   * 导出为JSON文件并触发下载
   */
  downloadBackup() {
    const data = this.exportAllData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `work-journal-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
}
