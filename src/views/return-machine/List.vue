<template>
  <div class="page-container return-list-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>退货清单</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :model="searchForm" class="search-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="品类">
              <el-select v-model="searchForm.category" placeholder="请选择品类" clearable style="width: 100%">
                <el-option label="净化器" value="净化器" />
                <el-option label="电暖" value="电暖" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="渠道">
              <el-select v-model="searchForm.channel" placeholder="请选择渠道" clearable style="width: 100%">
                <el-option label="平台商" value="平台商" />
                <el-option label="非平台商" value="非平台商" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="产品名称">
              <el-select v-model="searchForm.productName" placeholder="请选择产品名称" clearable style="width: 100%">
                <el-option label="米家空气净化器 5" value="米家空气净化器 5" />
                <el-option label="米家空气净化器 5S" value="米家空气净化器 5S" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="客退批次">
              <el-select v-model="searchForm.receiptBatch" placeholder="请选择客退批次" clearable style="width: 100%">
                <el-option label="2025/07/15" value="2025/07/15" />
                <el-option label="2025/07/16" value="2025/07/16" />
                <el-option label="2025/07/17" value="2025/07/17" />
                <el-option label="2025/07/18" value="2025/07/18" />
                <el-option label="2025/07/19" value="2025/07/19" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="出库单号">
              <el-input v-model="searchForm.outboundOrderNo" placeholder="请输入出库单号" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="服务工单号">
              <el-input v-model="searchForm.serviceOrderNo" placeholder="请输入服务工单号" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="SN">
              <el-input v-model="searchForm.sn" placeholder="请输入SN" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="退回工厂">
              <el-select v-model="searchForm.returnFactory" placeholder="请选择退回工厂" clearable style="width: 100%">
                <el-option label="北京东明" value="北京东明" />
                <el-option label="广东东明" value="广东东明" />
                <el-option label="爱创" value="爱创" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="状态">
              <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 100%">
                <el-option label="待收货" value="pending" />
                <el-option label="待复测" value="reviewing" />
                <el-option label="待翻新" value="refurbishing" />
                <el-option label="已完成" value="completed" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <!-- 导入导出按钮区域 -->
      <div class="import-export-actions" style="margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <el-upload
            class="upload-demo"
            action="#"
            :auto-upload="false"
            :show-file-list="false"
            :on-change="handleFileChange">
            <el-button type="primary" plain>导入退货清单</el-button>
          </el-upload>
          <el-button type="success" plain @click="downloadTemplate">下载退货清单模板</el-button>
        </div>
        <div>
          <el-button type="primary" @click="exportList">导出列表</el-button>
        </div>
      </div>
      
      <!-- 数据表格 -->
      <el-table :data="tableData" style="width: 100%" border>
        <el-table-column prop="outboundWarehouse" label="出库仓库" width="100" />
        <el-table-column prop="receiptBatch" label="客退批次" width="100" />
        <el-table-column prop="outboundOrderNo" label="出库订单号" width="120" />
        <el-table-column prop="serviceOrderNo" label="服务工单号" width="120" />
        <el-table-column prop="specialApproval" label="是否特批/技术鉴定" width="140" />
        <el-table-column prop="reverseWarehouseResult" label="逆向仓检查结果" width="130" />
        <el-table-column prop="productName" label="产品名称" width="150" />
        <el-table-column prop="sn" label="SN" width="150" />
        <el-table-column prop="returnFactory" label="退回工厂" width="100" />
        <el-table-column prop="acceptanceReason" label="受理原因" width="150" />
        <el-table-column prop="faultDesc" label="故障名称" width="150" />
        <el-table-column prop="processingMethod" label="处理方法" width="120" />
        <el-table-column prop="workOrderType" label="工单业务类型" width="120" />
        <el-table-column prop="returnExchangeType" label="退换货类型" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">{{ getStatusText(scope.row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="品类" width="100" />
        <el-table-column prop="channel" label="渠道" width="100" />
        <el-table-column prop="sku" label="SKU" width="120" />
        <el-table-column prop="productionFactory" label="生产工厂" width="100" />
        <el-table-column prop="productionDate" label="生产日期" width="100" />
        <el-table-column prop="creator" label="创建者" width="80" />
        <el-table-column prop="createDate" label="创建日期" width="100" />
        <el-table-column prop="modifier" label="修改者" width="80" />
        <el-table-column prop="modifyDate" label="修改日期" width="100" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button size="small" type="primary" @click="handleEdit(scope.row)" :disabled="scope.row.status !== 'pending'">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)" :disabled="scope.row.status !== 'pending'">删除</el-button>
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
    </el-card>
    
    <!-- 退货记录表格 -->
    <el-card class="box-card" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>退货记录</span>
        </div>
      </template>
      
      <!-- 退货记录数据表格 -->
      <el-table :data="returnRecordData" style="width: 100%" border>
        <el-table-column prop="receiptBatch" label="客退批次" width="120" />
        <el-table-column prop="outboundOrderNo" label="出库订单号" width="150" />
        <el-table-column prop="productName" label="产品名称" width="200" />
        <el-table-column prop="returnFactory" label="退回工厂" width="120" />
        <el-table-column prop="returnQuantity" label="退货数量" width="100" />
        <el-table-column prop="returnDate" label="退货日期" width="120" />
        <el-table-column prop="returnPerson" label="退货人" width="100" />
      </el-table>
      
      <!-- 退货记录分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="returnRecordCurrentPage"
          v-model:page-size="returnRecordPageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="returnRecordTotal"
          @size-change="handleReturnRecordSizeChange"
          @current-change="handleReturnRecordCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 编辑弹窗 -->
    <el-dialog v-model="editVisible" title="编辑退货记录" width="80%" :before-close="handleCancelEdit">
      <el-form :model="editForm" label-width="120px" class="edit-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出库仓库">
              <el-input v-model="editForm.outboundWarehouse" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客退批次">
              <el-input v-model="editForm.receiptBatch" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出库订单号">
              <el-input v-model="editForm.outboundOrderNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务工单号">
              <el-input v-model="editForm.serviceOrderNo" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否特批/技术鉴定">
              <el-select v-model="editForm.specialApproval" style="width: 100%">
                <el-option label="是" value="是" />
                <el-option label="否" value="" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="逆向仓检查结果">
              <el-select v-model="editForm.reverseWarehouseResult" style="width: 100%">
                <el-option label="合格" value="合格" />
                <el-option label="不合格" value="不合格" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品名称">
              <el-select v-model="editForm.productName" style="width: 100%">
                <el-option label="米家空气净化器 5" value="米家空气净化器 5" />
                <el-option label="米家空气净化器 5S" value="米家空气净化器 5S" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="SN">
              <el-input v-model="editForm.sn" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="退回工厂">
              <el-select v-model="editForm.returnFactory" style="width: 100%">
                <el-option label="北京东明" value="北京东明" />
                <el-option label="广东东明" value="广东东明" />
                <el-option label="爱创" value="爱创" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="受理原因">
              <el-input v-model="editForm.acceptanceReason" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="故障名称">
              <el-input v-model="editForm.faultDesc" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处理方法">
              <el-input v-model="editForm.processingMethod" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工单业务类型">
              <el-select v-model="editForm.workOrderType" style="width: 100%">
                <el-option label="换货" value="换货" />
                <el-option label="退货" value="退货" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="退换货类型">
              <el-input v-model="editForm.returnExchangeType" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客诉故障分类_智米">
              <el-input v-model="editForm.complaintFaultCategory" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCancelEdit">取消</el-button>
          <el-button type="primary" @click="handleSaveEdit">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单数据
