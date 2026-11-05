<template>
  <div class="page-container test-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>复测</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="客退批次">
          <el-input v-model="searchForm.returnBatch" placeholder="请输入客退批次" clearable />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-select v-model="searchForm.productName" placeholder="请选择产品名称" clearable>
            <el-option label="米家空气净化器 5" value="米家空气净化器 5" />
            <el-option label="米家空气净化器 5S" value="米家空气净化器 5S" />
          </el-select>
        </el-form-item>
        <el-form-item label="SN">
          <el-input v-model="searchForm.sn" placeholder="请输入SN" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待复测" value="待复测" />
            <el-option label="已复测" value="已复测" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 批量操作按钮 -->
      <div class="batch-operation" style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <el-button 
            type="primary" 
            @click="exportTestList"
            :disabled="selectedRows.length === 0"
          >
            导出复测清单
          </el-button>
          <el-button 
            type="warning" 
            @click="importTestList"
            style="margin-left: 8px;"
          >
            导入复测清单
          </el-button>
          <span style="margin-left: 16px; color: #909399; font-size: 14px;">
            已选择 {{ selectedRows.length }} 项
          </span>
        </div>
      </div>
      
      <!-- 数据表格 -->
      <el-table 
        :data="tableData" 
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
        <el-table-column prop="auditor" label="复测审核人" width="120" />
        <el-table-column prop="auditDate" label="复测审核日期" width="140" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button 
              size="small" 
              type="primary" 
              @click="handleTest(scope.row)"
              v-if="scope.row.status === '待复测'"
            >
              复测
            </el-button>
          </template>
        </el-table-column>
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
      

      
      <!-- 复测弹窗 -->
      <el-dialog
        v-model="testDialogVisible"
        title="产品复测"
        width="60%"
      >
        <el-form :model="testForm" label-width="180px" :label-position="'left'" class="single-column-form">
          <el-form-item label="产品名称">
            <el-input v-model="testForm.productName" disabled />
          </el-form-item>
          <el-form-item label="SN">
            <el-input v-model="testForm.sn" disabled />
          </el-form-item>
          <el-form-item label="受理原因">
            <el-input v-model="testForm.acceptReason" disabled />
          </el-form-item>
          <el-form-item label="故障名称">
            <el-input v-model="testForm.faultName" disabled />
          </el-form-item>
          <el-form-item label="处理方法">
            <el-input v-model="testForm.processMethod" disabled />
          </el-form-item>
          <el-form-item label="工单业务类型">
            <el-input v-model="testForm.orderBusinessType" disabled />
          </el-form-item>
          <el-form-item label="退换货类型">
            <el-input v-model="testForm.returnType" disabled />
          </el-form-item>
          <el-form-item label="滤芯是否拆封（仅七无填写）">
            <el-select v-model="testForm.filterOpened" placeholder="请选择" clearable style="width: 100%">
              <el-option label="是" value="是" />
              <el-option label="否" value="否" />
              <el-option label="" value="" />
            </el-select>
          </el-form-item>
          <el-form-item label="复测结果">
            <el-input v-model="testForm.testResult" placeholder="请输入复测结果" />
          </el-form-item>
          <el-form-item label="不良原因">
            <el-input v-model="testForm.defectReason" placeholder="请输入不良原因" />
          </el-form-item>
          <el-form-item label="不良物料">
            <el-input v-model="testForm.defectMaterial" placeholder="请输入不良物料" />
          </el-form-item>
          <el-form-item label="不良物料供应商">
            <el-input v-model="testForm.defectSupplier" placeholder="请输入不良物料供应商" />
          </el-form-item>
          <el-form-item label="缺少物料">
            <el-input v-model="testForm.missingMaterial" placeholder="请输入缺少物料" />
          </el-form-item>
          <el-form-item label="责任归属">
            <el-input v-model="testForm.responsibility" placeholder="请输入责任归属" />
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="testDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitTest">提交</el-button>
          </span>
        </template>
      </el-dialog>
      

    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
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

