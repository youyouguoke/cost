<template>
  <div class="page-container receive-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>收货管理</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="出库仓库">
          <el-select v-model="searchForm.outboundWarehouse" placeholder="请选择出库仓库" clearable>
            <el-option label="广州仓" value="广州仓" />
          </el-select>
        </el-form-item>
        <el-form-item label="客退批次">
          <el-input v-model="searchForm.receiptBatch" placeholder="请输入客退批次" clearable />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-select v-model="searchForm.productName" placeholder="请选择产品名称" clearable>
            <el-option label="米家空气净化器 5" value="米家空气净化器 5" />
            <el-option label="米家空气净化器 5S" value="米家空气净化器 5S" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待收货" value="待收货" />
            <el-option label="待复检" value="待复检" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 批量操作按钮 -->
      <div class="batch-operation" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <el-button 
            type="primary" 
            :disabled="selectedRows.length === 0 || !hasReceivableItems"
            @click="handleBatchReceive"
          >
            确认收货 ({{ selectedReceivableCount }})
          </el-button>
          <span v-if="selectedRows.length > 0" style="margin-left: 10px; color: #909399;">
            已选择 {{ selectedRows.length }} 项，其中 {{ selectedReceivableCount }} 项可收货
          </span>
        </div>
        <div>
          <el-button type="primary" @click="exportList">
            导出列表
          </el-button>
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
        <el-table-column prop="outboundWarehouse" label="出库仓库" width="100" />
        <el-table-column prop="receiptBatch" label="客退批次" width="100" />
        <el-table-column prop="outboundOrderNo" label="出库订单号" width="120" />
        <el-table-column prop="serviceOrderNo" label="服务工单号" width="150" />
        <el-table-column prop="productName" label="产品名称" width="150" />
        <el-table-column prop="sn" label="SN" width="180" />
        <el-table-column prop="acceptanceReason" label="受理原因" width="120" />
        <el-table-column prop="faultName" label="故障名称" width="200" />
        <el-table-column prop="processingMethod" label="处理方法" width="120" />
        <el-table-column prop="workOrderType" label="工单业务类型" width="120" />
        <el-table-column prop="returnExchangeType" label="退换货类型" width="100" />
        <el-table-column prop="expectedArrivalDate" label="预计送达日期" width="120" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === '待复检' ? 'success' : 'info'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="factoryReceiveDate" label="工厂收货日期" width="120" />
        <el-table-column prop="receiver" label="收货人" width="100" />
        <el-table-column prop="receiveFactory" label="退回工厂" width="100" />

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
    
    <!-- 收货记录表格 -->
    <el-card class="box-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>收货记录</span>
        </div>
      </template>
      
      <!-- 收货记录数据表格 -->
      <el-table :data="receiveRecordData" style="width: 100%" border>
        <el-table-column prop="receiptBatch" label="客退批次" width="120" />
        <el-table-column prop="returnFactory" label="退回工厂" width="120" />
        <el-table-column prop="productName" label="产品名称" width="200" />
        <el-table-column prop="returnQuantity" label="退货数量" width="100" />
        <el-table-column prop="receivedQuantity" label="已收货数量" width="100" />
        <el-table-column prop="receiveQuantity" label="本次收货数量" width="130" />
        <el-table-column label="累计收货数量" width="120">
          <template #default="scope">
            {{ (scope.row.receivedQuantity || 0) + (scope.row.receiveQuantity || 0) }}
          </template>
        </el-table-column>
        <el-table-column prop="receiveDate" label="收货时间" width="180" />
        <el-table-column prop="receiver" label="收货人" width="100" />
        <el-table-column prop="remark" label="备注" min-width="150" />
      </el-table>
      
      <!-- 收货记录分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="receiveRecordCurrentPage"
          v-model:page-size="receiveRecordPageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="receiveRecordTotal"
          @size-change="handleReceiveRecordSizeChange"
          @current-change="handleReceiveRecordCurrentChange"
        />
      </div>
    </el-card>

    <!-- 确认收货弹窗 -->
    <el-dialog
      v-model="receiveDialogVisible"
      title="确认收货"
      width="600px"
      :before-close="handleReceiveDialogClose"
    >
      <el-form :model="receiveForm" label-width="120px">
        <el-form-item label="客退批次">
          <el-input v-model="receiveForm.receiptBatch" disabled />
        </el-form-item>
        <el-form-item label="退回工厂">
          <el-input v-model="receiveForm.returnFactory" disabled />
        </el-form-item>
        <el-form-item label="产品名称">
          <el-input v-model="receiveForm.productName" disabled />
        </el-form-item>
        <el-form-item label="退货数量">
          <el-input v-model="receiveForm.returnQuantity" disabled />
        </el-form-item>
        <el-form-item label="已收货数量">
          <el-input v-model="receiveForm.receivedQuantity" disabled />
        </el-form-item>
        <el-form-item label="本次收货数量">
          <el-input v-model="receiveForm.currentReceiveQuantity" disabled />
        </el-form-item>
        <el-form-item label="备注">
          <el-input 
            v-model="receiveForm.remark" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleReceiveDialogClose">取消</el-button>
          <el-button type="primary" @click="handleConfirmReceive">确认收货</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单数据