const searchForm = reactive({
  category: '',
  channel: '',
  productName: '',
  outboundOrderNo: '',
  serviceOrderNo: '',
  returnFactory: '',
  status: ''
})

// 导入相关
const importVisible = ref(false)
const importFile = ref(null)

// 表格数据
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 退货记录表格数据
const returnRecordData = ref([])
const returnRecordCurrentPage = ref(1)
const returnRecordPageSize = ref(10)
const returnRecordTotal = ref(0)

// 模拟数据
const mockData = () => {
  // 使用示例数据
  const baseData = [
    {
      id: 1,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506256011792',
      specialApproval: '是',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5PA00203',
      returnFactory: '北京东明',
      acceptanceReason: '特批',
      faultDesc: '无法开机',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-'
    },
    {
      id: 2,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2507033044908',
      specialApproval: '',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5PU01950',
      returnFactory: '北京东明',
      acceptanceReason: '7天无理由',
      faultDesc: '其他原因不喜欢--详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-'
    },
    {
      id: 3,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2507043747253',
      specialApproval: '',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5PU01968',
      returnFactory: '北京东明',
      acceptanceReason: '7天无理由',
      faultDesc: '其他原因不喜欢--详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-'
    },
    {
      id: 4,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506135033698',
      specialApproval: '',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QA00477',
      returnFactory: '北京东明',
      acceptanceReason: '7天无理由',
      faultDesc: '其他原因不喜欢--详情描述',
      processingMethod: '七天无理由',
      workOrderType: '退货',
      returnExchangeType: '-'
    },
    {
      id: 5,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506117028765',
      specialApproval: '',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE00218',
      returnFactory: '北京东明',
      acceptanceReason: '平台商换货',
      faultDesc: '其他原因不喜欢--详情描述',
      processingMethod: '平台商换货',
      workOrderType: '换货',
      returnExchangeType: '-'
    },
    {
      id: 6,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506108064886',
      specialApproval: '',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE00225',
      returnFactory: '北京东明',
      acceptanceReason: '三包期内换货',
      faultDesc: '设备外观损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-'
    },
    {
      id: 7,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506175007540',
      specialApproval: '是',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE00752',
      returnFactory: '北京东明',
      acceptanceReason: '特批',
      faultDesc: '设备外观损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-'
    },
    {
      id: 8,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506178053570',
      specialApproval: '',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE01575',
      returnFactory: '北京东明',
      acceptanceReason: '平台商换货',
      faultDesc: '其他原因不喜欢--详情描述',
      processingMethod: '平台商换货',
      workOrderType: '退货',
      returnExchangeType: '-'
    },
    {
      id: 9,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506244869236',
      specialApproval: '',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE01710',
      returnFactory: '北京东明',
      acceptanceReason: '三包期内换货',
      faultDesc: '设备外观损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-'
    },
    {
      id: 10,
      outboundWarehouse: '广州仓',
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      serviceOrderNo: 'AS2506207019457',
      specialApproval: '是',
      reverseWarehouseResult: '合格',
      productName: '米家空气净化器 5',
      sn: '54214/BQAFAF5QE01895',
      returnFactory: '北京东明',
      acceptanceReason: '特批',
      faultDesc: '附件缺失/损坏',
      processingMethod: 'DAP换商品',
      workOrderType: '换货',
      returnExchangeType: '-'
    }
  ]
   
  // 为每条数据添加新字段并返回
  const data = baseData.map((item, index) => {
    const statusList = ['pending', 'pending', 'reviewing', 'refurbishing', 'completed', 'pending', 'reviewing', 'refurbishing', 'completed', 'pending']
    const complaintFaultCategoryList = ['AC00FUN0404', 'AC00FUN0503', 'AC00FUN1002', 'AC00FUN0404', 'AC00FUN0503', 'AC00FUN1002', 'AC00FUN0404', 'AC00FUN0503', 'AC00FUN1002', 'AC00FUN0404']
    // 根据受理原因判断渠道
    const channel = item.acceptanceReason.includes('平台商') ? '平台商' : '非平台商'
    return {
      ...item,
      category: '净化器',
      channel: channel,
      sku: 'BHR08F4CN',
      productionFactory: '北京东明',
      productionDate: '2025/3/20',
      creator: '王强',
      createDate: '2025/7/16',
      modifier: '王强',
      modifyDate: '2025/7/17',
      complaintFaultCategory: complaintFaultCategoryList[index] || 'AC00FUN0404',
      status: statusList[index] || 'pending'
    }
  })
  
  return data
}

