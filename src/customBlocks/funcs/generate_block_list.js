const fs = require('fs');
const path = require('path');

// 扫描的目录
const blocksDir = path.join(__dirname, '../blocks');
const outputFile = path.join(__dirname, './block_lists.js');

// 获取所有 .js 文件
const files = fs.readdirSync(blocksDir)
  .filter(file => file.endsWith('.js'));

const output = `// ⚠️ 自动生成，勿手动修改
export const blockLists = ${JSON.stringify(files, null, 2)};`;

fs.writeFileSync(outputFile, output);
console.log(`已生成 block_lists.js 包含 ${files.length} 个模块`);