// 复测弹窗
const testDialogVisible = ref(false)
const testForm = reactive({
  id: '',
  productName: '',
  sn: '',
  acceptReason: '',
  faultName: '',
  processMethod: '',
  orderBusinessType: '',
  returnType: '',
  filterOpened: '',
  testResult: '',
  defectReason: '',
  defectMaterial: '',
  defectSupplier: '',
  missingMaterial: '',
  responsibility: ''
})





// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    '待复测': 'info',
    '已复测': 'success'
  }
  return statusMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  return status || '未知'
}

// 获取结果类型
const getResultType = (result) => {
  const resultMap = {
    pass: 'success',
    fail: 'danger',
    partial: 'warning'
  }
  return resultMap[result] || 'info'
}

// 获取结果文本
const getResultText = (result) => {
  const resultMap = {
    pass: '通过',
    fail: '不通过',
    partial: '部分通过'
  }
  return resultMap[result] || '未知'
}

// 处理表格选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}







// 查询
const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

// 重置
const resetSearch = () => {
  searchForm.returnBatch = ''
  searchForm.productName = ''
  searchForm.sn = ''
  searchForm.status = ''
  handleSearch()
}

// 获取数据
const fetchData = () => {
  // 模拟接口请求
  setTimeout(() => {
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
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
        auditor: '',
        auditDate: ''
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
        auditor: '',
        auditDate: ''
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
        auditor: '邓少韩',
        auditDate: '2025/7/25'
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
        auditor: '邓少韩',
        auditDate: '2025/7/25'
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
        status: '待复测',
        filterOpened: '否',
        testResult: '外观不良',
        defectReason: '售后损坏',
        defectMaterial: '',
        defectSupplier: '',
        missingMaterial: '电源线',
        responsibility: '售后',
        testDate: '2025/7/23',
        tester: '李四',
        auditResult: '',
        auditor: '',
        auditDate: ''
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
        status: '待复测',
        filterOpened: '',
        testResult: '固件不良',
        defectReason: '固件不良',
        defectMaterial: '主控板',
        defectSupplier: '佳韵',
        missingMaterial: '',
        responsibility: '智米',
        testDate: '2025/7/23',
        tester: '李四',
        auditResult: '',
        auditor: '',
        auditDate: ''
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
        status: '待复测',
        filterOpened: '',
        testResult: '运输损坏',
        defectReason: '运输损坏',
        defectMaterial: '',
        defectSupplier: '',
        missingMaterial: '',
        responsibility: '物流',
        testDate: '2025/7/23',
        tester: '李四',
        auditResult: '',
        auditor: '',
        auditDate: ''
      },
      {
        id: '11',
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
        status: '待复测',
        filterOpened: '',
        testResult: '无法开机 异响',
        defectReason: '电源板故障 马达故障',
        defectMaterial: '电源板 马达',
        defectSupplier: '长虹精密 稻津',
        missingMaterial: '',
        responsibility: '长虹精密 稻津',
        testDate: '2025/7/23',
        tester: '李四',
        auditResult: '',
        auditor: '',
        auditDate: ''
      },
      {
        id: '12',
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
        status: '待复测',
        filterOpened: '是',
        testResult: '显示故障',
        defectReason: '制程不良',
        defectMaterial: '',
        defectSupplier: '',
        missingMaterial: '',
        responsibility: '派斯',
        testDate: '2025/7/23',
        tester: '李四',
        auditResult: '',
        auditor: '',
        auditDate: ''
      },
      {
        id: '13',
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
      },
      {
        id: '14',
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
      },
      {
        id: '15',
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
      },
      {
        id: '16',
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
      },
      {
        id: '17',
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
      },
      {
        id: '18',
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
      },
      {
        id: '19',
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
        status: '待复测',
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
        auditor: '',
        auditDate: ''
      }
    ]
    
    // 过滤数据
    let filteredData = [...mockData]
    if (searchForm.returnBatch) {
      filteredData = filteredData.filter(item => item.returnBatch.includes(searchForm.returnBatch))
    }
    if (searchForm.productName) {
      filteredData = filteredData.filter(item => item.productName.includes(searchForm.productName))
    }
    if (searchForm.status) {
      filteredData = filteredData.filter(item => item.status === searchForm.status)
    }
    
    total.value = filteredData.length
    
    // 分页
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    tableData.value = filteredData.slice(start, end)
  }, 300)
}



// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchData()
}

// 开始复测
const handleTest = (row) => {
  testForm.id = row.id
  testForm.productName = row.productName
  testForm.sn = row.sn
  testForm.acceptReason = row.acceptReason
  testForm.faultName = row.faultName
  testForm.processMethod = row.processMethod
  testForm.orderBusinessType = row.orderBusinessType
  testForm.returnType = row.returnType
  testForm.filterOpened = row.filterOpened
  testForm.testResult = row.testResult
  testForm.defectReason = row.defectReason
  testForm.defectMaterial = row.defectMaterial
  testForm.defectSupplier = row.defectSupplier
  testForm.missingMaterial = row.missingMaterial
  testForm.responsibility = row.responsibility
  testDialogVisible.value = true
}



// 提交复测
const submitTest = () => {
  // 模拟提交复测结果
  const targetRow = tableData.value.find(row => row.id === testForm.id)
  if (targetRow) {
    targetRow.status = '已复测'
    targetRow.testDate = new Date().toLocaleDateString('zh-CN')
    targetRow.tester = '当前用户'
    // 更新可编辑字段
    targetRow.filterOpened = testForm.filterOpened
    targetRow.testResult = testForm.testResult
    targetRow.defectReason = testForm.defectReason
    targetRow.defectMaterial = testForm.defectMaterial
    targetRow.defectSupplier = testForm.defectSupplier
    targetRow.missingMaterial = testForm.missingMaterial
    targetRow.responsibility = testForm.responsibility
  }
  
  testDialogVisible.value = false
  ElMessage.success('复测提交成功')
  
  // 重置表单
  testForm.id = ''
  testForm.productName = ''
  testForm.sn = ''
  testForm.acceptReason = ''
  testForm.faultName = ''
  testForm.processMethod = ''
  testForm.orderBusinessType = ''
  testForm.returnType = ''
  testForm.filterOpened = ''
  testForm.testResult = ''
  testForm.defectReason = ''
  testForm.defectMaterial = ''
  testForm.defectSupplier = ''
  testForm.missingMaterial = ''
  testForm.responsibility = ''
}

