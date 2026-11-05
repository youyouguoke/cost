<template>
  <div class="page-container review-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>复测审核</span>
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
            <el-option label="已复测" value="已复测" />
            <el-option label="待复测" value="待复测" />
            <el-option label="待翻新" value="待翻新" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 操作按钮 -->
      <div class="batch-actions" style="margin-bottom: 16px; display: flex; justify-content: flex-start; align-items: center; gap: 12px;">
        <el-button type="success" :disabled="selectedRows.length === 0" @click="handleBatchApprove">复测审核 ({{ selectedRows.length }})</el-button>
        <el-button type="primary" @click="exportReviewList">导出复测审核清单</el-button>
        <el-button type="primary" @click="importReviewList">导入复测审核清单</el-button>
      </div>
      
      <!-- 数据表格 -->
      <el-table :data="tableData" style="width: 100%" border @selection-change="handleSelectionChange">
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
              {{ getStatusText(scope.row.status) }}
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
        <el-table-column prop="auditResult" label="复测审核结果" width="140" />
        <el-table-column prop="auditOpinion" label="复测审核意见" width="140" />
        <el-table-column prop="auditor" label="复测审核人" width="120" />
        <el-table-column prop="auditDate" label="复测审核日期" width="140" />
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
    <el-dialog v-model="reviewDialogVisible" :title="isBatchAudit ? `批量复测审核 (${selectedRows.length}条记录)` : '复测审核'" width="500px">
      <el-form :model="reviewForm" label-width="100px">
        <div v-if="isBatchAudit" style="margin-bottom: 16px; padding: 12px; background-color: #f5f7fa; border-radius: 4px;">
          <p style="margin: 0; color: #606266; font-size: 14px;">
            将对选中的 {{ selectedRows.length }} 条记录进行批量审核
          </p>
        </div>
        <el-form-item v-if="!isBatchAudit" label="服务工单号">
          <el-input v-model="reviewForm.serviceOrderNo" disabled />
        </el-form-item>
        <el-form-item v-if="!isBatchAudit" label="产品名称">
          <el-input v-model="reviewForm.productName" disabled />
        </el-form-item>
        <el-form-item v-if="!isBatchAudit" label="SN">
          <el-input v-model="reviewForm.sn" disabled />
        </el-form-item>
        <el-form-item v-if="!isBatchAudit" label="复测结果">
          <el-input v-model="reviewForm.testResult" disabled />
        </el-form-item>
        <el-form-item label="审核结果" required>
          <el-select v-model="reviewForm.auditResult" placeholder="请选择审核结果" style="width: 100%">
            <el-option label="符合" value="符合" />
            <el-option label="不符合" value="不符合" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input v-model="reviewForm.auditOpinion" type="textarea" rows="3" placeholder="请输入审核意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeReviewDialog">取消</el-button>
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
const searchForm = ref({
  returnBatch: '',
  productName: '',
  sn: '',
  status: ''
})

// 选中的行
const selectedRows = ref([])

// 处理选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 批量审核状态
const isBatchAudit = ref(false)

// 批量审核
const handleBatchApprove = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要审核的记录')
    return
  }
  
  // 设置为批量审核模式
  isBatchAudit.value = true
  
  // 清空表单
  Object.assign(reviewForm, {
    id: '',
    serviceOrderNo: '',
    productName: '',
    sn: '',
    testResult: '',
    auditResult: '',
    auditOpinion: ''
  })
  
  // 显示审核弹窗
  reviewDialogVisible.value = true
}



// 表格数据
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 审核弹窗
const reviewDialogVisible = ref(false)
const reviewForm = reactive({
  id: '',
  serviceOrderNo: '',
  productName: '',
  sn: '',
  testResult: '',
  auditResult: '',
  auditOpinion: ''
})

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusType = (status) => {
  const statusTypeMap = {
    pending: 'info',
    approved: 'success',
    rejected: 'danger'
  }
  return statusTypeMap[status] || ''
}

