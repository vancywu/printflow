/**
 * 文件系统API包装器
 * 提供统一的文件操作接口
 */

/**
 * 检查安全上下文状态
 * @returns {boolean} 是否在安全上下文中运行（HTTPS或localhost）
 */
export function isSecureContext() {
  return window.isSecureContext;
}

export function isElectronFsAvailable() {
  return (
    typeof window !== 'undefined' &&
    window.electronAPI &&
    typeof window.electronAPI.fsPickDirectory === 'function' &&
    typeof window.electronAPI.fsReadTree === 'function'
  );
}

let filePickerActive = false;
let filePickerPromise = null;
let filePickerTimeoutId = null;
const FILE_PICKER_STUCK_TIMEOUT_MS = 60_000;

function assertNoActiveFilePicker() {
  if (filePickerActive) {
    throw new Error('文件选择器已打开，请先完成当前选择操作');
  }
}

function markFilePickerActive() {
  filePickerActive = true;
  if (filePickerTimeoutId) {
    clearTimeout(filePickerTimeoutId);
  }
  filePickerTimeoutId = setTimeout(() => {
    console.warn('检测到文件选择器可能卡住，已自动解除锁定以允许重试');
    filePickerActive = false;
    filePickerPromise = null;
    filePickerTimeoutId = null;
  }, FILE_PICKER_STUCK_TIMEOUT_MS);
}

function clearFilePickerActive() {
  filePickerActive = false;
  filePickerPromise = null;
  if (filePickerTimeoutId) {
    clearTimeout(filePickerTimeoutId);
    filePickerTimeoutId = null;
  }
}

/**
 * 检查浏览器是否支持File System Access API
 * 不依赖于安全上下文，而是基于浏览器类型和版本
 * @returns {boolean} 是否支持API
 */
export function isFileSystemAccessSupported() {
  // 在安全上下文中，直接检查API是否存在
  if (window.isSecureContext) {
    return 'showDirectoryPicker' in window && typeof window.showDirectoryPicker === 'function';
  }

  // 在非安全上下文中，通过浏览器特征判断是否支持
  // File System Access API 主要在基于 Chromium 的浏览器中支持
  const userAgent = navigator.userAgent.toLowerCase();

  // 检查是否为支持的浏览器
  const isChrome = userAgent.includes('chrome') && !userAgent.includes('edg');
  const isEdge = userAgent.includes('edg');
  const isOpera = userAgent.includes('opr') || userAgent.includes('opera');

  // 基于 Chromium 的浏览器通常支持 File System Access API
  if (isChrome || isEdge || isOpera) {
    // 进一步检查版本号（Chrome 86+ 支持）
    const chromeMatch = userAgent.match(/chrome\/(\d+)/);
    if (chromeMatch) {
      const version = parseInt(chromeMatch[1]);
      return version >= 86;
    }
    return true;
  }

  // Firefox 和 Safari 目前不支持
  return false;
}

/**
 * 获取File System Access API的详细支持状态
 * @returns {Object} 包含详细状态信息的对象
 */
export function getFileSystemAccessStatus() {
  if (isElectronFsAvailable()) {
    return {
      supported: true,
      hasAPI: true,
      isSecureContext: true,
      message: 'Electron FS Bridge 可用'
    };
  }
  const hasAPI = isFileSystemAccessSupported();
  const isSecure = isSecureContext();

  return {
    supported: hasAPI && isSecure,
    hasAPI: hasAPI,
    isSecureContext: isSecure,
    message: getStatusMessage(hasAPI, isSecure)
  };
}

/**
 * 获取状态描述消息
 * @param {boolean} hasAPI - 是否有API支持
 * @param {boolean} isSecure - 是否在安全上下文中
 * @returns {string} 状态描述
 */