// 导出复测清单
const exportTestList = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请选择要导出的数据')
    return
  }
  
  try {
    ElMessage.info('正在创建复测清单Excel文件...')
    
    // 动态导入 XLSX 库
    const XLSX = await import('xlsx')
    
    console.log('开始创建复测清单Excel文件...')
    
    // 创建工作簿
    const workbook = XLSX.utils.book_new()
    
    // 完整的表头（A-U列）
    const headers = [
      '出库仓库',                    // A列
      '客退批次',                    // B列
      '出库订单号',                  // C列
      '服务工单号',                  // D列
      '是否特批/技术鉴定',           // E列
      '逆向仓检查结果',              // F列
      '产品名称',                    // G列
      'SN',                         // H列
      '退回工厂',                    // I列
      '受理原因',                    // J列
      '故障名称',                    // K列
      '处理方法',                    // L列
      '工单业务类型',                // M列
      '退换货类型',                  // N列
      '滤芯是否拆封（仅七无填写）',   // O列
      '复测结果',                    // P列
      '不良原因',                    // Q列
      '不良物料',                    // R列
      '不良物料供应商',              // S列
      '缺少物料',                    // T列
      '责任归属'                     // U列
    ]
    
    // 字段映射（前14列使用现有数据，后7列为空）
    const fieldMapping = [
      'outboundWarehouse',      // A列：出库仓库
      'returnBatch',            // B列：客退批次
      'outboundOrderNo',        // C列：出库订单号
      'serviceOrderNo',         // D列：服务工单号
      'specialApproval',        // E列：是否特批/技术鉴定
      'reverseWarehouseCheck',  // F列：逆向仓检查结果
      'productName',            // G列：产品名称
      'sn',                     // H列：SN
      'returnFactory',          // I列：退回工厂
      'acceptReason',           // J列：受理原因
      'faultName',              // K列：故障名称
      'processMethod',          // L列：处理方法
      'orderBusinessType',      // M列：工单业务类型
      'returnType',             // N列：退换货类型
      '',                       // O列：滤芯是否拆封（空）
      '',                       // P列：复测结果（空）
      '',                       // Q列：不良原因（空）
      '',                       // R列：不良物料（空）
      '',                       // S列：不良物料供应商（空）
      '',                       // T列：缺少物料（空）
      ''                        // U列：责任归属（空）
    ]
    
    // 创建数据数组，第一行是表头
    const worksheetData = [headers]
    
    // 添加数据行
    selectedRows.value.forEach((item, index) => {
      const row = fieldMapping.map(field => {
        if (field === '') return '' // 空字段返回空字符串
        
        // 安全获取字段值
        let value = ''
        try {
          value = (item && typeof item === 'object' && item[field] !== undefined && item[field] !== null) ? item[field] : ''
        } catch (error) {
          console.warn(`获取字段 ${field} 值时出错:`, error)
          value = ''
        }
        return value
      })
      worksheetData.push(row)
    })
    
    // 创建主工作表
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
    
    // 设置列宽（A-U列）
    const colWidths = [
      { wch: 12 },  // A：出库仓库
      { wch: 12 },  // B：客退批次
      { wch: 15 },  // C：出库订单号
      { wch: 18 },  // D：服务工单号
      { wch: 18 },  // E：是否特批/技术鉴定
      { wch: 15 },  // F：逆向仓检查结果
      { wch: 20 },  // G：产品名称
      { wch: 15 },  // H：SN
      { wch: 12 },  // I：退回工厂
      { wch: 15 },  // J：受理原因
      { wch: 15 },  // K：故障名称
      { wch: 15 },  // L：处理方法
      { wch: 15 },  // M：工单业务类型
      { wch: 12 },  // N：退换货类型
      { wch: 20 },  // O：滤芯是否拆封
      { wch: 12 },  // P：复测结果
      { wch: 15 },  // Q：不良原因
      { wch: 15 },  // R：不良物料
      { wch: 15 },  // S：不良物料供应商
      { wch: 12 },  // T：缺少物料
      { wch: 12 }   // U：责任归属
    ]
    worksheet['!cols'] = colWidths
    
    // 设置表头样式
    const range = XLSX.utils.decode_range(worksheet['!ref'])
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col })
      if (!worksheet[cellAddress]) continue
      
      worksheet[cellAddress].s = {
        font: { bold: true, color: { rgb: '000000' } },
        alignment: { horizontal: 'center', vertical: 'center' },
        fill: { fgColor: { rgb: 'E6E6FA' } },
        border: {
          top: { style: 'thin', color: { rgb: '000000' } },
          bottom: { style: 'thin', color: { rgb: '000000' } },
          left: { style: 'thin', color: { rgb: '000000' } },
          right: { style: 'thin', color: { rgb: '000000' } }
        }
      }
    }
    
    // 为数据行设置边框
    for (let row = 1; row <= selectedRows.value.length; row++) {
      for (let col = range.s.c; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col })
        if (!worksheet[cellAddress]) {
          worksheet[cellAddress] = { v: '', t: 's' }
        }
        
        worksheet[cellAddress].s = {
          alignment: { horizontal: 'left', vertical: 'center' },
          border: {
            top: { style: 'thin', color: { rgb: '000000' } },
            bottom: { style: 'thin', color: { rgb: '000000' } },
            left: { style: 'thin', color: { rgb: '000000' } },
            right: { style: 'thin', color: { rgb: '000000' } }
          }
        }
      }
    }
    
    // 为O-U列添加数据验证（下拉选项）- 使用更兼容的方法
    console.log('开始为O-U列添加数据验证...')
    
    // 定义下拉选项数据
    const dropdownOptions = {
      P: ['复测OK', '使用痕迹', '使用不当', '运输损坏', '外观不良', '固件不良', '主控板不良', '转接板不良', '连接线不良', '马达不良', '电源板不良', '粉尘传感器不良', '甲醛传感器不良', 'TVOC传感器不良', '微动开关不良', '磁控开关不良', '扬声器不良', '显示屏不良', '离子发生器不良', '显示屏控制板不良'],
      R: ['主控板', '微动开关', '马达'],
      S: ['爱创', '北京东明', '广东东明', '邦德瑞', '精密', '佳韵', '宝利金', '依伦', '领亚', '泓淋', '万能', '日电', '稻津', '芝浦', '依必安', '四方', '派斯', '盛思睿', '宇创通', '京东方'],
      T: ['滤芯'],
      U: ['物流', '智米', '用户', '售后', '爱创', '北京东明', '广东东明', '邦德瑞', '精密', '佳韵', '宝利金', '依伦', '领亚', '泓淋', '万能', '日电', '稻津', '芝浦', '依必安', '四方']
    }
    
    // 创建数据验证数组
    const dataValidations = []
    
    // 使用Excel原生支持的数据验证格式
    const validations = []
    Object.keys(dropdownOptions).forEach(col => {
      const options = dropdownOptions[col]
      console.log(`为${col}列添加${options.length}个选项:`, options.slice(0, 3))
      
      // 创建列范围的数据验证（而不是逐个单元格）
      const startRow = 2
      const endRow = Math.max(selectedRows.value.length + 1, 100) // 至少100行
      
      validations.push({
        sqref: `${col}${startRow}:${col}${endRow}`,
        type: 'list',
        allowBlank: true,
        showDropDown: true,
        formula1: `"${options.join(',')}"` // 用双引号包围
      })
    })
    
    // 设置数据验证
    if (validations.length > 0) {
      worksheet['!dataValidation'] = validations
      
      // 确保工作表有正确的范围
      const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1')
      range.e.c = Math.max(range.e.c, 20) // 确保包含U列
      range.e.r = Math.max(range.e.r, selectedRows.value.length + 1)
      worksheet['!ref'] = XLSX.utils.encode_range(range)
      
      console.log('已添加列范围数据验证:', validations.length, '个验证规则')
      console.log('验证规则示例:', JSON.stringify(validations[0], null, 2))
      
      // 为每个有下拉选项的列预填充一些空单元格
      Object.keys(dropdownOptions).forEach(col => {
        for (let row = 2; row <= Math.max(selectedRows.value.length + 1, 10); row++) {
          const cellRef = `${col}${row}`
          if (!worksheet[cellRef]) {
            worksheet[cellRef] = { t: 's', v: '' }
          }
        }
      })
    }
    

    

    
    // 将主工作表添加到工作簿
    XLSX.utils.book_append_sheet(workbook, worksheet, '复测清单模板')
    
    console.log('Excel文件创建完成，包含完整的A-U列')
    ElMessage.success('数据写入完成')
    
    // 生成最终文件并提供下载
    const finalWorkbook = XLSX.write(workbook, { 
      bookType: 'xlsx', 
      type: 'array',
      cellStyles: true,
      cellNF: true,
      cellDates: true,
      bookSST: false,
      compression: true
    })
    
    const finalBlob = new Blob([finalWorkbook], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    
    // 创建下载链接
    const downloadLink = document.createElement('a')
    const downloadUrl = URL.createObjectURL(finalBlob)
    downloadLink.href = downloadUrl
    
    const currentDate = new Date().toISOString().split('T')[0]
    const defaultFileName = `复测清单_${currentDate}.xlsx`
    downloadLink.download = defaultFileName
    
    // 添加到DOM并触发下载
    downloadLink.style.display = 'none'
    document.body.appendChild(downloadLink)
    downloadLink.click()
    
    // 清理资源
    document.body.removeChild(downloadLink)
    URL.revokeObjectURL(downloadUrl)
    
    ElMessage.success(`成功导出 ${selectedRows.value.length} 条复测清单到下载文件夹`)
    ElMessage.info('文件已保存到您的下载文件夹，包含完整的A-U列')
    
    console.log('导出复测清单成功，包含A-U列完整结构')
    
    // 显示用户提示
    ElMessage({
      message: '复测清单导出成功！',
      type: 'success',
      duration: 3000
    })
    
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error(`导出失败: ${error.message || '未知错误'}`)
  }
}