const searchForm = reactive({
  outboundWarehouse: '',
  receiptBatch: '',
  productName: '',
  status: '',
})

// 表格数据
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 收货记录表格数据
const receiveRecordData = ref([])
const receiveRecordCurrentPage = ref(1)
const receiveRecordPageSize = ref(10)
const receiveRecordTotal = ref(0)

// 批量选择相关
const selectedRows = ref([])
const selectedReceivableCount = computed(() => {
  return selectedRows.value.filter(row => row.status === '待收货').length
})
const hasReceivableItems = computed(() => {
  return selectedReceivableCount.value > 0
})

// 确认收货弹窗相关
const receiveDialogVisible = ref(false)
const receiveForm = reactive({
  receiptBatch: '',
  returnFactory: '',
  productName: '',
  returnQuantity: 0,
  receivedQuantity: 0,
  currentReceiveQuantity: 0,
  remark: ''
})



// 模拟数据
const mockData = () => {
  return [
    {
      id: 1,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506256011792',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5PA00203',
      acceptanceReason: '质量问题',
      faultName: '无法开机',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '2025/7/22',
      receiver: '张三',
      receiveFactory: '北京东明'
    },
    {
      id: 2,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2507033044908',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5PU01950',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待复检',
      factoryReceiveDate: '2025/7/22',
      receiver: '张三',
      receiveFactory: '北京东明'
    },
    {
      id: 3,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2507043747253',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5PU01968',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待复检',
      factoryReceiveDate: '2025/7/22',
      receiver: '张三',
      receiveFactory: '北京东明'
    },
    {
      id: 4,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506135033698',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QA00477',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待复检',
      factoryReceiveDate: '2025/7/22',
      receiver: '张三',
      receiveFactory: '北京东明'
    },
    {
      id: 5,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506117028765',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE00218',
      acceptanceReason: '三包期内换货',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 6,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506108064886',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE00225',
      acceptanceReason: '三包期内换货',
      faultName: '设备外观损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 7,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506175007540',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE00752',
      acceptanceReason: '特批',
      faultName: '设备外观损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 8,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506178053570',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE01575',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 9,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506244869236',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE01710',
      acceptanceReason: '三包期内换货',
      faultName: '设备外观损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 10,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506207019457',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE01895',
      acceptanceReason: '特批',
      faultName: '附件缺失/损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 11,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506204411792',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RR00935',
      acceptanceReason: '三包期内换货',
      faultName: '净化效果不佳',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 12,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506173859965',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU00493',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 13,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506212178362',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU00494',
      acceptanceReason: '产品质量问题',
      faultName: '净化效果不佳',
      processingMethod: '三包退货',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 14,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506186103669',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU01319',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 15,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506208022106',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU01337',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 16,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'HHG250621400042',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RU01400',
      acceptanceReason: '平台七七无',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '',
      workOrderType: '换货',
      returnExchangeType: '七无换货',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 17,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'HHG250606340168',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5RW00526',
      acceptanceReason: '平台七七无',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '',
      workOrderType: '换货',
      returnExchangeType: '七无换货',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 18,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506101370603',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5S701989',
      acceptanceReason: '7天无理由',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    },
    {
      id: 19,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506301318155',
      productName: '米家空气净化器 5',
      sn: '69095/BQAFAF5S800162',
      acceptanceReason: '默认原因',
      faultName: '其他原因不喜欢-详情描述',
      processingMethod: '',
      workOrderType: '退货',
      returnExchangeType: '-',
      expectedArrivalDate: '2025/7/21',
      status: '待收货',
      factoryReceiveDate: '',
      receiver: '',
      receiveFactory: '北京东明'
    }
  ]
}

