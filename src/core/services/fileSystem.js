/**
 * 文件系统API包装器
 * 提供统一的文件操作接口
 */

/**
 * 检查浏览器是否支持File System Access API
 */
export function isFileSystemAccessSupported() {
  return 'showDirectoryPicker' in window && typeof window.showDirectoryPicker === 'function';
}

/**
 * 打开目录选择器
 * @returns {Promise<FileSystemDirectoryHandle>}
 */
export async function openDirectoryPicker() {
  if (!isFileSystemAccessSupported()) {
    throw new Error('File System Access API 不受支持');
  }

  try {
    // @ts-ignore - File System Access API 可能不在类型定义中
    const dirHandle = await window.showDirectoryPicker({
      mode: 'readwrite'
    });
    return dirHandle;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('用户取消了目录选择');
    }
    throw error;
  }
}

/**
 * 打开文件保存对话框
 * @param {string} suggestedName - 建议的文件名
 * @param {Object} options - 保存选项
 * @returns {Promise<FileSystemFileHandle>}
 */
export async function showSaveFilePicker(suggestedName = 'untitled.txt', options = {}) {
  if (!('showSaveFilePicker' in window)) {
    throw new Error('File System Access API 不受支持');
  }

  try {
    // @ts-ignore - File System Access API 可能不在类型定义中
    const fileHandle = await window.showSaveFilePicker({
      suggestedName,
      types: options.types || [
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
    return fileHandle;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('用户取消了文件保存');
    }
    throw error;
  }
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
  return await readDirectoryStructure(dirHandle, path, 0, 2); // 懒加载时只加载2层
}

/**
 * 读取文件内容
 * @param {FileSystemFileHandle} fileHandle - 文件句柄
 * @returns {Promise<string>}
 */
export async function readFileContent(fileHandle) {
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
  try {
    await dirHandle.getDirectoryHandle(dirName);
    return true;
  } catch (error) {
    return false;
  }
}
