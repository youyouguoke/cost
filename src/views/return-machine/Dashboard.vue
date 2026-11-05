<template>
  <div class="page-container dashboard-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>客退机看板</span>
        </div>
      </template>
      
      <el-form :model="searchForm" class="search-form">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="销售渠道">
              <el-select v-model="searchForm.salesChannel" placeholder="请选择销售渠道" clearable style="width: 100%">
                <el-option label="米家国内" value="米家国内" />
                <el-option label="自有国内" value="自有国内" />
                <el-option label="米家海外" value="米家海外" />
                <el-option label="自有海外" value="自有海外" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="品类">
              <el-select v-model="searchForm.category" placeholder="请选择品类" clearable style="width: 100%">
                <el-option label="净化器" value="净化器" />
                <el-option label="电暖器" value="电暖器" />
                <el-option label="浴霸" value="浴霸" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="SKU">
              <el-select v-model="searchForm.sku" placeholder="请选择SKU" clearable style="width: 100%">
                <el-option label="米家空气净化器 5 Pro" value="米家空气净化器 5 Pro" />
                <el-option label="米家空气净化器 4 Lite" value="米家空气净化器 4 Lite" />
                <el-option label="米家空气净化器4 Pro" value="米家空气净化器4 Pro" />
                <el-option label="米家全效空气净化器 Ultra" value="米家全效空气净化器 Ultra" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="生产工厂">
              <el-select v-model="searchForm.productionFactory" placeholder="请选择生产工厂" clearable style="width: 100%">
                <el-option label="爱创" value="爱创" />
                <el-option label="北京东明" value="北京东明" />
                <el-option label="广东东明" value="广东东明" />
                <el-option label="进成" value="进成" />
                <el-option label="卓力" value="卓力" />
                <el-option label="东信" value="东信" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="维修工厂">
              <el-select v-model="searchForm.factory" placeholder="请选择维修工厂" clearable style="width: 100%">
                <el-option label="爱创" value="爱创" />
                <el-option label="北京东明" value="北京东明" />
                <el-option label="广东东明" value="广东东明" />
                <el-option label="进成" value="进成" />
                <el-option label="卓力" value="卓力" />
                <el-option label="东信" value="东信" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="客退批次">
              <el-select v-model="searchForm.returnBatch" placeholder="请选择客退批次" clearable style="width: 100%">
                <el-option label="第1批" value="第1批" />
                <el-option label="第2批" value="第2批" />
                <el-option label="第3批" value="第3批" />
                <el-option label="第4批" value="第4批" />
                <el-option label="第5批" value="第5批" />
                <el-option label="第6批" value="第6批" />
                <el-option label="第7批" value="第7批" />
                <el-option label="第8批" value="第8批" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="客退渠道">
              <el-select v-model="searchForm.channel" placeholder="请选择客退渠道" clearable style="width: 100%">
                <el-option label="平台商" value="平台商" />
                <el-option label="非平台商" value="非平台商" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="客退原因">
              <el-select v-model="searchForm.returnReason" placeholder="请选择客退原因" clearable style="width: 100%">
                <el-option label="质量" value="质量" />
                <el-option label="7无" value="7无" />
                <el-option label="付费换新" value="付费换新" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <el-card class="core-card">
        <template #header>
          <div class="card-header">
            <span>客退指标</span>
          </div>
        </template>
        <el-row :gutter="20" class="stats-row">
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="累计退货率 = 退货总数量 / 出货总数量">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">2.36%</div>
                  <div class="stat-label">累计退货率</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (returnRateCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (returnRateCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (returnRateCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="当期退货率 = 当期退货数量 / 当期出货数量">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">5.85%</div>
                  <div class="stat-label">当期退货率</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (currentReturnRateCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (currentReturnRateCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (currentReturnRateCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="累计故障率 = 累计故障数 / 累计出货数">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">0.53%</div>
                  <div class="stat-label">累计故障率</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (faultRateCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (faultRateCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (faultRateCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="当期故障率 = 当期故障数 / 当期出货数">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">35.15%</div>
                  <div class="stat-label">当期故障率</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (batchFaultRateCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (batchFaultRateCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (batchFaultRateCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="NTF率 = NTF数 / 质量复测总数">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">6.18%</div>
                  <div class="stat-label">NTF率</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (ntfRateCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (ntfRateCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (ntfRateCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="7无不合理率 = 7无不合理数 / 7无复测总数">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">5.25%</div>
                  <div class="stat-label">7无不合理率</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (sevenNoRateCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (sevenNoRateCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (sevenNoRateCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="应回退率 = （NTF数 + 7无不合理数） / （7无复测总数 + 质量复测总数）">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">3.66%</div>
                  <div class="stat-label">应回退率</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (shouldReturnRateCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (shouldReturnRateCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (shouldReturnRateCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="复测完成进度 = 已复测（含后续状态）数量 / 客退总数">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">{{ (retestProgress * 100).toFixed(1) }}%</div>
                  <div class="stat-label">复测完成进度</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (retestProgressCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (retestProgressCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (retestProgressCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
          <el-col :span="6">
            <el-tooltip placement="top" raw-content content="返修完成进度 = 已返修（含已完成）数量 / 客退总数">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">{{ (refurbishProgress * 100).toFixed(1) }}%</div>
                  <div class="stat-label">返修完成进度</div>
                  <div class="stat-breakdown">
                    <span>净化器 {{ (refurbishProgressCat['净化器'] * 100).toFixed(1) }}%</span> |
                    <span>电暖器 {{ (refurbishProgressCat['电暖器'] * 100).toFixed(1) }}%</span> |
                    <span>浴霸 {{ (refurbishProgressCat['浴霸'] * 100).toFixed(1) }}%</span>
                  </div>
                </div>
              </el-card>
            </el-tooltip>
          </el-col>
        </el-row>
      </el-card>
      
      <el-card class="pies-card">
        <template #header>
          <div class="card-header">
            <span>客退分析</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="trend-chart-wrapper">
              <div class="pie-title">客退原因</div>
              <div :ref="el => setChartRef(el, 'pieReturnReason')" class="pie-chart"></div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="trend-chart-wrapper">
              <div class="pie-title">不良原因</div>
              <div :ref="el => setChartRef(el, 'pieDefectReason')" class="pie-chart"></div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="trend-chart-wrapper">
              <div class="pie-title">不良物料</div>
              <div :ref="el => setChartRef(el, 'pieDefectMaterial')" class="pie-chart"></div>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" style="margin-top: 10px;">
          <el-col :span="8">
            <div class="trend-chart-wrapper">
              <div class="pie-title">不良物料供应商</div>
              <div :ref="el => setChartRef(el, 'pieDefectSupplier')" class="pie-chart"></div>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="trend-chart-wrapper">
              <div class="pie-title">责任归属</div>
              <div :ref="el => setChartRef(el, 'pieResponsibility')" class="pie-chart"></div>
            </div>
          </el-col>
          <el-col :span="8">
            <el-popover
              placement="top-start"
              trigger="hover"
              width="420"
              teleported
              show-after="120"
              hide-after="60"
            >
              <div v-html="statusTooltipContent"></div>
              <template #reference>
                <div class="trend-chart-wrapper">
                  <div class="pie-title">处理状况</div>
                  <div :ref="el => setChartRef(el, 'pieProcessStatus')" class="pie-chart"></div>
                </div>
              </template>
            </el-popover>
          </el-col>
        </el-row>
      </el-card>
      
      <el-card class="sku-card">
        <template #header>
          <div class="card-header">
            <span>客退统计（by SKU）</span> 
          </div>
        </template>
        <el-table :data="skuMetrics" style="width: 100%" border size="small">
          <el-table-column prop="skuCode" label="SKU编号" width="80" />
          <el-table-column prop="skuName" label="SKU名称" min-width="180" show-overflow-tooltip />
          <el-table-column label="退货率" width="70">
            <template #default="scope">{{ (scope.row.returnRate * 100).toFixed(2) }}%</template>
          </el-table-column>
          <el-table-column label="故障率" width="70">
            <template #default="scope">{{ (scope.row.faultRate * 100).toFixed(2) }}%</template>
          </el-table-column>
          <el-table-column label="NTF率" width="70">
            <template #default="scope">{{ (scope.row.ntfRate * 100).toFixed(2) }}%</template>
          </el-table-column>
          <el-table-column label="7无不合理率" width="90">
            <template #default="scope">{{ (scope.row.sevenNoRate * 100).toFixed(2) }}%</template>
          </el-table-column>
          <el-table-column label="应回退率" width="80">
            <template #default="scope">{{ (scope.row.shouldReturnRate * 100).toFixed(2) }}%</template>
          </el-table-column>
          <el-table-column prop="shipmentCount" label="出货数" width="70" />
          <el-table-column prop="returnCount" label="客退数" width="70" />
          <el-table-column prop="faultCount" label="故障数" width="70" />
          <el-table-column prop="ntfCount" label="NTF数" width="70" />
          <el-table-column prop="sevenNoCount" label="7无不合理数" width="90" />
          <el-table-column prop="shouldReturnCount" label="应回退数" width="70" />
        </el-table>
      </el-card>
      
      <el-popover
        placement="top-start"
        trigger="hover"
        width="420"
        teleported
        show-after="120"
        hide-after="60"
      >
        <div v-html="statusTooltipContent"></div>
        <template #reference>
          <el-card class="status-card">
            <template #header>
              <div class="card-header">
                <span>客退机处理状况</span>
              </div>
            </template>
            <el-table :data="processingStatusMetrics" style="width: 100%" border size="small">
              <el-table-column prop="skuCode" label="SKU编号" />
              <el-table-column prop="skuName" label="SKU名称" show-overflow-tooltip />
              <el-table-column prop="factory" label="维修工厂" />
              <el-table-column prop="returnCount" label="客退数" />
              <el-table-column prop="pendingReceipt" label="待收货" />
              <el-table-column prop="pendingRetest" label="待复测" />
              <el-table-column prop="tested" label="已复测" />
              <el-table-column prop="pendingRefurbish" label="待返修" />
              <el-table-column prop="refurbished" label="已返修" />
              <el-table-column prop="completed" label="已完成" />
            </el-table>
          </el-card>
        </template>
      </el-popover>

      <el-card class="trends-card">
        <el-row :gutter="20">
          <el-col :span="24" v-for="metric in trendMetrics" :key="metric.key" style="margin-bottom: 20px;">
            <div class="trend-chart-wrapper">
              <div class="trend-title">{{ metric.name }}</div>
              <div :ref="el => setChartRef(el, metric.key)" class="trend-chart"></div>
            </div>
          </el-col>
        </el-row>
      </el-card>
      
      
      
     
     
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Box, Money, Clock, Refresh } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const searchForm = reactive({
  salesChannel: '',
  category: '',
  channel: '',
  returnBatch: '',
  returnReason: '',
  sku: '',
  productionFactory: '',
  factory: '',
  dateRange: []
})

const statusTipVisible = ref(false)
const statusTooltipContent = `待收货：智米手工完成客退清单导入，等待代工厂确认收货<br/>待复测：代工厂完成收货确认，等待复测<br/>已复测：代工厂完成复测，等待智米工艺审核<br/>待返修：智米工艺完成复测审核，等待代工厂返修<br/>已返修：代工厂完成返修，等待智米工艺审核<br/>已完成：智米工艺完成返修审核`

const allRecords = ref([])

const filteredRecords = computed(() => {
  let data = [...allRecords.value]
  if (searchForm.salesChannel) {
    data = data.filter(item => item.salesChannel === searchForm.salesChannel)
  }
  if (searchForm.category) {
    data = data.filter(item => item.category === searchForm.category)
  }
  if (searchForm.channel) {
    data = data.filter(item => item.channel === searchForm.channel)
  }
  if (searchForm.returnBatch) {
    data = data.filter(item => item.returnBatch === searchForm.returnBatch)
  }
  if (searchForm.returnReason) {
    data = data.filter(item => item.returnReason === searchForm.returnReason)
  }
  if (searchForm.sku) {
    data = data.filter(item => (item.sku || '').includes(searchForm.sku))
  }
  if (searchForm.productionFactory) {
    data = data.filter(item => item.productionFactory === searchForm.productionFactory)
  }
  if (searchForm.factory) {
    data = data.filter(item => item.factory === searchForm.factory)
  }
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const start = new Date(searchForm.dateRange[0])
    const end = new Date(searchForm.dateRange[1])
    data = data.filter(item => {
      const time = new Date(item.updateTime)
      return time >= start && time <= end
    })
  }
  return data
})

const totalReturns = computed(() => filteredRecords.value.length)
const pendingTests = computed(() => filteredRecords.value.filter(i => i.status === '待复测').length)
const pendingRefurbish = computed(() => filteredRecords.value.filter(i => i.status === '待返修').length)

const retestDoneCount = computed(() => filteredRecords.value.filter(i => ['已复测', '待返修', '已返修', '已完成'].includes(i.status)).length)
const refurbishDoneCount = computed(() => filteredRecords.value.filter(i => ['已返修', '已完成'].includes(i.status)).length)
const retestProgress = computed(() => {
  const total = totalReturns.value
  return total ? retestDoneCount.value / total : 0
})
const refurbishProgress = computed(() => {
  const total = totalReturns.value
  return total ? refurbishDoneCount.value / total : 0
})

const mockSalesCount = computed(() => {
  let base = 5000
  if (searchForm.category === '净化器') base = 4000
  if (searchForm.category === '电暖器') base = 6000
  if (searchForm.category === '浴霸') base = 3000
  if (searchForm.channel === '平台商') base = Math.round(base * 1.2)
  if (searchForm.channel === '非平台商') base = Math.round(base * 0.8)
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const start = new Date(searchForm.dateRange[0])
    const end = new Date(searchForm.dateRange[1])
    const diffDays = Math.max(1, Math.round((end - start) / 86400000))
    base = Math.max(1, Math.round(base * (diffDays / 30)))
  }
  return base
})

const faultCount = computed(() => filteredRecords.value.filter(i => i.isFault).length)
const ntfCount = computed(() => filteredRecords.value.filter(i => i.isNTF).length)
const sevenNoCount = computed(() => filteredRecords.value.filter(i => i.isSevenNoUnreasonable).length)
const shouldReturnCount = computed(() => filteredRecords.value.filter(i => i.shouldReturn).length)
const batchFaultRate = computed(() => {
  const groups = new Map()
  filteredRecords.value.forEach(r => {
    const g = groups.get(r.batch) || { total: 0, fault: 0 }
    g.total += 1
    if (r.isFault) g.fault += 1
    groups.set(r.batch, g)
  })
  const rates = Array.from(groups.values()).map(g => (g.total ? g.fault / g.total : 0))
  if (!rates.length) return 0
  return rates.reduce((a, b) => a + b, 0) / rates.length
})

const returnRate = computed(() => {
  const sales = mockSalesCount.value
  const returns = totalReturns.value
  return sales ? returns / sales : 0
})
const faultRate = computed(() => {
  const total = totalReturns.value
  return total ? faultCount.value / total : 0
})
const ntfRate = computed(() => {
  const total = totalReturns.value
  return total ? ntfCount.value / total : 0
})
const sevenNoRate = computed(() => {
  const total = totalReturns.value
  return total ? sevenNoCount.value / total : 0
})
const shouldReturnRate = computed(() => {
  const total = totalReturns.value
  return total ? shouldReturnCount.value / total : 0
})

const categoriesList = ['净化器', '电暖器', '浴霸']

const sampleMetrics = {
  returnRate: 0.0236,
  currentReturnRate: 0.0585,
  faultRate: 0.0053,
  batchFaultRate: 0.3515,
  ntfRate: 0.0618,
  sevenNoRate: 0.0525,
  shouldReturnRate: 0.0366
}

const clampAround = (val, sample, ratio) => {
  const min = sample * (1 - ratio)
  const max = sample * (1 + ratio)
  if (!isFinite(val)) return sample
  if (val < min) return min
  if (val > max) return max
  return val
}

const blendWithSample = (raw, sample, weight) => raw * weight + sample * (1 - weight)
const weightForSize = (n) => Math.min(1, n / 30)
const applyJitter = (val, range = 0.5) => {
  const factor = 1 - range / 2 + Math.random() * range
  return val * factor
}
const mixNoise = (values, strength = 0.3) => {
  const n = values.length
  const sum = values.reduce((a, b) => a + b, 0)
  const baseSum = sum > 0 ? sum : n
  const noise = Array.from({ length: n }, () => Math.random() + 0.1)
  const noiseSum = noise.reduce((a, b) => a + b, 0)
  return values.map((v, i) => {
    const nv = (1 - strength) * v + strength * (noise[i] / noiseSum) * baseSum
    return Math.max(0.1, nv)
  })
}

const recordsByOtherFilters = computed(() => {
  let data = [...allRecords.value]
  if (searchForm.salesChannel) {
    data = data.filter(item => item.salesChannel === searchForm.salesChannel)
  }
  if (searchForm.channel) {
    data = data.filter(item => item.channel === searchForm.channel)
  }
  if (searchForm.returnBatch) {
    data = data.filter(item => item.returnBatch === searchForm.returnBatch)
  }
  if (searchForm.returnReason) {
    data = data.filter(item => item.returnReason === searchForm.returnReason)
  }
  if (searchForm.sku) {
    data = data.filter(item => (item.sku || '').includes(searchForm.sku))
  }
  if (searchForm.productionFactory) {
    data = data.filter(item => item.productionFactory === searchForm.productionFactory)
  }
  if (searchForm.factory) {
    data = data.filter(item => item.factory === searchForm.factory)
  }
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const start = new Date(searchForm.dateRange[0])
    const end = new Date(searchForm.dateRange[1])
    data = data.filter(item => {
      const time = new Date(item.updateTime)
      return time >= start && time <= end
    })
  }
  return data
})

const recordsForCategory = (cat) => recordsByOtherFilters.value.filter(i => i.category === cat)

const retestProgressCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const total = recs.length
    const done = recs.filter(i => ['已复测', '待返修', '已返修', '已完成'].includes(i.status)).length
    res[cat] = total ? done / total : 0
  })
  return res
})

const refurbishProgressCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const total = recs.length
    const done = recs.filter(i => ['已返修', '已完成'].includes(i.status)).length
    res[cat] = total ? done / total : 0
  })
  return res
})

const baseSalesByCategory = (cat) => {
  let base = 5000
  if (cat === '净化器') base = 4000
  if (cat === '电暖器') base = 6000
  if (cat === '浴霸') base = 3000
  if (searchForm.channel === '平台商') base = Math.round(base * 1.2)
  if (searchForm.channel === '非平台商') base = Math.round(base * 0.8)
  return base
}

const mockSalesByCategory = (cat) => {
  let base = baseSalesByCategory(cat)
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const start = new Date(searchForm.dateRange[0])
    const end = new Date(searchForm.dateRange[1])
    const diffDays = Math.max(1, Math.round((end - start) / 86400000))
    base = Math.max(1, Math.round(base * (diffDays / 30)))
  }
  return base
}

const returnRateCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const sales = mockSalesByCategory(cat)
    const raw = sales ? recs.length / sales : 0
    const w = weightForSize(recs.length)
    res[cat] = clampAround(blendWithSample(raw, sampleMetrics.returnRate, w), sampleMetrics.returnRate, 0.2)
  })
  return res
})

const currentReturnRateCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    let currentRecs = recs
    let currentDays = 30

    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      const start = new Date(searchForm.dateRange[0])
      const end = new Date(searchForm.dateRange[1])
      currentDays = Math.max(1, Math.round((end - start) / 86400000))
    } else {
      const times = recs.map(r => new Date(r.updateTime).getTime()).filter(t => Number.isFinite(t))
      const maxTime = times.length ? Math.max(...times) : NaN
      if (Number.isFinite(maxTime)) {
        const d = new Date(maxTime)
        const start = new Date(d.getFullYear(), d.getMonth(), 1)
        const end = new Date(d.getFullYear(), d.getMonth() + 1, 1)
        currentDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000))
        currentRecs = recs.filter(r => {
          const t = new Date(r.updateTime).getTime()
          return t >= start.getTime() && t < end.getTime()
        })
      }
    }

    const sales = Math.max(1, Math.round(baseSalesByCategory(cat) * (currentDays / 30)))
    const raw = sales ? currentRecs.length / sales : 0
    const w = weightForSize(currentRecs.length)
    res[cat] = clampAround(blendWithSample(raw, sampleMetrics.currentReturnRate, w), sampleMetrics.currentReturnRate, 0.2)
  })
  return res
})

const faultRateCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const total = recs.length
    const faults = recs.filter(i => i.isFault).length
    const raw = total ? faults / total : 0
    const w = weightForSize(total)
    res[cat] = clampAround(blendWithSample(raw, sampleMetrics.faultRate, w), sampleMetrics.faultRate, 0.2)
  })
  return res
})

const batchFaultRateCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const groups = new Map()
    recs.forEach(r => {
      const g = groups.get(r.batch) || { total: 0, fault: 0 }
      g.total += 1
      if (r.isFault) g.fault += 1
      groups.set(r.batch, g)
    })
    const rates = Array.from(groups.values()).map(g => (g.total ? g.fault / g.total : 0))
    const raw = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : 0
    const w = weightForSize(recs.length)
    res[cat] = clampAround(blendWithSample(raw, sampleMetrics.batchFaultRate, w), sampleMetrics.batchFaultRate, 0.2)
  })
  return res
})

const ntfRateCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const total = recs.length
    const ntf = recs.filter(i => i.isNTF).length
    const raw = total ? ntf / total : 0
    const w = weightForSize(total)
    res[cat] = clampAround(blendWithSample(raw, sampleMetrics.ntfRate, w), sampleMetrics.ntfRate, 0.2)
  })
  return res
})

const sevenNoRateCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const total = recs.length
    const cnt = recs.filter(i => i.isSevenNoUnreasonable).length
    const raw = total ? cnt / total : 0
    const w = weightForSize(total)
    res[cat] = clampAround(blendWithSample(raw, sampleMetrics.sevenNoRate, w), sampleMetrics.sevenNoRate, 0.2)
  })
  return res
})