// 收货记录模拟数据
const mockReceiveRecordData = () => {
  return [
    {
      id: 1,
      receiptBatch: '2025/07/15',
      productName: '米家空气净化器 5',
      returnFactory: '北京东明',
      returnQuantity: 100,
      receivedQuantity: 0,
      receiveQuantity: 20,
      receiveDate: '2025/07/22 10:12:34',
      receiver: '张三',
      remark: '全部收货完成'
    },
    {
      id: 2,
      receiptBatch: '2025/07/15',
      productName: '米家空气净化器 5',
      returnFactory: '北京东明',
      returnQuantity: 100,
      receivedQuantity: 20,
      receiveQuantity: 80,
      receiveDate: '2025/07/21 09:00:00',
      receiver: '张三',
      remark: '部分收货'
    },
    {
      id: 3,
      receiptBatch: '2025/07/01',
      productName: '米家空气净化器 5',
      returnFactory: '北京东明',
      returnQuantity: 200,
      receivedQuantity: 0,
      receiveQuantity: 200,
      receiveDate: '2025/07/20 08:45:10',
      receiver: '张三',
      remark: '实收199台'
    },
    {
      id: 4,
      receiptBatch: '2025/07/01',
      productName: '米家空气净化器 5S',
      returnFactory: '北京东明',
      returnQuantity: 200,
      receivedQuantity: 0,
      receiveQuantity: 200,
      receiveDate: '2025/07/19 12:00:00',
      receiver: '张三',
      remark: ''
    },
    {
      id: 5,
      receiptBatch: '2025/07/01',
      productName: '米家空气净化器 5S',
      returnFactory: '广东东明',
      returnQuantity: 88,
      receivedQuantity: 0,
      receiveQuantity: 88,
      receiveDate: '2025/07/18 14:30:25',
      receiver: '李四',
      remark: ''
    },
    {
      id: 6,
      receiptBatch: '2025/07/01',
      productName: '米家空气净化器 5',
      returnFactory: '广东东明',
      returnQuantity: 125,
      receivedQuantity: 25,
      receiveQuantity: 100,
      receiveDate: '2025/07/17 16:15:59',
      receiver: '李四',
      remark: '全部收货完成'
    },
    {
      id: 7,
      receiptBatch: '2025/07/01',
      productName: '米家空气净化器 5Pro',
      returnFactory: '广东东明',
      returnQuantity: 166,
      receivedQuantity: 0,
      receiveQuantity: 166,
      receiveDate: '2025/07/16 11:05:05',
      receiver: '李四',
      remark: '实收164台'
    },
    {
      id: 8,
      receiptBatch: '2025/07/01',
      productName: '米家空气净化器 5',
      returnFactory: '爱创',
      returnQuantity: 225,
      receivedQuantity: 0,
      receiveQuantity: 225,
      receiveDate: '2025/07/15 07:20:00',
      receiver: '王五',
      remark: ''
    }
  ]
}

// 加载数据
const loadData = () => {
  // 模拟API调用
  const data = mockData()
  total.value = data.length
  
  // 分页处理
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  tableData.value = data.slice(start, end)
}

// 加载收货记录数据
const loadReceiveRecordData = () => {
  // 模拟API调用
  const data = mockReceiveRecordData()
  receiveRecordTotal.value = data.length
  
  // 分页处理
  const start = (receiveRecordCurrentPage.value - 1) * receiveRecordPageSize.value
  const end = start + receiveRecordPageSize.value
  receiveRecordData.value = data.slice(start, end)
}

// 收货记录分页处理
const handleReceiveRecordSizeChange = (val) => {
  receiveRecordPageSize.value = val
  loadReceiveRecordData()
}

const handleReceiveRecordCurrentChange = (val) => {
  receiveRecordCurrentPage.value = val
  loadReceiveRecordData()
}

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1
  loadData()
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
  loadData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  loadData()
}



// 批量操作处理
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

const handleBatchReceive = () => {
  const receivableItems = selectedRows.value.filter(row => row.status === '待收货')
  
  if (receivableItems.length === 0) {
    ElMessage.warning('请选择待收货的数据')
    return
  }
  
  // 获取第一个待收货项目的信息（如果有多个，可以考虑分别处理）
  const firstItem = receivableItems[0]
  
  // 填充弹窗表单数据
  receiveForm.receiptBatch = firstItem.receiptBatch
  receiveForm.returnFactory = firstItem.receiveFactory || ''
  receiveForm.productName = firstItem.productName
  receiveForm.returnQuantity = receivableItems.length // 退货数量为选中的数量
  receiveForm.receivedQuantity = 0 // 已收货数量，这里可以根据实际业务逻辑计算
  receiveForm.currentReceiveQuantity = receivableItems.length // 本次收货数量为选中的数量
  receiveForm.remark = ''
  
  // 显示弹窗
  receiveDialogVisible.value = true
}

// 导出列表功能
const exportList = () => {
  if (tableData.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  
  // 定义表头
  const headers = [
    '出库仓库', '客退批次', '出库订单号', '服务工单号', '产品名称', 'SN', 
    '受理原因', '故障名称', '处理方法', '工单业务类型', '退换货类型', 
    '预计送达日期', '状态', '工厂收货日期', '收货人', '退回工厂'
  ]
  
  // 构建CSV内容
  let csvContent = '\uFEFF' + headers.join(',') + '\n'
  
  tableData.value.forEach(row => {
    const rowData = [
      row.outboundWarehouse || '',
      row.receiptBatch || '',
      row.outboundOrderNo || '',
      row.serviceOrderNo || '',
      row.productName || '',
      row.sn || '',
      row.acceptanceReason || '',
      row.faultName || '',
      row.processingMethod || '',
      row.workOrderType || '',
      row.returnExchangeType || '',
      row.expectedArrivalDate || '',
      row.status || '',
      row.factoryReceiveDate || '',
      row.receiver || '',
      row.receiveFactory || ''
    ]
    csvContent += rowData.map(field => `"${field}"`).join(',') + '\n'
  })
  
  // 创建下载链接
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  
  const currentDate = new Date().toISOString().split('T')[0]
  link.setAttribute('download', `收货管理列表_${currentDate}.csv`)
  
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('列表导出成功')
}

onMounted(() => {
  loadData()
  loadReceiveRecordData()
})
</script>

<style scoped>
.receive-container {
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