// 退货记录模拟数据
const mockReturnRecordData = () => {
  const data = [
    {
      id: 1,
      receiptBatch: '2025/06/30',
      outboundOrderNo: '4700085402',
      productName: '米家空气净化器 5S',
      returnFactory: '广东东明',
      returnQuantity: 155,
      returnDate: '2025/7/27',
      returnPerson: '王强'
    },
    {
      id: 2,
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085401',
      productName: '米家空气净化器 5',
      returnFactory: '北京东明',
      returnQuantity: 92,
      returnDate: '2025/7/26',
      returnPerson: '王强'
    },
    {
      id: 3,
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085400',
      productName: '米家空气净化器 5S',
      returnFactory: '爱创',
      returnQuantity: 88,
      returnDate: '2025/7/25',
      returnPerson: '王强'
    },
    {
      id: 4,
      receiptBatch: '2025/07/01',
      outboundOrderNo: '4700085399',
      productName: '米家空气净化器 5',
      returnFactory: '广东东明',
      returnQuantity: 36,
      returnDate: '2025/7/24',
      returnPerson: '王强'
    },
    {
      id: 5,
      receiptBatch: '2025/06/30',
      outboundOrderNo: '4700085398',
      productName: '米家空气净化器 5S',
      returnFactory: '北京东明',
      returnQuantity: 100,
      returnDate: '2025/7/23',
      returnPerson: '王强'
    },
    {
      id: 6,
      receiptBatch: '2025/06/30',
      outboundOrderNo: '4700085397',
      productName: '米家空气净化器 5',
      returnFactory: '爱创',
      returnQuantity: 218,
      returnDate: '2025/7/22',
      returnPerson: '王强'
    },
    {
      id: 7,
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      productName: '米家空气净化器 5S',
      returnFactory: '广东东明',
      returnQuantity: 132,
      returnDate: '2025/7/21',
      returnPerson: '王强'
    },
    {
      id: 8,
      receiptBatch: '2025/07/15',
      outboundOrderNo: '4700085395',
      productName: '米家空气净化器 5',
      returnFactory: '北京东明',
      returnQuantity: 100,
      returnDate: '2025/7/20',
      returnPerson: '王强'
    }
  ]
  
  return data
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    pending: '待收货',
    received: '待收货',
    reviewing: '待复测',
    refurbishing: '待翻新',
    completed: '已完成'
  }
  return statusMap[status] || status
}

