<template>
  <el-container class="app-container">
    <el-aside :width="isCollapse ? '64px' : '220px'">
      <div class="logo-container">
        <img src="/logo.png" alt="Logo" class="logo-img" />
        <span v-if="!isCollapse">Smartmi-SWMS</span>
      </div>
      <el-menu
        class="el-menu-vertical"
        background-color="#001529"
        text-color="#fff"
        active-text-color="#409EFF"
        :default-active="activeIndex"
        :collapse="isCollapse"
        router
      >
        <el-sub-menu index="/return-machine">
          <template #title>
            <el-icon><Box /></el-icon>
            <span>客退机</span>
          </template>
          <el-menu-item index="/return-machine/list">
            <el-icon><Document /></el-icon>
            <span>退货</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/receive">
            <el-icon><Goods /></el-icon>
            <span>收货</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/test">
            <el-icon><Monitor /></el-icon>
            <span>复测</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/review">
            <el-icon><Check /></el-icon>
            <span>复测审核</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/refurbish">
            <el-icon><Refresh /></el-icon>
            <span>翻新</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/refurbish-review">
            <el-icon><CircleCheck /></el-icon>
            <span>翻新审核</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/cost">
            <el-icon><Money /></el-icon>
            <span>成本</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/claim">
            <el-icon><Money /></el-icon>
            <span>求偿</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/dashboard">
            <el-icon><DataBoard /></el-icon>
            <span>看板</span>
          </el-menu-item>
          <el-menu-item index="/return-machine/cost-dashboard">
            <el-icon><DataLine /></el-icon>
            <span>成本费用看板</span>
          </el-menu-item>
          <el-sub-menu index="/return-machine/config">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>配置</span>
            </template>
            <el-menu-item index="/return-machine/config/repair-hours">
              <el-icon><Document /></el-icon>
              <span>维修工时</span>
            </el-menu-item>
            <el-menu-item index="/return-machine/config/retest-results">
              <el-icon><Document /></el-icon>
              <span>复测结果</span>
            </el-menu-item>
            <el-menu-item index="/return-machine/config/defect-reasons">
              <el-icon><Document /></el-icon>
              <span>不良原因</span>
            </el-menu-item>
            <el-menu-item index="/return-machine/config/defect-materials">
              <el-icon><Document /></el-icon>
              <span>不良物料</span>
            </el-menu-item>
            <el-menu-item index="/return-machine/config/defect-suppliers">
              <el-icon><Document /></el-icon>
              <span>不良物料供应商</span>
            </el-menu-item>
            <el-menu-item index="/return-machine/config/missing-materials">
              <el-icon><Document /></el-icon>
              <span>缺少物料</span>
            </el-menu-item>
            <el-menu-item index="/return-machine/config/responsibility">
              <el-icon><Document /></el-icon>
              <span>责任归属</span>
            </el-menu-item>
          </el-sub-menu>
        </el-sub-menu>
        <el-sub-menu index="/system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/users">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/system/roles">
            <el-icon><UserFilled /></el-icon>
            <span>角色管理</span>
          </el-menu-item>
          <el-menu-item index="/system/permissions">
            <el-icon><Key /></el-icon>
            <span>权限管理</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header>
        <div class="header-left">
          <div class="collapse-btn" @click="toggleCollapse">
            <el-icon v-if="isCollapse"><Expand /></el-icon>
            <el-icon v-else><Fold /></el-icon>
          </div>
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentRoute.meta && currentRoute.meta.title">
              {{ currentRoute.meta.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <div class="header-icon" @click="toggleFullScreen">
            <el-icon><FullScreen /></el-icon>
          </div>
          <el-badge :value="3" class="notification-badge">
            <el-icon class="header-icon"><Bell /></el-icon>
          </el-badge>
          <el-dropdown>
            <span class="el-dropdown-link">
              <el-avatar size="small" :icon="UserFilled" />
              <span class="username">管理员</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>
                  <el-icon><User /></el-icon>个人信息
                </el-dropdown-item>
                <el-dropdown-item>
                  <el-icon><Lock /></el-icon>修改密码
                </el-dropdown-item>
                <el-dropdown-item divided>
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main>
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  Box, Setting, ArrowDown, Document, Goods, Check, Refresh,
  CircleCheck, Money, User, UserFilled, Lock, Fold, Expand,
  FullScreen, Bell, Key, SwitchButton, Monitor, DataBoard, DataLine
} from '@element-plus/icons-vue'

const route = useRoute()
const activeIndex = ref(route.path)
const isCollapse = ref(false)

// 获取当前路由信息
const currentRoute = computed(() => route)

// 监听路由变化，更新活动菜单项
watch(() => route.path, (newPath) => {
  activeIndex.value = newPath
})

// 切换侧边栏折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 切换全屏
const toggleFullScreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    }
  }
}
</script>

<style scoped>
/* 全局样式重置，确保没有默认边距和填充 */
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

/* 主容器样式，确保占满整个视口 */
.app-container {
  height: 100vh;
  width: 100vw;
  display: flex;
  overflow: hidden;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

/* 侧边栏样式 */
.el-aside {
  background-color: #001529;
  color: #fff;
  height: 100vh;
  transition: width 0.3s;
  overflow: hidden;
  flex-shrink: 0;
  z-index: 10;
}

/* Logo容器样式 */
.logo-container {
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-size: 16px;
  border-bottom: 1px solid #1a2d3c;
  overflow: hidden;
  white-space: nowrap;
}

.logo-img {
  width: 30px;
  height: 30px;
  margin-right: 10px;
}

/* 垂直菜单样式 */
.el-menu-vertical {
  border-right: none;
  height: calc(100vh - 60px);
  overflow-y: auto;
  overflow-x: hidden;
}

.el-menu-vertical:not(.el-menu--collapse) {
  width: 220px;
}

/* 头部样式 */
.el-header {
  background-color: #fff;
  color: #333;
  height: 60px;
  line-height: 60px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  padding: 0 20px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  margin-right: 20px;
  color: #666;
}

.breadcrumb {
  display: inline-block;
  margin-left: 10px;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-icon {
  font-size: 20px;
  cursor: pointer;
  margin-right: 20px;
  color: #666;
}

.notification-badge {
  margin-right: 20px;
}

.el-dropdown-link {
  cursor: pointer;
  display: flex;
  align-items: center;
}

.username {
  margin: 0 5px;
}

/* 主内容区域样式 */
.el-main {
  background-color: #f0f2f5;
  padding: 0;
  overflow-y: auto;
  flex: 1;
  height: calc(100vh - 60px);
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