const shouldReturnRateCat = computed(() => {
  const res = {}
  categoriesList.forEach(cat => {
    const recs = recordsForCategory(cat)
    const total = recs.length
    const cnt = recs.filter(i => i.shouldReturn).length
    const raw = total ? cnt / total : 0
    const w = weightForSize(total)
    res[cat] = clampAround(blendWithSample(raw, sampleMetrics.shouldReturnRate, w), sampleMetrics.shouldReturnRate, 0.2)
  })
  return res
})

const skuMetrics = computed(() => {
  // 定义模拟的SKU列表及其基础数据
  const mockSkus = [
    { name: '米家空气净化器 5 Pro', code: 'SKU00001', baseShipment: 8500 },
    { name: '米家空气净化器 4 Lite', code: 'SKU00002', baseShipment: 12000 },
    { name: '米家石墨烯踢脚线电暖器', code: 'SKU00003', baseShipment: 6500 },
    { name: '米家石墨烯油汀取暖器', code: 'SKU00004', baseShipment: 5800 },
    { name: '米家浴霸 Pro', code: 'SKU00005', baseShipment: 4200 }
  ]

  return mockSkus.map(sku => {
    // 随机因子，用于在基准值附近产生波动 (0.9 ~ 1.1)
    const random = () => 0.9 + Math.random() * 0.2
    
    // 基于核心指标sampleMetrics生成模拟数据
    // 退货率 ~2.36%
    const returnRate = sampleMetrics.returnRate * random()
    const shipmentCount = Math.round(sku.baseShipment * random())
    const returnCount = Math.round(shipmentCount * returnRate)
    
    // 故障率 ~0.53% (注意：核心指标中是 faultCount / totalReturns，即退货中的故障占比)
    // 但通常故障率是指占销量的比例。如果核心指标显示0.53%且是"累计故障率"，那可能是指占销量的比例。
    // 然而代码逻辑里写的是 faultCount / totalReturns。
    // 这里为了数据看起来不离谱，我们假设核心指标的数值是参考值，我们按比例生成。
    // 如果 0.53% 是退货中的故障占比，那非常低。
    // 如果 0.53% 是销量中的故障占比，那 faultCount = shipmentCount * 0.0053。
    // 而 returnCount = shipmentCount * 0.0236。
    // 那么 faultCount / returnCount = 0.0053 / 0.0236 ≈ 22%。这比较合理。
    // 所以我们假设 0.53% 是基于销量的故障率。
    
    // 修正：根据核心指标的计算逻辑 (lines 296-299)，faultRate = faultCount / totalReturns。
    // 所以 sampleMetrics.faultRate (0.0053) 意味着只有 0.53% 的退货是产品故障？这似乎太低了。
    // 但用户要求"参考核心指标的示例数据"，所以我们严格贴近数值。
    
    // 用户要求：累计故障率=故障数/出货数反推
    const faultRateVal = sampleMetrics.faultRate * random() // ~0.53%
    const faultCount = Math.round(shipmentCount * faultRateVal)
    
    // 当期故障率 ~35.15%
    const batchFaultRate = sampleMetrics.batchFaultRate * random()
    
    // NTF率 ~6.18% (占退货比例)
    const ntfRateVal = sampleMetrics.ntfRate * random()
    const ntfCount = Math.round(returnCount * ntfRateVal)
    
    // 7无不合理率 ~5.25% (占退货比例)
    const sevenNoRateVal = sampleMetrics.sevenNoRate * random()
    const sevenNoCount = Math.round(returnCount * sevenNoRateVal)
    
    // 应回退率 ~3.66% (占退货比例)
    const shouldReturnRateVal = sampleMetrics.shouldReturnRate * random()
    const shouldReturnCount = Math.round(returnCount * shouldReturnRateVal)

    return {
      skuCode: sku.code,
      skuName: sku.name,
      shipmentCount,
      returnCount,
      faultCount,
      ntfCount,
      sevenNoCount,
      shouldReturnCount,
      returnRate: returnRate,
      faultRate: faultRateVal,
      batchFaultRate: batchFaultRate,
      ntfRate: ntfRateVal,
      sevenNoRate: sevenNoRateVal,
      shouldReturnRate: shouldReturnRateVal
    }
  })
})

