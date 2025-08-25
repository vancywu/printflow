import { writable, derived, get } from 'svelte/store';
import {
  openDirectoryPicker,
  readDirectoryStructure,
  loadDirectoryChildren,
  isFileSystemAccessSupported,
  getFileSystemAccessStatus,
  createDirectory,
  createFile,
  renameItem,
  copyItem,
  generateUniqueName,
  deleteItem
} from '../services/fileSystem.js';
import { dialog } from './modal.js';

// 持久化相关常量
const PROJECT_STORAGE_KEY = 'blockly-ide-last-project';

// 项目持久化服务
const projectPersistence = {
  /**
   * 保存项目信息到 IndexedDB
   * @param {FileSystemDirectoryHandle} handle - 项目目录句柄
   * @param {string} projectName - 项目名称
   */
  async saveProject(handle, projectName) {
    try {
      if (!handle || !handle.name) return;

      // 保存项目信息到 localStorage（基本信息）
      const projectInfo = {
        name: projectName || handle.name,
        timestamp: Date.now(),
        hasHandle: true
      };
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projectInfo));

      // 保存 handle 到 IndexedDB
      if ('indexedDB' in window) {
        const db = await openProjectDB();
        const transaction = db.transaction(['projectHandles'], 'readwrite');
        const store = transaction.objectStore('projectHandles');
        await store.put(handle, 'lastProject');
        db.close();
      }
    } catch (error) {
      console.warn('保存项目信息失败:', error);
    }
  },

  /**
   * 从存储中恢复项目
   */
  async restoreProject() {
    try {
      // 从 localStorage 获取项目基本信息
      const projectInfoStr = localStorage.getItem(PROJECT_STORAGE_KEY);
      if (!projectInfoStr) return null;

      const projectInfo = JSON.parse(projectInfoStr);

      // 尝试从 IndexedDB 恢复 handle
      if (projectInfo.hasHandle && 'indexedDB' in window) {
        try {
          const db = await openProjectDB();
          const transaction = db.transaction(['projectHandles'], 'readonly');
          const store = transaction.objectStore('projectHandles');
          const handle = await store.get('lastProject');
          db.close();

          if (handle) {
            // 验证 handle 是否是有效的 FileSystemDirectoryHandle
            if (handle && typeof handle.queryPermission === 'function') {
              try {
                // 验证 handle 是否仍然有效
                await handle.queryPermission();
                return {
                  handle,
                  name: projectInfo.name,
                  restored: true
                };
              } catch (permissionError) {
                console.warn('项目句柄权限验证失败:', permissionError);
                // 权限问题，清除无效的句柄
                await projectPersistence.clearProject();
              }
            } else {
              console.warn('从 IndexedDB 恢复的句柄无效，可能是序列化问题');
              // 清除无效的句柄
              await projectPersistence.clearProject();
            }
          }
        } catch (error) {
          console.warn('从 IndexedDB 恢复项目句柄失败:', error);
        }
      }

      // 如果无法恢复 handle，返回项目信息供用户选择
      return {
        name: projectInfo.name,
        timestamp: projectInfo.timestamp,
        needsReopen: true
      };
    } catch (error) {
      console.warn('恢复项目信息失败:', error);
      return null;
    }
  },

  /**
   * 清除保存的项目信息
   */
  async clearProject() {
    try {
      localStorage.removeItem(PROJECT_STORAGE_KEY);

      if ('indexedDB' in window) {
        const db = await openProjectDB();
        const transaction = db.transaction(['projectHandles'], 'readwrite');
        const store = transaction.objectStore('projectHandles');
        await store.delete('lastProject');
        db.close();
      }
    } catch (error) {
      console.warn('清除项目信息失败:', error);
    }
  }
};

/**
 * 打开项目数据库
 */
function openProjectDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('BlocklyIDE-Projects', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('projectHandles')) {
        db.createObjectStore('projectHandles');
      }
    };
  });
}

// 项目状态
export const projectRoot = writable(null); // 项目根目录句柄
export const projectPath = writable(''); // 项目路径
export const projectTree = writable([]); // 项目文件树
export const isProjectOpen = writable(false); // 是否有打开的项目

