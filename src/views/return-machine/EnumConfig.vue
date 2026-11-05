<template>
  <div class="page-container enum-config-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>{{ pageTitle }}</span>
        </div>
      </template>
      <div class="table-actions">
        <el-upload
          :show-file-list="false"
          :auto-upload="false"
          accept=".xlsx,.xls"
          @change="handleUploadChange"
        >
          <el-button size="small">导入Excel</el-button>
        </el-upload>
        <el-button size="small" @click="exportExcel">导出Excel</el-button>
      </div>
      <el-table :data="items" border style="width: 100%" size="small">
        <el-table-column prop="name" label="枚举值" min-width="200" />
        <el-table-column label="操作" width="160">
          <template #default="scope">
            <el-button size="small" type="primary" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="removeItem(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogMode === 'add' ? '新增枚举值' : '编辑枚举值'" width="420px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="form.name" placeholder="请输入枚举值" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveForm">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'

const route = useRoute()
const pageTitle = computed(() => route.meta?.title || '配置')
const enumKey = computed(() => route.meta?.enumKey || 'config')

const items = ref([])
const dialogVisible = ref(false)
const dialogMode = ref('add')
const form = ref({ id: '', name: '' })

const storageKey = computed(() => `rm_enum_${enumKey.value}`)

const loadData = () => {
  const raw = localStorage.getItem(storageKey.value)
  if (raw) {
    try {
      const arr = JSON.parse(raw)
      items.value = Array.isArray(arr) ? arr : []
    } catch {
      items.value = []
    }
  } else {
    items.value = []
  }
}

const persist = () => {
  localStorage.setItem(storageKey.value, JSON.stringify(items.value))
}

const openAddDialog = () => {
  dialogMode.value = 'add'
  form.value = { id: '', name: '' }
  dialogVisible.value = true
}

const openEditDialog = (row) => {
  dialogMode.value = 'edit'
  form.value = { id: row.id, name: row.name }
  dialogVisible.value = true
}

const saveForm = () => {
  const name = (form.value.name || '').trim()
  if (!name) {
    ElMessage.error('名称不能为空')
    return
  }
  const exists = items.value.some(i => i.name === name && i.id !== form.value.id)
  if (exists) {
    ElMessage.error('名称已存在')
    return
  }
  if (dialogMode.value === 'add') {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    items.value.push({ id, name })
  } else {
    const idx = items.value.findIndex(i => i.id === form.value.id)
    if (idx !== -1) {
      items.value[idx].name = name
    }
  }
  persist()
  dialogVisible.value = false
  ElMessage.success('已保存')
}

const removeItem = (id) => {
  items.value = items.value.filter(i => i.id !== id)
  persist()
  ElMessage.success('已删除')
}

const resetData = () => {
  items.value = []
  persist()
  ElMessage.success('已重置')
}

const exportExcel = () => {
  const data = items.value.map((i, idx) => ({ 序号: idx + 1, 枚举值: i.name }))
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, pageTitle.value)
  XLSX.writeFile(wb, `${pageTitle.value}-${enumKey.value}.xlsx`)
}

const handleUploadChange = (uploadFile) => {
  const file = uploadFile?.raw
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result)
      const wb = XLSX.read(data, { type: 'array' })
      const sheetName = wb.SheetNames[0]
      const ws = wb.Sheets[sheetName]
      const json = XLSX.utils.sheet_to_json(ws)
      const names = json
        .map(r => (r['枚举值'] ?? r['name'] ?? '').toString().trim())
        .filter(n => !!n)
      const unique = Array.from(new Set(names))
      items.value = unique.map(n => ({ id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, name: n }))
      persist()
      ElMessage.success('导入成功')
    } catch {
      ElMessage.error('导入失败，请检查Excel格式')
    }
  }
  reader.readAsArrayBuffer(file)
}

onMounted(() => {
  loadData()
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

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.table-actions {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