// 获取状态标签类型
const getStatusType = (status) => {
  const statusTypeMap = {
    pending: 'info',
    received: 'success',
    reviewing: 'warning',
    refurbishing: 'warning',
    completed: 'success'
  }
  return statusTypeMap[status] || ''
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

// 加载退货记录数据
const loadReturnRecordData = () => {
  // 模拟API调用
  const data = mockReturnRecordData()
  returnRecordTotal.value = data.length
  
  // 分页处理
  const start = (returnRecordCurrentPage.value - 1) * returnRecordPageSize.value
  const end = start + returnRecordPageSize.value
  returnRecordData.value = data.slice(start, end)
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

// 退货记录分页处理
const handleReturnRecordSizeChange = (val) => {
  returnRecordPageSize.value = val
  loadReturnRecordData()
}

const handleReturnRecordCurrentChange = (val) => {
  returnRecordCurrentPage.value = val
  loadReturnRecordData()
}

// 编辑相关
const editVisible = ref(false)
const editForm = reactive({
  id: '',
  outboundWarehouse: '',
  receiptBatch: '',
  outboundOrderNo: '',
  serviceOrderNo: '',
  specialApproval: '',
  reverseWarehouseResult: '',
  productName: '',
  sn: '',
  returnFactory: '',
  acceptanceReason: '',
  faultDesc: '',
  processingMethod: '',
  workOrderType: '',
  returnExchangeType: '',
  complaintFaultCategory: ''
})

// 操作处理
const handleEdit = (row) => {
  // 复制数据到编辑表单
  Object.keys(editForm).forEach(key => {
    editForm[key] = row[key] || ''
  })
  editVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    '确认删除此条记录吗？',
    '删除确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      ElMessage.success('删除成功')
      loadData() // 重新加载数据
    })
    .catch(() => {
      // 取消删除
    })
}

