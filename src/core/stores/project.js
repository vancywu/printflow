import { writable, derived, get } from 'svelte/store';
import {
  openDirectoryPicker,
  readDirectoryStructure,
  loadDirectoryChildren,
  isFileSystemAccessSupported,
  getFileSystemAccessStatus,
  isElectronFsAvailable,
  createDirectory,
  createFile,
  renameItem,
  copyItem,
  generateUniqueName,
  deleteItem
} from '../services/fileSystem.js';
import { dialog } from './modal.js';
import { i18nActions } from '../../features/settings/i18n/index.js';
import { uiActions } from './ui.js';

// 持久化相关常量
const PROJECT_STORAGE_KEY = 'printflow3d-last-project';

function getBaseName(p) {
  const s = String(p || '');
  const normalized = s.replace(/\\/g, '/');
  const parts = normalized.split('/').filter(Boolean);
  return parts.length ? parts[parts.length - 1] : '';
}

// 项目持久化服务
const projectPersistence = {
  /**
   * 保存项目信息到 IndexedDB
   * @param {FileSystemDirectoryHandle} handle - 项目目录句柄
   * @param {string} projectName - 项目名称
   */
  async saveProject(handle, projectName) {
    try {
      if (!handle) return;

      const isElectron = isElectronFsAvailable();
      const name = isElectron ? (projectName || getBaseName(handle)) : (projectName || handle.name);
      if (!name) return;

      // 保存项目信息到 localStorage（基本信息）
      const projectInfo = {
        name: name,
        timestamp: Date.now(),
        hasHandle: !isElectron,
        path: isElectron ? String(handle) : undefined
      };
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projectInfo));

      // 保存 handle 到 IndexedDB
      if (!isElectron && 'indexedDB' in window) {
        const db = await openProjectDB();
        const transaction = db.transaction(['projectHandles'], 'readwrite');
        const store = transaction.objectStore('projectHandles');
        await store.put(handle, 'lastProject');
        db.close();
      }
    } catch (error) {
      console.warn(i18nActions.getTranslation('project.persistence.saveProjectFailed') + ':', error);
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

      if (isElectronFsAvailable()) {
        if (projectInfo.path) {
          return {
            handle: projectInfo.path,
            name: projectInfo.name,
            restored: true
          };
        }
        return {
          name: projectInfo.name,
          timestamp: projectInfo.timestamp,
          needsReopen: true
        };
      }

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
                console.warn(i18nActions.getTranslation('project.persistence.permissionVerifyFailed') + ':', permissionError);
                // 权限问题，清除无效的句柄
                await projectPersistence.clearProject();
              }
            } else {
              console.warn(i18nActions.getTranslation('project.persistence.handleInvalidFromIndexedDB'));
              // 清除无效的句柄
              await projectPersistence.clearProject();
            }
          }
        } catch (error) {
          console.warn(i18nActions.getTranslation('project.persistence.restoreHandleFromIndexedDBFailed') + ':', error);
        }
      }

      // 如果无法恢复 handle，返回项目信息供用户选择
      return {
        name: projectInfo.name,
        timestamp: projectInfo.timestamp,
        needsReopen: true
      };
    } catch (error) {
      console.warn(i18nActions.getTranslation('project.persistence.restoreProjectFailed') + ':', error);
      return null;
    }
  },

  /**
   * 清除保存的项目信息
   */
  async clearProject() {
    try {
      localStorage.removeItem(PROJECT_STORAGE_KEY);

      if (!isElectronFsAvailable() && 'indexedDB' in window) {
        const db = await openProjectDB();
        const transaction = db.transaction(['projectHandles'], 'readwrite');
        const store = transaction.objectStore('projectHandles');
        await store.delete('lastProject');
        db.close();
      }
    } catch (error) {
      console.warn(i18nActions.getTranslation('project.persistence.clearProjectFailed') + ':', error);
    }
  }
};

/**
 * 打开项目数据库
 */
function openProjectDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('PrintFlow3D-Projects', 1);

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

