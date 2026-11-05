<template>
  <div class="page-container roles-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>角色管理</span>
          <el-button type="primary" @click="handleAdd">新增角色</el-button>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="角色名称">
          <el-input v-model="searchForm.name" placeholder="请输入角色名称" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 数据表格 -->
      <el-table :data="tableData" style="width: 100%" border>
        <el-table-column prop="name" label="角色名称" width="150" />
        <el-table-column prop="code" label="角色编码" width="150" />
        <el-table-column prop="description" label="角色描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
              {{ scope.row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="success" @click="handlePermission(scope.row)">权限设置</el-button>
            <el-button 
              size="small" 
              :type="scope.row.status === 'active' ? 'danger' : 'success'"
              @click="handleToggleStatus(scope.row)"
            >
              {{ scope.row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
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
    
    <!-- 角色表单弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑角色' : '新增角色'" width="500px">
      <el-form :model="roleForm" label-width="100px" :rules="rules" ref="roleFormRef">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="roleForm.code" placeholder="请输入角色编码" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input v-model="roleForm.description" type="textarea" placeholder="请输入角色描述" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="roleForm.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 权限设置弹窗 -->
    <el-dialog v-model="permissionDialogVisible" title="权限设置" width="600px">
      <div v-if="currentRole" class="permission-header">
        <span>当前角色: {{ currentRole.name }}</span>
      </div>
      <el-tree
        ref="permissionTree"
        :data="permissionData"
        show-checkbox
        node-key="id"
        :default-checked-keys="checkedPermissions"
        :props="{ label: 'name', children: 'children' }"
      />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="permissionDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePermissions">保存</el-button>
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
  name: '',
  status: ''
})

// 表格数据
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 角色表单弹窗
const dialogVisible = ref(false)
const isEdit = ref(false)
const roleFormRef = ref(null)
const roleForm = reactive({
  id: '',
  name: '',
  code: '',
  description: '',
  status: 'active'
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '角色编码只能包含大写字母和下划线', trigger: 'blur' }
  ]
}

// 权限设置弹窗
const permissionDialogVisible = ref(false)
const currentRole = ref(null)
const permissionTree = ref(null)
const permissionData = ref([])
const checkedPermissions = ref([])

// 模拟角色数据
const mockRoleData = () => {
  return [
    {
      id: 1,
      name: '超级管理员',
      code: 'SUPER_ADMIN',
      description: '系统超级管理员，拥有所有权限',
      status: 'active',
      createTime: '2023-01-01 00:00:00',
      permissions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
    },
    {
      id: 2,
      name: '系统管理员',
      code: 'SYSTEM_ADMIN',
      description: '系统管理员，负责系统配置和用户管理',
      status: 'active',
      createTime: '2023-01-02 00:00:00',
      permissions: [1, 2, 3, 4, 5, 6, 7, 8]
    },
    {
      id: 3,
      name: '质量管理员',
      code: 'QUALITY_ADMIN',
      description: '质量管理员，负责质量管理相关工作',
      status: 'active',
      createTime: '2023-01-03 00:00:00',
      permissions: [9, 10, 11, 12, 13, 14, 15]
    },
    {
      id: 4,
      name: '审核员',
      code: 'REVIEWER',
      description: '审核员，负责审核工作',
      status: 'active',
      createTime: '2023-01-04 00:00:00',
      permissions: [11, 14]
    },
    {
      id: 5,
      name: '操作员',
      code: 'OPERATOR',
      description: '操作员，负责日常操作',
      status: 'active',
      createTime: '2023-01-05 00:00:00',
      permissions: [9, 10, 12, 13]
    },
    {
      id: 6,
      name: '访客',
      code: 'VISITOR',
      description: '访客，只有查看权限',
      status: 'inactive',
      createTime: '2023-01-06 00:00:00',
      permissions: []
    }
  ]
}

// 模拟权限数据
const mockPermissionData = () => {
  return [
    {
      id: 1,
      name: '系统管理',
      children: [
        { id: 2, name: '用户管理' },
        { id: 3, name: '角色管理' },
        { id: 4, name: '菜单管理' },
        { id: 5, name: '部门管理' },
        { id: 6, name: '日志管理' },
        { id: 7, name: '系统配置' },
        { id: 8, name: '数据字典' }
      ]
    },
    {
      id: 9,
      name: '客退机管理',
      children: [
        { id: 10, name: '退货清单' },
        { id: 11, name: '收货管理' },
        { id: 12, name: '复测审核' },
        { id: 13, name: '翻新管理' },
        { id: 14, name: '翻新审核' },
        { id: 15, name: '求偿管理' }
      ]
    }
  ]
}

// 加载数据
const loadData = () => {
  // 模拟API调用
  const data = mockRoleData()
  total.value = data.length
  
  // 分页处理
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  tableData.value = data.slice(start, end)
  
  // 加载权限数据
  permissionData.value = mockPermissionData()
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

// 重置表单
const resetForm = () => {
  roleForm.id = ''
  roleForm.name = ''
  roleForm.code = ''
  roleForm.description = ''
  roleForm.status = 'active'
}

// 操作处理
const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.keys(roleForm).forEach(key => {
    roleForm[key] = row[key]
  })
  dialogVisible.value = true
}

const handleToggleStatus = (row) => {
  const statusText = row.status === 'active' ? '禁用' : '启用'
  ElMessageBox.confirm(`确认要${statusText}角色 ${row.name} 吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟API调用
    setTimeout(() => {
      const index = tableData.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        tableData.value[index].status = row.status === 'active' ? 'inactive' : 'active'
      }
      ElMessage.success(`${statusText}成功`)
    }, 500)
  }).catch(() => {})
}

const handleDelete = (row) => {
  ElMessageBox.confirm(`确认要删除角色 ${row.name} 吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟API调用
    setTimeout(() => {
      const index = tableData.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        tableData.value.splice(index, 1)
        total.value--
      }
      ElMessage.success('删除成功')
    }, 500)
  }).catch(() => {})
}

const handlePermission = (row) => {
  currentRole.value = row
  checkedPermissions.value = [...row.permissions]
  permissionDialogVisible.value = true
}

const savePermissions = () => {
  if (!currentRole.value) return
  
  // 获取选中的权限ID
  const checkedKeys = permissionTree.value.getCheckedKeys()
  const halfCheckedKeys = permissionTree.value.getHalfCheckedKeys()
  const allCheckedKeys = [...checkedKeys, ...halfCheckedKeys]
  
  // 模拟API调用
  setTimeout(() => {
    const index = tableData.value.findIndex(item => item.id === currentRole.value.id)
    if (index !== -1) {
      tableData.value[index].permissions = allCheckedKeys
    }
    ElMessage.success('权限设置成功')
    permissionDialogVisible.value = false
  }, 500)
}

const submitForm = () => {
  roleFormRef.value.validate((valid) => {
    if (valid) {
      // 模拟API调用
      setTimeout(() => {
        if (isEdit.value) {
          // 编辑角色
          const index = tableData.value.findIndex(item => item.id === roleForm.id)
          if (index !== -1) {
            Object.keys(roleForm).forEach(key => {
              tableData.value[index][key] = roleForm[key]
            })
          }
          ElMessage.success('编辑成功')
        } else {
          // 新增角色
          const newRole = { ...roleForm }
          newRole.id = Date.now()
          newRole.createTime = new Date().toLocaleString()
          newRole.permissions = []
          tableData.value.unshift(newRole)
          total.value++
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
      }, 500)
    }
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.roles-container {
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

.permission-header {
  margin-bottom: 15px;
  font-weight: bold;
}
</style>