<template>
  <div class="page-container refurbish-review-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>翻新审核</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="客退批次">
          <el-input v-model="searchForm.returnBatch" placeholder="请输入客退批次" clearable />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="searchForm.productName" placeholder="请输入产品名称" clearable />
        </el-form-item>
        <el-form-item label="SN">
          <el-input v-model="searchForm.sn" placeholder="请输入SN" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待翻新" value="待翻新" />
            <el-option label="已翻新" value="已翻新" />
            <el-option label="已完成" value="已完成" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 操作按钮 -->
      <div class="action-buttons" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <el-button 
            type="success" 
            :disabled="selectedRows.length === 0"
            @click="handleBatchApprove"
          >
            翻新审核 ({{ selectedRows.length }})
          </el-button>
          <el-button 
            type="warning" 
            @click="exportRefurbishReviewList"
          >
            导出翻新审核清单
          </el-button>
          <el-button 
            type="info" 
            @click="importRefurbishReviewList"
          >
            导入翻新审核清单
          </el-button>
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
        <el-table-column prop="returnBatch" label="客退批次" width="120" />
        <el-table-column prop="outboundOrderNo" label="出库订单号" width="140" />
        <el-table-column prop="serviceOrderNo" label="服务工单号" width="160" />
        <el-table-column prop="productName" label="产品名称" width="150" />
        <el-table-column prop="sn" label="SN" width="180" />
        <el-table-column prop="returnFactory" label="退回工厂" width="120" />
        <el-table-column prop="acceptReason" label="受理原因" width="120" />
        <el-table-column prop="faultName" label="故障名称" width="120" />
        <el-table-column prop="processMethod" label="处理方法" width="120" />
        <el-table-column prop="orderBusinessType" label="工单业务类型" width="120" />
        <el-table-column prop="returnType" label="退换货类型" width="120" />
        <el-table-column prop="assemblyFactory" label="组装厂" width="120" />
        <el-table-column prop="productionDate" label="生产日期" width="120" />
        <el-table-column prop="factoryReceiveDate" label="工厂收货日期" width="140" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="filterOpened" label="滤芯是否拆封（仅七无填写）" width="180" />
        <el-table-column prop="testResult" label="复测结果" width="120" />
        <el-table-column prop="defectReason" label="不良原因" width="120" />
        <el-table-column prop="defectMaterial" label="不良物料" width="120" />
        <el-table-column prop="defectSupplier" label="不良物料供应商" width="140" />
        <el-table-column prop="missingMaterial" label="缺少物料" width="120" />
        <el-table-column prop="responsibility" label="责任归属" width="120" />
        <el-table-column prop="testDate" label="复测日期" width="120" />
        <el-table-column prop="tester" label="复测人" width="100" />
        <el-table-column prop="refurbishDate" label="翻新日期" width="120" />
        <el-table-column prop="refurbishPerson" label="翻新人" width="100" />
        <el-table-column prop="workHours" label="维修工时" width="100" />
        <el-table-column prop="processAuditResult" label="翻新审核结果" width="120" />
        <el-table-column prop="processAuditor" label="翻新审核意见" width="120" />
        <el-table-column prop="processAuditDate" label="翻新审核日期" width="140" />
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
    
    <!-- 审核弹窗 -->
    <el-dialog v-model="reviewDialogVisible" title="翻新审核" width="600px">
      <el-form :model="reviewForm" label-width="120px">
        <el-form-item label="审核结果" required>
          <el-select v-model="reviewForm.auditResult" placeholder="请选择审核结果" style="width: 100%">
            <el-option label="合格" value="合格" />
            <el-option label="不合格" value="不合格" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input v-model="reviewForm.auditOpinion" type="textarea" rows="3" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reviewDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmReview">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  returnBatch: '',
  productName: '',
  sn: '',
  status: ''
})

// 表格数据
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const selectedRows = ref([])

