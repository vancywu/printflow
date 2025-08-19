import { writable, derived, get } from 'svelte/store';
import {
  openDirectoryPicker,
  readDirectoryStructure,
  loadDirectoryChildren,
  isFileSystemAccessSupported,
  getFileSystemAccessStatus,
  createDirectory,
  createFile
} from '../services/fileSystem.js';
import { dialog } from './modal.js';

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

      // 创建默认文件结构
      await createFile(projectDirHandle, 'index.html', `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${trimmedName}</title>
</head>
<body>
    <h1>欢迎来到 ${trimmedName}</h1>
    <p>这是你的新项目！</p>
</body>
</html>`);

      await createFile(projectDirHandle, 'main.js', `// ${trimmedName} 主文件
console.log('欢迎来到 ${trimmedName}!');

// 在这里编写你的代码
`);

      await createFile(projectDirHandle, 'style.css', `/* ${trimmedName} 样式文件 */
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f5f5f5;
}

h1 {
    color: #333;
    text-align: center;
}

p {
    color: #666;
    text-align: center;
    font-size: 16px;
}
`);

      // 读取项目结构并设置为当前项目
      const structure = await readDirectoryStructure(projectDirHandle);

      projectRoot.set(projectDirHandle);
      projectPath.set(projectDirHandle.name);
      projectTree.set(structure);
      isProjectOpen.set(true);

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
  closeProject() {
    projectRoot.set(null);
    projectPath.set('');
    projectTree.set([]);
    isProjectOpen.set(false);
    loadingDirectories.set(new Set());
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

      // 创建新文件
      const newFileHandle = await createFile(targetParentHandle, fileName, content);

      // 刷新项目树
      await projectActions.refreshProject();

      return {
        success: true,
        message: `文件 "${fileName}" 创建成功`,
        handle: newFileHandle
      };
    } catch (error) {
      console.error('创建文件失败:', error);
      return {
        success: false,
        message: error.message || '创建文件失败'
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
