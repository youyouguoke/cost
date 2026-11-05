<template>
  <div class="page-container permissions-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>权限管理</span>
          <el-button type="primary" @click="handleAdd">新增权限</el-button>
        </div>
      </template>
      
      <!-- 搜索表单 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="权限名称">
          <el-input v-model="searchForm.name" placeholder="请输入权限名称" clearable />
        </el-form-item>
        <el-form-item label="权限类型">
          <el-select v-model="searchForm.type" placeholder="请选择权限类型" clearable>
            <el-option label="菜单" value="menu" />
            <el-option label="按钮" value="button" />
            <el-option label="接口" value="api" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 数据表格 -->
      <el-table :data="tableData" style="width: 100%" border row-key="id" default-expand-all>
        <el-table-column prop="name" label="权限名称" width="180" />
        <el-table-column prop="code" label="权限编码" width="180" />
        <el-table-column prop="type" label="权限类型" width="100">
          <template #default="scope">
            <el-tag :type="getTypeTag(scope.row.type)">
              {{ getTypeLabel(scope.row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路径" min-width="150" show-overflow-tooltip />
        <el-table-column prop="icon" label="图标" width="100">
          <template #default="scope">
            <el-icon v-if="scope.row.icon">
              <component :is="scope.row.icon" />
            </el-icon>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="small" type="primary" @click="handleAddChild(scope.row)" v-if="scope.row.type === 'menu'">添加子项</el-button>
            <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 权限表单弹窗 -->
    <el-dialog v-model="dialogVisible" :title="getDialogTitle()" width="500px">
      <el-form :model="permissionForm" label-width="100px" :rules="rules" ref="permissionFormRef">
        <el-form-item label="上级权限">
          <el-cascader
            v-model="permissionForm.parentId"
            :options="cascaderOptions"
            :props="{ checkStrictly: true, label: 'name', value: 'id', emitPath: false }"
            placeholder="请选择上级权限"
            clearable
          />
        </el-form-item>
        <el-form-item label="权限名称" prop="name">
          <el-input v-model="permissionForm.name" placeholder="请输入权限名称" />
        </el-form-item>
        <el-form-item label="权限编码" prop="code">
          <el-input v-model="permissionForm.code" placeholder="请输入权限编码" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="权限类型" prop="type">
          <el-radio-group v-model="permissionForm.type">
            <el-radio label="menu">菜单</el-radio>
            <el-radio label="button">按钮</el-radio>
            <el-radio label="api">接口</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="路径" prop="path" v-if="permissionForm.type === 'menu'">
          <el-input v-model="permissionForm.path" placeholder="请输入路径" />
        </el-form-item>
        <el-form-item label="图标" v-if="permissionForm.type === 'menu'">
          <el-input v-model="permissionForm.icon" placeholder="请输入图标名称" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="permissionForm.sort" :min="1" :max="999" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 搜索表单数据
const searchForm = reactive({
  name: '',
  type: ''
})

// 表格数据
const tableData = ref([])

// 权限表单弹窗
const dialogVisible = ref(false)
const isEdit = ref(false)
const isAddChild = ref(false)
const currentParent = ref(null)
const permissionFormRef = ref(null)
const permissionForm = reactive({
  id: '',
  parentId: null,
  name: '',
  code: '',
  type: 'menu',
  path: '',
  icon: '',
  sort: 1
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入权限名称', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入权限编码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '权限编码只能包含大写字母和下划线', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择权限类型', trigger: 'change' }
  ],
  path: [
    { required: true, message: '请输入路径', trigger: 'blur' }
  ],
  sort: [
    { required: true, message: '请输入排序', trigger: 'blur' }
  ]
}

// 级联选择器选项
const cascaderOptions = computed(() => {
  // 只返回菜单类型的权限作为可选的父级
  const filterMenus = (data) => {
    return data.filter(item => item.type === 'menu').map(item => {
      const newItem = { ...item }
      if (item.children && item.children.length > 0) {
        newItem.children = filterMenus(item.children)
      }
      return newItem
    })
  }
  
  return filterMenus(JSON.parse(JSON.stringify(tableData.value)))
})

// 获取弹窗标题
const getDialogTitle = () => {
  if (isAddChild.value) {
    return `添加 ${currentParent.value?.name || ''} 的子项`
  }
  return isEdit.value ? '编辑权限' : '新增权限'
}

// 获取权限类型标签样式
const getTypeTag = (type) => {
  const typeMap = {
    menu: 'success',
    button: 'warning',
    api: 'info'
  }
  return typeMap[type] || ''
}

// 获取权限类型标签文本
const getTypeLabel = (type) => {
  const typeMap = {
    menu: '菜单',
    button: '按钮',
    api: '接口'
  }
  return typeMap[type] || ''
}

// 模拟权限数据
const mockPermissionData = () => {
  return [
    {
      id: 1,
      parentId: null,
      name: '系统管理',
      code: 'SYSTEM_MANAGE',
      type: 'menu',
      path: '/system',
      icon: 'Setting',
      sort: 1,
      children: [
        {
          id: 2,
          parentId: 1,
          name: '用户管理',
          code: 'USER_MANAGE',
          type: 'menu',
          path: '/system/users',
          icon: 'User',
          sort: 1,
          children: [
            {
              id: 6,
              parentId: 2,
              name: '查看用户',
              code: 'USER_VIEW',
              type: 'button',
              path: '',
              icon: '',
              sort: 1
            },
            {
              id: 7,
              parentId: 2,
              name: '新增用户',
              code: 'USER_ADD',
              type: 'button',
              path: '',
              icon: '',
              sort: 2
            },
            {
              id: 8,
              parentId: 2,
              name: '编辑用户',
              code: 'USER_EDIT',
              type: 'button',
              path: '',
              icon: '',
              sort: 3
            },
            {
              id: 9,
              parentId: 2,
              name: '删除用户',
              code: 'USER_DELETE',
              type: 'button',
              path: '',
              icon: '',
              sort: 4
            }
          ]
        },
        {
          id: 3,
          parentId: 1,
          name: '角色管理',
          code: 'ROLE_MANAGE',
          type: 'menu',
          path: '/system/roles',
          icon: 'UserFilled',
          sort: 2,
          children: [
            {
              id: 10,
              parentId: 3,
              name: '查看角色',
              code: 'ROLE_VIEW',
              type: 'button',
              path: '',
              icon: '',
              sort: 1
            },
            {
              id: 11,
              parentId: 3,
              name: '新增角色',
              code: 'ROLE_ADD',
              type: 'button',
              path: '',
              icon: '',
              sort: 2
            },
            {
              id: 12,
              parentId: 3,
              name: '编辑角色',
              code: 'ROLE_EDIT',
              type: 'button',
              path: '',
              icon: '',
              sort: 3
            },
            {
              id: 13,
              parentId: 3,
              name: '删除角色',
              code: 'ROLE_DELETE',
              type: 'button',
              path: '',
              icon: '',
              sort: 4
            }
          ]
        },
        {
          id: 4,
          parentId: 1,
          name: '权限管理',
          code: 'PERMISSION_MANAGE',
          type: 'menu',
          path: '/system/permissions',
          icon: 'Lock',
          sort: 3,
          children: []
        },
        {
          id: 5,
          parentId: 1,
          name: '系统配置',
          code: 'SYSTEM_CONFIG',
          type: 'menu',
          path: '/system/config',
          icon: 'Tools',
          sort: 4,
          children: []
        }
      ]
    },
    {
      id: 14,
      parentId: null,
      name: '客退机管理',
      code: 'RETURN_MACHINE_MANAGE',
      type: 'menu',
      path: '/return-machine',
      icon: 'Box',
      sort: 2,
      children: [
        {
          id: 15,
          parentId: 14,
          name: '退货清单',
          code: 'RETURN_LIST',
          type: 'menu',
          path: '/return-machine/list',
          icon: 'Document',
          sort: 1,
          children: []
        },
        {
          id: 16,
          parentId: 14,
          name: '收货管理',
          code: 'RECEIVE_MANAGE',
          type: 'menu',
          path: '/return-machine/receive',
          icon: 'Goods',
          sort: 2,
          children: []
        },
        {
          id: 17,
          parentId: 14,
          name: '复测审核',
          code: 'REVIEW_MANAGE',
          type: 'menu',
          path: '/return-machine/review',
          icon: 'Check',
          sort: 3,
          children: []
        },
        {
          id: 18,
          parentId: 14,
          name: '翻新管理',
          code: 'REFURBISH_MANAGE',
          type: 'menu',
          path: '/return-machine/refurbish',
          icon: 'Refresh',
          sort: 4,
          children: []
        },
        {
          id: 19,
          parentId: 14,
          name: '翻新审核',
          code: 'REFURBISH_REVIEW',
          type: 'menu',
          path: '/return-machine/refurbish-review',
          icon: 'CheckCircle',
          sort: 5,
          children: []
        },
        {
          id: 20,
          parentId: 14,
          name: '求偿管理',
          code: 'CLAIM_MANAGE',
          type: 'menu',
          path: '/return-machine/claim',
          icon: 'Money',
          sort: 6,
          children: []
        }
      ]
    }
  ]
}

// 加载数据
const loadData = () => {
  // 模拟API调用
  tableData.value = mockPermissionData()
}

// 搜索处理
const handleSearch = () => {
  loadData()
  // 实际应用中这里需要根据搜索条件过滤数据
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  handleSearch()
}

// 重置表单
const resetForm = () => {
  permissionForm.id = ''
  permissionForm.parentId = null
  permissionForm.name = ''
  permissionForm.code = ''
  permissionForm.type = 'menu'
  permissionForm.path = ''
  permissionForm.icon = ''
  permissionForm.sort = 1
}

// 操作处理
const handleAdd = () => {
  resetForm()
  isEdit.value = false
  isAddChild.value = false
  currentParent.value = null
  dialogVisible.value = true
}

const handleAddChild = (row) => {
  resetForm()
  isEdit.value = false
  isAddChild.value = true
  currentParent.value = row
  permissionForm.parentId = row.id
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  isAddChild.value = false
  currentParent.value = null
  Object.keys(permissionForm).forEach(key => {
    permissionForm[key] = row[key]
  })
  dialogVisible.value = true
}

const handleDelete = (row) => {
  // 检查是否有子项
  if (row.children && row.children.length > 0) {
    ElMessage.warning('该权限下有子项，不能直接删除')
    return
  }
  
  ElMessageBox.confirm(`确认要删除权限 ${row.name} 吗？`, '提示', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 模拟API调用
    setTimeout(() => {
      // 递归查找并删除节点
      const removeNode = (data, id) => {
        for (let i = 0; i < data.length; i++) {
          if (data[i].id === id) {
            data.splice(i, 1)
            return true
          }
          if (data[i].children && data[i].children.length > 0) {
            if (removeNode(data[i].children, id)) {
              return true
            }
          }
        }
        return false
      }
      
      removeNode(tableData.value, row.id)
      ElMessage.success('删除成功')
    }, 500)
  }).catch(() => {})
}

const submitForm = () => {
  permissionFormRef.value.validate((valid) => {
    if (valid) {
      // 模拟API调用
      setTimeout(() => {
        if (isEdit.value) {
          // 编辑权限
          // 递归查找并更新节点
          const updateNode = (data, formData) => {
            for (let i = 0; i < data.length; i++) {
              if (data[i].id === formData.id) {
                // 保留children
                const children = data[i].children
                Object.assign(data[i], formData)
                data[i].children = children
                return true
              }
              if (data[i].children && data[i].children.length > 0) {
                if (updateNode(data[i].children, formData)) {
                  return true
                }
              }
            }
            return false
          }
          
          updateNode(tableData.value, { ...permissionForm })
          ElMessage.success('编辑成功')
        } else {
          // 新增权限
          const newPermission = { ...permissionForm }
          newPermission.id = Date.now()
          newPermission.children = []
          
          // 如果有父级，添加到父级的children中
          if (newPermission.parentId) {
            const addToParent = (data, parentId, newNode) => {
              for (let i = 0; i < data.length; i++) {
                if (data[i].id === parentId) {
                  if (!data[i].children) {
                    data[i].children = []
                  }
                  data[i].children.push(newNode)
                  return true
                }
                if (data[i].children && data[i].children.length > 0) {
                  if (addToParent(data[i].children, parentId, newNode)) {
                    return true
                  }
                }
              }
              return false
            }
            
            addToParent(tableData.value, newPermission.parentId, newPermission)
          } else {
            // 没有父级，直接添加到根节点
            tableData.value.push(newPermission)
          }
          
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
.permissions-container {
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
</style>