// 导入复测清单
const importTestList = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.xlsx,.xls'
  
  input.onchange = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    try {
      // 动态导入xlsx库
      const XLSX = await import('xlsx')
      
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result)
          const workbook = XLSX.read(data, { type: 'array' })
          
          // 获取第一个工作表
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          
          // 将工作表转换为JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
          
          // 定义A-N列对应的字段
          const fieldMapping = [
            'returnBatch',        // A列：客退批次
            'outboundOrderNo',    // B列：出库订单号
            'serviceOrderNo',     // C列：服务工单号
            'productName',        // D列：产品名称
            'sn',                 // E列：SN
            'returnFactory',      // F列：退回工厂
            'acceptReason',       // G列：受理原因
            'faultName',          // H列：故障名称
            'processMethod',      // I列：处理方法
            'orderBusinessType',  // J列：工单业务类型
            'returnType',         // K列：退换货类型
            'assemblyFactory',    // L列：组装厂
            'productionDate',     // M列：生产日期
            'factoryReceiveDate'  // N列：工厂收货日期
          ]
          
          // 跳过表头，从第2行开始处理数据
          const importedData = []
          for (let i = 1; i < jsonData.length; i++) {
            const row = jsonData[i]
            if (row && row.length > 0) {
              const dataRow = {
                id: `import_${Date.now()}_${i}`,
                status: '待复测',
                filterOpened: '',
                testResult: '',
                defectReason: '',
                defectMaterial: '',
                defectSupplier: '',
                missingMaterial: '',
                responsibility: '',
                testDate: '',
                tester: '',
                auditResult: '',
                auditor: '',
                auditDate: ''
              }
              
              // 映射A-N列的数据
              fieldMapping.forEach((field, index) => {
                if (row[index] !== undefined && row[index] !== null) {
                  dataRow[field] = String(row[index]).trim()
                }
              })
              
              importedData.push(dataRow)
            }
          }
          
          if (importedData.length > 0) {
            // 将导入的数据添加到表格中
            tableData.value.unshift(...importedData)
            total.value += importedData.length
            ElMessage.success(`成功导入 ${importedData.length} 条复测清单`)
          } else {
            ElMessage.warning('未找到有效的数据')
          }
          
        } catch (error) {
          console.error('解析文件失败:', error)
          ElMessage.error('文件格式错误，请检查文件内容')
        }
      }
      
      reader.readAsArrayBuffer(file)
      
    } catch (error) {
      console.error('导入失败:', error)
      ElMessage.error('导入失败，请重试')
    }
  }
  
  input.click()
}

// 初始化
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.test-container {
  padding: 20px;
}

.search-form {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}


/* 单列表单样式 */
.single-column-form {
  max-width: 600px;
  margin: 0 auto;
}

.single-column-form .el-form-item {
  margin-bottom: 20px;
}

.single-column-form .el-form-item__label {
  font-weight: 500;
  color: #606266;
}

.single-column-form .el-input__wrapper {
  width: 100%;
}

/* 弹窗内容区域样式优化 */
.el-dialog__body {
  padding: 20px 30px;
}

</style>