// 模拟数据
const mockData = [
  {
    id: '1',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506256011792',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5PA00203',
    returnFactory: '北京东明',
    acceptReason: '特批',
    faultName: '无法开机',
    processMethod: 'DAP换商品',
    orderBusinessType: '换货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已翻新',
    filterOpened: '',
    testResult: '运输损坏',
    defectReason: '运输损坏',
    defectMaterial: '',
    defectSupplier: '',
    missingMaterial: '电源线',
    responsibility: '物流',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1.5',
    processAuditResult: '',
    processAuditor: '',
    processAuditDate: '',
    material1: '屏幕保护膜 EAP3107000020A 1',
    material2: '灯条导光柱 EAP4102000400A 1',
    material3: 'UV灯板压盖 EAP4102000396A 8',
    material4: '直流高压马达 EAP5201000035A 1',
    material5: '连接线_UV-UV-1 EAP6301000210A 1'
  },
  {
    id: '2',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2507033044908',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5PU01950',
    returnFactory: '北京东明',
    acceptReason: '7天无理由',
    faultName: '其他原因不喜欢--详情描述',
    processMethod: '七天无理由',
    orderBusinessType: '退货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已翻新',
    filterOpened: '是',
    testResult: '无法开机 异响',
    defectReason: '电源板故障 马达故障',
    defectMaterial: '电源板 马达',
    defectSupplier: '长虹精密 稻津',
    missingMaterial: '',
    responsibility: '长虹精密 稻津',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '2',
    processAuditResult: '',
    processAuditor: '',
    processAuditDate: '',
    material1: '屏幕保护膜 EAP3107000020A 1',
    material2: '灯条导光柱 EAP4102000400A 1',
    material3: 'UV灯板压盖 EAP4102000396A 8',
    material4: '直流高压马达 EAP5201000035A 1',
    material5: 'UV灯组件 EAP9402000456A 2'
  },
  {
    id: '3',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2507043747253',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5PU01968',
    returnFactory: '北京东明',
    acceptReason: '7天无理由',
    faultName: '其他原因不喜欢--详情描述',
    processMethod: '七天无理由',
    orderBusinessType: '退货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已翻新',
    filterOpened: '是',
    testResult: '显示故障',
    defectReason: '制程不良',
    defectMaterial: '',
    defectSupplier: '',
    missingMaterial: '电源线',
    responsibility: '派斯',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1.5',
    processAuditResult: '',
    processAuditor: '',
    processAuditDate: '',
    material1: '左侧微动开关支架 EAP4102000394A 2',
    material2: '连接线_UV-UV-1 EAP6301000210A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '左侧微动开关支架 EAP4102000394A 2',
    material5: '灯条导光柱 EAP4102000400A 1'
  },
  {
    id: '4',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506135033698',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5QA00477',
    returnFactory: '北京东明',
    acceptReason: '7天无理由',
    faultName: '其他原因不喜欢--详情描述',
    processMethod: '七天无理由',
    orderBusinessType: '退货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已翻新',
    filterOpened: '否',
    testResult: '显示故障',
    defectReason: 'OLED故障',
    defectMaterial: 'OLED',
    defectSupplier: '宇创通',
    missingMaterial: '',
    responsibility: '宇创通',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1.5',
    processAuditResult: '',
    processAuditor: '',
    processAuditDate: '',
    material1: '左侧微动开关支架 EAP4102000394A 2',
    material2: '直流高压马达 EAP5201000035A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '左侧微动开关支架 EAP4102000394A 2',
    material5: '灯条导光柱 EAP4102000400A 1'
  },
  {
    id: '5',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506117028765',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5QE00218',
    returnFactory: '北京东明',
    acceptReason: '三包期内换货',
    faultName: '其他原因不喜欢--详情描述',
    processMethod: 'DAP换商品',
    orderBusinessType: '换货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已翻新',
    filterOpened: '',
    testResult: '复测OK',
    defectReason: '',
    defectMaterial: '',
    defectSupplier: '',
    missingMaterial: '',
    responsibility: '智米',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1',
    processAuditResult: '',
    processAuditor: '',
    processAuditDate: '',
    material1: '左侧微动开关支架 EAP4102000394A 2',
    material2: '直流高压马达 EAP5201000035A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '左侧微动开关支架 EAP4102000394A 2',
    material5: '灯条导光柱 EAP4102000400A 1'
  },
  {
    id: '6',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506108064886',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5QE00225',
    returnFactory: '北京东明',
    acceptReason: '三包期内换货',
    faultName: '设备外观损坏',
    processMethod: 'DAP换商品',
    orderBusinessType: '换货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '待翻新',
    filterOpened: '',
    testResult: '复测OK',
    defectReason: '使用痕迹',
    defectMaterial: '',
    defectSupplier: '',
    missingMaterial: '滤芯',
    responsibility: '智米',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1.5',
    processAuditResult: '不合格',
    processAuditor: '赵伟',
    processAuditDate: '2025/7/29',
    material1: '左侧微动开关支架 EAP4102000394A 2',
    material2: '直流高压马达 EAP5201000035A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '连接线_UV-UV-1 EAP6301000210A 1',
    material5: '灯条导光柱 EAP4102000400A 1'
  },
  {
    id: '7',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506175007540',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5QE00752',
    returnFactory: '北京东明',
    acceptReason: '特批',
    faultName: '设备外观损坏',
    processMethod: 'DAP换商品',
    orderBusinessType: '换货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '待翻新',
    filterOpened: '',
    testResult: '使用不当',
    defectReason: '使用不当',
    defectMaterial: '',
    defectSupplier: '',
    missingMaterial: '',
    responsibility: '用户',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '2',
    processAuditResult: '合格',
    processAuditor: '赵伟',
    processAuditDate: '2025/7/29',
    material1: '左侧微动开关支架 EAP4102000394A 2',
    material2: '直流高压马达 EAP5201000035A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '连接线_UV-UV-1 EAP6301000210A 1',
    material5: '灯条导光柱 EAP4102000400A 1'
  },
  {
    id: '8',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506178053570',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5QE01575',
    returnFactory: '北京东明',
    acceptReason: '7天无理由',
    faultName: '其他原因不喜欢--详情描述',
    processMethod: '七天无理由',
    orderBusinessType: '退货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已完成',
    filterOpened: '否',
    testResult: '外观不良',
    defectReason: '售后损坏',
    defectMaterial: '',
    defectSupplier: '',
    missingMaterial: '电源线',
    responsibility: '售后',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1.5',
    processAuditResult: '合格',
    processAuditor: '赵伟',
    processAuditDate: '2025/7/29',
    material1: '左侧顶面格栅 EAP4101000243A 2',
    material2: '直流高压马达 EAP5201000035A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '连接线_UV-UV-1 EAP6301000210A 1',
    material5: '灯条导光柱 EAP4102000400A 1'
  },
  {
    id: '9',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506244869236',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5QE01710',
    returnFactory: '北京东明',
    acceptReason: '三包期内换货',
    faultName: '设备外观损坏',
    processMethod: 'DAP换商品',
    orderBusinessType: '换货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已完成',
    filterOpened: '',
    testResult: '固件不良',
    defectReason: '固件不良',
    defectMaterial: '主控板',
    defectSupplier: '佳韵',
    missingMaterial: '',
    responsibility: '智米',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1.5',
    processAuditResult: '合格',
    processAuditor: '赵伟',
    processAuditDate: '2025/7/29',
    material1: '左侧顶面格栅 EAP4101000243A 2',
    material2: '直流高压马达 EAP5201000035A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '连接线_UV-UV-1 EAP6301000210A 1',
    material5: '灯条导光柱 EAP4102000400A 1'
  },
  {
    id: '10',
    returnBatch: '2025/07/15',
    outboundOrderNo: '4700085395',
    serviceOrderNo: 'AS2506207019457',
    productName: '米家空气净化器 5',
    sn: '54214/BQAFAF5QE01895',
    returnFactory: '北京东明',
    acceptReason: '特批',
    faultName: '附件缺失/损坏',
    processMethod: 'DAP换商品',
    orderBusinessType: '换货',
    returnType: '-',
    assemblyFactory: '北京东明',
    productionDate: '2025/3/20',
    factoryReceiveDate: '2025/7/22',
    status: '已完成',
    filterOpened: '',
    testResult: '运输损坏',
    defectReason: '运输损坏',
    defectMaterial: '',
    defectSupplier: '',
    missingMaterial: '',
    responsibility: '物流',
    testDate: '2025/7/23',
    tester: '李四',
    refurbishDate: '2025/7/28',
    refurbishPerson: '王五',
    workHours: '1.5',
    processAuditResult: '合格',
    processAuditor: '赵伟',
    processAuditDate: '2025/7/29',
    material1: '左侧顶面格栅 EAP4101000243A 2',
    material2: '直流高压马达 EAP5201000035A 1',
    material3: 'UV灯组件 EAP9402000456A 2',
    material4: '连接线_UV-UV-1 EAP6301000210A 1',
    material5: '灯条导光柱 EAP4102000400A 1'
  }
]

