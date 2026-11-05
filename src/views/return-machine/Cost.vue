<template>
  <div class="page-container cost-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>成本管理</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="批次">
          <el-input v-model="searchForm.batch" placeholder="请输入批次" clearable />
        </el-form-item>
        <el-form-item label="产品">
          <el-input v-model="searchForm.product" placeholder="请输入产品名称" clearable />
        </el-form-item>
        <el-form-item label="维修工厂">
          <el-input v-model="searchForm.repairFactory" placeholder="请输入维修工厂" clearable />
        </el-form-item>
        <el-form-item label="年份">
          <el-input v-model="searchForm.year" placeholder="请输入年份" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 操作按钮 -->
      <div class="table-actions" style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <el-button 
            type="success" 
            :disabled="selectedRows.length === 0"
            @click="handleBatchRegister"
          >
            求偿 ({{ selectedRows.length }})
          </el-button>
        </div>
        <div>
          <el-button type="primary" @click="exportList">导出列表</el-button>
        </div>
      </div>
      
      <!-- 数据表格 -->
      <el-table 
        :data="filteredData" 
        style="width: 100%" 
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="batch" label="批次" width="100" />
        <el-table-column prop="product" label="产品" width="200" show-overflow-tooltip />
        <el-table-column prop="repairFactory" label="维修工厂" width="100" />
        <el-table-column prop="sku" label="SKU" width="120" />
        <el-table-column prop="zhimiCount" label="智米承担台数" width="120" align="right" />
        <el-table-column prop="zhimiMaterialCost" label="材料费-智米承担" width="140" align="right">
          <template #default="scope">
            {{ scope.row.zhimiMaterialCost.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="zhimiLaborCost" label="工时费-智米承担" width="140" align="right">
          <template #default="scope">
            {{ scope.row.zhimiLaborCost.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="materialCostPerUnit" label="材料费/台" width="100" align="right">
          <template #default="scope">
            {{ scope.row.materialCostPerUnit.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="laborCostPerUnit" label="工时费/台" width="100" align="right">
          <template #default="scope">
            {{ scope.row.laborCostPerUnit.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="repairCostPerUnit" label="智米承担部分 每台维修成本" width="180" align="right">
          <template #default="scope">
            <span style="font-weight: bold; color: #e6a23c;">{{ scope.row.repairCostPerUnit.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="isRegistered" label="是否登记维修求偿报表" width="180" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.isRegistered ? 'success' : 'warning'">
              {{ scope.row.isRegistered ? '已登记' : '未登记' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="poNumber" label="PO号" width="120" />
        <el-table-column prop="remark" label="备注" width="300" show-overflow-tooltip />
        <el-table-column prop="year" label="年份" width="80" />
        <el-table-column prop="bomCost" label="未税BOM成本" width="120" align="right">
          <template #default="scope">
            {{ scope.row.bomCost.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="repairCostRatio" label="维修成本占BOM成本" width="160" align="center" />
        <el-table-column prop="laborCostPerHour" label="人工费/时" width="100" />
        <el-table-column prop="processRemark" label="流程备注" width="150" show-overflow-tooltip />

      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  batch: '',
  product: '',
  repairFactory: '',
  year: ''
})

// 选中的行数据
const selectedRows = ref([])

// 表格数据
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)



// 模拟数据
const mockData = [
  {
    id: '1',
    batch: '1批',
    product: '米家石墨烯踢脚线电暖器-火焰版',
    repairFactory: '卓力',
    sku: 'BHR6456CN',
    zhimiCount: 2023.00,
    zhimiMaterialCost: 188844.15,
    zhimiLaborCost: 99533.08,
    materialCostPerUnit: 93.35,
    laborCostPerUnit: 49.20,
    repairCostPerUnit: 142.55,
    isRegistered: false,
    poNumber: '4500621917',
    remark: '电源线旧标更换新标100%更换；ECN变更电源板、灯板等物料有增加',
    year: '2025年',
    bomCost: 616.68,
    repairCostRatio: '23%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '2',
    batch: '10批',
    product: '米家石墨烯油汀取暖器',
    repairFactory: '卓力',
    sku: 'BHR9275CN',
    zhimiCount: 2047.00,
    zhimiMaterialCost: 281920.58,
    zhimiLaborCost: 68587.82,
    materialCostPerUnit: 137.72,
    laborCostPerUnit: 33.51,
    repairCostPerUnit: 171.23,
    isRegistered: false,
    poNumber: '4500621923',
    remark: '电源线100%更换，外观壳体划伤/磕痕，更换外观件增加',
    year: '2025年',
    bomCost: 289.35,
    repairCostRatio: '59%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '3',
    batch: '1批',
    product: '米家石墨烯踢脚线电暖器-火焰版',
    repairFactory: '卓力',
    sku: 'BHR6456CN',
    zhimiCount: 206.00,
    zhimiMaterialCost: 19564.69,
    zhimiLaborCost: 9852.03,
    materialCostPerUnit: 94.97,
    laborCostPerUnit: 47.83,
    repairCostPerUnit: 142.80,
    isRegistered: false,
    poNumber: '4500621917',
    remark: '电源线旧标更换新标100%更换',
    year: '2025年',
    bomCost: 616.68,
    repairCostRatio: '23%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '4',
    batch: '1批',
    product: '米家净化加湿器 3 Max',
    repairFactory: '爱创',
    sku: 'BHR8416CN',
    zhimiCount: 1737.00,
    zhimiMaterialCost: 482337.14,
    zhimiLaborCost: 211377.50,
    materialCostPerUnit: 277.68,
    laborCostPerUnit: 121.69,
    repairCostPerUnit: 399.38,
    isRegistered: false,
    poNumber: '4500622453',
    remark: '滤芯65%，马达52%',
    year: '2025年',
    bomCost: 923.49,
    repairCostRatio: '43%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '5',
    batch: '7批',
    product: '米家空气净化器 5 Pro',
    repairFactory: '爱创',
    sku: 'BHR9936CN',
    zhimiCount: 447.00,
    zhimiMaterialCost: 31634.56,
    zhimiLaborCost: 10136.00,
    materialCostPerUnit: 70.77,
    laborCostPerUnit: 22.68,
    repairCostPerUnit: 93.45,
    isRegistered: false,
    poNumber: '4500622530',
    remark: '',
    year: '2025年',
    bomCost: 730.56,
    repairCostRatio: '13%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '6',
    batch: '49批',
    product: '米家空气净化器4 Pro',
    repairFactory: '爱创',
    sku: 'BHR5108CN',
    zhimiCount: 309.00,
    zhimiMaterialCost: 9963.76,
    zhimiLaborCost: 6259.25,
    materialCostPerUnit: 32.25,
    laborCostPerUnit: 20.26,
    repairCostPerUnit: 52.50,
    isRegistered: false,
    poNumber: '4500622857',
    remark: '',
    year: '2025年',
    bomCost: 392.62,
    repairCostRatio: '13.37%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '7',
    batch: '30-31批',
    product: '米家全效空气净化器',
    repairFactory: '爱创',
    sku: 'BHR6761CN',
    zhimiCount: 209.00,
    zhimiMaterialCost: 16124.35,
    zhimiLaborCost: 5532.50,
    materialCostPerUnit: 77.15,
    laborCostPerUnit: 26.47,
    repairCostPerUnit: 103.62,
    isRegistered: false,
    poNumber: '4500622893',
    remark: '',
    year: '2025年',
    bomCost: 988.38,
    repairCostRatio: '10%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '8',
    batch: '55批',
    product: '米家桌面空气净化器',
    repairFactory: '爱创',
    sku: 'BHR4039CN',
    zhimiCount: 306.00,
    zhimiMaterialCost: 5409.26,
    zhimiLaborCost: 6732.00,
    materialCostPerUnit: 17.68,
    laborCostPerUnit: 22.00,
    repairCostPerUnit: 39.68,
    isRegistered: false,
    poNumber: '4500622919',
    remark: '滤芯，适配器使用痕迹脏污，更换增加',
    year: '2025年',
    bomCost: 215.53,
    repairCostRatio: '18%',
    laborCostPerHour: '',
    processRemark: ''
  },
  {
    id: '9',
    batch: '1批',
    product: '米家宠物空气净化器',
    repairFactory: '广东东明',
    sku: 'BHR07UMCN',
    zhimiCount: 160.00,
    zhimiMaterialCost: 13938.19,
    zhimiLaborCost: 6921.55,
    materialCostPerUnit: 87.11,
    laborCostPerUnit: 43.26,
    repairCostPerUnit: 130.37,
    isRegistered: false,
    poNumber: '4500622978',
    remark: '首次返修',
    year: '2025年',
    bomCost: 604.44,
    repairCostRatio: '22%',
    laborCostPerHour: '',
    processRemark: ''
  }
]

// 计算属性：过滤后的数据
const filteredData = computed(() => {
  let data = tableData.value
  
  if (searchForm.batch) {
    data = data.filter(item => 
      item.batch.includes(searchForm.batch)
    )
  }
  
  if (searchForm.product) {
    data = data.filter(item => 
      item.product.includes(searchForm.product)
    )
  }
  
  if (searchForm.repairFactory) {
    data = data.filter(item => 
      item.repairFactory.includes(searchForm.repairFactory)
    )
  }
  
  if (searchForm.year) {
    data = data.filter(item => 
      item.year.includes(searchForm.year)
    )
  }
  
  return data
})



// 表格选择相关
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 搜索相关
const handleSearch = () => {
  currentPage.value = 1
  // 这里可以添加实际的搜索逻辑
}

const resetSearch = () => {
  Object.assign(searchForm, {
    batch: '',
    product: '',
    repairFactory: '',
    year: ''
  })
  handleSearch()
}

// 分页相关
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}

// 登记求偿
const handleRegister = (row) => {
  ElMessageBox.confirm(
    `确认要登记 ${row.product} 的维修求偿报表吗？`,
    '登记确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value[index].isRegistered = true
    }
    ElMessage.success('登记求偿完成')
  }).catch(() => {
    ElMessage.info('已取消登记')
  })
}

// 查看详情
const handleView = (row) => {
  ElMessage.info('查看功能开发中')
}

// 批量操作
const handleBatchRegister = () => {
  const unregisteredRows = selectedRows.value.filter(row => !row.isRegistered)
  if (unregisteredRows.length === 0) {
    ElMessage.warning('请选择未登记的记录')
    return
  }
  
  ElMessageBox.confirm(
    `确认要批量登记选中的 ${unregisteredRows.length} 条记录的维修求偿报表吗？`,
    '批量登记求偿',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    unregisteredRows.forEach(row => {
      const index = tableData.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        tableData.value[index].isRegistered = true
      }
    })
    ElMessage.success(`批量登记求偿完成，共处理 ${unregisteredRows.length} 条记录`)
  }).catch(() => {
    ElMessage.info('已取消批量登记')
  })
}

// 导出列表
const exportList = () => {
  const headers = [
    '批次', '产品', '维修工厂', 'SKU', '智米承担台数', '材料费-智米承担', '工时费-智米承担',
    '材料费/台', '工时费/台', '智米承担部分 每台维修成本', '是否登记维修求偿报表', 'PO号',
    '备注', '年份', '未税BOM成本', '维修成本占BOM成本', '人工费/时', '流程备注'
  ]
  
  const csvContent = [
    '\uFEFF' + headers.join(','),
    ...filteredData.value.map(row => [
      row.batch,
      row.product,
      row.repairFactory,
      row.sku,
      row.zhimiCount,
      row.zhimiMaterialCost,
      row.zhimiLaborCost,
      row.materialCostPerUnit,
      row.laborCostPerUnit,
      row.repairCostPerUnit,
      row.isRegistered ? '已登记' : '未登记',
      row.poNumber,
      row.remark,
      row.year,
      row.bomCost,
      row.repairCostRatio,
      row.laborCostPerHour,
      row.processRemark
    ].join(','))
  ].join('\n')
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `成本管理_${new Date().toLocaleDateString('zh-CN')}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('导出成功')
}

// 初始化数据
onMounted(() => {
  tableData.value = mockData
  total.value = mockData.length
})
</script>

<style scoped>
.page-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}

.search-form {
  margin-bottom: 20px;
}

.table-actions {
  margin-bottom: 16px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>