// 懒加载状态
export const loadingDirectories = writable(new Set()); // 正在加载的目录

// 项目操作
export const projectActions = {
  /**
   * 新建项目
   */
  async newProject() {
    try {
      const status = getFileSystemAccessStatus();
      if (!status.supported) {
        throw new Error(status.message);
      }

      // 选择项目创建位置
      const dirHandle = await openDirectoryPicker();

      // 提示用户输入项目名称
      const projectName = await dialog.prompt('请输入项目名称:', 'my-project', '新建项目', '项目名称');
      if (!projectName || !projectName.trim()) {
        throw new Error('项目名称不能为空');
      }

      // 验证项目名称
      const trimmedName = projectName.trim();
      if (!/^[a-zA-Z0-9_\-\u4e00-\u9fa5]+$/.test(trimmedName)) {
        throw new Error('项目名称只能包含字母、数字、下划线、连字符和中文字符');
      }

      // 创建项目目录
      const projectDirHandle = await createDirectory(dirHandle, trimmedName);

      // 读取项目结构并设置为当前项目
      const structure = await readDirectoryStructure(projectDirHandle);

      projectRoot.set(projectDirHandle);
      projectPath.set(projectDirHandle.name);
      projectTree.set(structure);
      isProjectOpen.set(true);

      // 保存项目信息到持久化存储
      await projectPersistence.saveProject(projectDirHandle, trimmedName);

      return {
        success: true,
        message: `项目 "${trimmedName}" 已成功创建并打开`
      };
    } catch (error) {
      console.error('创建项目失败:', error);
      return {
        success: false,
        message: error.message || '创建项目失败'
      };
    }
  },

  /**
   * 打开项目目录
   */
  async openProject() {
    try {
      const status = getFileSystemAccessStatus();
      if (!status.supported) {
        throw new Error(status.message);
      }

      const dirHandle = await openDirectoryPicker();
      const structure = await readDirectoryStructure(dirHandle);

      projectRoot.set(dirHandle);
      projectPath.set(dirHandle.name);
      projectTree.set(structure);
      isProjectOpen.set(true);

      // 保存项目信息到持久化存储
      await projectPersistence.saveProject(dirHandle, dirHandle.name);

      return {
        success: true,
        message: `项目 "${dirHandle.name}" 已成功打开`
      };
    } catch (error) {
      console.error('打开项目失败:', error);
      return {
        success: false,
        message: error.message || '打开项目失败'
      };
    }
  },

  /**
   * 关闭当前项目
   */
  async closeProject() {
    projectRoot.set(null);
    projectPath.set('');
    projectTree.set([]);
    isProjectOpen.set(false);
    loadingDirectories.set(new Set());

    // 清除持久化存储
    await projectPersistence.clearProject();

    return {
      success: true,
      message: '项目已关闭'
    };
  },

  /**
   * 恢复上次打开的项目
   */
  async restoreLastProject() {
    try {
      const restoredProject = await projectPersistence.restoreProject();
      if (!restoredProject) {
        return { success: false, message: '没有找到上次打开的项目' };
      }

      // 如果能直接恢复handle
      if (restoredProject.handle && restoredProject.restored) {
        try {
          // 验证权限
          const permission = await restoredProject.handle.queryPermission();
          if (permission !== 'granted') {
            const requestPermission = await restoredProject.handle.requestPermission();
            if (requestPermission !== 'granted') {
              throw new Error('用户拒绝了访问权限');
            }
          }

          // 读取项目结构
          const structure = await readDirectoryStructure(restoredProject.handle);

          projectRoot.set(restoredProject.handle);
          projectPath.set(restoredProject.name);
          projectTree.set(structure);
          isProjectOpen.set(true);

          return {
            success: true,
            message: `项目 "${restoredProject.name}" 已自动恢复`,
            restored: true
          };
        } catch (error) {
          console.warn('自动恢复项目失败，需要用户重新选择:', error);
          // 清除无效的持久化信息
          await projectPersistence.clearProject();
        }
      }

      // 如果无法直接恢复，提示用户重新打开
      if (restoredProject.needsReopen) {
        return {
          success: false,
          message: `检测到上次打开的项目 "${restoredProject.name}"`,
          needsReopen: true,
          projectName: restoredProject.name
        };
      }

      return { success: false, message: '无法恢复上次打开的项目' };
    } catch (error) {
      console.error('恢复项目失败:', error);
      return {
        success: false,
        message: error.message || '恢复项目失败'
      };
    }
  },

  /**
   * 恢复指定项目（用于重新选择目录）
   * @param {string} expectedProjectName - 期望的项目名称
   */
  async restoreProjectBySelection(expectedProjectName) {
    try {
      const status = getFileSystemAccessStatus();
      if (!status.supported) {
        throw new Error(status.message);
      }

      const dirHandle = await openDirectoryPicker();
      const structure = await readDirectoryStructure(dirHandle);

      projectRoot.set(dirHandle);
      projectPath.set(dirHandle.name);
      projectTree.set(structure);
      isProjectOpen.set(true);

      // 保存项目信息到持久化存储
      await projectPersistence.saveProject(dirHandle, dirHandle.name);

      // 检查是否是期望的项目
      const isExpectedProject = dirHandle.name === expectedProjectName;

      return {
        success: true,
        message: isExpectedProject
          ? `项目 "${dirHandle.name}" 已成功恢复！`
          : `项目 "${dirHandle.name}" 已打开（注意：这可能不是之前的项目 "${expectedProjectName}"）`,
        isExpectedProject
      };
    } catch (error) {
      console.error('通过选择恢复项目失败:', error);
      return {
        success: false,
        message: error.message || '恢复项目失败'
      };
    }
  },

  /**
   * 懒加载目录子项
   * @param {string} itemPath - 目录路径
   * @param {FileSystemDirectoryHandle} dirHandle - 目录句柄
   */
  async loadDirectoryChildren(itemPath, dirHandle) {
    try {
      // 标记为正在加载
      loadingDirectories.update(set => {
        set.add(itemPath);
        return set;
      });

      const children = await loadDirectoryChildren(dirHandle, itemPath);

      // 更新项目树
      projectTree.update(tree => {
        return updateTreeItem(tree, itemPath, (item) => ({
          ...item,
          children,
          lazy: false
        }));
      });

      return {
        success: true,
        children
      };
    } catch (error) {
      console.error('加载目录失败:', error);
      return {
        success: false,
        message: error.message || '加载目录失败'
      };
    } finally {
      // 移除加载状态
      loadingDirectories.update(set => {
        set.delete(itemPath);
        return set;
      });
    }
  },

  /**
   * 刷新项目树
   */
  async refreshProject() {
    const root = get(projectRoot);
    if (!root) return;

    try {
      const structure = await readDirectoryStructure(root);
      projectTree.set(structure);
      return { success: true };
    } catch (error) {
      console.error('刷新项目失败:', error);
      return {
        success: false,
        message: error.message || '刷新项目失败'
      };
    }
  },

  /**
   * 在项目树中查找文件
   * @param {string} filePath - 文件路径
   */
  findFileInTree(filePath) {
    const tree = get(projectTree);
    return findItemInTree(tree, filePath);
  },

  /**
   * 创建新文件夹
   * @param {string} parentPath - 父目录路径（空字符串表示根目录）
   * @param {string} folderName - 文件夹名称
   * @param {FileSystemDirectoryHandle} parentHandle - 可选的父目录句柄
   */
  async createFolder(parentPath, folderName, parentHandle = null) {
    try {
      const root = get(projectRoot);
      if (!root) {
        throw new Error('没有打开的项目');
      }

      let targetParentHandle = parentHandle || root;

      // 如果没有提供parentHandle且不是根目录，找到父目录句柄
      if (!parentHandle && parentPath) {
        const parentItem = projectActions.findFileInTree(parentPath);
        if (!parentItem || parentItem.type !== 'folder') {
          throw new Error('找不到父目录');
        }
        targetParentHandle = parentItem.handle;
      }

      // 创建新文件夹
      const newDirHandle = await createDirectory(targetParentHandle, folderName);

      // 刷新项目树
      await projectActions.refreshProject();

      return {
        success: true,
        message: `文件夹 "${folderName}" 创建成功`,
        handle: newDirHandle
      };
    } catch (error) {
      console.error('创建文件夹失败:', error);
      return {
        success: false,
        message: error.message || '创建文件夹失败'
      };
    }
  },

  /**
   * 创建新文件
   * @param {string} parentPath - 父目录路径（空字符串表示根目录）
   * @param {string} fileName - 文件名
   * @param {string} content - 文件内容
   * @param {FileSystemDirectoryHandle} parentHandle - 可选的父目录句柄
   */
  async createFile(parentPath, fileName, content = '', parentHandle = null) {
    try {
      const root = get(projectRoot);
      if (!root) {
        throw new Error('没有打开的项目');
      }

      let targetParentHandle = parentHandle || root;

      // 如果没有提供parentHandle且不是根目录，找到父目录句柄
      if (!parentHandle && parentPath) {
        const parentItem = projectActions.findFileInTree(parentPath);
        if (!parentItem || parentItem.type !== 'folder') {
          throw new Error('找不到父目录');
        }
        targetParentHandle = parentItem.handle;
      }

      // 生成唯一文件名，避免重名冲突
      const uniqueFileName = await generateUniqueName(targetParentHandle, fileName, true);

      // 创建新文件
      const newFileHandle = await createFile(targetParentHandle, uniqueFileName, content);

      // 刷新项目树
      await projectActions.refreshProject();

      // 如果生成的名称与原名称不同，提示用户
      const message = uniqueFileName === fileName
        ? `文件 "${fileName}" 创建成功`
        : `文件已创建为 "${uniqueFileName}"（原名称 "${fileName}" 已存在）`;

      return {
        success: true,
        message: message,
        handle: newFileHandle,
        finalName: uniqueFileName
      };
    } catch (error) {
      console.error('创建文件失败:', error);
      return {
        success: false,
        message: error.message || '创建文件失败'
      };
    }
  },

  /**
   * 重命名文件或文件夹
   * @param {string} itemPath - 项目路径
   * @param {string} newName - 新名称
   * @param {FileSystemHandle} itemHandle - 项目句柄
   */
  async renameItem(itemPath, newName, itemHandle) {
    try {
      const root = get(projectRoot);
      if (!root) {
        throw new Error('没有打开的项目');
      }

      // 获取父目录信息
      const parentPath = itemPath.includes('/')
        ? itemPath.substring(0, itemPath.lastIndexOf('/'))
        : '';
      const oldName = itemPath.includes('/')
        ? itemPath.substring(itemPath.lastIndexOf('/') + 1)
        : itemPath;

      // 获取父目录句柄
      let parentHandle = root;
      if (parentPath) {
        const parentItem = projectActions.findFileInTree(parentPath);
        if (!parentItem || parentItem.type !== 'folder') {
          throw new Error('找不到父目录');
        }
        parentHandle = parentItem.handle;
      }

      // 生成唯一名称，避免重名冲突
      const isFile = itemHandle.kind === 'file';
      const uniqueNewName = await generateUniqueName(parentHandle, newName, isFile);

      // 执行重命名
      const newHandle = await renameItem(parentHandle, oldName, uniqueNewName, itemHandle);

      // 刷新项目树
      await projectActions.refreshProject();

      // 计算新路径
      const newPath = parentPath ? `${parentPath}/${uniqueNewName}` : uniqueNewName;

      // 如果生成的名称与原名称不同，提示用户
      const message = uniqueNewName === newName
        ? `"${oldName}" 已重命名为 "${newName}"`
        : `"${oldName}" 已重命名为 "${uniqueNewName}"（原名称 "${newName}" 已存在）`;

      return {
        success: true,
        message: message,
        oldPath: itemPath,
        newName: uniqueNewName,
        newPath: newPath,
        newHandle: newHandle
      };
    } catch (error) {
      console.error('重命名失败:', error);
      return {
        success: false,
        message: error.message || '重命名失败'
      };
    }
  },

  /**
   * 复制文件或文件夹
   * @param {string} sourcePath - 源路径
   * @param {string} targetPath - 目标目录路径（空字符串表示根目录）
   * @param {string} newName - 新名称
   * @param {FileSystemHandle} sourceHandle - 源句柄
   * @param {FileSystemDirectoryHandle} targetHandle - 目标目录句柄
   */
  async copyItem(sourcePath, targetPath, newName, sourceHandle, targetHandle = null) {
    try {
      const root = get(projectRoot);
      if (!root) {
        throw new Error('没有打开的项目');
      }

      // 获取目标父目录句柄
      let targetParentHandle = targetHandle || root;
      if (!targetHandle && targetPath) {
        const targetItem = projectActions.findFileInTree(targetPath);
        if (!targetItem || targetItem.type !== 'folder') {
          throw new Error('找不到目标目录');
        }
        targetParentHandle = targetItem.handle;
      }

      // 生成唯一名称，避免冲突
      const isFile = sourceHandle.kind === 'file';
      const uniqueName = await generateUniqueName(targetParentHandle, newName, isFile);

      // 执行复制
      await copyItem(sourceHandle, targetParentHandle, uniqueName);

      // 刷新项目树
      await projectActions.refreshProject();

      return {
        success: true,
        message: `"${sourceHandle.name}" 已复制为 "${uniqueName}"`,
        finalName: uniqueName
      };
    } catch (error) {
      console.error('复制失败:', error);
      return {
        success: false,
        message: error.message || '复制失败'
      };
    }
  },

  /**
   * 删除文件或文件夹
   * @param {string} itemPath - 项目路径
   * @param {FileSystemHandle} itemHandle - 项目句柄
   */
  async deleteItem(itemPath, itemHandle) {
    try {
      const root = get(projectRoot);
      if (!root) {
        throw new Error('没有打开的项目');
      }

      // 获取父目录信息
      const parentPath = itemPath.includes('/')
        ? itemPath.substring(0, itemPath.lastIndexOf('/'))
        : '';
      const itemName = itemPath.includes('/')
        ? itemPath.substring(itemPath.lastIndexOf('/') + 1)
        : itemPath;

      // 获取父目录句柄
      let parentHandle = root;
      if (parentPath) {
        const parentItem = projectActions.findFileInTree(parentPath);
        if (!parentItem || parentItem.type !== 'folder') {
          throw new Error('找不到父目录');
        }
        parentHandle = parentItem.handle;
      }

      // 执行删除
      await deleteItem(parentHandle, itemName);

      // 刷新项目树
      await projectActions.refreshProject();

      return {
        success: true,
        message: `"${itemName}" 已删除`
      };
    } catch (error) {
      console.error('删除失败:', error);
      return {
        success: false,
        message: error.message || '删除失败'
      };
    }
  }
};