function getStatusMessage(hasAPI, isSecure) {
  if (!hasAPI && !isSecure) {
    return '浏览器不支持 File System Access API，且未在安全上下文中运行';
  }
  if (!hasAPI) {
    return '浏览器不支持 File System Access API，请使用支持此功能的现代浏览器';
  }
  if (!isSecure) {
    return 'File System Access API 需要在安全上下文中运行，请使用 HTTPS 或 localhost';
  }
  return 'File System Access API 可用';
}

/**
 * 打开目录选择器
 * @returns {Promise<FileSystemDirectoryHandle>}
 */
export async function openDirectoryPicker() {
  if (isElectronFsAvailable()) {
    const result = await window.electronAPI.fsPickDirectory();
    if (!result || !result.success) {
      if (result && result.canceled) {
        throw new Error('用户取消了目录选择');
      }
      throw new Error(result?.error || '打开目录选择器失败');
    }
    return result.path;
  }

  const status = getFileSystemAccessStatus();
  if (!status.supported) {
    throw new Error(status.message);
  }

  if (filePickerActive && filePickerPromise) {
    return await filePickerPromise;
  }

  assertNoActiveFilePicker();
  markFilePickerActive();

  filePickerPromise = (async () => {
    try {
      console.log('openDirectoryPicker: start');
      // @ts-ignore - File System Access API 可能不在类型定义中
      const dirHandle = await window.showDirectoryPicker({
        mode: 'read'
      });
      console.log('openDirectoryPicker: resolved', dirHandle?.name);
      return dirHandle;
    } catch (error) {
      console.log('openDirectoryPicker: rejected', error);
      if (error && error.name === 'NotAllowedError') {
        throw new Error('文件选择器已打开，请先完成当前选择操作');
      }
      if (error && error.name === 'AbortError') {
        throw new Error('用户取消了目录选择');
      }
      throw error;
    } finally {
      clearFilePickerActive();
    }
  })();

  return await filePickerPromise;
}

/**
 * 打开文件保存对话框
 * @param {string} suggestedName - 建议的文件名
 * @param {Object} options - 保存选项
 * @returns {Promise<FileSystemFileHandle>}
 */
export async function showSaveFilePicker(suggestedName = 'untitled.txt', options = {}) {
  if (isElectronFsAvailable()) {
    throw new Error('Electron 模式下不支持浏览器保存对话框');
  }
  const status = getFileSystemAccessStatus();
  if (!status.supported) {
    throw new Error(status.message);
  }

  if (filePickerActive && filePickerPromise) {
    return await filePickerPromise;
  }

  assertNoActiveFilePicker();
  markFilePickerActive();

  filePickerPromise = (async () => {
    try {
      console.log('showSaveFilePicker: start', suggestedName);
      // @ts-ignore - File System Access API 可能不在类型定义中
      const fileHandle = await window.showSaveFilePicker({
        suggestedName,
        types: options.types || [
          {
            description: 'Blockly建模文件',
            accept: {
              'application/json': ['.bly'],
            },
          },
          {
            description: '文本文件',
            accept: {
              'text/plain': ['.txt'],
              'text/javascript': ['.js'],
              'text/html': ['.html'],
              'text/css': ['.css'],
              'application/json': ['.json'],
            },
          },
        ],
      });
      console.log('showSaveFilePicker: resolved', fileHandle?.name);
      return fileHandle;
    } catch (error) {
      console.log('showSaveFilePicker: rejected', error);
      if (error && error.name === 'NotAllowedError') {
        throw new Error('文件选择器已打开，请先完成当前选择操作');
      }
      if (error && error.name === 'AbortError') {
        throw new Error('用户取消了文件保存');
      }
      throw error;
    } finally {
      clearFilePickerActive();
    }
  })();

  return await filePickerPromise;
}

/**
 * 递归读取目录结构
 * @param {FileSystemDirectoryHandle} dirHandle - 目录句柄
 * @param {string} path - 当前路径
 * @param {number} depth - 当前深度
 * @param {number} maxDepth - 最大深度（超过此深度使用懒加载）
 * @returns {Promise<Object>}
 */
