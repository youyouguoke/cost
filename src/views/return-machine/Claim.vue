<template>
  <div class="page-container claim-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>求偿管理</span>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="责任归属">
          <el-select v-model="searchForm.responsibility" placeholder="请选择责任归属" clearable>
            <el-option label="宝利金" value="宝利金" />
            <el-option label="晟辉" value="晟辉" />
            <el-option label="智米" value="智米" />
            <el-option label="爱创" value="爱创" />
            <el-option label="京东方" value="京东方" />
            <el-option label="精密" value="精密" />
            <el-option label="派斯" value="派斯" />
            <el-option label="依必安" value="依必安" />
          </el-select>
        </el-form-item>
        <el-form-item label="返修时间">
          <el-select v-model="searchForm.repairTime" placeholder="请选择返修时间" clearable>
            <el-option label="2024" value="2024" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否确认">
          <el-select v-model="searchForm.isConfirmed" placeholder="请选择是否确认" clearable>
            <el-option label="是" value="是" />
            <el-option label="无求偿" value="无求偿" />
            <el-option label="" value="" />
          </el-select>
        </el-form-item>
        <el-form-item label="报表批次">
          <el-select v-model="searchForm.reportBatch" placeholder="请选择报表批次" clearable>
            <el-option label="32-36批" value="32-36批" />
            <el-option label="10-13批" value="10-13批" />
            <el-option label="23-27批" value="23-27批" />
          </el-select>
        </el-form-item>
        <el-form-item label="产品描述">
          <el-select v-model="searchForm.productDescription" placeholder="请选择产品描述" clearable>
            <el-option label="米家桌面空气净化器" value="米家桌面空气净化器" />
            <el-option label="米家全效空气净化器Ultra" value="米家全效空气净化器Ultra" />
            <el-option label="米家空气净化器 4 Lite" value="米家空气净化器 4 Lite" />
          </el-select>
        </el-form-item>
        <el-form-item label="维修工厂">
          <el-select v-model="searchForm.repairFactory" placeholder="请选择维修工厂" clearable>
            <el-option label="爱创" value="爱创" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 操作按钮区域 -->
      <div class="action-buttons">
        <el-button type="primary" @click="exportClaimList">导出求偿清单</el-button>
        <el-button type="success" @click="importClaimList">导入求偿清单</el-button>
        <input 
          ref="fileInput" 
          type="file" 
          accept=".csv,.xlsx,.xls" 
          style="display: none" 
          @change="handleFileImport"
        />
      </div>
      
      <!-- 数据表格 -->
      <el-table :data="tableData" style="width: 100%" border>
        <el-table-column prop="materialPurchaser" label="物料采购负责人" width="120" />
        <el-table-column prop="responsibility" label="责任归属" width="100" />
        <el-table-column prop="quantity" label="台数" width="80" />
        <el-table-column prop="materialCost" label="材料费" width="100" />
        <el-table-column prop="laborCost" label="工时费" width="100" />
        <el-table-column prop="shippingCost" label="运费" width="100" />
        <el-table-column prop="totalAmount" label="合计（初始金额）" width="140" />
        <el-table-column prop="repairTime" label="返修时间" width="100" />
        <el-table-column prop="isConfirmed" label="是否确认" width="100" />
        <el-table-column prop="invoiceMonth" label="开票月份" width="100" />
        <el-table-column prop="receivedAmount" label="已回款金额" width="120" />
        <el-table-column prop="invoiceNo" label="发票号/付款申请单" width="160" />
        <el-table-column prop="emailStatus" label="邮件发出情况" width="120" />
        <el-table-column prop="disputeAmount" label="争议金额" width="100" />
        <el-table-column prop="disputeReason" label="争议原因" width="120" />
        <el-table-column prop="disputeReceivableAmount" label="争议后可回款金额" width="140" />
        <el-table-column prop="exemptionRemark" label="减免备注" width="120" />
        <el-table-column prop="reportBatch" label="报表批次" width="100" />
        <el-table-column prop="productDescription" label="产品描述" width="150" />
        <el-table-column prop="repairFactory" label="维修工厂" width="100" />
        <el-table-column prop="productSku" label="产品SKU" width="120" />
        <el-table-column prop="repairOrder" label="维修订单" width="120" />
        <el-table-column prop="repairReport" label="返修表" width="200" />
        <el-table-column prop="registrant" label="登记人" width="100" />
        <el-table-column prop="taxFree" label="无税" width="80" />
        <el-table-column prop="createTime" label="创建时间" width="120" />
        <el-table-column prop="status" label="状态" width="120" />
        <el-table-column prop="remark" label="备注" width="200" />
        <el-table-column label="附件" width="120">
          <template #default="scope">
            <div v-if="scope.row.attachments && scope.row.attachments.length > 0">
              <el-tag 
                v-for="(file, index) in scope.row.attachments" 
                :key="index"
                size="small"
                style="margin: 2px;"
                @click="downloadFile(file)"
              >
                {{ file.name }}
              </el-tag>
            </div>
            <span v-else style="color: #999;">无附件</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button 
              size="small" 
              type="primary" 
              @click="handleEdit(scope.row)"
              :disabled="scope.row.status === '已完成'"
            >
              编辑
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
    </el-card>
    
    <!-- 编辑弹窗 -->
    <el-dialog v-model="editDialogVisible" title="编辑求偿信息" width="800px">
      <el-form :model="editForm" label-width="140px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品名称">
              <el-input v-model="editForm.productDescription" readonly disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维修工厂">
              <el-input v-model="editForm.repairFactory" readonly disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报表批次">
              <el-input v-model="editForm.reportBatch" readonly disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任归属">
              <el-input v-model="editForm.responsibility" readonly disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="台数">
              <el-input v-model="editForm.quantity" readonly disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="材料费">
              <el-input v-model="editForm.materialCost" readonly disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工时费">
              <el-input v-model="editForm.laborCost" readonly disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运费">
              <el-input v-model="editForm.shippingCost" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="物料采购负责人">
              <el-input v-model="editForm.materialPurchaser" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否确认">
              <el-select v-model="editForm.isConfirmed" placeholder="请选择">
                <el-option label="是" value="是" />
                <el-option label="无求偿" value="无求偿" />
                <el-option label="" value="" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开票月份">
              <el-input v-model="editForm.invoiceMonth" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="已回款金额">
              <el-input v-model="editForm.receivedAmount" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发票号/付款申请单">
              <el-input v-model="editForm.invoiceNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮件发出情况">
              <el-input v-model="editForm.emailStatus" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="争议金额">
              <el-input v-model="editForm.disputeAmount" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="争议原因">
              <el-input v-model="editForm.disputeReason" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="争议后可回款金额">
              <el-input v-model="editForm.disputeReceivableAmount" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="减免备注">
              <el-input v-model="editForm.exemptionRemark" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="维修订单">
              <el-input v-model="editForm.repairOrder" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="无税">
              <el-input v-model="editForm.taxFree" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input 
                v-model="editForm.remark" 
                type="textarea" 
                :rows="3" 
                placeholder="请输入备注信息"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="附件">
              <div class="attachment-section">
                <el-upload
                  ref="uploadRef"
                  :file-list="editForm.attachments"
                  :auto-upload="false"
                  :on-change="handleFileChange"
                  :on-remove="handleFileRemove"
                  multiple
                  drag
                  action="#"
                  class="upload-demo"
                >
                  <el-icon class="el-icon--upload"><upload-filled /></el-icon>
                  <div class="el-upload__text">
                    将文件拖到此处，或<em>点击上传</em>
                  </div>
                  <template #tip>
                    <div class="el-upload__tip">
                      支持 jpg/png/pdf/doc/docx/xls/xlsx 等格式，单个文件不超过 10MB
                    </div>
                  </template>
                </el-upload>
                <div v-if="editForm.attachments && editForm.attachments.length > 0" class="attachment-list">
                  <div 
                    v-for="(file, index) in editForm.attachments" 
                    :key="index"
                    class="attachment-item"
                  >
                    <el-icon><document /></el-icon>
                    <span class="file-name">{{ file.name }}</span>
                    <span class="file-size">{{ file.size }}</span>
                    <el-button 
                      type="danger" 
                      size="small" 
                      text 
                      @click="removeAttachment(index)"
                    >
                      删除
                    </el-button>
                  </div>
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelEdit">取消</el-button>
          <el-button type="primary" @click="saveEdit">保存</el-button>
        </span>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled, Document } from '@element-plus/icons-vue'