// 模拟数据
const mockData = [
    {
      id: 1,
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
      status: '已复测',
      filterOpened: '',
      testResult: '运输损坏',
      defectReason: '运输损坏',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '电源线',
      responsibility: '物流',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 2,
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
      status: '已复测',
      filterOpened: '是',
      testResult: '无法开机 异响',
      defectReason: '电源板故障 马达故障',
      defectMaterial: '电源板 马达',
      defectSupplier: '长虹精密 稻津',
      missingMaterial: '',
      responsibility: '长虹精密 稻津',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 3,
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
      status: '已复测',
      filterOpened: '是',
      testResult: '显示故障',
      defectReason: '制程不良',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '电源线',
      responsibility: '派斯',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 4,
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
      status: '已复测',
      filterOpened: '否',
      testResult: '显示故障',
      defectReason: 'OLED故障',
      defectMaterial: 'OLED',
      defectSupplier: '宇创通',
      missingMaterial: '',
      responsibility: '宇创通',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 5,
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
      status: '已复测',
      filterOpened: '',
      testResult: '复测OK',
      defectReason: '',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '',
      responsibility: '智米',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 6,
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
      status: '待复测',
      filterOpened: '',
      testResult: '复测OK',
      defectReason: '使用痕迹',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '滤芯',
      responsibility: '智米',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '不符合',
      auditOpinion: '重新复测',
      auditor: '邓少韩',
      auditDate: '2025/7/25'
    },
    {
      id: 7,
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
      status: '待复测',
      filterOpened: '',
      testResult: '使用不当',
      defectReason: '使用不当',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '',
      responsibility: '用户',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '不符合',
      auditOpinion: '重新复测',
      auditor: '邓少韩',
      auditDate: '2025/7/25'
    },
    {
      id: 8,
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
      status: '待翻新',
      filterOpened: '否',
      testResult: '外观不良',
      defectReason: '售后损坏',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '电源线',
      responsibility: '售后',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '符合',
      auditOpinion: '',
      auditor: '邓少韩',
      auditDate: '2025/7/25'
    },
    {
      id: 9,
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
      status: '待翻新',
      filterOpened: '',
      testResult: '固件不良',
      defectReason: '固件不良',
      defectMaterial: '主控板',
      defectSupplier: '佳韵',
      missingMaterial: '',
      responsibility: '智米',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '符合',
      auditOpinion: '',
      auditor: '邓少韩',
      auditDate: '2025/7/25'
    },
    {
      id: 10,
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
      status: '待翻新',
      filterOpened: '',
      testResult: '运输损坏',
      defectReason: '运输损坏',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '',
      responsibility: '物流',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '符合',
      auditOpinion: '',
      auditor: '邓少韩',
      auditDate: '2025/7/25'
    },
    {
      id: 11,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506204411792',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RR00935',
      returnFactory: '北京东明',
      acceptReason: '三包期内换货',
      faultName: '净化效果不佳',
      processMethod: 'DAP换商品',
      orderBusinessType: '换货',
      returnType: '-',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '待翻新',
      filterOpened: '',
      testResult: '无法开机 异响',
      defectReason: '电源板故障 马达故障',
      defectMaterial: '电源板 马达',
      defectSupplier: '长虹精密 稻津',
      missingMaterial: '',
      responsibility: '长虹精密 稻津',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '符合',
      auditOpinion: '',
      auditor: '邓少韩',
      auditDate: '2025/7/25'
    },
    {
      id: 12,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506173859965',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU00493',
      returnFactory: '北京东明',
      acceptReason: '7天无理由',
      faultName: '其他原因不喜欢--详情描述',
      processMethod: '七天无理由',
      orderBusinessType: '退货',
      returnType: '-',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '待翻新',
      filterOpened: '是',
      testResult: '显示故障',
      defectReason: '制程不良',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '',
      responsibility: '派斯',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '符合',
      auditOpinion: '',
      auditor: '邓少韩',
      auditDate: '2025/7/25'
    },
    {
      id: 13,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506212178362',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU00494',
      returnFactory: '北京东明',
      acceptReason: '产品质量问题',
      faultName: '净化效果不佳',
      processMethod: '三包退货',
      orderBusinessType: '退货',
      returnType: '-',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '已复测',
      filterOpened: '',
      testResult: '显示故障',
      defectReason: 'OLED故障',
      defectMaterial: 'OLED',
      defectSupplier: '宇创通',
      missingMaterial: '电源线',
      responsibility: '宇创通',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 14,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506186103669',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU01319',
      returnFactory: '北京东明',
      acceptReason: '7天无理由',
      faultName: '其他原因不喜欢--详情描述',
      processMethod: '七天无理由',
      orderBusinessType: '退货',
      returnType: '-',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '已复测',
      filterOpened: '是',
      testResult: '复测OK',
      defectReason: '',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '',
      responsibility: '智米',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 15,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506208022106',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU01337',
      returnFactory: '北京东明',
      acceptReason: '7天无理由',
      faultName: '其他原因不喜欢--详情描述',
      processMethod: '七天无理由',
      orderBusinessType: '退货',
      returnType: '-',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '已复测',
      filterOpened: '是',
      testResult: '复测OK',
      defectReason: '使用痕迹',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '',
      responsibility: '智米',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 16,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'HHG250621400042',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU01400',
      returnFactory: '北京东明',
      acceptReason: '平台商-七无',
      faultName: '其他原因不喜欢--详情描述',
      processMethod: '',
      orderBusinessType: '换货',
      returnType: '七无换货',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '已复测',
      filterOpened: '',
      testResult: '使用不当',
      defectReason: '使用不当',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '滤芯',
      responsibility: '用户',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 17,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'HHG250606340168',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RW00526',
      returnFactory: '北京东明',
      acceptReason: '平台商-七无',
      faultName: '其他原因不喜欢--详情描述',
      processMethod: '',
      orderBusinessType: '换货',
      returnType: '七无换货',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '已复测',
      filterOpened: '',
      testResult: '外观不良',
      defectReason: '售后损坏',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '',
      responsibility: '售后',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 18,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506101370603',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5S701989',
      returnFactory: '北京东明',
      acceptReason: '7天无理由',
      faultName: '其他原因不喜欢--详情描述',
      processMethod: '七天无理由',
      orderBusinessType: '退货',
      returnType: '-',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '已复测',
      filterOpened: '否',
      testResult: '固件不良',
      defectReason: '固件不良',
      defectMaterial: '主控板',
      defectSupplier: '佳韵',
      missingMaterial: '',
      responsibility: '智米',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    },
    {
      id: 19,
      returnBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506301318155',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5S800162',
      returnFactory: '北京东明',
      acceptReason: '默认原因',
      faultName: '其他原因不喜欢--详情描述',
      processMethod: '',
      orderBusinessType: '退货',
      returnType: '-',
      assemblyFactory: '北京东明',
      productionDate: '2025/3/20',
      factoryReceiveDate: '2025/7/22',
      status: '已复测',
      filterOpened: '',
      testResult: '复测OK',
      defectReason: '',
      defectMaterial: '',
      defectSupplier: '',
      missingMaterial: '电源线',
      responsibility: '智米',
      testDate: '2025/7/23',
      tester: '李四',
      auditResult: '',
      auditOpinion: '',
      auditor: '',
      auditDate: ''
    }
 ]

