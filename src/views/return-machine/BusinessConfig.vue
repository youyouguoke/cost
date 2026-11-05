<template>
  <div class="page-container business-config-container">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>业务配置</span>
        </div>
      </template>
      <div class="content">
        <el-alert
          title="在此配置客退机相关业务参数与枚举项"
          type="info"
          show-icon
          :closable="false"
          class="tip-alert"
        />
        <el-form label-width="120px" class="config-form">
          <el-form-item label="配置项占位">
            <el-input placeholder="例如：受理原因、不良原因枚举等" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary">保存</el-button>
            <el-button>重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
  </div>
 </template>
 
 <script setup>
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
 
 .content {
   padding: 10px 0;
 }
 
 .tip-alert {
   margin-bottom: 16px;
 }
 
 .config-form :deep(.el-form-item) {
   margin-bottom: 16px;
 }
 </style>
