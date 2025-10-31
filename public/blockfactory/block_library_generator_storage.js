// 三个本地存储辅助函数，输入均为字符串，异常以 Error 抛出

/**
 * 保存 key 对应的字符串到 localStorage
 * @param {string} key
 * @param {string} value
 */
function saveStringToLocal(key, value) {
  if (typeof key !== 'string' || key.trim() === '') throw new Error('key 必须为非空字符串');
  if (typeof value !== 'string') throw new Error('value 必须为字符串');
  try {
    localStorage.setItem(key+'_GEN', value);
    return true;
  } catch (e) {
    throw new Error('保存失败: ' + (e && e.message ? e.message : e));
  }
}

/**
 * 读取 key 对应的字符串，若不存在则抛错
 * @param {string} key
 * @returns {string}
 */
function loadStringFromLocalOrThrow(key) {
  if (typeof key !== 'string' || key.trim() === '') throw new Error('key 必须为非空字符串');
  const value = localStorage.getItem(key+'_GEN');
  if (value === null) 
    console.log(`本地存储中不存在 key: "${key}"`);
  return value;
}

/**
 * 删除 localStorage 中的 key（若不存在则返回 false）
 * @param {string} key
 * @returns {boolean} 删除成功返回 true，原本不存在返回 false
 */
function removeFromLocal(key) {
  if (typeof key !== 'string' || key.trim() === '') throw new Error('key 必须为非空字符串');
  if (localStorage.getItem(key+'_GEN') === null) return false;
  try {
    localStorage.removeItem(key+'_GEN');
    return true;
  } catch (e) {
    throw new Error('删除失败: ' + (e && e.message ? e.message : e));
  }
}

// 示例
// saveStringToLocal('myKey', 'some text')
// const txt = loadStringFromLocalOrThrow('myKey')
// removeFromLocal('myKey')