// 保存编辑
const handleSaveEdit = () => {
  // 模拟保存操作
  ElMessage.success('保存成功')
  editVisible.value = false
  loadData() // 重新加载数据
}

// 取消编辑
const handleCancelEdit = () => {
  editVisible.value = false
}

// 文件上传处理
const handleFileChange = (file) => {
  importFile.value = file
  // 这里可以添加文件类型验证
  if (file.raw.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' && 
      file.raw.type !== 'application/vnd.ms-excel') {
    ElMessage.error('只能上传Excel文件!')
    return
  }
  
  // 模拟导入处理
  ElMessageBox.confirm(
    '确认导入此文件吗？',
    '导入确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      // 模拟导入成功
      setTimeout(() => {
        ElMessage.success('导入成功')
        loadData() // 重新加载数据
      }, 1000)
    })
    .catch(() => {
      // 取消导入
    })
}

// 下载模板处理
const downloadTemplate = () => {
  const link = document.createElement('a')
  link.href = `${import.meta.env.BASE_URL}template/退货清单导入模板.xlsx`
  link.download = '退货清单导入模板.xlsx'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  ElMessage.success('模板下载成功')
}

// 导出列表
const exportList = () => {
  // 获取当前表格数据
  const data = tableData.value
  if (data.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  
  // 创建CSV内容
  const headers = [
    '出库仓库', '客退批次', '出库订单号', '服务工单号', '是否特批/技术鉴定', '逆向仓检查结果',
    '产品名称', 'SN', '退回工厂', '受理原因', '故障名称', '处理方法', '工单业务类型',
    '退换货类型', '客诉故障分类_智米', '状态', '品类', '渠道', 'SKU', '生产工厂',
    '生产日期', '创建者', '创建日期', '修改者', '修改日期'
  ]
  
  const csvContent = [
    headers.join(','),
    ...data.map(row => [
      row.outboundWarehouse || '',
      row.receiptBatch || '',
      row.outboundOrderNo || '',
      row.serviceOrderNo || '',
      row.specialApproval || '',
      row.reverseWarehouseResult || '',
      row.productName || '',
      row.sn || '',
      row.returnFactory || '',
      row.acceptanceReason || '',
      row.faultDesc || '',
      row.processingMethod || '',
      row.workOrderType || '',
      row.returnExchangeType || '',
      row.complaintFaultCategory || '',
      getStatusText(row.status) || '',
      row.category || '',
      row.channel || '',
      row.sku || '',
      row.productionFactory || '',
      row.productionDate || '',
      row.creator || '',
      row.createDate || '',
      row.modifier || '',
      row.modifyDate || ''
    ].join(','))
  ].join('\n')
  
  // 创建Blob对象
  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' })
  
  // 创建下载链接
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `退货清单_${new Date().toISOString().slice(0, 10)}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('列表导出成功')
}

onMounted(() => {
  loadData()
  loadReturnRecordData()
})
</script>

<style scoped>
.return-list-container {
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

.edit-form {
  max-height: 60vh;
  overflow-y: auto;
}

.dialog-footer {
  text-align: right;
}
</style>