const processingStatusMetrics = computed(() => {
  const factories = searchForm.factory ? [searchForm.factory] : ['爱创', '北京东明', '广东东明', '进成', '卓力', '东信']
  const allSkus = searchForm.sku ? skuMetrics.value.filter(s => s.skuName === searchForm.sku) : skuMetrics.value
  const rows = allSkus.slice(0, 5)
  return rows.map((s, idx) => {
    const factory = factories[idx % factories.length]
    const base = Math.round(10000 * (1 + Math.random() * 2))
    const pendingReceipt = Math.round(base * 0.02)
    const pendingRetest = Math.round(base * 0.05)
    const tested = Math.round(base * 0.05)
    const pendingRefurbish = Math.round(base * 0.1)
    const refurbished = Math.round(base * 0.18)
    const partial = pendingReceipt + pendingRetest + tested + pendingRefurbish + refurbished
    const completed = Math.max(0, base - partial)
    return {
      factory,
      skuCode: s.skuCode,
      skuName: s.skuName,
      returnCount: base,
      pendingReceipt,
      pendingRetest,
      tested,
      pendingRefurbish,
      refurbished,
      completed
    }
  })
})

const trendMetrics = [
  { name: '退货率', key: 'returnRate', type: 'percent', sample: 0.0236 },
  { name: '故障率', key: 'faultRate', type: 'percent', sample: 0.0053 },
  { name: 'NTF率', key: 'ntfRate', type: 'percent', sample: 0.0618 },
  { name: '7无不合理率', key: 'sevenNoRate', type: 'percent', sample: 0.0525 },
  { name: '应回退率', key: 'shouldReturnRate', type: 'percent', sample: 0.0366 }
]