export async function readDirectoryStructure(dirHandle, path = '', depth = 0, maxDepth = 3) {
  if (isElectronFsAvailable()) {
    const rootPath = String(dirHandle || '');
    const result = await window.electronAPI.fsReadTree({ rootPath, maxDepth });
    if (!result || !result.success) {
      throw new Error(result?.error || '读取目录失败');
    }
    const tree = result.tree || [];
    return mapElectronFsTree(tree);
  }
  const items = [];

  try {
    for await (const [name, handle] of dirHandle.entries()) {
      // 跳过隐藏文件和系统文件
      if (name.startsWith('.') || name.startsWith('$')) {
        continue;
      }

      const itemPath = path ? `${path}/${name}` : name;
      const item = {
        id: itemPath,
        name: name,
        path: itemPath,
        handle: handle,
        type: handle.kind === 'directory' ? 'folder' : 'file'
      };

      if (handle.kind === 'directory') {
        // 如果深度超过限制，标记为需要懒加载
        if (depth >= maxDepth) {
          item.lazy = true;
          item.children = null;
        } else {
          // 递归读取子目录，类型断言确保是目录句柄
          const dirHandle = /** @type {FileSystemDirectoryHandle} */ (handle);
          item.children = await readDirectoryStructure(dirHandle, itemPath, depth + 1, maxDepth);
        }
      } else {
        // 对于文件，添加扩展名信息
        const lastDot = name.lastIndexOf('.');
        if (lastDot > 0) {
          item.extension = name.substring(lastDot + 1).toLowerCase();
        }
      }

      items.push(item);
    }
  } catch (error) {
    console.error('读取目录失败:', error);
    throw error;
  }

  // 排序：文件夹在前，然后按名称排序
  return items.sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === 'folder' ? -1 : 1;
    }
    return a.name.localeCompare(b.name, 'zh-CN', { numeric: true });
  });
}

/**
 * 懒加载目录子项
 * @param {FileSystemDirectoryHandle} dirHandle - 目录句柄
 * @param {string} path - 目录路径
 * @returns {Promise<Array>}
 */
export async function loadDirectoryChildren(dirHandle, path) {
  if (isElectronFsAvailable()) {
    const rootPath = String(dirHandle || '');
    const result = await window.electronAPI.fsReadTree({ rootPath, maxDepth: 2 });
    if (!result || !result.success) {
      throw new Error(result?.error || '读取目录失败');
    }

    const children = result.tree || [];
    const prefix = path ? String(path) : '';
    return mapElectronFsTree(children, prefix);
  }
  return await readDirectoryStructure(dirHandle, path, 0, 2); // 懒加载时只加载2层
}

/**
 * 递归映射 Electron 返回的树，填充 handle 和完整路径
 * @param {Array} items
 * @param {string} prefix
 */
function mapElectronFsTree(items, prefix = '') {
  const normalizedPrefix = prefix ? String(prefix).replace(/\\/g, '/') : '';
  return (items || []).map((item) => {
    const basePath = String(item.path || item.id || '').replace(/\\/g, '/');
    const fullPath =
      normalizedPrefix && basePath.startsWith(normalizedPrefix)
        ? basePath
        : normalizedPrefix
          ? `${normalizedPrefix}/${basePath}`.replace(/\/{2,}/g, '/')
          : basePath;
    return {
      ...item,
      id: fullPath,
      path: fullPath,
      handle: item.fsPath || item.handle || '',
      children: item.children ? mapElectronFsTree(item.children, fullPath) : item.children,
    };
  });
}

/**
 * 读取文件内容
 * @param {FileSystemFileHandle} fileHandle - 文件句柄
 * @returns {Promise<string>}
 */
export async function readFileContent(fileHandle) {
  if (isElectronFsAvailable()) {
    const filePath = String(fileHandle || '');
    const result = await window.electronAPI.fsReadFile({ filePath });
    if (!result || !result.success) {
      throw new Error(result?.error || '读取文件失败');
    }
    return String(result.content ?? '');
  }
  try {
    const file = await fileHandle.getFile();
    return await file.text();
  } catch (error) {
    console.error('读取文件失败:', error);
    throw error;
  }
}

