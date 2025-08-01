//加载自定义代码块的生成逻辑
import { blockLists } from './block_lists.js';

const blockDir = '/src/customBlocks/blocks';

blockLists.forEach(async (filename) => {
  try {
    await import(`${blockDir}/${filename}`);
    console.log(`模块已加载: ${filename}`);
  } catch (err) {
    console.error(`加载失败: ${filename}`, err);
  }
});
