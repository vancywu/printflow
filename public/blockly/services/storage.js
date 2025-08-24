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

/**
 * 创建.bly文件的元数据
 * @param {Object} options - 元数据选项
 * @returns {Object} 元数据对象
 */
function createBlyMetadata(options = {}) {
  const now = new Date().toISOString();
  return {
    name: options.name || '未命名项目',
    description: options.description || '',
    createdAt: options.createdAt || now,
    modifiedAt: now,
    author: options.author || '',
    tags: options.tags || [],
    blocklyVersion: Blockly.VERSION || 'unknown'
  };
}

/**
 * 验证.bly文件格式
 * @param {Object} blyData - .bly文件数据
 * @returns {boolean} 是否为有效的.bly文件
 */
function validateBlyFile(blyData) {
  try {
    if (!blyData || typeof blyData !== 'object') {
      return false;
    }

    // 检查必需的字段
    if (!blyData.version || !blyData.type || !blyData.workspace) {
      return false;
    }

    // 检查文件类型
    if (blyData.type !== 'blockly-workspace') {
      return false;
    }

    // 检查元数据
    if (!blyData.metadata || typeof blyData.metadata !== 'object') {
      return false;
    }

    return true;
  } catch (error) {
    console.error('验证.bly文件时出错:', error);
    return false;
  }
}

/**
 * 导出工作区为.bly文件
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {Object} metadata - 项目元数据
 * @param {string} filename - 文件名
 */
function exportWorkspaceToBlyFile(workspace, metadata = {}, filename = 'blockly-project.bly') {
  try {
    // 序列化工作区
    const workspaceData = Blockly.serialization.workspaces.save(workspace);

    // 创建.bly文件数据结构
    const blyData = {
      version: '1.0',
      type: 'blockly-workspace',
      metadata: createBlyMetadata(metadata),
      workspace: workspaceData
    };

    // 转换为JSON字符串
    const blyText = JSON.stringify(blyData, null, 2);

    // 创建和下载文件
    const blob = new Blob([blyText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.bly') ? filename : filename + '.bly';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    return blyData;
  } catch (error) {
    console.error('导出.bly文件时出错:', error);
    throw error;
  }
}

/**
 * 从.bly文件导入工作区
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {File} file - .bly文件
 * @returns {Promise<Object>} 导入的项目数据
 */
function importWorkspaceFromBlyFile(workspace, file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const blyText = e.target.result;
        const blyData = JSON.parse(blyText);

        // 验证文件格式
        if (!validateBlyFile(blyData)) {
          throw new Error('无效的.bly文件格式');
        }

        // 清除当前工作区
        workspace.clear();

        // 加载工作区数据
        Blockly.serialization.workspaces.load(blyData.workspace, workspace);

        // 更新所有块的状态和连接
        workspace.cleanUp();

        // 返回完整的项目数据
        resolve({
          success: true,
          metadata: blyData.metadata,
          workspace: blyData.workspace,
          version: blyData.version
        });

      } catch (error) {
        console.error('导入.bly文件失败:', error);
        reject(error);
      }
    };

    reader.onerror = (error) => {
      console.error('读取.bly文件失败:', error);
      reject(error);
    };

    reader.readAsText(file);
  });
}

/**
 * 保存.bly项目到本地存储
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {string} key - 保存的键名
 * @param {Object} metadata - 项目元数据
 */
function saveBlyProject(workspace, key, metadata = {}) {
  try {
    // 序列化工作区
    const workspaceData = Blockly.serialization.workspaces.save(workspace);

    // 创建.bly项目数据
    const blyData = {
      version: '1.0',
      type: 'blockly-workspace',
      metadata: createBlyMetadata(metadata),
      workspace: workspaceData
    };

    // 保存到本地存储
    const projectText = JSON.stringify(blyData);
    localStorage.setItem(key, projectText);

    return blyData;
  } catch (error) {
    console.error('保存.bly项目时出错:', error);
    throw error;
  }
}

/**
 * 从本地存储加载.bly项目
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {string} key - 保存的键名
 * @returns {Object|null} 项目数据或null
 */
function loadBlyProject(workspace, key) {
  try {
    const projectText = localStorage.getItem(key);
    if (!projectText) {
      return null;
    }

    const blyData = JSON.parse(projectText);

    // 验证数据格式
    if (!validateBlyFile(blyData)) {
      console.warn('本地存储中的项目数据格式无效');
      return null;
    }

    // 清除当前工作区
    workspace.clear();

    // 加载工作区数据
    Blockly.serialization.workspaces.load(blyData.workspace, workspace);

    // 更新所有块的状态和连接
    workspace.cleanUp();

    return {
      success: true,
      metadata: blyData.metadata,
      workspace: blyData.workspace,
      version: blyData.version
    };

  } catch (error) {
    console.error('加载.bly项目失败:', error);
    return null;
  }
}