// 搜索表单数据
const searchForm = reactive({
  responsibility: '',
  repairTime: '',
  isConfirmed: '',
  reportBatch: '',
  productDescription: '',
  repairFactory: '',
  status: ''
})

// 表格数据
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 编辑弹窗相关
const editDialogVisible = ref(false)
const fileInput = ref(null)
const editForm = reactive({
  productDescription: '',
  repairFactory: '',
  reportBatch: '',
  responsibility: '',
  quantity: '',
  materialCost: '',
  laborCost: '',
  shippingCost: '',
  materialPurchaser: '',
  isConfirmed: '',
  invoiceMonth: '',
  receivedAmount: '',
  invoiceNo: '',
  emailStatus: '',
  disputeAmount: '',
  disputeReason: '',
  disputeReceivableAmount: '',
  exemptionRemark: '',
  repairOrder: '',
  taxFree: '',
  remark: '',
  attachments: []
})
const currentEditId = ref(null)



// 模拟数据
const mockData = () => {
  return [
    {
      id: 1,
      materialPurchaser: '赵万颖',
      responsibility: '宝利金',
      quantity: '2.00',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '是',
      invoiceMonth: '2024/11/22',
      receivedAmount: '210.11',
      invoiceNo: '5105611768',
      emailStatus: '2024/5/21',
      disputeAmount: '(210.11)',
      disputeReason: '',
      disputeReceivableAmount: '',
      exemptionRemark: '',
      reportBatch: '32-36批',
      productDescription: '米家桌面空气净化器',
      repairFactory: '爱创',
      productSku: 'BHR4039CN',
      repairOrder: '4500598011',
      repairReport: '米家桌面空气净化器客退机返修报表第32-36批418台',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/8',
      status: '待处理',
      remark: '需要跟进确认',
      attachments: [
        { name: '维修报告.pdf', url: '/files/repair-report-1.pdf', size: '2.5MB' },
        { name: '发票扫描件.jpg', url: '/files/invoice-1.jpg', size: '1.2MB' }
      ]
    },
    {
      id: 2,
      materialPurchaser: '陈园园',
      responsibility: '晟辉',
      quantity: '8.00',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '是',
      invoiceMonth: '2024/7/18',
      receivedAmount: '0.00',
      invoiceNo: '5105611061',
      emailStatus: '2024/5/23',
      disputeAmount: '无',
      disputeReason: '无',
      disputeReceivableAmount: '无',
      exemptionRemark: '',
      reportBatch: '32-36批',
      productDescription: '米家桌面空气净化器',
      repairFactory: '爱创',
      productSku: 'BHR4039CN',
      repairOrder: '4500598011',
      repairReport: '米家桌面空气净化器客退机返修报表第32-36批418台',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/8',
      status: '处理中',
      remark: '正在处理中',
      attachments: [
        { name: '质量检测报告.pdf', url: '/files/quality-report-2.pdf', size: '3.1MB' }
      ]
    },
    {
      id: 3,
      materialPurchaser: '',
      responsibility: '智米',
      quantity: '408.00',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '无求偿',
      invoiceMonth: '',
      receivedAmount: '',
      invoiceNo: '',
      emailStatus: '无求偿',
      disputeAmount: '',
      disputeReason: '',
      disputeReceivableAmount: '',
      exemptionRemark: '',
      reportBatch: '32-36批',
      productDescription: '米家桌面空气净化器',
      repairFactory: '爱创',
      productSku: 'BHR4039CN',
      repairOrder: '4500598011',
      repairReport: '米家桌面空气净化器客退机返修报表第32-36批418台',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/8',
      status: '无求偿',
      remark: '无需求偿',
      attachments: []
    },
    {
      id: 4,
      materialPurchaser: '田文文',
      responsibility: '爱创',
      quantity: '3.50',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '是',
      invoiceMonth: '2024/1/16',
      receivedAmount: '2534.84',
      invoiceNo: '4500598151返修订单扣减',
      emailStatus: '2024/1/16',
      disputeAmount: '',
      disputeReason: '',
      disputeReceivableAmount: '',
      exemptionRemark: '',
      reportBatch: '10-13批',
      productDescription: '米家全效空气净化器Ultra',
      repairFactory: '爱创',
      productSku: 'BHR6308CN',
      repairOrder: '4500598151',
      repairReport: '米家全效空气净化器 Ultra',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/16',
      status: '已完成',
      remark: '判责调整后完成',
      attachments: [
        { name: '完成确认书.pdf', url: '/files/completion-4.pdf', size: '1.8MB' },
        { name: '结算单.xlsx', url: '/files/settlement-4.xlsx', size: '0.5MB' }
      ]
    },
    {
      id: 5,
      materialPurchaser: '唐宇',
      responsibility: '京东方',
      quantity: '18.00',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '',
      invoiceMonth: '',
      receivedAmount: '',
      invoiceNo: '',
      emailStatus: '2024/5/22',
      disputeAmount: '',
      disputeReason: '',
      disputeReceivableAmount: '',
      exemptionRemark: '',
      reportBatch: '10-13批',
      productDescription: '米家全效空气净化器Ultra',
      repairFactory: '爱创',
      productSku: 'BHR6308CN',
      repairOrder: '4500598151',
      repairReport: '米家全效空气净化器 Ultra',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/16',
      status: '待确认',
      remark: '等待客户确认',
      attachments: []
    },
    {
      id: 6,
      materialPurchaser: '孙佳雪、吕文佳',
      responsibility: '精密',
      quantity: '30.00',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '是',
      invoiceMonth: '2024/7/23',
      receivedAmount: '3657.68',
      invoiceNo: 'ZMF202400026003',
      emailStatus: '2024/5/22',
      disputeAmount: '(3657.68)',
      disputeReason: '品质争议',
      disputeReceivableAmount: '3657.68',
      exemptionRemark: '4台确认',
      reportBatch: '10-13批',
      productDescription: '米家全效空气净化器Ultra',
      repairFactory: '爱创',
      productSku: 'BHR6308CN',
      repairOrder: '4500598151',
      repairReport: '米家全效空气净化器 Ultra',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/16',
      status: '争议中',
      remark: '品质争议处理中',
      attachments: [
        { name: '争议说明.docx', url: '/files/dispute-6.docx', size: '0.8MB' },
        { name: '检测证明.pdf', url: '/files/test-proof-6.pdf', size: '2.2MB' },
        { name: '邮件记录.pdf', url: '/files/email-record-6.pdf', size: '1.5MB' }
      ]
    },
    {
      id: 7,
      materialPurchaser: '罗然',
      responsibility: '派斯',
      quantity: '7.50',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '是',
      invoiceMonth: '2024/7/1',
      receivedAmount: '2911.35',
      invoiceNo: '5105611035',
      emailStatus: '2024/5/21',
      disputeAmount: '(2911.35)',
      disputeReason: '判责问题',
      disputeReceivableAmount: '2911.35',
      exemptionRemark: '其中4台改判为智米责',
      reportBatch: '10-13批',
      productDescription: '米家全效空气净化器Ultra',
      repairFactory: '爱创',
      productSku: 'BHR6308CN',
      repairOrder: '4500598151',
      repairReport: '米家全效空气净化器 Ultra',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/16',
      status: '已完成',
      remark: '判责调整后完成',
      attachments: [
        { name: '最终报告.pdf', url: '/files/final-report-7.pdf', size: '3.5MB' }
      ]
    },
    {
      id: 8,
      materialPurchaser: '陈园园',
      responsibility: '依必安',
      quantity: '36.50',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '',
      invoiceMonth: '',
      receivedAmount: '',
      invoiceNo: '',
      emailStatus: '2024/5/23',
      disputeAmount: '0.00',
      disputeReason: '整机费用供应商不承担',
      disputeReceivableAmount: '',
      exemptionRemark: '',
      reportBatch: '10-13批',
      productDescription: '米家全效空气净化器Ultra',
      repairFactory: '爱创',
      productSku: 'BHR6308CN',
      repairOrder: '4500598151',
      repairReport: '米家全效空气净化器 Ultra',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/16',
      status: '已拒绝',
      remark: '供应商拒绝承担',
      attachments: []
    },
    {
      id: 9,
      materialPurchaser: '',
      responsibility: '智米',
      quantity: '691.50',
      materialCost: '',
      laborCost: '',
      shippingCost: '',
      totalAmount: '',
      repairTime: '2024',
      isConfirmed: '无求偿',
      invoiceMonth: '',
      receivedAmount: '',
      invoiceNo: '',
      emailStatus: '无求偿',
      disputeAmount: '',
      disputeReason: '',
      disputeReceivableAmount: '',
      exemptionRemark: '',
      reportBatch: '10-13批',
      productDescription: '米家全效空气净化器Ultra',
      repairFactory: '爱创',
      productSku: 'BHR6308CN',
      repairOrder: '4500598151',
      repairReport: '米家全效空气净化器 Ultra',
      registrant: '田文文',
      taxFree: '无税',
      createTime: '2024/1/16',
      status: '无求偿',
      remark: '无需求偿处理',
      attachments: []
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

// 操作处理
const handleEdit = (row) => {
  if (row.status === '已完成') {
    ElMessage.warning('已完成状态的记录不可编辑')
    return
  }
  
  // 填充编辑表单
  Object.keys(editForm).forEach(key => {
    editForm[key] = row[key] || ''
  })
  currentEditId.value = row.id
  editDialogVisible.value = true
}

// 保存编辑
const saveEdit = () => {
  // 这里可以添加保存逻辑
  console.log('保存编辑', editForm)
  editDialogVisible.value = false
  ElMessage.success('保存成功')
}

// 取消编辑
const cancelEdit = () => {
  editDialogVisible.value = false
}

// 导出求偿清单
const exportClaimList = () => {
  if (!tableData.value || tableData.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  
  // 定义表头（包含备注字段）
  const headers = [
    '物料采购负责人', '责任归属', '台数', '材料费', '工时费', '运费', '合计（初始金额）',
    '返修时间', '是否确认', '开票月份', '已回款金额', '发票号/付款申请单', '邮件发出情况',
    '争议金额', '争议原因', '争议后可回款金额', '减免备注', '报表批次', '产品描述',
    '维修工厂', '产品SKU', '维修订单', '返修表', '登记人', '无税', '创建时间', '状态', '备注'
  ]
  
  // 构建CSV内容
  let csvContent = '\uFEFF' + headers.join(',') + '\n'
  
  tableData.value.forEach(row => {
    const rowData = [
      row.materialPurchaser || '',
      row.responsibility || '',
      row.quantity || '',
      row.materialCost || '',
      row.laborCost || '',
      row.shippingCost || '',
      row.totalAmount || '',
      row.repairTime || '',
      row.isConfirmed || '',
      row.invoiceMonth || '',
      row.receivedAmount || '',
      row.invoiceNo || '',
      row.emailStatus || '',
      row.disputeAmount || '',
      row.disputeReason || '',
      row.disputeReceivableAmount || '',
      row.exemptionRemark || '',
      row.reportBatch || '',
      row.productDescription || '',
      row.repairFactory || '',
      row.productSku || '',
      row.repairOrder || '',
      row.repairReport || '',
      row.registrant || '',
      row.taxFree || '',
      row.createTime || '',
      row.status || '',
      row.remark || ''
    ]
    csvContent += rowData.map(field => `"${field}"`).join(',') + '\n'
  })
  
  // 创建下载链接
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `求偿清单_${new Date().toISOString().slice(0, 10)}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('导出求偿清单成功')
}

// 导入求偿清单
const importClaimList = () => {
  fileInput.value.click()
}

// 处理文件导入
const handleFileImport = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const text = e.target.result
      const lines = text.split('\n')
      
      // 跳过表头，从第二行开始解析
      const importedData = []
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim()
        if (!line) continue
        
        const columns = line.split(',')
        if (columns.length >= 20) { // 确保有足够的列
          const newItem = {
            id: Date.now() + i, // 生成新的ID
            productDescription: columns[0] || '',
            repairFactory: columns[1] || '',
            productSku: columns[2] || '',
            materialPurchaser: columns[3] || '',
            responsibility: columns[4] || '',
            quantity: columns[5] || '',
            materialCost: columns[6] || '',
            laborCost: columns[7] || '',
            shippingCost: columns[8] || '',
            totalAmount: columns[9] || '',
            repairTime: columns[10] || '',
            isConfirmed: columns[11] || '',
            invoiceMonth: columns[12] || '',
            receivedAmount: columns[13] || '',
            invoiceNo: columns[14] || '',
            emailStatus: columns[15] || '',
            disputeAmount: columns[16] || '',
            disputeReason: columns[17] || '',
            disputeReceivableAmount: columns[18] || '',
            exemptionRemark: columns[19] || '',
            reportBatch: columns[20] || '',
            status: columns[21] || '待处理',
            remark: columns[22] || ''
          }
          importedData.push(newItem)
        }
      }
      
      if (importedData.length > 0) {
        // 将导入的数据添加到现有数据中
        tableData.value = [...tableData.value, ...importedData]
        ElMessage.success(`成功导入 ${importedData.length} 条记录`)
      } else {
        ElMessage.warning('未找到有效的数据记录')
      }
    } catch (error) {
      ElMessage.error('文件解析失败，请检查文件格式')
    }
  }
  
  reader.readAsText(file, 'UTF-8')
  // 清空文件输入，允许重复选择同一文件
  event.target.value = ''
}

// 处理文件上传变化
const handleFileChange = (file, fileList) => {
  // 验证文件类型
  const allowedTypes = [
    'image/jpeg', 'image/png', 'image/gif',
    'application/pdf',
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
  
  if (!allowedTypes.includes(file.raw.type)) {
    ElMessage.error('不支持的文件格式')
    return false
  }
  
  // 验证文件大小（10MB）
  if (file.raw.size > 10 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 10MB')
    return false
  }
  
  // 格式化文件大小
  const formatSize = (size) => {
    if (size < 1024) return size + 'B'
    if (size < 1024 * 1024) return (size / 1024).toFixed(1) + 'KB'
    return (size / (1024 * 1024)).toFixed(1) + 'MB'
  }
  
  // 添加到附件列表
  const newFile = {
    name: file.name,
    size: formatSize(file.raw.size),
    url: URL.createObjectURL(file.raw),
    raw: file.raw
  }
  
  editForm.attachments.push(newFile)
  ElMessage.success('文件添加成功')
}

// 处理文件移除
const handleFileRemove = (file, fileList) => {
  const index = editForm.attachments.findIndex(item => item.name === file.name)
  if (index > -1) {
    editForm.attachments.splice(index, 1)
    ElMessage.success('文件移除成功')
  }
}

// 移除附件
const removeAttachment = (index) => {
  editForm.attachments.splice(index, 1)
  ElMessage.success('附件删除成功')
}

// 下载文件
const downloadFile = (file) => {
  if (file.url) {
    const link = document.createElement('a')
    link.href = file.url
    link.download = file.name
    link.click()
    ElMessage.success('开始下载文件')
  } else {
    ElMessage.error('文件链接不存在')
  }
}



onMounted(() => {
  loadData()
})
</script>

<style scoped>
.claim-container {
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

.action-buttons {
  margin-bottom: 16px;
  display: flex;
  gap: 12px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.attachment-section {
  width: 100%;
}

.upload-demo {
  width: 100%;
}

.attachment-list {
  margin-top: 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 12px;
  background-color: #fafafa;
}

.attachment-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #ebeef5;
}

.attachment-item:last-child {
  border-bottom: none;
}

.attachment-item .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.file-name {
  flex: 1;
  margin-right: 12px;
  color: #303133;
  font-size: 14px;
}

.file-size {
  margin-right: 12px;
  color: #909399;
  font-size: 12px;
}
</style>