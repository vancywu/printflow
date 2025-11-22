/**
 * 保存 BlockType 对应的字符串到 localStorage
 * @param {string} BlockType
 * @param {string} genCode
 */
function saveStringToLocal(BlockType, genCode) {
  if (typeof BlockType !== 'string' || BlockType.trim() === '') throw new Error('BlockType 必须为非空字符串');
  if (typeof genCode !== 'string') throw new Error('genCode 必须为字符串');
  try {
    localStorage.setItem(BlockType+'_GEN', genCode);
    return true;
  } catch (e) {
    throw new Error('保存失败: ' + (e && e.message ? e.message : e));
  }
}

/**
 * 读取 BlockType 对应的字符串，若不存在则抛错
 * @param {string} BlockType
 * @returns {string}
 */
function loadStringFromLocalOrThrow(BlockType) {
  if (typeof BlockType !== 'string' || BlockType.trim() === '') throw new Error('BlockType 必须为非空字符串');
  const genCode = localStorage.getItem(BlockType+'_GEN');
  if (genCode === null) 
    console.log(`本地存储中不存在 BlockType: "${BlockType}"`);
  return genCode;
}

/**
 * 删除 localStorage 中的 key（若不存在则返回 false）
 * @param {string} BlockType
 * @returns {boolean} 删除成功返回 true，原本不存在返回 false
 */
function removeFromLocal(BlockType) {
  if (typeof BlockType !== 'string' || BlockType.trim() === '') throw new Error('BlockType 必须为非空字符串');
  if (localStorage.getItem(BlockType+'_GEN') === null) return false;
  try {
    localStorage.removeItem(BlockType+'_GEN');
    return true;
  } catch (e) {
    throw new Error('删除失败: ' + (e && e.message ? e.message : e));
  }
}

// 示例
// saveStringToLocal('myKey', 'some text')
// const txt = loadStringFromLocalOrThrow('myKey')
// removeFromLocal('myKey')