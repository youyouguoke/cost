import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '../components/layout/AppLayout.vue'

// 客退机页面
const ReturnMachineList = () => import('../views/return-machine/List.vue')
const ReturnMachineReceive = () => import('../views/return-machine/Receive.vue')
const ReturnMachineTest = () => import('../views/return-machine/Test.vue')
const ReturnMachineReview = () => import('../views/return-machine/Review.vue')
const ReturnMachineRefurbish = () => import('../views/return-machine/Refurbish.vue')
const ReturnMachineRefurbishReview = () => import('../views/return-machine/RefurbishReview.vue')
const ReturnMachineCost = () => import('../views/return-machine/Cost.vue')
const ReturnMachineClaim = () => import('../views/return-machine/Claim.vue')
const ReturnMachineDashboard = () => import('../views/return-machine/Dashboard.vue')
const ReturnMachineCostDashboard = () => import('../views/return-machine/CostDashboard.vue')
const ReturnMachineEnumConfig = () => import('../views/return-machine/EnumConfig.vue')

// 系统管理页面
const SystemUsers = () => import('../views/system/Users.vue')
const SystemRoles = () => import('../views/system/Roles.vue')
const SystemPermissions = () => import('../views/system/Permissions.vue')

const routes = [
  {
    path: '/',
    component: AppLayout,
    redirect: '/return-machine/list',
    meta: { title: 'Smartmi-SWMS' },
    children: [
      // 客退机路由
      {
        path: '/return-machine/list',
        name: 'ReturnMachineList',
        component: ReturnMachineList,
        meta: { title: '退货' }
      },
      {
        path: '/return-machine/receive',
        name: 'ReturnMachineReceive',
        component: ReturnMachineReceive,
        meta: { title: '收货' }
      },
      {
        path: '/return-machine/test',
        name: 'ReturnMachineTest',
        component: ReturnMachineTest,
        meta: { title: '复测' }
      },
      {
        path: '/return-machine/review',
        name: 'ReturnMachineReview',
        component: ReturnMachineReview,
        meta: { title: '复测审核' }
      },
      {
        path: '/return-machine/refurbish',
        name: 'ReturnMachineRefurbish',
        component: ReturnMachineRefurbish,
        meta: { title: '翻新' }
      },
      {
        path: '/return-machine/refurbish-review',
        name: 'ReturnMachineRefurbishReview',
        component: ReturnMachineRefurbishReview,
        meta: { title: '翻新审核' }
      },
      {
        path: '/return-machine/cost',
        name: 'ReturnMachineCost',
        component: ReturnMachineCost,
        meta: { title: '成本' }
      },
      {
        path: '/return-machine/claim',
        name: 'ReturnMachineClaim',
        component: ReturnMachineClaim,
        meta: { title: '求偿' }
      },
      {
        path: '/return-machine/dashboard',
        name: 'ReturnMachineDashboard',
        component: ReturnMachineDashboard,
        meta: { title: '看板' }
      },
      {
        path: '/return-machine/cost-dashboard',
        name: 'ReturnMachineCostDashboard',
        component: ReturnMachineCostDashboard,
        meta: { title: '成本费用看板' }
      },
      { path: '/return-machine/config/repair-hours', name: 'ReturnMachineConfigRepairHours', component: ReturnMachineEnumConfig, meta: { title: '维修工时', enumKey: 'repair_hours' } },
      { path: '/return-machine/config/retest-results', name: 'ReturnMachineConfigRetestResults', component: ReturnMachineEnumConfig, meta: { title: '复测结果', enumKey: 'retest_results' } },
      { path: '/return-machine/config/defect-reasons', name: 'ReturnMachineConfigDefectReasons', component: ReturnMachineEnumConfig, meta: { title: '不良原因', enumKey: 'defect_reasons' } },
      { path: '/return-machine/config/defect-materials', name: 'ReturnMachineConfigDefectMaterials', component: ReturnMachineEnumConfig, meta: { title: '不良物料', enumKey: 'defect_materials' } },
      { path: '/return-machine/config/defect-suppliers', name: 'ReturnMachineConfigDefectSuppliers', component: ReturnMachineEnumConfig, meta: { title: '不良物料供应商', enumKey: 'defect_suppliers' } },
      { path: '/return-machine/config/missing-materials', name: 'ReturnMachineConfigMissingMaterials', component: ReturnMachineEnumConfig, meta: { title: '缺少物料', enumKey: 'missing_materials' } },
      { path: '/return-machine/config/responsibility', name: 'ReturnMachineConfigResponsibility', component: ReturnMachineEnumConfig, meta: { title: '责任归属', enumKey: 'responsibility' } },
      
      // 系统管理路由
      {
        path: '/system/users',
        name: 'SystemUsers',
        component: SystemUsers,
        meta: { title: '用户管理' }
      },
      {
        path: '/system/roles',
        name: 'SystemRoles',
        component: SystemRoles,
        meta: { title: '角色管理' }
      },
      {
        path: '/system/permissions',
        name: 'SystemPermissions',
        component: SystemPermissions,
        meta: { title: '权限管理' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
