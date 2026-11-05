<template>
  <div class="dashboard-page">
    <!-- ========== Header ========== -->
    <div class="dashboard-header">
      <span class="header-title">客退机成本费用看板</span>
    </div>

    <!-- ========== Filter Bar ========== -->
    <div class="filter-bar">
      <el-select
        v-model="searchForm.brands"
        multiple
        collapse-tags
        collapse-tags-tooltip
        placeholder="品牌"
        style="width:160px"
        clearable
      >
        <el-option label="米家" value="米家" />
        <el-option label="自有" value="自有" />
      </el-select>

      <el-select
        v-model="searchForm.categories"
        multiple
        collapse-tags
        collapse-tags-tooltip
        placeholder="品类"
        style="width:220px"
        clearable
      >
        <el-option label="空气净化器" value="空净" />
        <el-option label="电暖器" value="电暖" />
        <el-option label="浴霸" value="浴霸" />
        <el-option label="马桶一体机" value="卫浴" />
      </el-select>

      <el-select
        v-model="searchForm.period"
        placeholder="选择月份/季度/年份"
        style="width:200px"
        clearable
        filterable
      >
        <el-option-group v-for="group in periodOptions" :key="group.label" :label="group.label">
          <el-option
            v-for="item in group.options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-option-group>
      </el-select>

      <span class="reset-btn" @click="resetSearch">重置</span>
    </div>

    <!-- ================================================================== -->
    <!--  Section 1: 返修费用汇总                                             -->
    <!-- ================================================================== -->
    <div class="section-block">
      <!-- Table: 返修费用汇总 -->
      <div class="table-card">
        <div class="table-title-bar">
          <span class="table-title">返修费用汇总</span>
          <el-button type="primary" size="small" text @click="exportExpenseSummary">导出</el-button>
        </div>
        <el-table :data="expensePivotRows" border size="small" :row-class-name="expenseRowClass">
          <el-table-column prop="label" label="费用类型" min-width="110" fixed />
          <el-table-column v-for="col in expenseColumns" :key="col.key" :label="col.label" align="center">
            <template #header>
              <span class="year-col-header" @click="toggleExpenseYear(col.year)">
                {{ col.label }}
                <span class="year-toggle-icon">{{ col.expanded ? '−' : '+' }}</span>
              </span>
            </template>
            <el-table-column
              v-for="child in col.children"
              :key="child.key"
              :prop="child.key"
              :label="child.label"
              min-width="95"
              align="right"
            >
              <template #default="{ row }">{{ fmtNum(row[child.key]) }}</template>
            </el-table-column>
          </el-table-column>
        </el-table>
      </div>

      <!-- Table: 返修费比统计 -->
      <div class="table-card">
        <div class="table-title-bar">
          <span class="table-title">返修费比统计</span>
        </div>
        <el-table :data="ratioTableRows" border size="small">
          <el-table-column prop="monthLabel" label="月份" min-width="70" fixed align="center" />
          <el-table-column v-for="cat in ratioCategories" :key="cat" :label="cat" align="center">
            <el-table-column v-for="y in ratioYears" :key="y" :label="y + '年'" align="center">
              <el-table-column :prop="`c_${cat}_${y}_fee`" label="费用" min-width="90" align="right">
                <template #default="{ row }">{{ fmtNum(row[`c_${cat}_${y}_fee`]) }}</template>
              </el-table-column>
              <el-table-column :prop="`c_${cat}_${y}_ratio`" label="费比" min-width="72" align="right">
                <template #default="{ row }">{{ (row[`c_${cat}_${y}_ratio`] || 0).toFixed(1) }}%</template>
              </el-table-column>
            </el-table-column>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- ================================================================== -->
    <!--  Section 2: 返修费用统计                                             -->
    <!-- ================================================================== -->
    <div class="section-block">
      <div class="section-label">返修费用统计</div>

      <!-- KPI cards -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-name">返修合计成本</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ formatCurrency(totalUnitCostData.totalCost) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div v-for="item in unitCostCategoryBreakdown('totalCost')" :key="item.cat" class="kpi-breakdown-row">
                <span class="kpi-cat-name">{{ item.cat }}</span>
                <span class="kpi-cat-value">{{ formatCurrency(item.val) }}</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('费用合计环比')">环比</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">材料费用</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ formatCurrency(totalUnitCostData.totalMaterialCost) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div v-for="item in unitCostCategoryBreakdown('materialCost')" :key="item.cat" class="kpi-breakdown-row">
                <span class="kpi-cat-name">{{ item.cat }}</span>
                <span class="kpi-cat-value">{{ formatCurrency(item.val) }}</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('材料费环比')">环比</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">工时费用</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ formatCurrency(totalUnitCostData.totalLaborCost) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div v-for="item in unitCostCategoryBreakdown('laborCost')" :key="item.cat" class="kpi-breakdown-row">
                <span class="kpi-cat-name">{{ item.cat }}</span>
                <span class="kpi-cat-value">{{ formatCurrency(item.val) }}</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('工时费用环比')">环比</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">平均单台维修成本</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ formatCurrency(totalUnitCostData.avgRepairCostPerUnit) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">材料费/台</span>
                <span class="kpi-cat-value">{{ formatCurrency(totalUnitCostData.avgMaterialPerUnit) }}</span>
              </div>
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">工时费/台</span>
                <span class="kpi-cat-value">{{ formatCurrency(totalUnitCostData.avgLaborPerUnit) }}</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('单台成本趋势')">趋势</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">平均维修成本占BOM比</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ totalUnitCostData.avgBomRatio }}%</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div v-for="item in unitCostCategoryBreakdown('bomRatio')" :key="item.cat" class="kpi-breakdown-row">
                <span class="kpi-cat-name">{{ item.cat }}</span>
                <span class="kpi-cat-value">{{ item.val }}%</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('BOM占比趋势')">趋势</div>
        </div>
      </div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-title-bar">
          <span class="table-title">返修费用明细</span>
          <el-button type="primary" size="small" text @click="exportUnitCost">导出</el-button>
        </div>
        <el-table :data="paginatedUnitCostData" border size="small" :default-sort="{ prop: 'repairCostPerUnit', order: 'descending' }">
          <el-table-column label="SKU" min-width="200" show-overflow-tooltip sortable prop="product">
            <template #default="{ row }">{{ row.product }}</template>
          </el-table-column>
          <el-table-column prop="repairFactory" label="维修工厂" min-width="100" sortable />
          <el-table-column prop="zhimiCount" label="客退台数" min-width="100" align="right" sortable>
            <template #default="{ row }">{{ row.zhimiCount.toLocaleString() }}</template>
          </el-table-column>
          <el-table-column label="维修成本" min-width="120" align="right" sortable :sort-method="(a, b) => (a.zhimiMaterialCost + a.zhimiLaborCost) - (b.zhimiMaterialCost + b.zhimiLaborCost)">
            <template #default="{ row }">
              <span style="font-weight:600;">{{ formatCurrency(row.zhimiMaterialCost + row.zhimiLaborCost) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="zhimiMaterialCost" label="材料费" min-width="120" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.zhimiMaterialCost) }}</template>
          </el-table-column>
          <el-table-column prop="zhimiLaborCost" label="工时费" min-width="120" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.zhimiLaborCost) }}</template>
          </el-table-column>
          <el-table-column prop="repairCostPerUnit" label="单台维修成本" min-width="120" align="right" sortable>
            <template #default="{ row }">
              <span style="font-weight:600;color:#e6a23c;">{{ row.repairCostPerUnit.toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="bomCost" label="未税BOM成本" min-width="120" align="right" sortable>
            <template #default="{ row }">{{ row.bomCost.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="repairCostRatio" label="维修成本占BOM比" min-width="140" align="center" sortable>
            <template #default="{ row }">
              <el-tag :type="getRatioTagType(row.repairCostRatioNum)" size="small">{{ row.repairCostRatio }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-row">
          <el-pagination
            v-model:current-page="unitCostPage"
            :page-size="unitCostPageSize"
            :total="filteredUnitCostData.length"
            layout="total, prev, pager, next"
            small
          />
        </div>
      </div>
    </div>

    <!-- ================================================================== -->
    <!--  Section 3: 预算费用对比                                             -->
    <!-- ================================================================== -->
    <div class="section-block">
      <div class="section-label">预算费用统计</div>

      <!-- KPI cards -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-name">年度预算总额</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ formatCurrency(budgetData.totalBudget) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div v-for="item in budgetCatBreakdown('budget')" :key="item.cat" class="kpi-breakdown-row">
                <span class="kpi-cat-name">{{ item.cat }}</span>
                <span class="kpi-cat-value">{{ formatCurrency(item.val) }}</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('预算趋势')">趋势</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">已产生费用</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ formatCurrency(budgetData.totalActual) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div v-for="item in budgetCatBreakdown('actual')" :key="item.cat" class="kpi-breakdown-row">
                <span class="kpi-cat-name">{{ item.cat }}</span>
                <span class="kpi-cat-value">{{ formatCurrency(item.val) }}</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('实际费用趋势')">趋势</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">预算执行率</div>
          <div class="kpi-body">
            <div class="kpi-main-value" :style="{ color: budgetData.utilizationRate > 0.8 ? '#f56c6c' : '#222' }">
              {{ (budgetData.utilizationRate * 100).toFixed(1) }}%
            </div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div v-for="item in budgetCatBreakdown('rate')" :key="item.cat" class="kpi-breakdown-row">
                <span class="kpi-cat-name">{{ item.cat }}</span>
                <span class="kpi-cat-value" :style="{ color: item.val > 80 ? '#f56c6c' : '#222' }">{{ item.val }}%</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('执行率趋势')">趋势</div>
        </div>
      </div>

      <!-- Chart: 预算vs实际月度趋势 -->
      <div class="chart-row">
        <div class="chart-card" style="flex:1">
          <div class="chart-title-bar">
            <span class="accent-bar accent-blue"></span>
            <span class="chart-card-title">预算费用 vs 实际费用</span>
          </div>
          <div ref="budgetTrendChartRef" class="chart-canvas"></div>
        </div>
      </div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-title-bar">
          <span class="table-title">预算明细</span>
        </div>
        <el-table :data="filteredBudgetBreakdown" border size="small">
          <el-table-column prop="category" label="品类" width="100" sortable />
          <el-table-column prop="sku" label="SKU" width="180" sortable />
          <el-table-column prop="budget" label="年度预算" width="140" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.budget) }}</template>
          </el-table-column>
          <el-table-column prop="actual" label="已产生费用" width="140" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.actual) }}</template>
          </el-table-column>
          <el-table-column prop="diff" label="差异" width="140" align="right" sortable>
            <template #default="{ row }">
              <span :style="{ color: row.diff < 0 ? '#f56c6c' : '#67c23a', fontWeight: 600 }">
                {{ formatCurrency(row.diff) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="rate" label="执行率" width="140" align="center" sortable>
            <template #default="{ row }">
              <el-progress
                :percentage="Math.min(100, Math.round(row.rate * 100))"
                :color="getProgressColor(row.rate)"
                :stroke-width="14"
                :text-inside="true"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- ================================================================== -->
    <!--  Section 4: 求偿统计                                             -->
    <!-- ================================================================== -->
    <div class="section-block">
      <div class="section-label">求偿统计</div>

      <!-- KPI cards -->
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-name">求偿总费用</div>
          <div class="kpi-body">
            <div class="kpi-main-value">{{ formatCurrency(claimSummary.totalAmount) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">材料费</span>
                <span class="kpi-cat-value">{{ formatCurrency(claimSummary.totalMaterialCost) }}</span>
              </div>
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">工时费</span>
                <span class="kpi-cat-value">{{ formatCurrency(claimSummary.totalLaborCost) }}</span>
              </div>
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">运费</span>
                <span class="kpi-cat-value">{{ formatCurrency(claimSummary.totalShippingCost) }}</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('求偿趋势')">趋势</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">已回款金额</div>
          <div class="kpi-body">
            <div class="kpi-main-value" style="color:#67c23a;">{{ formatCurrency(claimSummary.receivedAmount) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">回款占比</span>
                <span class="kpi-cat-value">{{ claimSummary.receivedRatio }}%</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('回款趋势')">趋势</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">待回款金额</div>
          <div class="kpi-body">
            <div class="kpi-main-value" style="color:#e6a23c;">{{ formatCurrency(claimSummary.pendingAmount) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">待回款占比</span>
                <span class="kpi-cat-value">{{ claimSummary.pendingRatio }}%</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('待回款趋势')">趋势</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-name">争议金额</div>
          <div class="kpi-body">
            <div class="kpi-main-value" style="color:#f56c6c;">{{ formatCurrency(claimSummary.disputeAmount) }}</div>
            <div class="kpi-divider"></div>
            <div class="kpi-breakdown">
              <div class="kpi-breakdown-row">
                <span class="kpi-cat-name">争议占比</span>
                <span class="kpi-cat-value">{{ claimSummary.disputeRatio }}%</span>
              </div>
            </div>
          </div>
          <div class="kpi-trend-btn" @click="openTrendModal('争议趋势')">趋势</div>
        </div>
      </div>

      <!-- Table -->
      <div class="table-card">
        <div class="table-title-bar">
          <span class="table-title">求偿汇总</span>
          <el-button type="primary" size="small" text @click="exportClaimSummary">导出</el-button>
        </div>
        <el-table :data="paginatedClaimData" border size="small">
          <el-table-column prop="responsibility" label="责任归属" width="90" sortable />
          <el-table-column prop="quantity" label="台数" width="70" align="right" sortable />
          <el-table-column prop="totalAmount" label="合计金额" width="120" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column prop="materialCost" label="材料费" width="100" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.materialCost) }}</template>
          </el-table-column>
          <el-table-column prop="laborCost" label="工时费" width="100" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.laborCost) }}</template>
          </el-table-column>
          <el-table-column prop="shippingCost" label="运费" width="80" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.shippingCost) }}</template>
          </el-table-column>
          <el-table-column prop="receivedAmount" label="已回款金额" width="110" align="right">
            <template #default="{ row }">
              <span style="color:#67c23a;">{{ formatCurrency(row.receivedAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="未回款金额" width="110" align="right">
            <template #default="{ row }">
              <span style="color:#e6a23c;">{{ formatCurrency(row.totalAmount - (row.receivedAmount || 0) - (row.disputeAmount || 0)) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="disputeAmount" label="争议金额" width="100" align="right">
            <template #default="{ row }">
              <span v-if="row.disputeAmount > 0" style="color:#f56c6c;">{{ formatCurrency(row.disputeAmount) }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-row">
          <el-pagination
            v-model:current-page="claimPage"
            :page-size="claimPageSize"
            :total="filteredClaimData.length"
            layout="total, prev, pager, next"
            small
          />
        </div>
      </div>

      <!-- Table: 求偿明细 -->
      <div class="table-card">
        <div class="table-title-bar">
          <span class="table-title">求偿明细</span>
          <el-button type="primary" size="small" text @click="exportClaimSummary">导出</el-button>
        </div>
        <el-table :data="paginatedClaimDetailData" border size="small">
          <el-table-column prop="responsibility" label="责任归属" width="90" sortable />
          <el-table-column prop="productDesc" label="产品描述" min-width="180" show-overflow-tooltip sortable />
          <el-table-column prop="quantity" label="台数" width="70" align="right" sortable />
          <el-table-column prop="totalAmount" label="合计金额" width="120" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column prop="materialCost" label="材料费" width="100" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.materialCost) }}</template>
          </el-table-column>
          <el-table-column prop="laborCost" label="工时费" width="100" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.laborCost) }}</template>
          </el-table-column>
          <el-table-column prop="shippingCost" label="运费" width="80" align="right" sortable>
            <template #default="{ row }">{{ formatCurrency(row.shippingCost) }}</template>
          </el-table-column>
          <el-table-column prop="isConfirmed" label="是否确认" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.isConfirmed === '是' ? 'success' : row.isConfirmed === '无求偿' ? 'info' : 'warning'" size="small">
                {{ row.isConfirmed || '待确认' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="receivedAmount" label="已回款金额" width="110" align="right">
            <template #default="{ row }">
              <span style="color:#67c23a;">{{ formatCurrency(row.receivedAmount) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="disputeAmount" label="争议金额" width="100" align="right">
            <template #default="{ row }">
              <span v-if="row.disputeAmount > 0" style="color:#f56c6c;">{{ formatCurrency(row.disputeAmount) }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="reportBatch" label="报表批次" width="90" sortable />
          <el-table-column prop="repairFactory" label="维修工厂" width="90" sortable />
          <el-table-column prop="productSku" label="产品SKU" width="120" sortable />
        </el-table>
        <div class="pagination-row">
          <el-pagination
            v-model:current-page="claimDetailPage"
            :page-size="claimPageSize"
            :total="filteredClaimData.length"
            layout="total, prev, pager, next"
            small
          />
        </div>
      </div>
    </div>

    <!-- Trend Modal -->
    <el-dialog v-model="trendModalVisible" :title="trendModalTitle" width="760px" destroy-on-close @opened="renderTrendChart">
      <div v-if="isMomTitle" ref="trendChartRef" style="width:100%;height:360px;"></div>
      <div v-else style="text-align:center;color:#999;padding:60px 0;">趋势图功能开发中…</div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import * as XLSX from 'xlsx'

/* ======================== Filters ======================== */
const searchForm = reactive({
  brands: [],
  categories: [],
  skus: [],
  period: null
})

const periodOptions = [
  {
    label: '按半年',
    options: [
      { label: '2025年上半年', value: '2025-H1' },
      { label: '2025年下半年', value: '2025-H2' },
      { label: '2026年上半年', value: '2026-H1' },
      { label: '2026年下半年', value: '2026-H2' }
    ]
  },
  {
    label: '按季度',
    options: [
      { label: '2025年Q1', value: '2025-Q1' },
      { label: '2025年Q2', value: '2025-Q2' },
      { label: '2025年Q3', value: '2025-Q3' },
      { label: '2025年Q4', value: '2025-Q4' },
      { label: '2026年Q1', value: '2026-Q1' },
      { label: '2026年Q2', value: '2026-Q2' },
      { label: '2026年Q3', value: '2026-Q3' }
    ]
  },
  {
    label: '按月',
    options: (() => {
      const arr = []
      for (let y = 2025; y <= 2026; y++) {
        const maxM = y === 2026 ? 9 : 12
        for (let m = 1; m <= maxM; m++) {
          const mm = String(m).padStart(2, '0')
          arr.push({ label: `${y}年${mm}月`, value: `${y}-${mm}` })
        }
      }
      return arr
    })()
  }
]

const skuOptions = [
  { label: '米家空气净化器 5 Pro', value: 'BHR9936CN' },
  { label: '米家桌面空气净化器', value: 'BHR4039CN' },
  { label: '米家空气净化器 4 Lite', value: 'BHR4945CN' },
  { label: '米家宠物空气净化器', value: 'BHR07UMCN' },
  { label: '米家空气净化器 5S', value: 'BHR7923CN' },
  { label: '米家石墨烯踢脚线电暖器 仿真火焰版', value: 'BHR6456CN' },
  { label: '米家石墨烯踢脚线电暖器 2', value: 'BHR7366CN' },
  { label: '米家电暖器 2 温控版', value: 'BHR086KCN' },
  { label: '米家石墨烯智能电暖器', value: 'BHR5281CN' },
  { label: '米家石墨烯踢脚线电暖器 2 加湿版', value: 'BHR9202CN' },
  { label: '米家智能浴霸P1', value: 'BHR07QNCN' },
  { label: '智米智能马桶一体机2S（感应版）-06M', value: 'TL555001CN' },
  { label: '智米智能马桶一体机2S（感应版）-06L', value: 'TL555101CN' },
  { label: '智米智能马桶一体机2C（旗舰版）-12M', value: 'TL559001CN' }
]

const resetSearch = () => {
  searchForm.brands = []
  searchForm.categories = []
  searchForm.skus = []
  searchForm.period = null
}

/* ======================== Trend Modal ======================== */
const trendModalVisible = ref(false)
const trendModalTitle = ref('')
const trendChartRef = ref(null)
let trendChartInstance = null
const openTrendModal = (title) => {
  trendModalTitle.value = title
  trendModalVisible.value = true
}
const isMomTitle = computed(() => trendModalTitle.value.includes('环比'))

const momRatio = [0.85, 1.12, 1.05, 0.92, 1.28, 0.96, 1.08, 1.18, 0.88]
const momMonths = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月']

const renderTrendChart = () => {
  if (!isMomTitle.value || !trendChartRef.value) return
  if (trendChartInstance) { trendChartInstance.dispose(); trendChartInstance = null }
  const t = totalUnitCostData.value
  let total = 0
  if (trendModalTitle.value.includes('材料')) total = t.totalMaterialCost
  else if (trendModalTitle.value.includes('工时')) total = t.totalLaborCost
  else total = t.totalCost

  const ratioSum = momRatio.reduce((a, b) => a + b, 0)
  const monthly = momRatio.map(r => Math.round((total * r) / ratioSum))
  const momPct = monthly.map((v, i) => {
    if (i === 0) return null
    const prev = monthly[i - 1]
    return prev > 0 ? Number((((v - prev) / prev) * 100).toFixed(1)) : null
  })

  trendChartInstance = echarts.init(trendChartRef.value)
  trendChartInstance.setOption({
    textStyle: chartTextStyle,
    tooltip: {
      trigger: 'axis',
      formatter: p => {
        let s = p[0].name + '<br/>'
        p.forEach(i => {
          if (i.value == null) return
          if (i.seriesName === '环比') s += `${i.marker}${i.seriesName}: ${i.value}%<br/>`
          else s += `${i.marker}${i.seriesName}: ¥${Number(i.value).toLocaleString()}<br/>`
        })
        return s
      }
    },
    legend: { data: [trendModalTitle.value.replace('环比', ''), '环比'], top: 4, textStyle: { fontSize: 11 } },
    grid: { top: 45, left: '3%', right: '3%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: momMonths, axisLabel: { fontSize: 11 } },
    yAxis: [
      { type: 'value', name: '金额(元)', axisLabel: { formatter: v => (v / 1000).toFixed(1) + 'k' } },
      { type: 'value', name: '环比(%)', axisLabel: { formatter: '{value}%' } }
    ],
    series: [
      {
        name: trendModalTitle.value.replace('环比', ''),
        type: 'bar',
        data: monthly,
        itemStyle: { color: '#5b8ff9', borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 36
      },
      {
        name: '环比',
        type: 'line',
        yAxisIndex: 1,
        data: momPct,
        smooth: true,
        connectNulls: false,
        itemStyle: { color: '#e86452' },
        lineStyle: { width: 2 },
        symbol: 'circle',
        symbolSize: 7,
        label: { show: true, formatter: p => p.value == null ? '' : p.value + '%', fontSize: 10, color: '#e86452' }
      }
    ]
  })
}

/* ======================== Category mapping helper ======================== */
const catMap = {
  '空净': ['空气净化器', '净化加湿器', '宠物空气净化器', '桌面空气净化器', '全效空气净化器', '5 Pro', '4 Lite', '5S', '4 Pro'],
  '电暖': ['电暖器', '油汀', '踢脚线'],
  '浴霸': ['浴霸'],
  '卫浴': ['马桶']
}
const productMatchesCat = (productName, cat) => {
  const keywords = catMap[cat] || []
  return keywords.some(k => productName.includes(k))
}
const getProductCategory = (productName) => {
  for (const cat of Object.keys(catMap)) {
    if (productMatchesCat(productName, cat)) return cat
  }
  return '其他'
}

/* ======================== Section 1: 返修费用统计数据 ======================== */
const unitCostData = ref([
  { batch: '3批', product: '米家空气净化器 5S', repairFactory: '进成', sku: 'BHR7923CN', zhimiCount: 12, zhimiMaterialCost: 360.50, zhimiLaborCost: 180.00, materialCostPerUnit: 30.04, laborCostPerUnit: 15.00, repairCostPerUnit: 45.04, bomCost: 520.00, repairCostRatioNum: 8.66, repairCostRatio: '8.7%', year: '2026年' },
  { batch: '1批', product: '米家宠物空气净化器', repairFactory: '广东东明', sku: 'BHR07UMCN', zhimiCount: 5, zhimiMaterialCost: 215.30, zhimiLaborCost: 95.00, materialCostPerUnit: 43.06, laborCostPerUnit: 19.00, repairCostPerUnit: 62.06, bomCost: 604.44, repairCostRatioNum: 10.27, repairCostRatio: '10.3%', year: '2026年' },
  { batch: '1批', product: '米家石墨烯踢脚线电暖器 仿真火焰版', repairFactory: '卓力', sku: 'BHR6456CN', zhimiCount: 8, zhimiMaterialCost: 480.00, zhimiLaborCost: 240.00, materialCostPerUnit: 60.00, laborCostPerUnit: 30.00, repairCostPerUnit: 90.00, bomCost: 616.68, repairCostRatioNum: 14.59, repairCostRatio: '14.6%', year: '2026年' },
  { batch: '2批', product: '米家石墨烯踢脚线电暖器 2', repairFactory: '卓力', sku: 'BHR7366CN', zhimiCount: 15, zhimiMaterialCost: 375.00, zhimiLaborCost: 225.00, materialCostPerUnit: 25.00, laborCostPerUnit: 15.00, repairCostPerUnit: 40.00, bomCost: 400.00, repairCostRatioNum: 10.00, repairCostRatio: '10.0%', year: '2026年' },
  { batch: '1批', product: '米家石墨烯踢脚线电暖器-火焰版', repairFactory: '卓力', sku: 'BHR6456CN', zhimiCount: 6, zhimiMaterialCost: 318.00, zhimiLaborCost: 162.00, materialCostPerUnit: 53.00, laborCostPerUnit: 27.00, repairCostPerUnit: 80.00, bomCost: 616.68, repairCostRatioNum: 12.97, repairCostRatio: '13.0%', year: '2025年' },
  { batch: '2批', product: '米家石墨烯油汀取暖器', repairFactory: '卓力', sku: 'BHR9275CN', zhimiCount: 10, zhimiMaterialCost: 520.00, zhimiLaborCost: 180.00, materialCostPerUnit: 52.00, laborCostPerUnit: 18.00, repairCostPerUnit: 70.00, bomCost: 289.35, repairCostRatioNum: 24.19, repairCostRatio: '24.2%', year: '2025年' },
  { batch: '1批', product: '米家净化加湿器 3 Max', repairFactory: '爱创', sku: 'BHR8416CN', zhimiCount: 7, zhimiMaterialCost: 630.00, zhimiLaborCost: 315.00, materialCostPerUnit: 90.00, laborCostPerUnit: 45.00, repairCostPerUnit: 135.00, bomCost: 923.49, repairCostRatioNum: 14.62, repairCostRatio: '14.6%', year: '2025年' },
  { batch: '3批', product: '米家空气净化器 5 Pro', repairFactory: '爱创', sku: 'BHR9936CN', zhimiCount: 9, zhimiMaterialCost: 405.00, zhimiLaborCost: 135.00, materialCostPerUnit: 45.00, laborCostPerUnit: 15.00, repairCostPerUnit: 60.00, bomCost: 730.56, repairCostRatioNum: 8.21, repairCostRatio: '8.2%', year: '2025年' },
  { batch: '5批', product: '米家空气净化器4 Pro', repairFactory: '爱创', sku: 'BHR5108CN', zhimiCount: 4, zhimiMaterialCost: 120.00, zhimiLaborCost: 60.00, materialCostPerUnit: 30.00, laborCostPerUnit: 15.00, repairCostPerUnit: 45.00, bomCost: 392.62, repairCostRatioNum: 11.46, repairCostRatio: '11.5%', year: '2025年' },
  { batch: '2批', product: '米家全效空气净化器', repairFactory: '爱创', sku: 'BHR6761CN', zhimiCount: 3, zhimiMaterialCost: 165.00, zhimiLaborCost: 75.00, materialCostPerUnit: 55.00, laborCostPerUnit: 25.00, repairCostPerUnit: 80.00, bomCost: 988.38, repairCostRatioNum: 8.09, repairCostRatio: '8.1%', year: '2025年' },
  { batch: '4批', product: '米家桌面空气净化器', repairFactory: '爱创', sku: 'BHR4039CN', zhimiCount: 6, zhimiMaterialCost: 90.00, zhimiLaborCost: 72.00, materialCostPerUnit: 15.00, laborCostPerUnit: 12.00, repairCostPerUnit: 27.00, bomCost: 215.53, repairCostRatioNum: 12.53, repairCostRatio: '12.5%', year: '2025年' }
])

const filteredUnitCostData = computed(() => {
  let data = [...unitCostData.value]
  if (searchForm.skus.length) data = data.filter(i => searchForm.skus.includes(i.sku))
  if (searchForm.categories.length) {
    data = data.filter(i => searchForm.categories.some(cat => productMatchesCat(i.product, cat)))
  }
  return data
})

const unitCostPage = ref(1)
const unitCostPageSize = 10
const paginatedUnitCostData = computed(() => {
  const start = (unitCostPage.value - 1) * unitCostPageSize
  return filteredUnitCostData.value.slice(start, start + unitCostPageSize)
})

const totalUnitCostData = computed(() => {
  const data = filteredUnitCostData.value
  const totalMaterialCost = data.reduce((s, i) => s + i.zhimiMaterialCost, 0)
  const totalLaborCost = data.reduce((s, i) => s + i.zhimiLaborCost, 0)
  const totalCount = data.reduce((s, i) => s + i.zhimiCount, 0)
  const avgRepairCostPerUnit = totalCount > 0 ? (totalMaterialCost + totalLaborCost) / totalCount : 0
  const avgMaterialPerUnit = totalCount > 0 ? totalMaterialCost / totalCount : 0
  const avgLaborPerUnit = totalCount > 0 ? totalLaborCost / totalCount : 0
  const avgBomRatio = data.length > 0 ? (data.reduce((s, i) => s + i.repairCostRatioNum, 0) / data.length).toFixed(1) : '0.0'
  return { totalMaterialCost, totalLaborCost, totalCost: totalMaterialCost + totalLaborCost, avgRepairCostPerUnit, avgMaterialPerUnit, avgLaborPerUnit, avgBomRatio }
})

const unitCostCategoryBreakdown = (type) => {
  const data = filteredUnitCostData.value
  const grouped = {}
  data.forEach(row => {
    const cat = getProductCategory(row.product)
    if (!grouped[cat]) grouped[cat] = { materialCost: 0, laborCost: 0, totalCost: 0, bomRatioSum: 0, count: 0 }
    grouped[cat].materialCost += row.zhimiMaterialCost
    grouped[cat].laborCost += row.zhimiLaborCost
    grouped[cat].totalCost += row.zhimiMaterialCost + row.zhimiLaborCost
    grouped[cat].bomRatioSum += row.repairCostRatioNum
    grouped[cat].count += 1
  })
  return Object.entries(grouped).map(([cat, g]) => ({
    cat,
    val: type === 'totalCost' ? g.totalCost : type === 'materialCost' ? g.materialCost : type === 'laborCost' ? g.laborCost : type === 'bomRatio' ? (g.count > 0 ? (g.bomRatioSum / g.count).toFixed(1) : '0.0') : 0
  }))
}

/* ======================== Section 2: 返修费用汇总数据 ======================== */
const fmtNum = (v) => v ? Number(v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : ''

const expenseRawData = [
  { year: 2024, month: '24-01', kongJing: 1280.50, dianNuan: null, yuBa: null, weiYu: 85.20, total: 1365.70 },
  { year: 2024, month: '24-02', kongJing: 560.30, dianNuan: null, yuBa: null, weiYu: 120.00, total: 680.30 },
  { year: 2024, month: '24-03', kongJing: 420.00, dianNuan: null, yuBa: null, weiYu: 210.50, total: 630.50 },
  { year: 2024, month: '24-04', kongJing: 680.00, dianNuan: 350.00, yuBa: null, weiYu: 95.00, total: 1125.00 },
  { year: 2024, month: '24-05', kongJing: 1150.00, dianNuan: 580.00, yuBa: null, weiYu: 160.00, total: 1890.00 },
  { year: 2024, month: '24-06', kongJing: 390.00, dianNuan: 420.00, yuBa: null, weiYu: 45.00, total: 855.00 },
  { year: 2024, month: '24-07', kongJing: 870.00, dianNuan: 310.00, yuBa: null, weiYu: 180.00, total: 1360.00 },
  { year: 2024, month: '24-08', kongJing: 510.00, dianNuan: 260.00, yuBa: null, weiYu: 75.00, total: 845.00 },
  { year: 2024, month: '24-09', kongJing: 960.00, dianNuan: 190.00, yuBa: null, weiYu: 220.00, total: 1370.00 },
  { year: 2024, month: '24-10', kongJing: 730.00, dianNuan: null, yuBa: null, weiYu: null, total: 730.00 },
  { year: 2024, month: '24-11', kongJing: 340.00, dianNuan: 65.00, yuBa: null, weiYu: 50.00, total: 455.00 },
  { year: 2024, month: '24-12', kongJing: 1380.00, dianNuan: 1520.00, yuBa: null, weiYu: null, total: 2900.00 },
  { year: 2024, month: '2024合计', kongJing: 9270.80, dianNuan: 3695.00, yuBa: 0, weiYu: 1240.70, total: 14206.50, isSummary: true },
  { year: 2025, month: '25-01', kongJing: null, dianNuan: null, yuBa: 320.00, weiYu: null, total: 320.00 },
  { year: 2025, month: '25-02', kongJing: 580.00, dianNuan: 290.00, yuBa: null, weiYu: null, total: 870.00 },
  { year: 2025, month: '25-03', kongJing: 650.00, dianNuan: 410.00, yuBa: null, weiYu: 180.00, total: 1240.00 },
  { year: 2025, month: '25-04', kongJing: 490.00, dianNuan: 860.00, yuBa: null, weiYu: null, total: 1350.00 },
  { year: 2025, month: '25-05', kongJing: 1020.00, dianNuan: 1350.00, yuBa: null, weiYu: 120.00, total: 2490.00 },
  { year: 2025, month: '25-06', kongJing: 780.00, dianNuan: 620.00, yuBa: null, weiYu: 95.00, total: 1495.00 },
  { year: 2025, month: '25-07', kongJing: 450.00, dianNuan: 710.00, yuBa: 280.00, weiYu: null, total: 1440.00 },
  { year: 2025, month: '25-08', kongJing: 890.00, dianNuan: 530.00, yuBa: null, weiYu: 150.00, total: 1570.00 },
  { year: 2025, month: '25-09', kongJing: 1100.00, dianNuan: null, yuBa: null, weiYu: 85.00, total: 1185.00 },
  { year: 2025, month: '25-10', kongJing: 260.00, dianNuan: null, yuBa: 150.00, weiYu: 70.00, total: 480.00 },
  { year: 2025, month: '25-11', kongJing: 620.00, dianNuan: null, yuBa: null, weiYu: 110.00, total: 730.00 },
  { year: 2025, month: '25-12', kongJing: 950.00, dianNuan: 180.00, yuBa: null, weiYu: null, total: 1130.00 },
  { year: 2025, month: '2025合计', kongJing: 7790.00, dianNuan: 4950.00, yuBa: 750.00, weiYu: 810.00, total: 14300.00, isSummary: true },
  { year: 2026, month: '26-01', kongJing: 520.00, dianNuan: 680.00, yuBa: 310.00, weiYu: 60.00, total: 1570.00 },
  { year: 2026, month: '26-02', kongJing: 430.00, dianNuan: 920.00, yuBa: null, weiYu: 75.00, total: 1425.00 },
  { year: 2026, month: '26-03', kongJing: 610.00, dianNuan: 180.00, yuBa: null, weiYu: null, total: 790.00 },
  { year: 2026, month: '26-04', kongJing: 880.00, dianNuan: 95.00, yuBa: null, weiYu: 110.00, total: 1085.00 },
  { year: 2026, month: '26-05', kongJing: 550.00, dianNuan: 1280.00, yuBa: 240.00, weiYu: 80.00, total: 2150.00 },
  { year: 2026, month: '26-06', kongJing: 960.00, dianNuan: 65.00, yuBa: null, weiYu: 70.00, total: 1095.00 },
  { year: 2026, month: '26-07', kongJing: 380.00, dianNuan: 85.00, yuBa: null, weiYu: 45.00, total: 510.00 },
  { year: 2026, month: '26-08', kongJing: 290.00, dianNuan: 50.00, yuBa: null, weiYu: 65.00, total: 405.00 },
  { year: 2026, month: '26-09', kongJing: 720.00, dianNuan: 1450.00, yuBa: null, weiYu: null, total: 2170.00 }
]

const filteredExpenseSummary = computed(() => {
  let data = [...expenseRawData]
  if (searchForm.period) {
    const p = searchForm.period
    let sy, sm, ey, em
    if (/^\d{4}$/.test(p)) {
      sy = ey = parseInt(p); sm = 1; em = 12
    } else if (/^\d{4}-H[12]$/.test(p)) {
      sy = ey = parseInt(p.slice(0, 4))
      const h = parseInt(p.slice(6, 7))
      sm = h === 1 ? 1 : 7; em = h === 1 ? 6 : 12
    } else if (/^\d{4}-Q[1-4]$/.test(p)) {
      sy = ey = parseInt(p.slice(0, 4))
      const q = parseInt(p.slice(6, 7))
      sm = (q - 1) * 3 + 1; em = sm + 2
    } else {
      const [y, mo] = p.split('-')
      sy = ey = parseInt(y); sm = em = parseInt(mo)
    }
    data = data.filter(r => {
      if (r.isSummary) return false
      const parts = r.month.split('-')
      if (parts.length !== 2) return false
      const ry = 2000 + parseInt(parts[0])
      const rm = parseInt(parts[1])
      const rv = ry * 100 + rm
      return rv >= sy * 100 + sm && rv <= ey * 100 + em
    })
  }
  return data
})

const expenseSummaryMethod = ({ columns }) => {
  return columns.map(() => '')
}

const expenseTotals = computed(() => {
  return {}
})

/* --- 年月份横向分布表（费用类型为行，年/月为列） --- */
const currentYear = new Date().getFullYear()
const expandedYears = ref([currentYear])

const expenseYears = computed(() => {
  return [...new Set(filteredExpenseSummary.value.map(r => r.year))].sort()
})

const toggleExpenseYear = (year) => {
  const arr = [...expandedYears.value]
  const idx = arr.indexOf(year)
  if (idx >= 0) arr.splice(idx, 1)
  else arr.push(year)
  expandedYears.value = arr
}

const expenseColumns = computed(() => {
  return expenseYears.value.map(y => {
    const expanded = expandedYears.value.includes(y)
    const months = filteredExpenseSummary.value.filter(r => r.year === y && !r.isSummary)
    const children = expanded
      ? months.map(m => ({
          key: `y${y}_m${String(parseInt(m.month.split('-')[1])).padStart(2, '0')}`,
          label: parseInt(m.month.split('-')[1]) + '月'
        }))
      : [{ key: `y${y}_total`, label: '年度合计' }]
    return { label: y + '年', year: y, expanded, children }
  })
})

const expensePivotRows = computed(() => {
  const items = [
    { label: '空净', field: 'kongJing' },
    { label: '电暖', field: 'dianNuan' },
    { label: '浴霸', field: 'yuBa' },
    { label: '卫浴', field: 'weiYu' },
    { label: '合计', field: 'total', isTotal: true }
  ]
  const rows = items.map(it => ({ label: it.label, isTotal: !!it.isTotal }))
  expenseYears.value.forEach(y => {
    const months = filteredExpenseSummary.value.filter(r => r.year === y && !r.isSummary)
    const expanded = expandedYears.value.includes(y)
    items.forEach((it, idx) => {
      if (expanded) {
        months.forEach(m => {
          const mk = `y${y}_m${String(parseInt(m.month.split('-')[1])).padStart(2, '0')}`
          rows[idx][mk] = m[it.field]
        })
      } else {
        rows[idx][`y${y}_total`] = months.reduce((s, m) => s + (m[it.field] || 0), 0)
      }
    })
  })
  return rows
})

const expenseRowClass = ({ row }) => {
  return row.isTotal ? 'expense-total-row' : ''
}

/* --- 返修费比统计（月份为行，品类/年份/费用·费比为列） --- */
const ratioCategories = ['空净', '浴霸', '卫浴']
const ratioYears = [2025, 2026]
const ratioFieldMap = { '空净': 'kongJing', '浴霸': 'yuBa', '卫浴': 'weiYu' }

const ratioTableRows = computed(() => {
  const data = filteredExpenseSummary.value.filter(r => !r.isSummary)
  const rows = []
  for (let m = 1; m <= 12; m++) {
    const row = { monthLabel: m + '月' }
    ratioCategories.forEach(cat => {
      const field = ratioFieldMap[cat]
      ratioYears.forEach(y => {
        const rec = data.find(r => r.year === y && parseInt(r.month.split('-')[1]) === m)
        const fee = rec ? (rec[field] || 0) : 0
        const total = rec ? (rec.total || 0) : 0
        row[`c_${cat}_${y}_fee`] = fee || null
        row[`c_${cat}_${y}_ratio`] = total > 0 ? (fee / total) * 100 : 0
      })
    })
    rows.push(row)
  }
  return rows
})

/* ======================== Section 3: 预算对比数据 ======================== */
const budgetBreakdown = ref([
  { category: '空净', sku: 'BHR9936CN (5 Pro)', budget: 3000, actual: 405.00, diff: 0, rate: 0 },
  { category: '空净', sku: 'BHR8416CN (3 Max)', budget: 5000, actual: 630.00, diff: 0, rate: 0 },
  { category: '空净', sku: 'BHR4945CN (4 Lite)', budget: 2000, actual: 320.00, diff: 0, rate: 0 },
  { category: '空净', sku: 'BHR4039CN (桌面)', budget: 800, actual: 90.00, diff: 0, rate: 0 },
  { category: '电暖', sku: 'BHR6456CN (踢脚线火焰)', budget: 4000, actual: 480.00, diff: 0, rate: 0 },
  { category: '电暖', sku: 'BHR9275CN (油汀)', budget: 3500, actual: 520.00, diff: 0, rate: 0 },
  { category: '电暖', sku: 'BHR7366CN (踢脚线2)', budget: 5000, actual: 375.00, diff: 0, rate: 0 },
  { category: '浴霸', sku: 'BHR07QNCN (P1)', budget: 2500, actual: 310.00, diff: 0, rate: 0 },
  { category: '卫浴', sku: 'TL555/559系列', budget: 1500, actual: 195.00, diff: 0, rate: 0 }
])

budgetBreakdown.value.forEach(item => {
  item.diff = item.budget - item.actual
  item.rate = item.budget > 0 ? item.actual / item.budget : 0
})

const filteredBudgetBreakdown = computed(() => {
  let data = [...budgetBreakdown.value]
  if (searchForm.categories.length) data = data.filter(i => searchForm.categories.includes(i.category))
  if (searchForm.skus.length) data = data.filter(i => searchForm.skus.some(s => i.sku.includes(s)))
  return data
})

const budgetData = computed(() => {
  const data = filteredBudgetBreakdown.value
  const totalBudget = data.reduce((s, i) => s + i.budget, 0)
  const totalActual = data.reduce((s, i) => s + i.actual, 0)
  const utilizationRate = totalBudget > 0 ? totalActual / totalBudget : 0
  const remaining = totalBudget - totalActual
  return { totalBudget, totalActual, utilizationRate, remaining }
})

const budgetCatBreakdown = (field) => {
  const grouped = {}
  filteredBudgetBreakdown.value.forEach(i => {
    if (!grouped[i.category]) grouped[i.category] = { budget: 0, actual: 0 }
    grouped[i.category].budget += i.budget
    grouped[i.category].actual += i.actual
  })
  return Object.entries(grouped).map(([cat, g]) => ({
    cat,
    val: field === 'rate' ? (g.budget > 0 ? ((g.actual / g.budget) * 100).toFixed(1) : '0.0') : field === 'budget' ? g.budget : g.actual
  }))
}

/* ======================== Section 4: 求偿数据 ======================== */
const claimData = ref([
  { responsibility: '宝利金', productDesc: '米家智能浴霸P1', quantity: 2, totalAmount: 320.50, materialCost: 145.00, laborCost: 60.50, shippingCost: 115.00, isConfirmed: '是', receivedAmount: 320.50, disputeAmount: 0, reportBatch: '1批', repairFactory: '东信', productSku: 'BHR07QNCN' },
  { responsibility: '东信', productDesc: '米家智能浴霸P1', quantity: 1, totalAmount: 185.00, materialCost: 72.00, laborCost: 38.00, shippingCost: 75.00, isConfirmed: '是', receivedAmount: 185.00, disputeAmount: 0, reportBatch: '1批', repairFactory: '东信', productSku: 'BHR07QNCN' },
  { responsibility: '佳韵', productDesc: '米家智能浴霸P1', quantity: 5, totalAmount: 890.00, materialCost: 340.00, laborCost: 175.00, shippingCost: 375.00, isConfirmed: '是', receivedAmount: 450.00, disputeAmount: 120.00, reportBatch: '1批', repairFactory: '东信', productSku: 'BHR07QNCN' },
  { responsibility: '东明', productDesc: '米家智能浴霸P1', quantity: 18, totalAmount: 2650.00, materialCost: 680.00, laborCost: 520.00, shippingCost: 1450.00, isConfirmed: '是', receivedAmount: 1200.00, disputeAmount: 350.00, reportBatch: '1批', repairFactory: '东信', productSku: 'BHR07QNCN' },
  { responsibility: '宝利金', productDesc: '米家空气净化器 5 Pro', quantity: 3, totalAmount: 540.00, materialCost: 285.00, laborCost: 105.00, shippingCost: 150.00, isConfirmed: '是', receivedAmount: 540.00, disputeAmount: 0, reportBatch: '3批', repairFactory: '爱创', productSku: 'BHR9936CN' },
  { responsibility: '精密', productDesc: '米家空气净化器 5 Pro', quantity: 1, totalAmount: 195.00, materialCost: 110.00, laborCost: 35.00, shippingCost: 50.00, isConfirmed: '是', receivedAmount: 0, disputeAmount: 195.00, reportBatch: '3批', repairFactory: '爱创', productSku: 'BHR9936CN' },
  { responsibility: '京鸿志', productDesc: '米家空气净化器 5 Pro', quantity: 4, totalAmount: 720.00, materialCost: 380.00, laborCost: 140.00, shippingCost: 200.00, isConfirmed: '是', receivedAmount: 0, disputeAmount: 720.00, reportBatch: '3批', repairFactory: '爱创', productSku: 'BHR9936CN' },
  { responsibility: '派斯', productDesc: '米家空气净化器 5 Pro', quantity: 2, totalAmount: 360.00, materialCost: 190.00, laborCost: 70.00, shippingCost: 100.00, isConfirmed: '是', receivedAmount: 360.00, disputeAmount: 0, reportBatch: '3批', repairFactory: '爱创', productSku: 'BHR9936CN' },
  { responsibility: '东明', productDesc: '米家空气净化器 5 Pro', quantity: 15, totalAmount: 2180.00, materialCost: 850.00, laborCost: 480.00, shippingCost: 850.00, isConfirmed: '是', receivedAmount: 980.00, disputeAmount: 400.00, reportBatch: '3批', repairFactory: '爱创', productSku: 'BHR9936CN' },
  { responsibility: '邦德瑞', productDesc: '米家桌面空气净化器', quantity: 1, totalAmount: 135.00, materialCost: 47.00, laborCost: 30.00, shippingCost: 58.00, isConfirmed: '是', receivedAmount: 0, disputeAmount: 135.00, reportBatch: '4批', repairFactory: '爱创', productSku: 'BHR4039CN' },
  { responsibility: '东明', productDesc: '米家桌面空气净化器', quantity: 6, totalAmount: 480.00, materialCost: 90.00, laborCost: 72.00, shippingCost: 318.00, isConfirmed: '是', receivedAmount: 280.00, disputeAmount: 0, reportBatch: '4批', repairFactory: '爱创', productSku: 'BHR4039CN' },
  { responsibility: '东明', productDesc: '智米智能马桶一体机2S（感应版）-06M', quantity: 1, totalAmount: 265.00, materialCost: 155.00, laborCost: 45.00, shippingCost: 65.00, isConfirmed: '是', receivedAmount: 0, disputeAmount: 265.00, reportBatch: '2批', repairFactory: '科牧', productSku: 'TL555001CN' },
  { responsibility: '东明', productDesc: '智米智能马桶一体机2S（感应版）-06L', quantity: 1, totalAmount: 230.00, materialCost: 128.00, laborCost: 37.00, shippingCost: 65.00, isConfirmed: '是', receivedAmount: 130.00, disputeAmount: 0, reportBatch: '2批', repairFactory: '科牧', productSku: 'TL555101CN' },
  { responsibility: '东明', productDesc: '智米智能马桶一体机2C（旗舰版）-12M', quantity: 2, totalAmount: 310.00, materialCost: 125.00, laborCost: 55.00, shippingCost: 130.00, isConfirmed: '是', receivedAmount: 0, disputeAmount: 310.00, reportBatch: '2批', repairFactory: '科牧', productSku: 'TL559001CN' }
])

const filteredClaimData = computed(() => {
  let data = [...claimData.value]
  if (searchForm.skus.length) data = data.filter(i => searchForm.skus.includes(i.productSku))
  if (searchForm.categories.length) {
    data = data.filter(i => searchForm.categories.some(cat => productMatchesCat(i.productDesc, cat)))
  }
  return data
})

const claimPage = ref(1)
const claimDetailPage = ref(1)
const claimPageSize = 10
const paginatedClaimData = computed(() => {
  const start = (claimPage.value - 1) * claimPageSize
  return filteredClaimData.value.slice(start, start + claimPageSize)
})
const paginatedClaimDetailData = computed(() => {
  const start = (claimDetailPage.value - 1) * claimPageSize
  return filteredClaimData.value.slice(start, start + claimPageSize)
})

const claimSummary = computed(() => {
  const data = filteredClaimData.value
  const totalAmount = data.reduce((s, i) => s + i.totalAmount, 0)
  const receivedAmount = data.reduce((s, i) => s + (i.receivedAmount || 0), 0)
  const disputeAmount = data.filter(i => i.isConfirmed !== '无求偿').reduce((s, i) => s + (i.disputeAmount || 0), 0)
  const pendingAmount = totalAmount - receivedAmount - disputeAmount
  const totalMaterialCost = data.reduce((s, i) => s + i.materialCost, 0)
  const totalLaborCost = data.reduce((s, i) => s + i.laborCost, 0)
  const totalShippingCost = data.reduce((s, i) => s + i.shippingCost, 0)
  const receivedRatio = totalAmount > 0 ? ((receivedAmount / totalAmount) * 100).toFixed(1) : '0.0'
  const pendingRatio = totalAmount > 0 ? ((pendingAmount / totalAmount) * 100).toFixed(1) : '0.0'
  const disputeRatio = totalAmount > 0 ? ((disputeAmount / totalAmount) * 100).toFixed(1) : '0.0'
  return { totalAmount, receivedAmount, pendingAmount, disputeAmount, totalMaterialCost, totalLaborCost, totalShippingCost, receivedRatio, pendingRatio, disputeRatio }
})

/* ======================== Utils ======================== */
const formatCurrency = (val) => {
  if (val == null || isNaN(val)) return '-'
  return '\u00a5' + Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

const getRatioTagType = (ratio) => {
  if (ratio > 40) return 'danger'
  if (ratio > 20) return 'warning'
  return 'success'
}

const getProgressColor = (rate) => {
  if (rate > 0.9) return '#f56c6c'
  if (rate > 0.7) return '#e6a23c'
  return '#67c23a'
}

/* ======================== Export ======================== */
const exportToExcel = (data, headers, filename) => {
  const ws = XLSX.utils.json_to_sheet(data, { header: headers })
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`)
}

const exportUnitCost = () => {
  const data = filteredUnitCostData.value.map(r => ({
    '\u6279\u6b21': r.batch, '\u4ea7\u54c1': r.product, '\u7ef4\u4fee\u5de5\u5382': r.repairFactory, 'SKU': r.sku,
    '\u667a\u7c73\u627f\u62c5\u53f0\u6570': r.zhimiCount, '\u6750\u6599\u8d39-\u667a\u7c73\u627f\u62c5': r.zhimiMaterialCost,
    '\u5de5\u65f6\u8d39-\u667a\u7c73\u627f\u62c5': r.zhimiLaborCost, '\u5355\u53f0\u7ef4\u4fee\u6210\u672c': r.repairCostPerUnit,
    '\u672a\u7a0eBOM\u6210\u672c': r.bomCost, '\u7ef4\u4fee\u6210\u672c\u5360BOM': r.repairCostRatio, '\u5e74\u4efd': r.year
  }))
  if (data.length === 0) { ElMessage.warning('\u65e0\u6570\u636e\u53ef\u5bfc\u51fa'); return }
  exportToExcel(data, Object.keys(data[0]), '\u5355\u53f0\u8fd4\u4fee\u8d39\u7528\u660e\u7ec6')
  ElMessage.success('\u5bfc\u51fa\u6210\u529f')
}

const exportExpenseSummary = () => {
  const data = filteredExpenseSummary.value.map(r => ({
    '年份': r.year, '月份': r.month, '空净': r.kongJing || '',
    '电暖': r.dianNuan || '', '浴霸': r.yuBa || '',
    '卫浴': r.weiYu || '', '合计': r.total
  }))
  exportToExcel(data, Object.keys(data[0]), '返修费用汇总')
  ElMessage.success('导出成功')
}

const exportClaimSummary = () => {
  const data = filteredClaimData.value.map(r => ({
    '\u8d23\u4efb\u5f52\u5c5e': r.responsibility, '\u4ea7\u54c1\u63cf\u8ff0': r.productDesc, '\u53f0\u6570': r.quantity,
    '\u5408\u8ba1\u91d1\u989d': r.totalAmount, '\u6750\u6599\u8d39': r.materialCost, '\u5de5\u65f6\u8d39': r.laborCost,
    '\u8fd0\u8d39': r.shippingCost, '\u662f\u5426\u786e\u8ba4': r.isConfirmed, '\u5df2\u56de\u6b3e\u91d1\u989d': r.receivedAmount,
    '\u4e89\u8bae\u91d1\u989d': r.disputeAmount, '\u62a5\u8868\u6279\u6b21': r.reportBatch, '\u7ef4\u4fee\u5de5\u5382': r.repairFactory,
    '\u4ea7\u54c1SKU': r.productSku
  }))
  if (data.length === 0) { ElMessage.warning('\u65e0\u6570\u636e\u53ef\u5bfc\u51fa'); return }
  exportToExcel(data, Object.keys(data[0]), '\u6c42\u507f\u6570\u636e\u660e\u7ec6')
  ElMessage.success('\u5bfc\u51fa\u6210\u529f')
}

/* ======================== ECharts ======================== */
const budgetTrendChartRef = ref(null)
let charts = []

const chartTextStyle = { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }

const initCharts = () => {
  charts.forEach(c => c.dispose())
  charts = []

  // Budget trend chart (monthly budget vs actual with cumulative lines)
  if (budgetTrendChartRef.value) {
    const chart = echarts.init(budgetTrendChartRef.value)
    const totalBudget = budgetData.value.totalBudget
    const monthlyBudget = totalBudget / 12
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    const currentMonth = new Date().getMonth() // 0-based (0=Jan)
    const monthlyActual = [monthlyBudget * 0.52, monthlyBudget * 0.61, monthlyBudget * 0.78, monthlyBudget * 0.45, monthlyBudget * 0.38, monthlyBudget * 0.22, monthlyBudget * 0.65, monthlyBudget * 0.48, monthlyBudget * 0.72, monthlyBudget * 0.55, monthlyBudget * 0.40, monthlyBudget * 0.30]
    const cumulativeBudget = months.map((_, i) => Math.round(monthlyBudget * (i + 1)))
    const cumulativeActual = []
    const monthlyActualDisplay = monthlyActual.map((v, i) => i <= currentMonth ? Math.round(v) : 0)
    monthlyActualDisplay.reduce((acc, v) => { const s = acc + v; cumulativeActual.push(s > 0 ? s : null); return acc + v }, 0)
    // Trim cumulative actual: only show up to current month, rest null
    for (let i = currentMonth + 1; i < 12; i++) cumulativeActual[i] = null
    chart.setOption({
      textStyle: chartTextStyle,
      tooltip: { trigger: 'axis', formatter: p => {
        let s = p[0].name + '<br/>'
        p.forEach(i => { if (i.value != null) s += `${i.marker}${i.seriesName}: ¥${Number(i.value).toLocaleString()}<br/>` })
        return s
      }},
      legend: { data: ['月度预算', '月度实际', '预算累计', '实际累计'], top: 4, textStyle: { fontSize: 11 } },
      grid: { top: 45, left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: months, axisLabel: { fontSize: 11 } },
      yAxis: { type: 'value', name: '元', axisLabel: { formatter: v => (v / 10000).toFixed(0) + '万' } },
      series: [
        { name: '月度预算', type: 'bar', data: Array(12).fill(Math.round(monthlyBudget)), itemStyle: { color: '#5b8ff9', opacity: 0.4 }, barGap: '0%' },
        { name: '月度实际', type: 'bar', data: monthlyActualDisplay, itemStyle: { color: '#f6bd16' } },
        { name: '预算累计', type: 'line', data: cumulativeBudget, smooth: true, itemStyle: { color: '#5b8ff9' }, lineStyle: { type: 'dashed', width: 2 }, symbol: 'circle', symbolSize: 6 },
        { name: '实际累计', type: 'line', data: cumulativeActual, smooth: true, itemStyle: { color: '#e86452' }, lineStyle: { width: 2 }, symbol: 'circle', symbolSize: 6, areaStyle: { opacity: 0.05 }, connectNulls: false }
      ]
    })
    charts.push(chart)
  }
}

const handleResize = () => { charts.forEach(c => c.resize()) }

watch(
  [filteredUnitCostData, filteredExpenseSummary, filteredClaimData, filteredBudgetBreakdown],
  () => { nextTick(() => initCharts()) },
  { deep: true }
)

onMounted(() => {
  nextTick(() => {
    initCharts()
    window.addEventListener('resize', handleResize)
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  charts.forEach(c => c.dispose())
})
</script>

<style scoped>
/* ======================== Page ======================== */
.dashboard-page {
  min-height: 100vh;
  background: #f0f2f5;
  padding: 0 24px 32px;
}

/* ======================== Header ======================== */
.dashboard-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 0 14px;
}

.header-logo {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.header-title {
  font-size: 20px;
  font-weight: 700;
  color: #1d2129;
  letter-spacing: 0.5px;
}

/* ======================== Filter Bar ======================== */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 8px;
  padding: 12px 20px;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  flex-wrap: wrap;
}

.reset-btn {
  font-size: 13px;
  color: #5b8ff9;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.reset-btn:hover {
  color: #3a6fda;
}

/* ======================== Section label ======================== */
.section-block {
  margin-bottom: 20px;
}

.section-label {
  font-size: 16px;
  font-weight: 700;
  color: #1d2129;
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 4px solid #5b8ff9;
}

/* ======================== KPI Row ======================== */
.kpi-row {
  display: flex;
  gap: 14px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.kpi-card {
  flex: 1;
  min-width: 220px;
  background: #fff;
  border-radius: 8px;
  padding: 16px 18px 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
}

.kpi-name {
  font-size: 14px;
  font-weight: 600;
  color: #666;
}

.kpi-body {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  min-height: 52px;
}

.kpi-main-value {
  font-size: 26px;
  font-weight: 700;
  color: #222;
  white-space: nowrap;
  flex-shrink: 0;
}

.kpi-divider {
  width: 1px;
  align-self: stretch;
  background: #e8e8e8;
  flex-shrink: 0;
}

.kpi-breakdown {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-top: 4px;
  overflow: hidden;
  min-width: 0;
}

.kpi-breakdown-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 12px;
  line-height: 18px;
}

.kpi-cat-name {
  color: #999;
  white-space: nowrap;
}

.kpi-cat-value {
  color: #333;
  font-weight: 500;
  white-space: nowrap;
}

.kpi-trend-btn {
  align-self: flex-start;
  font-size: 12px;
  color: #5b8ff9;
  cursor: pointer;
  user-select: none;
  border: 1px solid #d9e4ff;
  border-radius: 4px;
  padding: 1px 8px;
  background: #f0f5ff;
}

.kpi-trend-btn:hover {
  background: #dbe6ff;
}

/* ======================== Chart Row ======================== */
.chart-row {
  display: flex;
  gap: 14px;
  margin-bottom: 14px;
}

.chart-card {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  padding: 0;
  overflow: hidden;
}

.chart-title-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px 8px;
}

.accent-bar {
  display: inline-block;
  width: 4px;
  height: 18px;
  border-radius: 2px;
  flex-shrink: 0;
}

.accent-blue {
  background: linear-gradient(180deg, #5b8ff9, #3a6fda);
}

.accent-green {
  background: linear-gradient(180deg, #5ad8a6, #3dbd8a);
}

.accent-orange {
  background: linear-gradient(180deg, #f6bd16, #e8a810);
}

.accent-purple {
  background: linear-gradient(180deg, #9270ca, #7252ab);
}

.chart-card-title {
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
}

.chart-canvas {
  width: 100%;
  height: 320px;
  padding: 0 8px 8px;
  box-sizing: border-box;
}

/* ======================== Table Card ======================== */
.table-card {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  margin-bottom: 14px;
}

.table-title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px 8px;
}

.table-title {
  font-size: 14px;
  font-weight: 600;
  color: #1d2129;
}

.pagination-row {
  display: flex;
  justify-content: flex-end;
  padding: 8px 16px 12px;
}

/* ======================== Global table styling ======================== */
.table-card :deep(.el-table) {
  font-size: 12px;
}

.table-card :deep(.el-table th.el-table__cell) {
  background: #fafafa;
  font-weight: 600;
  color: #333;
}

.year-col-header {
  cursor: pointer;
  user-select: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #1d2129;
}

.year-col-header:hover {
  color: #5b8ff9;
}

.year-toggle-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  line-height: 1;
  font-size: 12px;
  border-radius: 3px;
  background: #eef2ff;
  color: #5b8ff9;
}

.expense-total-row {
  background: #fdf6ec;
  font-weight: 600;
}

/* ======================== Responsive ======================== */
@media (max-width: 1200px) {
  .chart-row {
    flex-direction: column;
  }

  .kpi-row {
    flex-wrap: wrap;
  }

  .kpi-card {
    min-width: 45%;
  }
}
</style>
