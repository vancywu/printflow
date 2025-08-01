// ✅ 你想添加的 block type 列表
import { blockLists } from './block_lists.js';
const blockTypes = blockLists.map(f => f.slice(0, -3));

const category = document.getElementById('customBlocks');

blockTypes.forEach(type => {
const block = document.createElement('block');
block.setAttribute('type', type);
category.appendChild(block);
});