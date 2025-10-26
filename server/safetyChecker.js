/**
 * Python代码安全检查模块
 * 
 * 这个模块用于检查用户提交的Python代码是否包含不安全的操作
 */

// 禁止导入的危险模块列表
const FORBIDDEN_IMPORTS = [
  'os', 'subprocess', 'shutil', 'socket',
  'urllib', 'urllib2', 'requests', 'flask',
  'django', 'multiprocessing', 'ctypes', 'pickle'
];

/**
 * 检查Python代码是否包含危险的导入语句
 * @param {string} code Python代码
 * @returns {boolean} 如果代码安全返回true，否则返回false
 */
function checkCodeSafety(code) {
  // 检查禁止的模块导入
  for (const moduleName of FORBIDDEN_IMPORTS) {
    const importRegex = new RegExp(`(^|\\s)import\\s+${moduleName}|from\\s+${moduleName}\\s+import`, 'i');
    if (importRegex.test(code)) {
      return false;
    }
  }

  // 检查执行系统命令的模式
  if (/os\.system|subprocess\.|\beval\(|\bexec\(|\bcompile\(|\b__import__\(/.test(code)) {
    return false;
  }

  // 检查文件操作
  if (/\bopen\s*\(|\bfile\s*\(/.test(code)) {
    return false;
  }

  return true;
}

export {
  checkCodeSafety,
  FORBIDDEN_IMPORTS
};