// 过滤数据
const filteredData = computed(() => {
  let data = [...mockData]
  
  if (searchForm.value.returnBatch) {
    data = data.filter(item => 
      item.returnBatch.includes(searchForm.value.returnBatch)
    )
  }
  
  if (searchForm.value.productName) {
    data = data.filter(item => 
      item.productName.includes(searchForm.value.productName)
    )
  }
  
  if (searchForm.value.sn) {
    data = data.filter(item => 
      item.sn && item.sn.includes(searchForm.value.sn)
    )
  }
  
  if (searchForm.value.status) {
    data = data.filter(item => 
      item.status === searchForm.value.status
    )
  }
  
  return data
})

// 加载数据
const loadData = () => {
  // 使用过滤后的数据
  const data = filteredData.value
  total.value = data.length
  
  // 分页处理
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  tableData.value = data.slice(start, end)
}

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1
  loadData()
}

// 重置搜索
const resetSearch = () => {
  searchForm.value.returnBatch = ''
  searchForm.value.productName = ''
  searchForm.value.sn = ''
  searchForm.value.status = ''
  loadData()
}



// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  loadData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadData()
}

// 导出列表
const exportList = () => {
  if (filteredData.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  
  // 定义表头
  const headers = [
    '客退批次', '出库订单号', '服务工单号', '产品名称', 'SN', '退回工厂', '受理原因', '故障名称',
    '处理方法', '工单业务类型', '退换货类型', '组装厂', '生产日期', '工厂收货日期', '状态',
    '滤芯是否拆封（仅七无填写）', '复测结果', '不良原因', '不良物料', '不良物料供应商',
    '缺少物料', '责任归属', '复测日期', '复测人', '复测审核结果', '复测审核人', '复测审核日期'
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
      row.auditResult || '',
      row.auditor || '',
      row.auditDate || ''
    ]
    csvContent += rowData.map(field => `"${field}"`).join(',') + '\n'
  })
  
  // 创建下载链接
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `复测审核_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('列表导出成功')
}

// 导出复测审核清单
const exportReviewList = () => {
  if (filteredData.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  
  // 定义表头
  const headers = [
    '客退批次', '出库订单号', '服务工单号', '产品名称', 'SN', '退回工厂', '受理原因', '故障名称',
    '处理方法', '工单业务类型', '退换货类型', '组装厂', '生产日期', '工厂收货日期', '状态',
    '滤芯是否拆封（仅七无填写）', '复测结果', '不良原因', '不良物料', '不良物料供应商',
    '缺少物料', '责任归属', '复测日期', '复测人', '复测审核结果', '复测审核人', '复测审核日期'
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
      row.auditResult || '',
      row.auditor || '',
      row.auditDate || ''
    ]
    csvContent += rowData.map(field => `"${field}"`).join(',') + '\n'
  })
  
  // 创建下载链接
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `复测审核清单_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('复测审核清单导出成功')
}