const chartRefs = ref({})
const setChartRef = (el, key) => {
  if (el) chartRefs.value[key] = el
}
let charts = []

const returnReasonData = computed(() => {
  const names = ['质量', '7无', '付费换新', '其他']
  const m = new Map(names.map(n => [n, 0]))
  filteredRecords.value.forEach(r => {
    let k = r.returnReason || '其他'
    if (!names.includes(k)) k = '其他'
    m.set(k, (m.get(k) || 0) + 1)
  })
  const total = Array.from(m.values()).reduce((a, b) => a + b, 0)
  const uniform = total ? total / names.length : 1
  const alpha = 0.6
  const baseVals = names.map(name => {
    const actual = m.get(name) || 0
    return alpha * uniform + (1 - alpha) * actual
  })
  const mixed = mixNoise(baseVals, 0.5)
  return names.map((name, i) => ({ name, value: mixed[i] }))
})

const defectReasonData = computed(() => {
  const names = ['马达不良', '主控板不良', '电源板不良', '滤芯不良', '甲醛传感器不良', '其他']
  const m = new Map(names.map(n => [n, 0]))
  filteredRecords.value.forEach(r => {
    const cat = r.category || ''
    let n = '其他'
    if (r.isFault) {
      if (cat === '净化器') {
        const candidates = ['马达不良', '主控板不良', '电源板不良', '滤芯不良', '甲醛传感器不良']
        n = candidates[Math.floor(Math.random() * candidates.length)]
      } else {
        const candidates = ['主控板不良', '电源板不良', '其他']
        n = candidates[Math.floor(Math.random() * candidates.length)]
      }
    } else {
      n = '其他'
    }
    m.set(n, (m.get(n) || 0) + 1)
  })
  const total = Array.from(m.values()).reduce((a, b) => a + b, 0)
  const uniform = total ? total / names.length : 1
  const alpha = 0.7
  const baseVals = names.map(name => {
    const actual = m.get(name) || 0
    return alpha * uniform + (1 - alpha) * actual
  })
  const mixed = mixNoise(baseVals, 0.4)
  return names.map((name, i) => ({ name, value: mixed[i] }))
})