/**
 * 递归更新树中的项目
 * @param {Array} tree - 文件树
 * @param {string} targetPath - 目标路径
 * @param {Function} updater - 更新函数
 * @returns {Array}
 */
function updateTreeItem(tree, targetPath, updater) {
  return tree.map(item => {
    if (item.path === targetPath) {
      return updater(item);
    }

    if (item.children && Array.isArray(item.children)) {
      return {
        ...item,
        children: updateTreeItem(item.children, targetPath, updater)
      };
    }

    return item;
  });
}

/**
 * 在树中查找项目
 * @param {Array} tree - 文件树
 * @param {string} targetPath - 目标路径
 * @returns {Object|null}
 */
function findItemInTree(tree, targetPath) {
  for (const item of tree) {
    if (item.path === targetPath) {
      return item;
    }

    if (item.children && Array.isArray(item.children)) {
      const found = findItemInTree(item.children, targetPath);
      if (found) return found;
    }
  }

  return null;
}

// 派生状态
export const hasProject = derived(isProjectOpen, $isProjectOpen => $isProjectOpen);
export const currentProjectName = derived(projectPath, $projectPath => $projectPath);

// 获取当前项目根目录句柄的便捷函数
export function getCurrentProjectRoot() {
  return get(projectRoot);
}

// 获取当前项目树的便捷函数
export function getCurrentProjectTree() {
  return get(projectTree);
}
