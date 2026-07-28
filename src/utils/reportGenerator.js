/**
 * 报表生成工具
 * 对应微信小程序中的 reportGenerator.js
 * 根据工作记录生成日报、周报、月报
 */

import { dataManager } from './dataManager.js'

export const reportGenerator = {
  /**
   * 生成日报
   */
  generateDailyReport(date) {
    const records = dataManager.getRecordsByDate(date)
    return this._formatReport('日报', date, records)
  },

  /**
   * 生成周报
   */
  generateWeeklyReport(weekStart) {
    const weekEnd = this._addDays(weekStart, 6)
    const records = dataManager.getRecordsByDateRange(weekStart, weekEnd)
    return this._formatReport('周报', `${weekStart} ~ ${weekEnd}`, records)
  },

  /**
   * 生成月报
   */
  generateMonthlyReport(year, month) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`
    const lastDay = new Date(year, month, 0).getDate()
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
    const records = dataManager.getRecordsByDateRange(startDate, endDate)
    return this._formatReport('月报', `${year}年${month}月`, records)
  },

  /**
   * 格式化报表内容
   */
  _formatReport(type, period, records) {
    const typeLabels = {
      work: '工作内容',
      meeting: '会议记录',
      study: '学习心得'
    }

    let report = `【工作${type}】\n`
    report += `日期：${period}\n`
    report += `记录数：${records.length} 条\n`
    report += `${'─'.repeat(30)}\n\n`

    if (records.length === 0) {
      report += '暂无工作记录。\n'
      return report
    }

    // 按类型分组
    const grouped = {}
    records.forEach(r => {
      const t = r.type || 'work'
      if (!grouped[t]) grouped[t] = []
      grouped[t].push(r)
    })

    Object.keys(grouped).forEach(type => {
      report += `▼ ${typeLabels[type] || type}（${grouped[type].length}条）\n`
      grouped[type].forEach((r, i) => {
        report += `  ${i + 1}. ${r.content}`
        if (r.tags && r.tags.length) {
          report += ` [${r.tags.join(', ')}]`
        }
        report += '\n'
      })
      report += '\n'
    })

    // 统计摘要
    report += `${'─'.repeat(30)}\n`
    report += `【统计摘要】\n`
    report += `总记录：${records.length} 条\n`
    const tagCount = {}
    records.forEach(r => {
      (r.tags || []).forEach(t => {
        tagCount[t] = (tagCount[t] || 0) + 1
      })
    })
    const topTags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 5)
    if (topTags.length) {
      report += `高频标签：${topTags.map(([t, c]) => `${t}(${c})`).join('、')}\n`
    }

    return report
  },

  /**
   * 日期辅助：加天数
   */
  _addDays(dateStr, days) {
    const d = new Date(dateStr)
    d.setDate(d.getDate() + days)
    return d.toISOString().slice(0, 10)
  },

  /**
   * 获取本周一日期
   */
  getWeekStart() {
    const now = new Date()
    const day = now.getDay() || 7 // 周日=7
    const diff = day - 1 // 周一=0
    const monday = new Date(now)
    monday.setDate(now.getDate() - diff)
    return monday.toISOString().slice(0, 10)
  },

  /**
   * 获取今日日期
   */
  getToday() {
    return new Date().toISOString().slice(0, 10)
  }
}