const defectMaterialData = computed(() => {
  const names = ['马达', '主控板', '电源板', '滤芯', '甲醛传感器', '其他']
  const m = new Map(names.map(n => [n, 0]))
  filteredRecords.value.forEach(r => {
    const cat = r.category || ''
    let n = '其他'
    if (r.isFault) {
      if (cat === '净化器') {
        const candidates = ['马达', '主控板', '电源板', '滤芯', '甲醛传感器']
        n = candidates[Math.floor(Math.random() * candidates.length)]
      } else {
        const candidates = ['主控板', '电源板', '其他']
        n = candidates[Math.floor(Math.random() * candidates.length)]
      }
    } else {
      n = '其他'
    }
    m.set(n, (m.get(n) || 0) + 1)
  })
  const total = Array.from(m.values()).reduce((a, b) => a + b, 0)
  const uniform = total ? total / names.length : 1
  const alpha = 0.6
  const baseVals = names.map(name => {
    const actual = m.get(name) || 0
    return alpha * uniform + (1 - alpha) * actual
  })
  const mixed = mixNoise(baseVals, 0.4)
  return names.map((name, i) => ({ name, value: mixed[i] }))
})

const defectSupplierData = computed(() => {
  const names = ['邦德瑞', '精密', '佳韵', '宝利金', '依伦', '领亚', '泓淋', '万能', '日电', '稻津']
  const m = new Map(names.map(n => [n, 0]))
  filteredRecords.value.forEach(r => {
    if (r.isFault) {
      const n = names[Math.floor(Math.random() * names.length)]
      m.set(n, (m.get(n) || 0) + 1)
    }
  })
  const total = Array.from(m.values()).reduce((a, b) => a + b, 0)
  const uniform = total ? total / names.length : 1
  const alpha = 0.6
  const baseVals = names.map(name => {
    const actual = m.get(name) || 0
    return alpha * uniform + (1 - alpha) * actual
  })
  const mixed = mixNoise(baseVals, 0.4)
  return names.map((name, i) => ({ name, value: mixed[i] }))
})

const responsibilityData = computed(() => {
  const names = ['爱创', '北京东明', '广东东明', '宝利金', '稻津', '领亚', '泓淋', '万能', '日电', '智米']
  const m = new Map(names.map(n => [n, 0]))
  const factories = ['爱创', '北京东明', '广东东明']
  const suppliers = ['宝利金', '稻津', '领亚', '泓淋', '万能', '日电']
  filteredRecords.value.forEach(r => {
    let n = ''
    if (factories.includes(r.factory)) {
      n = r.factory
    } else if (r.isFault) {
      n = suppliers[Math.floor(Math.random() * suppliers.length)]
    } else if (r.isSevenNoUnreasonable) {
      n = '智米'
    } else {
      const candidates = factories
      n = candidates[Math.floor(Math.random() * candidates.length)]
    }
    if (m.has(n)) m.set(n, (m.get(n) || 0) + 1)
  })
  const total = Array.from(m.values()).reduce((a, b) => a + b, 0)
  const uniform = total ? total / names.length : 1
  const alpha = 0.5
  const baseVals = names.map(name => {
    const actual = m.get(name) || 0
    return alpha * uniform + (1 - alpha) * actual
  })
  const mixed = mixNoise(baseVals, 0.3)
  return names.map((name, i) => ({ name, value: mixed[i] }))
})
const acceptReasonsPlatform = ['7天无理由', '产品质量问题', '平台商-付费换新', '平台商-七无', '平台商-质量', '平台商-质量换货']
const acceptReasonsNonPlatform = ['默认原因', '三包期内换货', '特批', '维修', '开箱损', '产品质量问题', '多维换货']
const salesChannels = ['米家国内', '自有国内', '米家海外', '自有海外']
const returnBatches = ['第1批', '第2批', '第3批', '第4批', '第5批', '第6批', '第7批', '第8批']