// 审核弹窗
const reviewDialogVisible = ref(false)
const reviewForm = reactive({
  auditResult: '',
  auditOpinion: ''
})

// 获取状态标签类型
const getStatusType = (status) => {
  const statusTypeMap = {
    '待翻新': 'info',
    '已翻新': 'warning',
    '已完成': 'success'
  }
  return statusTypeMap[status] || ''
}

// 过滤数据
const filteredData = computed(() => {
  let data = [...mockData]
  
  if (searchForm.returnBatch) {
    data = data.filter(item => 
      item.returnBatch.includes(searchForm.returnBatch)
    )
  }
  
  if (searchForm.productName) {
    data = data.filter(item => 
      item.productName.includes(searchForm.productName)
    )
  }
  
  if (searchForm.sn) {
    data = data.filter(item => 
      item.sn && item.sn.includes(searchForm.sn)
    )
  }
  
  if (searchForm.status) {
    data = data.filter(item => item.status === searchForm.status)
  }
  
  total.value = data.length
  
  // 分页处理
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return data.slice(start, end)
})

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}

// 选择处理
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 批量操作处理
const handleBatchApprove = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要审核的记录')
    return
  }

  // 清空并打开审核弹窗
  reviewForm.auditResult = ''
  reviewForm.auditOpinion = ''
  reviewDialogVisible.value = true
}

