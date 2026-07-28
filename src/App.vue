<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="app-header">
      <h1 class="app-title">{{ currentTitle }}</h1>
    </header>

    <!-- 主内容区 -->
    <main class="app-content">
      <router-view />
    </main>

    <!-- 底部 Tab Bar -->
    <nav class="app-tabbar">
      <router-link
        v-for="tab in tabs"
        :key="tab.path"
        :to="tab.path"
        class="tab-item"
        :class="{ active: currentPath === tab.path }"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span class="tab-text">{{ tab.text }}</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { dataManager } from './utils/dataManager.js'

// 初始化数据
dataManager.initData()

const route = useRoute()

const tabs = [
  { path: '/', text: '首页', icon: '🏠' },
  { path: '/record', text: '记录', icon: '✏️' },
  { path: '/report', text: '报表', icon: '📊' },
  { path: '/ai', text: 'AI助手', icon: '🤖' },
]

const currentPath = computed(() => route.path)
const currentTitle = computed(() => {
  const allRoutes = [
    ...tabs,
    { path: '/sop', text: 'SOP管理' }
  ]
  const match = allRoutes.find(t => t.path === route.path)
  return match ? match.text : '工作记录助手'
})
</script>