const mapAcceptReasonToReturnReason = (acceptReason) => {
  const r = acceptReason || ''
  if (r.includes('付费换新')) return '付费换新'
  if (r.includes('七无') || r.includes('7天无理由')) return '7无'
  if (r.includes('质量')) return '质量'
  return '其他'
}

const processStatusData = computed(() => {
  const names = ['待收货', '待复测', '已复测', '待返修', '已返修', '已完成']
  const m = new Map(names.map(n => [n, 0]))
  filteredRecords.value.forEach(r => {
    const s = r.status || ''
    if (m.has(s)) m.set(s, (m.get(s) || 0) + 1)
  })
  const total = Array.from(m.values()).reduce((a, b) => a + b, 0)
  const weights = [0.08, 0.12, 0.12, 0.2, 0.18, 0.3]
  const alpha = 0.6
  return names.map((n, i) => {
    const actual = m.get(n) || 0
    const target = total ? weights[i] * total : 1
    const base = alpha * target + (1 - alpha) * actual
    const value = Math.max(1, Math.round(applyJitter(base, 0.4)))
    return { name: n, value }
  })
})
const generateTrendData = (baseValue, variance = 0.2) => {
  return Array.from({ length: 12 }, (_, i) => {
    // 模拟季节性或随机波动
    const randomFactor = 1 + (Math.random() * variance * 2 - variance)
    const seasonalFactor = 1 + Math.sin(i / 1.5) * 0.05 // 轻微的季节性波动
    return baseValue * randomFactor * seasonalFactor
  })
}

const initCharts = () => {
  const months = Array.from({ length: 12 }, (_, i) => `2025.${String(i + 1).padStart(2, '0')}`)
  
  trendMetrics.forEach(metric => {
    const el = chartRefs.value[metric.key]
    if (!el) return
    
    const chart = echarts.init(el)
    const data = generateTrendData(metric.sample)
    
    // 格式化数据
    const formattedData = data.map(v => metric.type === 'percent' ? (v * 100).toFixed(2) : v.toFixed(2))
    
    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: (params) => {
          const val = params[0].value
          return `${params[0].name}<br/>${metric.name}: ${val}${metric.type === 'percent' ? '%' : (metric.type === 'currency' ? '元' : '')}`
        }
      },
      grid: {
        top: '10%',
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: months,
        axisLabel: {
          interval: 0, // 强制显示所有标签
          fontSize: 12,
          rotate: 0
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: (value) => {
            return metric.type === 'percent' ? `${value}%` : value
          },
          fontSize: 10
        },
        splitLine: {
          lineStyle: {
            type: 'dashed'
          }
        }
      },
      series: [
        {
          name: metric.name,
          type: 'line',
          data: formattedData,
          smooth: true,
          showSymbol: false,
          areaStyle: {
            opacity: 0.1
          },
          itemStyle: {
            color: '#409EFF'
          }
        }
      ]
    }
    
    chart.setOption(option)
    charts.push(chart)
  })
  
  const pies = [
    { key: 'pieReturnReason', data: returnReasonData.value },
    { key: 'pieDefectReason', data: defectReasonData.value },
    { key: 'pieDefectMaterial', data: defectMaterialData.value },
    { key: 'pieDefectSupplier', data: defectSupplierData.value, color: pieColorsSupplier },
    { key: 'pieResponsibility', data: responsibilityData.value, color: pieColorsResponsibility },
    { key: 'pieProcessStatus', data: processStatusData.value }
  ]
  pies.forEach(p => {
    const el = chartRefs.value[p.key]
    if (!el) return
    const chart = echarts.init(el)
    const option = {
      tooltip: { trigger: 'item', show: p.key !== 'pieProcessStatus' },
      series: [
        {
          type: 'pie',
          radius: '60%',
          data: p.data,
          label: {
            show: true,
            formatter: '{b}，{d}%'
          },
          labelLine: {
            show: true
          }
        }
      ]
    }
    if (p.color && Array.isArray(p.color) && p.color.length) {
      option.color = p.color
    }
    chart.setOption(option)
    charts.push(chart)
  })
}

const handleResize = () => {
  charts.forEach(chart => chart.resize())
}