// 操作处理
const handleView = (row) => {
  console.log('查看', row)
}

const handleReview = (row) => {
  reviewForm.auditResult = ''
  reviewForm.auditOpinion = ''
  reviewDialogVisible.value = true
}



// 导出翻新审核清单
const exportRefurbishReviewList = () => {
  // 定义CSV表头
  const headers = [
    '客退批次', '出库订单号', '服务工单号', '产品名称', 'SN', '退回工厂', '受理原因',
    '故障名称', '处理方法', '工单业务类型', '退换货类型', '组装厂', '生产日期', '工厂收货日期', '状态',
    '滤芯是否拆封（仅七无填写）', '复测结果', '不良原因', '不良物料', '不良物料供应商',
    '缺少物料', '责任归属', '复测日期', '复测人', '翻新日期', '翻新人', '维修工时',
    '翻新审核结果', '翻新审核意见', '翻新审核日期'
  ]
  
  // 构建CSV内容
  let csvContent = '\uFEFF' + headers.join(',') + '\n'
  
  filteredData.value.forEach(row => {
    const rowData = [
      row.returnBatch || '',
      row.outboundOrderNo || '',
      row.serviceOrderNo || '',
      row.productName || '',
      row.sn || '',
      row.returnFactory || '',
      row.acceptReason || '',
      row.faultName || '',
      row.processMethod || '',
      row.orderBusinessType || '',
      row.returnType || '',
      row.assemblyFactory || '',
      row.productionDate || '',
      row.factoryReceiveDate || '',
      row.status || '',
      row.filterOpened || '',
      row.testResult || '',
      row.defectReason || '',
      row.defectMaterial || '',
      row.defectSupplier || '',
      row.missingMaterial || '',
      row.responsibility || '',
      row.testDate || '',
      row.tester || '',
      row.refurbishDate || '',
      row.refurbishPerson || '',
      row.workHours || '',
      row.processAuditResult || '',
      row.processAuditor || '',
      row.processAuditDate || ''
    ]
    csvContent += rowData.map(field => `"${field}"`).join(',') + '\n'
  })
  
  // 创建下载链接
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `翻新审核清单_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('翻新审核清单导出成功')
}

// 导入翻新审核清单
const importRefurbishReviewList = () => {
  // 创建文件输入元素
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.csv,.xlsx,.xls'
  input.style.display = 'none'
  
  input.onchange = (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        // 这里应该解析CSV/Excel文件并更新数据
        // 目前只是模拟导入成功
        ElMessage.success('翻新审核清单导入成功')
        
        // 实际项目中应该调用API上传文件或解析文件内容
        console.log('导入的文件:', file.name)
        console.log('文件内容:', e.target.result)
        
        // 可以在这里添加文件解析逻辑
        // 例如使用 Papa Parse 库解析CSV文件
        // 或使用 SheetJS 库解析Excel文件
        
      } catch (error) {
        ElMessage.error('文件导入失败，请检查文件格式')
        console.error('导入错误:', error)
      }
    }
    
    reader.readAsText(file, 'UTF-8')
  }
  
  document.body.appendChild(input)
  input.click()
  document.body.removeChild(input)
}

const confirmReview = () => {
  // 模拟API调用
  setTimeout(() => {
    ElMessage.success('审核完成')
    reviewDialogVisible.value = false
  }, 500)
}

onMounted(() => {
  // 初始化数据
})
</script>

<style scoped>
.refurbish-review-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>