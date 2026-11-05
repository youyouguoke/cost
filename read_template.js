import XLSX from 'xlsx';
import fs from 'fs';

try {
  // 读取模板文件
  const templatePath = './public/template/复测清单模板.xlsx';
  const workbook = XLSX.readFile(templatePath);
  
  console.log('工作表名称:', workbook.SheetNames);
  
  // 获取第一个工作表
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  console.log('\n工作表范围:', worksheet['!ref']);
  
  // 获取表头行（第一行）
  const range = XLSX.utils.decode_range(worksheet['!ref']);
  console.log('\n表头信息:');
  
  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    const cell = worksheet[cellAddress];
    if (cell && cell.v) {
      const columnLetter = XLSX.utils.encode_col(col);
      console.log(`${columnLetter}列: ${cell.v}`);
    }
  }
  
  // 检查数据验证
  console.log('\n数据验证信息:');
  if (worksheet['!dataValidation']) {
    console.log('数据验证:', JSON.stringify(worksheet['!dataValidation'], null, 2));
  } else {
    console.log('未找到数据验证信息');
  }
  
  // 检查下拉列表（通过查找特定范围的数据验证）
  console.log('\n检查O-U列的内容:');
  for (let col = 14; col <= 20; col++) { // O列是第14列（从0开始）
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    const cell = worksheet[cellAddress];
    if (cell && cell.v) {
      const columnLetter = XLSX.utils.encode_col(col);
      console.log(`${columnLetter}列: ${cell.v}`);
    }
  }
  
  // 检查下拉选项工作表
  if (workbook.SheetNames.includes('下拉选项')) {
    console.log('\n=== 下拉选项工作表内容 ===');
    const optionsSheet = workbook.Sheets['下拉选项'];
    const optionsRange = XLSX.utils.decode_range(optionsSheet['!ref']);
    
    console.log('下拉选项工作表范围:', optionsSheet['!ref']);
    
    // 读取所有数据
    for (let row = optionsRange.s.r; row <= Math.min(optionsRange.e.r, 20); row++) {
      let rowData = [];
      for (let col = optionsRange.s.c; col <= optionsRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = optionsSheet[cellAddress];
        rowData.push(cell ? cell.v : '');
      }
      if (rowData.some(cell => cell !== '')) {
        console.log(`第${row + 1}行:`, rowData);
      }
    }
  }
  
} catch (error) {
  console.error('读取模板文件失败:', error.message);
}