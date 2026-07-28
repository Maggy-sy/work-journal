import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './styles/global.css'

// 页面组件
import IndexPage from './pages/IndexPage.vue'
import RecordPage from './pages/RecordPage.vue'
import ReportPage from './pages/ReportPage.vue'
import AiPage from './pages/AiPage.vue'
import SopPage from './pages/SopPage.vue'

const routes = [
  { path: '/', name: 'index', component: IndexPage, meta: { title: '首页', tab: true } },
  { path: '/record', name: 'record', component: RecordPage, meta: { title: '记录', tab: true } },
  { path: '/report', name: 'report', component: ReportPage, meta: { title: '报表', tab: true } },
  { path: '/ai', name: 'ai', component: AiPage, meta: { title: 'AI助手', tab: true } },
  { path: '/sop', name: 'sop', component: SopPage, meta: { title: 'SOP管理', tab: false } },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')