// 导入复测审核清单
const importReviewList = () => {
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
        const content = e.target.result
        // 这里可以添加解析CSV/Excel文件的逻辑
        // 暂时显示成功消息
        ElMessage.success('复测审核清单导入成功')
        
        // 重新加载数据
        loadData()
      } catch (error) {
        ElMessage.error('文件解析失败，请检查文件格式')
      }
    }
    
    reader.readAsText(file)
  }
  
  document.body.appendChild(input)
  input.click()
  document.body.removeChild(input)
}

// 打开审核弹窗
const openReviewDialog = (row) => {
  reviewForm.id = row.id
  reviewForm.serviceOrderNo = row.serviceOrderNo
  reviewForm.productName = row.productName
  reviewForm.sn = row.sn
  reviewForm.testResult = row.testResult
  reviewForm.auditResult = ''
  reviewForm.auditOpinion = ''
  reviewDialogVisible.value = true
}

// 关闭审核弹窗
const closeReviewDialog = () => {
  reviewDialogVisible.value = false
  isBatchAudit.value = false
}

const confirmReview = () => {
  // 验证必填字段
  if (!reviewForm.auditResult) {
    ElMessage.warning('请选择审核结果')
    return
  }
  
  // 模拟API调用
  setTimeout(() => {
    if (isBatchAudit.value) {
      // 批量审核逻辑
      selectedRows.value.forEach(row => {
        const index = tableData.value.findIndex(item => item.id === row.id)
        if (index !== -1) {
          tableData.value[index].auditResult = reviewForm.auditResult
          tableData.value[index].auditOpinion = reviewForm.auditOpinion
          tableData.value[index].auditor = '当前用户'
          tableData.value[index].auditDate = new Date().toISOString().split('T')[0]
        }
      })
      
      ElMessage.success(`已成功审核 ${selectedRows.value.length} 条记录`)
      selectedRows.value = []
      isBatchAudit.value = false
    } else {
      // 单条审核逻辑
      const index = tableData.value.findIndex(item => item.id === reviewForm.id)
      if (index !== -1) {
        tableData.value[index].auditResult = reviewForm.auditResult
        tableData.value[index].auditOpinion = reviewForm.auditOpinion
        tableData.value[index].auditor = '当前用户'
        tableData.value[index].auditDate = new Date().toISOString().split('T')[0]
      }
      
      ElMessage.success('审核完成')
    }
    
    reviewDialogVisible.value = false
  }, 500)
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.review-container {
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