/**
 * 工作区保存和加载功能
 */

/**
 * 保存当前工作区到本地存储
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {string} key - 保存的键名
 */
function saveWorkspace(workspace, key) {
  try {
    // 序列化
    const state = Blockly.serialization.workspaces.save(workspace);
    const stateText = JSON.stringify(state);
    localStorage.setItem(key, stateText);
    return stateText;
  } catch (e) {
    console.error('保存工作区时出错:', e);
    throw e;
  }
}

/**
 * 从本地存储加载工作区
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {string} key - 保存的键名
 * @returns {boolean} 是否成功加载
 */
function loadWorkspace(workspace, key) {
  const stateText = localStorage.getItem(key);
  if (stateText) {
    try {
      // 清除当前工作区
      workspace.clear();
      // 解析保存的状态
      const state = JSON.parse(stateText);
      // 加载工作区
      Blockly.serialization.workspaces.load(state, workspace);
      // 更新所有块的状态和连接
      workspace.cleanUp();
      return true;
    } catch (e) {
      console.error('加载工作区失败:', e);
      return false;
    }
  }
  return false;
}

/**
 * 导出工作区为JSON文件
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {string} filename - 文件名
 */
function exportWorkspaceToFile(workspace, filename = 'blockly-workspace.json') {
  try {
    const state = Blockly.serialization.workspaces.save(workspace);
    const stateText = JSON.stringify(state, null, 2);

    const blob = new Blob([stateText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a); // 修复某些浏览器中的问题
    a.click();
    document.body.removeChild(a); // 使用后移除元素

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) {
    console.error('导出工作区时出错:', e);
    throw e;
  }
}

/**
 * 从JSON文件导入工作区
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {File} file - JSON文件
 * @returns {Promise<boolean>} 是否成功导入
 */
function importWorkspaceFromFile(workspace, file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const stateText = e.target.result;
        // 清除当前工作区
        workspace.clear();
        // 解析保存的状态
        const state = JSON.parse(stateText);
        // 加载状态到工作区
        Blockly.serialization.workspaces.load(state, workspace);
        // 更新所有块的状态和连接
        workspace.cleanUp();
        resolve(true);
      } catch (error) {
        console.error('导入工作区失败:', error);
        reject(error);
      }
    };

    reader.onerror = (error) => {
      console.error('读取文件失败:', error);
      reject(error);
    };

    reader.readAsText(file);
  });
}