/**
 * 写入文件内容
 * @param {FileSystemFileHandle} fileHandle - 文件句柄
 * @param {string} content - 文件内容
 * @returns {Promise<void>}
 */
export async function writeFileContent(fileHandle, content) {
  if (isElectronFsAvailable()) {
    const filePath = String(fileHandle || '');
    const result = await window.electronAPI.fsWriteFile({ filePath, content });
    if (!result || !result.success) {
      throw new Error(result?.error || '写入文件失败');
    }
    return;
  }
  try {
    const writable = await fileHandle.createWritable();
    await writable.write(content);
    await writable.close();
  } catch (error) {
    console.error('写入文件失败:', error);
    throw error;
  }
}

/**
 * 创建新文件
 * @param {FileSystemDirectoryHandle} dirHandle - 目录句柄
 * @param {string} fileName - 文件名
 * @param {string} content - 文件内容
 * @returns {Promise<FileSystemFileHandle>}
 */
export async function createFile(dirHandle, fileName, content = '') {
  if (isElectronFsAvailable()) {
    const dirPath = String(dirHandle || '');
    const result = await window.electronAPI.fsCreateFile({ dirPath, fileName, content });
    if (!result || !result.success) {
      throw new Error(result?.error || '创建文件失败');
    }
    return result.path;
  }
  try {
    const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
    await writeFileContent(fileHandle, content);
    return fileHandle;
  } catch (error) {
    console.error('创建文件失败:', error);
    throw error;
  }
}

/**
 * 创建新目录
 * @param {FileSystemDirectoryHandle} dirHandle - 父目录句柄
 * @param {string} dirName - 目录名
 * @returns {Promise<FileSystemDirectoryHandle>}
 */
export async function createDirectory(dirHandle, dirName) {
  if (isElectronFsAvailable()) {
    const parentPath = String(dirHandle || '');
    const result = await window.electronAPI.fsCreateDir({ parentPath, dirName });
    if (!result || !result.success) {
      throw new Error(result?.error || '创建目录失败');
    }
    return result.path;
  }
  try {
    const newDirHandle = await dirHandle.getDirectoryHandle(dirName, { create: true });
    return newDirHandle;
  } catch (error) {
    console.error('创建目录失败:', error);
    throw error;
  }
}

/**
 * 删除文件或目录
 * @param {FileSystemDirectoryHandle} parentHandle - 父目录句柄
 * @param {string} name - 要删除的文件或目录名
 * @returns {Promise<void>}
 */
export async function deleteItem(parentHandle, name) {
  if (isElectronFsAvailable()) {
    const targetPath = name ? `${String(parentHandle || '')}/${String(name)}` : String(parentHandle || '');
    const result = await window.electronAPI.fsDelete({ targetPath, recursive: true });
    if (!result || !result.success) {
      throw new Error(result?.error || '删除失败');
    }
    return;
  }
  try {
    await parentHandle.removeEntry(name, { recursive: true });
  } catch (error) {
    console.error('删除失败:', error);
    throw error;
  }
}

/**
 * 检查文件是否存在
 * @param {FileSystemDirectoryHandle} dirHandle - 目录句柄
 * @param {string} fileName - 文件名
 * @returns {Promise<boolean>}
 */