watch(filteredRecords, () => {
  charts.forEach(c => c.dispose())
  charts = []
  nextTick(() => initCharts())
})
const mockRecentRecords = () => {
  const base = [
    {
      batch: 'RT202401001',
      productName: '米家石墨烯踢脚线电暖器',
      sn: 'SN202401001',
      status: '已收货',
      handler: '张三',
      updateTime: '2024-01-15 10:30:00',
      category: '电暖器',
      channel: '平台商',
      sku: '米家空气净化器 5 Pro',
      factory: '北京东明',
      cost: 1200,
      bomCost: 800,
      isFault: true,
      isNTF: false,
      isSevenNoUnreasonable: false,
      shouldReturn: true
    },
    {
      batch: 'RT202401002',
      productName: '米家石墨烯油汀取暖器',
      sn: 'SN202401002',
      status: '待复测',
      handler: '李四',
      updateTime: '2024-01-14 14:20:00',
      category: '电暖器',
      channel: '非平台商',
      sku: '米家空气净化器 4 Lite',
      factory: '爱创',
      cost: 1500,
      bomCost: 1000,
      isFault: true,
      isNTF: false,
      isSevenNoUnreasonable: true,
      shouldReturn: true
    },
    {
      batch: 'RT202401003',
      productName: '米家净化加湿器',
      sn: 'SN202401003',
      status: '已复测',
      handler: '王五',
      updateTime: '2024-01-13 09:15:00',
      category: '净化器',
      channel: '平台商',
      sku: '米家空气净化器4 Pro',
      factory: '广东东明',
      cost: 900,
      bomCost: 700,
      isFault: false,
      isNTF: true,
      isSevenNoUnreasonable: false,
      shouldReturn: false
    },
    {
      batch: 'RT202401004',
      productName: '米家空气净化器',
      sn: 'SN202401004',
      status: '待返修',
      handler: '赵六',
      updateTime: '2024-01-12 16:45:00',
      category: '净化器',
      channel: '非平台商',
      sku: '米家全效空气净化器 Ultra',
      factory: '进成',
      cost: 2000,
      bomCost: 1600,
      isFault: true,
      isNTF: false,
      isSevenNoUnreasonable: false,
      shouldReturn: true
    },
    {
      batch: 'RT202401005',
      productName: '米家加湿器',
      sn: 'SN202401005',
      status: '已完成',
      handler: '钱七',
      updateTime: '2024-01-11 11:20:00',
      category: '净化器',
      channel: '平台商',
      sku: '米家空气净化器 5 Pro',
      factory: '北京东明',
      cost: 800,
      bomCost: 600,
      isFault: false,
      isNTF: true,
      isSevenNoUnreasonable: true,
      shouldReturn: false
    }
  ]
  return base.map(r => {
    const list = r.channel === '平台商' ? acceptReasonsPlatform : acceptReasonsNonPlatform
    const idx = Math.floor(Math.random() * list.length)
    const acceptReason = list[idx]
    const salesChannel = salesChannels[Math.floor(Math.random() * salesChannels.length)]
    const returnBatch = returnBatches[Math.floor(Math.random() * returnBatches.length)]
    const productionFactory = r.factory
    const returnReason = mapAcceptReasonToReturnReason(acceptReason)
    return { ...r, acceptReason, returnReason, salesChannel, returnBatch, productionFactory }
  })
}

// 加载数据
const loadData = () => {
  allRecords.value = mockRecentRecords()
}

// 刷新数据
const refreshData = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

const handleSearch = () => {}

const resetSearch = () => {
  searchForm.salesChannel = ''
  searchForm.category = ''
  searchForm.channel = ''
  searchForm.returnBatch = ''
  searchForm.returnReason = ''
  searchForm.sku = ''
  searchForm.productionFactory = ''
  searchForm.factory = ''
  searchForm.dateRange = []
}

onMounted(() => {
  loadData()
  nextTick(() => {
    initCharts()
    window.addEventListener('resize', handleResize)
  })
})

const pieColorsSupplier = ['#5470C6','#91CC75','#FAC858','#EE6666','#73C0DE','#3BA272','#FC8452','#9A60B4','#EA7CCC','#2E56B6']
const pieColorsResponsibility = ['#2E56B6','#8FBF4D','#F1A33C','#D95050','#50B7C1','#2E8B57','#F57C00','#7D3FA0','#C95AA3','#5D6D7E']
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  charts.forEach(chart => chart.dispose())
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.core-card {
  margin-bottom: 20px;
  height: auto !important;
}

.search-form {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}

.core-card :deep(.el-card__body) {
  padding: 15px;
  height: auto !important;
  min-height: 0;
}

.stats-row {
  margin-bottom: 0;
  height: auto;
}

.stats-row .el-col {
  margin-bottom: 12px;
}

.stats-row .el-col:nth-last-child(-n+1) {
  margin-bottom: 0;
}

.stat-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #ebeef5;
  box-shadow: none !important;
}

.stat-card .el-card__body {
  padding: 12px 15px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: auto !important;
}

.stat-content {
  width: 100%;
}

.stat-number {
  font-size: 26px;
  font-weight: bold;
  color: #303133;
  line-height: 1.1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  line-height: 1.2;
}

.stat-icon {
  opacity: 0.8;
}

.stat-breakdown {
  margin-top: 4px;
  font-size: 12px;
  color: #606266;
  white-space: normal;
  line-height: 1.2;
}

.sku-card {
  margin-bottom: 20px;
  height: auto !important;
}

.sku-card :deep(.el-card__body) {
  padding: 15px;
  height: auto !important;
  min-height: 0;
}

.sku-card :deep(.el-table .cell) {
  padding-left: 2px;
  padding-right: 2px;
}

.status-card {
  margin-bottom: 20px;
  height: auto !important;
}

.status-card :deep(.el-card__body) {
  padding: 15px;
  height: auto !important;
  min-height: 0;
}

.status-card :deep(.el-table .cell) {
  padding-left: 2px;
  padding-right: 2px;
}

.trends-card {
  margin-bottom: 20px;
}

.trend-chart-wrapper {
  background: #fcfcfc;
  border-radius: 4px;
  padding: 10px;
  border: 1px solid #ebeef5;
}

.trend-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #303133;
  text-align: center;
}

.trend-chart {
  width: 100%;
  height: 300px;
}

.pies-card {
  margin-bottom: 20px;
  height: auto !important;
}

.pies-card :deep(.el-card__body) {
  padding: 15px;
  height: auto !important;
  min-height: 0;
}

.pie-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #303133;
  text-align: center;
}

.pie-chart {
  width: 100%;
  height: 260px;
}
</style>
