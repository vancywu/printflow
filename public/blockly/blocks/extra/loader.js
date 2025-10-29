// 获取工具箱分类
const category = document.getElementById('customBlocks');

// 异步加载
fetch('/block-list')
  .then(res => res.json())
  .then(async blockLists => {
    console.log('服务器返回的列表:', blockLists);

    const blockDir = 'blocks/extraBlocks';

    // 先动态 import 所有 block 定义
    for (const filename of blockLists) {
      try {
        await import(`${blockDir}/${filename}`);
        console.log(`模块已加载: ${filename}`);
      } catch (err) {
        console.error(`加载失败: ${filename}`, err);
      }
    }

    // 创建 block XML
    category.innerHTML = ''; // 清空旧内容
    blockLists
      .map(f => f.replace(/\.js$/, '')) // 去掉 .js
      .forEach(type => {
        const block = document.createElement('block');
        block.setAttribute('type', type);
        category.appendChild(block);
      });
    
    // 刷新工具箱
    window.updateToolBox();

    console.log('自定义代码块已插入并刷新工具箱');
  })
  .catch(err => {
    console.error('获取 block-list 失败:', err);
  });