export async function fileExists(dirHandle, fileName) {
  if (isElectronFsAvailable()) {
    const targetPath = `${String(dirHandle || '')}/${String(fileName)}`;
    const result = await window.electronAPI.fsExists({ targetPath });
    if (!result || !result.success) return false;
    return !!result.exists;
  }
  try {
    await dirHandle.getFileHandle(fileName);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 检查目录是否存在
 * @param {FileSystemDirectoryHandle} dirHandle - 父目录句柄
 * @param {string} dirName - 目录名
 * @returns {Promise<boolean>}
 */
export async function directoryExists(dirHandle, dirName) {
  if (isElectronFsAvailable()) {
    const targetPath = `${String(dirHandle || '')}/${String(dirName)}`;
    const result = await window.electronAPI.fsExists({ targetPath });
    if (!result || !result.success) return false;
    return !!result.exists;
  }
  try {
    await dirHandle.getDirectoryHandle(dirName);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 检查文件或目录是否存在
 * @param {FileSystemDirectoryHandle} dirHandle - 父目录句柄
 * @param {string} itemName - 项目名称
 * @returns {Promise<boolean>}
 */
export async function itemExists(dirHandle, itemName) {
  try {
    // 尝试获取文件句柄
    await dirHandle.getFileHandle(itemName);
    return true;
  } catch (fileError) {
    try {
      // 尝试获取目录句柄
      await dirHandle.getDirectoryHandle(itemName);
      return true;
    } catch (dirError) {
      return false;
    }
  }
}

/**
 * 生成唯一的文件/目录名称
 * @param {FileSystemDirectoryHandle} targetDir - 目标目录句柄
 * @param {string} baseName - 基础名称
 * @param {boolean} isFile - 是否为文件
 * @returns {Promise<string>} 唯一的名称
 */
export async function generateUniqueName(targetDir, baseName, isFile = false) {
  let name = baseName;
  let counter = 1;

  // 检查基础名称是否已存在
  if (!(await itemExists(targetDir, name))) {
    return name;
  }

  // 如果是文件，分离文件名和扩展名
  if (isFile) {
    const lastDotIndex = baseName.lastIndexOf('.');
    let nameWithoutExt = baseName;
    let extension = '';

    if (lastDotIndex > 0) {
      nameWithoutExt = baseName.substring(0, lastDotIndex);
      extension = baseName.substring(lastDotIndex);
    }

    // 尝试生成唯一名称
    while (await itemExists(targetDir, name)) {
      name = `${nameWithoutExt} (${counter})${extension}`;
      counter++;

      // 防止无限循环，最多尝试1000次
      if (counter > 1000) {
        const timestamp = Date.now();
        name = `${nameWithoutExt}_${timestamp}${extension}`;
        break;
      }
    }
  } else {
    // 对于文件夹
    while (await itemExists(targetDir, name)) {
      name = `${baseName} (${counter})`;
      counter++;

      // 防止无限循环，最多尝试1000次
      if (counter > 1000) {
        const timestamp = Date.now();
        name = `${baseName}_${timestamp}`;
        break;
      }
    }
  }

  return name;
}

/**
 * 重命名文件或目录
 * @param {FileSystemDirectoryHandle} parentHandle - 父目录句柄
 * @param {string} oldName - 旧名称
 * @param {string} newName - 新名称
 * @param {FileSystemHandle} itemHandle - 要重命名的项目句柄
 * @returns {Promise<FileSystemHandle>}
 */
export async function renameItem(parentHandle, oldName, newName, itemHandle) {
  if (isElectronFsAvailable()) {
    const parentPath = String(parentHandle || '');
    const oldPath = `${parentPath}/${String(oldName)}`;
    const newPath = `${parentPath}/${String(newName)}`;
    const result = await window.electronAPI.fsRename({ oldPath, newPath });
    if (!result || !result.success) {
      throw new Error(result?.error || '重命名失败');
    }
    return /** @type {any} */ (newPath);
  }
  try {
    if (itemHandle.kind === 'file') {
      // 重命名文件：读取内容 -> 创建新文件 -> 删除旧文件
      const fileHandle = /** @type {FileSystemFileHandle} */ (itemHandle);
      const content = await readFileContent(fileHandle);
      const newFileHandle = await createFile(parentHandle, newName, content);
      await deleteItem(parentHandle, oldName);
      return newFileHandle;
    } else if (itemHandle.kind === 'directory') {
      // 重命名目录：创建新目录 -> 复制内容 -> 删除旧目录
      const dirHandle = /** @type {FileSystemDirectoryHandle} */ (itemHandle);
      const newDirHandle = await createDirectory(parentHandle, newName);
      await copyDirectoryContents(dirHandle, newDirHandle);
      await deleteItem(parentHandle, oldName);
      return newDirHandle;
    }
    throw new Error('不支持的项目类型');
  } catch (error) {
    console.error('重命名失败:', error);
    throw error;
  }
}

/**
 * 复制文件或目录
 * @param {FileSystemHandle} sourceHandle - 源句柄
 * @param {FileSystemDirectoryHandle} targetParentHandle - 目标父目录句柄
 * @param {string} newName - 新名称
 * @returns {Promise<FileSystemHandle>}
 */
export async function copyItem(sourceHandle, targetParentHandle, newName) {
  if (isElectronFsAvailable()) {
    const sourcePath = String(sourceHandle || '');
    const targetPath = `${String(targetParentHandle || '')}/${String(newName)}`;
    const result = await window.electronAPI.fsCopy({ sourcePath, targetPath });
    if (!result || !result.success) {
      throw new Error(result?.error || '复制失败');
    }
    return /** @type {any} */ (targetPath);
  }
  try {
    if (sourceHandle.kind === 'file') {
      // 复制文件
      const fileHandle = /** @type {FileSystemFileHandle} */ (sourceHandle);
      const content = await readFileContent(fileHandle);
      return await createFile(targetParentHandle, newName, content);
    } else if (sourceHandle.kind === 'directory') {
      // 复制目录
      const dirHandle = /** @type {FileSystemDirectoryHandle} */ (sourceHandle);
      const newDirHandle = await createDirectory(targetParentHandle, newName);
      await copyDirectoryContents(dirHandle, newDirHandle);
      return newDirHandle;
    }
    throw new Error('不支持的项目类型');
  } catch (error) {
    console.error('复制失败:', error);
    throw error;
  }
}

/**
 * 递归复制目录内容
 * @param {FileSystemDirectoryHandle} sourceDir - 源目录句柄
 * @param {FileSystemDirectoryHandle} targetDir - 目标目录句柄
 * @returns {Promise<void>}
 */
async function copyDirectoryContents(sourceDir, targetDir) {
  try {
    for await (const [name, handle] of sourceDir.entries()) {
      // 跳过隐藏文件和系统文件
      if (name.startsWith('.') || name.startsWith('$')) {
        continue;
      }

      if (handle.kind === 'file') {
        const fileHandle = /** @type {FileSystemFileHandle} */ (handle);
        const content = await readFileContent(fileHandle);
        await createFile(targetDir, name, content);
      } else if (handle.kind === 'directory') {
        const dirHandle = /** @type {FileSystemDirectoryHandle} */ (handle);
        const newSubDir = await createDirectory(targetDir, name);
        await copyDirectoryContents(dirHandle, newSubDir);
      }
    }
  } catch (error) {
    console.error('复制目录内容失败:', error);
    throw error;
  }
}

/**
 * 获取目标的绝对路径
 * 直接处理绝对路径句柄
 * @param {string} targetPathOrHandle - 绝对路径或句柄
 */
export async function getAbsolutePath(targetPathOrHandle) {
  if (!isElectronFsAvailable()) {
    throw new Error('仅在桌面应用中可用');
  }
  const targetPath = String(targetPathOrHandle || '');
  if (!targetPath) {
    throw new Error('路径为空');
  }
  // 直接返回标准化后的绝对路径
  return targetPath.replace(/\\/g, '/');
}

/**
 * 在系统资源管理器中显示/打开目标路径
 * @param {string} targetPath - 文件或文件夹的绝对路径
 */
export async function revealInSystemExplorer(targetPath) {
  if (!targetPath) throw new Error('路径为空');
  if (!isElectronFsAvailable()) {
    throw new Error('仅在桌面应用中可用');
  }
  const result = await window.electronAPI.fsReveal({ targetPath });
  if (!result?.success) {
    throw new Error(result?.error || '打开资源管理器失败');
  }
  return true;
}