async function ensureDirectoryReadwritePermission(dirHandle) {
  if (isElectronFsAvailable()) {
    return;
  }
  if (!dirHandle || typeof dirHandle.queryPermission !== 'function') {
    return;
  }

  const permission = await dirHandle.queryPermission({ mode: 'readwrite' });
  if (permission === 'granted') {
    return;
  }

  const request = await dirHandle.requestPermission({ mode: 'readwrite' });
  if (request !== 'granted') {
    throw new Error(i18nActions.getTranslation('project.operations.permissionDenied'));
  }
}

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
      uiActions.startDirectoryPickerWait(60);
      const dirHandle = await openDirectoryPicker();

      uiActions.stopDirectoryPickerWait();

      await ensureDirectoryReadwritePermission(dirHandle);

      // 提示用户输入项目名称
      const projectName = await dialog.prompt(
        i18nActions.getTranslation('project.operations.enterProjectName'),
        i18nActions.getTranslation('project.operations.defaultProjectName'),
        i18nActions.getTranslation('project.newProject'),
        i18nActions.getTranslation('project.operations.projectNameTitle')
      );
      if (!projectName || !projectName.trim()) {
        throw new Error(i18nActions.getTranslation('project.operations.projectNameEmpty'));
      }

      // 验证项目名称
      const trimmedName = projectName.trim();
      if (!/^[a-zA-Z0-9_\-\u4e00-\u9fa5]+$/.test(trimmedName)) {
        throw new Error(i18nActions.getTranslation('project.operations.projectNameInvalid'));
      }

      // 创建项目目录
      const projectDirHandle = await createDirectory(dirHandle, trimmedName);

      // 读取项目结构并设置为当前项目
      const structure = await readDirectoryStructure(projectDirHandle);

      projectRoot.set(projectDirHandle);
      projectPath.set(isElectronFsAvailable() ? getBaseName(projectDirHandle) : projectDirHandle.name);
      projectTree.set(structure);
      isProjectOpen.set(true);

      // 保存项目信息到持久化存储
      await projectPersistence.saveProject(projectDirHandle, trimmedName);

      return {
        success: true,
        message: i18nActions.getTranslation('project.operations.projectCreatedSuccess', { name: trimmedName })
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.operations.createProjectFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.operations.createProjectFailed')
      };
    } finally {
      uiActions.stopDirectoryPickerWait();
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

      uiActions.startDirectoryPickerWait(60);
      const dirHandle = await openDirectoryPicker();

      uiActions.stopDirectoryPickerWait();

      await ensureDirectoryReadwritePermission(dirHandle);
      return this.openProjectWithHandle(dirHandle);
    } catch (error) {
      console.error(i18nActions.getTranslation('project.operations.openProjectFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.operations.openProjectFailed')
      };
    } finally {
      uiActions.stopDirectoryPickerWait();
    }
  },

  /**
   * 使用已有的目录句柄打开项目
   * @param {FileSystemDirectoryHandle} dirHandle - 目录句柄
   */
  async openProjectWithHandle(dirHandle) {
    try {
      const status = getFileSystemAccessStatus();
      if (!status.supported) {
        throw new Error(status.message);
      }

      await ensureDirectoryReadwritePermission(dirHandle);

      const structure = await readDirectoryStructure(dirHandle);

      projectRoot.set(dirHandle);
      projectPath.set(isElectronFsAvailable() ? getBaseName(dirHandle) : dirHandle.name);
      projectTree.set(structure);
      isProjectOpen.set(true);

      // 保存项目信息到持久化存储
      await projectPersistence.saveProject(dirHandle, isElectronFsAvailable() ? getBaseName(dirHandle) : dirHandle.name);

      return {
        success: true,
        message: i18nActions.getTranslation('project.operations.projectOpenedSuccess', { name: isElectronFsAvailable() ? getBaseName(dirHandle) : dirHandle.name })
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.operations.openProjectFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.operations.openProjectFailed')
      };
    }
  },

  /**
   * 关闭当前项目
   */
  async closeProject() {
    // 先关闭所有已打开的编辑文件
    try {
      const { openFiles, fileActions } = await import('./files.js');
      let currentOpenFiles = [];
      openFiles.subscribe(v => { currentOpenFiles = v || []; })();
      for (const f of currentOpenFiles) {
        try { fileActions.closeFile(f); } catch { }
      }
    } catch { }

    projectRoot.set(null);
    projectPath.set('');
    projectTree.set([]);
    isProjectOpen.set(false);
    loadingDirectories.set(new Set());

    // 清除持久化存储
    await projectPersistence.clearProject();

    return {
      success: true,
      message: i18nActions.getTranslation('project.operations.projectClosed')
    };
  },

  /**
   * 恢复上次打开的项目
   */
  async restoreLastProject() {
    try {
      const restoredProject = await projectPersistence.restoreProject();
      if (!restoredProject) {
        return { success: false, message: i18nActions.getTranslation('project.operations.noLastProjectFound') };
      }

      if (isElectronFsAvailable()) {
        if (restoredProject.handle && restoredProject.restored) {
          try {
            const structure = await readDirectoryStructure(restoredProject.handle);

            projectRoot.set(restoredProject.handle);
            projectPath.set(restoredProject.name);
            projectTree.set(structure);
            isProjectOpen.set(true);

            return {
              success: true,
              message: i18nActions.getTranslation('project.operations.projectAutoRestored', { name: restoredProject.name }),
              restored: true
            };
          } catch (error) {
            console.warn(i18nActions.getTranslation('project.operations.autoRestoreFailed') + ':', error);
            await projectPersistence.clearProject();
          }
        }

        if (restoredProject.needsReopen) {
          return {
            success: false,
            message: i18nActions.getTranslation('project.operations.lastProjectDetected', { name: restoredProject.name }),
            needsReopen: true,
            projectName: restoredProject.name
          };
        }

        return { success: false, message: i18nActions.getTranslation('project.operations.cannotRestoreProject') };
      }

      // 如果能直接恢复handle
      if (restoredProject.handle && restoredProject.restored) {
        try {
          // 验证权限
          const permission = await restoredProject.handle.queryPermission();
          if (permission !== 'granted') {
            const requestPermission = await restoredProject.handle.requestPermission();
            if (requestPermission !== 'granted') {
              throw new Error(i18nActions.getTranslation('project.operations.permissionDenied'));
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
            message: i18nActions.getTranslation('project.operations.projectAutoRestored', { name: restoredProject.name }),
            restored: true
          };
        } catch (error) {
          console.warn(i18nActions.getTranslation('project.operations.autoRestoreFailed') + ':', error);
          // 清除无效的持久化信息
          await projectPersistence.clearProject();
        }
      }

      // 如果无法直接恢复，提示用户重新打开
      if (restoredProject.needsReopen) {
        return {
          success: false,
          message: i18nActions.getTranslation('project.operations.lastProjectDetected', { name: restoredProject.name }),
          needsReopen: true,
          projectName: restoredProject.name
        };
      }

      return { success: false, message: i18nActions.getTranslation('project.operations.cannotRestoreProject') };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.operations.restoreProjectFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.operations.restoreProjectFailed')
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

      uiActions.startDirectoryPickerWait(60);
      const dirHandle = await openDirectoryPicker();

      uiActions.stopDirectoryPickerWait();

      await ensureDirectoryReadwritePermission(dirHandle);
      const structure = await readDirectoryStructure(dirHandle);

      projectRoot.set(dirHandle);
      projectPath.set(isElectronFsAvailable() ? getBaseName(dirHandle) : dirHandle.name);
      projectTree.set(structure);
      isProjectOpen.set(true);

      // 保存项目信息到持久化存储
      await projectPersistence.saveProject(dirHandle, isElectronFsAvailable() ? getBaseName(dirHandle) : dirHandle.name);

      // 检查是否是期望的项目
      const openedName = isElectronFsAvailable() ? getBaseName(dirHandle) : dirHandle.name;
      const isExpectedProject = openedName === expectedProjectName;

      return {
        success: true,
        message: isExpectedProject
          ? i18nActions.getTranslation('project.operations.projectRestoredBySelection', { name: openedName })
          : i18nActions.getTranslation('project.operations.projectOpenedDifferent', { name: openedName, expectedName: expectedProjectName }),
        isExpectedProject
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.operations.restoreBySelectionFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.operations.restoreProjectFailed')
      };
    } finally {
      uiActions.stopDirectoryPickerWait();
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
      console.error(i18nActions.getTranslation('project.operations.loadDirectoryFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.operations.loadDirectoryFailed')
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
      console.error(i18nActions.getTranslation('project.operations.refreshProjectFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.operations.refreshProjectFailed')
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
        throw new Error(i18nActions.getTranslation('project.operations.noProjectOpened'));
      }

      let targetParentHandle = parentHandle || root;

      // 如果没有提供parentHandle且不是根目录，找到父目录句柄
      if (!parentHandle && parentPath) {
        const parentItem = projectActions.findFileInTree(parentPath);
        if (!parentItem || parentItem.type !== 'folder') {
          throw new Error(i18nActions.getTranslation('project.operations.parentDirectoryNotFound'));
        }
        targetParentHandle = parentItem.handle;
      }

      // 创建新文件夹
      const newDirHandle = await createDirectory(targetParentHandle, folderName);

      // 刷新项目树
      await projectActions.refreshProject();

      return {
        success: true,
        message: i18nActions.getTranslation('project.folder.createSuccess', { name: folderName }),
        handle: newDirHandle
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.folder.createFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.folder.createFailed')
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
        throw new Error(i18nActions.getTranslation('project.operations.noProjectOpened'));
      }

      let targetParentHandle = parentHandle || root;

      // 如果没有提供parentHandle且不是根目录，找到父目录句柄
      if (!parentHandle && parentPath) {
        const parentItem = projectActions.findFileInTree(parentPath);
        if (!parentItem || parentItem.type !== 'folder') {
          throw new Error(i18nActions.getTranslation('project.operations.parentDirectoryNotFound'));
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
        ? i18nActions.getTranslation('project.file.createSuccess', { name: fileName })
        : i18nActions.getTranslation('project.file.createSuccessRenamed', { newName: uniqueFileName, oldName: fileName });

      return {
        success: true,
        message: message,
        handle: newFileHandle,
        finalName: uniqueFileName
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.file.createFailed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.file.createFailed')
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
        throw new Error(i18nActions.getTranslation('project.operations.noProjectOpened'));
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
          throw new Error(i18nActions.getTranslation('project.operations.parentDirectoryNotFound'));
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
        ? i18nActions.getTranslation('project.rename.success', { oldName, newName })
        : i18nActions.getTranslation('project.rename.successRenamed', { oldName, newName: uniqueNewName, originalName: newName });

      return {
        success: true,
        message: message,
        oldPath: itemPath,
        newName: uniqueNewName,
        newPath: newPath,
        newHandle: newHandle
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.rename.failed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.rename.failed')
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
        throw new Error(i18nActions.getTranslation('project.operations.noProjectOpened'));
      }

      // 获取目标父目录句柄
      let targetParentHandle = targetHandle || root;
      if (!targetHandle && targetPath) {
        const targetItem = projectActions.findFileInTree(targetPath);
        if (!targetItem || targetItem.type !== 'folder') {
          throw new Error(i18nActions.getTranslation('project.operations.parentDirectoryNotFound'));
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
        message: i18nActions.getTranslation('project.copy.success', { oldName: sourceHandle.name, newName: uniqueName }),
        finalName: uniqueName
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.copy.failed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.copy.failed')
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
        throw new Error(i18nActions.getTranslation('project.operations.noProjectOpened'));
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
          throw new Error(i18nActions.getTranslation('project.operations.parentDirectoryNotFound'));
        }
        parentHandle = parentItem.handle;
      }

      // 执行删除
      await deleteItem(parentHandle, itemName);

      // 刷新项目树
      await projectActions.refreshProject();

      return {
        success: true,
        message: i18nActions.getTranslation('project.delete.success', { name: itemName })
      };
    } catch (error) {
      console.error(i18nActions.getTranslation('project.delete.failed') + ':', error);
      return {
        success: false,
        message: error.message || i18nActions.getTranslation('project.delete.failed')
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
