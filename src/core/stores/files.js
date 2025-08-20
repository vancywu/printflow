import { writable } from 'svelte/store';
import { writeFileContent, showSaveFilePicker } from '../services/fileSystem.js';

// 文件相关的状态管理
export const openFiles = writable([]);
export const activeFile = writable(null);

// 文件树状态
export const fileTree = writable([
  {
    id: 'src',
    name: 'src',
    type: 'folder',
    children: [
      {
        id: 'app.js',
        name: 'App.js',
        type: 'file',
        content: '// 欢迎使用BlocklyIDE\nconsole.log("Hello World!");',
      },
      {
        id: 'index.js',
        name: 'index.js',
        type: 'file',
        content:
          '// 主入口文件\nimport App from "./App.js";\n\nconst app = new App();\napp.start();',
      },
    ],
  },
  {
    id: 'public',
    name: 'public',
    type: 'folder',
    children: [
      {
        id: 'index.html',
        name: 'index.html',
        type: 'file',
        content:
          '<!DOCTYPE html>\n<html>\n<head>\n  <title>My App</title>\n</head>\n<body>\n  <div id="app"></div>\n</body>\n</html>',
      },
    ],
  },
  {
    id: 'readme.md',
    name: 'README.md',
    type: 'file',
    content: '# 我的项目\n\n欢迎使用这个项目！',
  },
]);

// 文件操作相关的 actions
export const fileActions = {
  // 打开文件
  openFile: (file) => {
    openFiles.update(files => {
      const existingFile = files.find(f => f.id === file.id);
      if (!existingFile) {
        return [...files, file];
      }
      return files;
    });
    activeFile.set(file);
  },

  // 关闭文件
  closeFile: (file) => {
    openFiles.update(files => {
      const newFiles = files.filter(f => f.id !== file.id);

      // 如果当前打开的文件列表发生变化，检查是否需要切换活动文件
      activeFile.update(current => {
        if (current && current.id === file.id) {
          // 如果关闭的是当前活动文件，切换到其他文件
          return newFiles.length > 0 ? newFiles[newFiles.length - 1] : null;
        }
        return current;
      });

      return newFiles;
    });
  },

  // 切换到指定文件
  switchToFile: (file) => {
    activeFile.set(file);
  },

  // 创建新文件
  createNewFile: (fileName, content = '') => {
    const newFile = {
      id: `new-${Date.now()}`,
      name: fileName,
      type: 'file',
      content: content,
      isNew: true,
    };

    openFiles.update(files => [...files, newFile]);
    activeFile.set(newFile);

    return newFile;
  },

  // 保存文件到文件树
  saveFileToTree: (file) => {
    if (file.isNew) {
      fileTree.update(tree => {
        const newFileInTree = {
          id: file.id,
          name: file.name,
          type: 'file',
          content: file.content,
        };
        return [...tree, newFileInTree];
      });

      // 移除新文件标记
      openFiles.update(files =>
        files.map(f =>
          f.id === file.id ? { ...f, isNew: false } : f
        )
      );

      activeFile.update(current =>
        current?.id === file.id ? { ...current, isNew: false } : current
      );
    }
  },

  // 更新文件内容
  updateFileContent: (fileId, content) => {
    openFiles.update(files =>
      files.map(file =>
        file.id === fileId ? { ...file, content, modified: true } : file
      )
    );

    activeFile.update(current =>
      current?.id === fileId ? { ...current, content, modified: true } : current
    );
  },

  // 保存文件到本地（项目文件）
  saveFileToLocal: async (file) => {
    try {
      if (file.handle && file.handle.kind === 'file') {
        // 这是一个项目文件，直接保存到本地
        await writeFileContent(file.handle, file.content);

        // 更新文件状态，标记为已保存
        openFiles.update(files =>
          files.map(f =>
            f.id === file.id ? { ...f, modified: false } : f
          )
        );

        activeFile.update(current =>
          current?.id === file.id ? { ...current, modified: false } : current
        );

        return { success: true, message: '文件已保存到本地' };
      } else {
        // 这是一个新文件或内存文件，需要其他处理
        return { success: false, message: '无法保存：文件没有关联的本地路径' };
      }
    } catch (error) {
      console.error('保存文件失败:', error);
      return { success: false, message: error.message || '保存文件失败' };
    }
  },

  // 标记文件为已修改
  markFileAsModified: (fileId) => {
    openFiles.update(files =>
      files.map(file =>
        file.id === fileId ? { ...file, modified: true } : file
      )
    );

    activeFile.update(current =>
      current?.id === fileId ? { ...current, modified: true } : current
    );
  },

  // 检查文件是否已修改
  isFileModified: (fileId) => {
    let modified = false;
    openFiles.subscribe(files => {
      const file = files.find(f => f.id === fileId);
      modified = file ? file.modified || false : false;
    })();
    return modified;
  },

  // 保存新文件（选择保存位置）
  saveNewFile: async (file) => {
    try {
      const fileHandle = await showSaveFilePicker(file.name);
      await writeFileContent(fileHandle, file.content);

      // 更新文件信息，添加handle并移除新文件标记
      const updatedFile = {
        ...file,
        handle: fileHandle,
        path: fileHandle.name,
        isNew: false,
        modified: false
      };

      openFiles.update(files =>
        files.map(f =>
          f.id === file.id ? updatedFile : f
        )
      );

      activeFile.update(current =>
        current?.id === file.id ? updatedFile : current
      );

      return { success: true, message: '文件已保存到本地', file: updatedFile };
    } catch (error) {
      console.error('保存新文件失败:', error);
      return { success: false, message: error.message || '保存新文件失败' };
    }
  },

  // 更新已打开文件的信息（用于重命名后同步）
  updateOpenFileInfo: (oldPath, newName, newPath, newHandle) => {
    openFiles.update(files =>
      files.map(file => {
        // 通过路径匹配找到需要更新的文件
        if (file.path === oldPath || file.id === oldPath) {
          return {
            ...file,
            name: newName,
            path: newPath,
            id: newPath, // 更新文件ID为新路径
            handle: newHandle || file.handle
          };
        }
        return file;
      })
    );

    activeFile.update(current => {
      // 如果当前活动文件是被重命名的文件，同步更新
      if (current && (current.path === oldPath || current.id === oldPath)) {
        return {
          ...current,
          name: newName,
          path: newPath,
          id: newPath, // 更新文件ID为新路径
          handle: newHandle || current.handle
        };
      }
      return current;
    });
  },

  // 关闭指定路径下的所有文件（用于删除文件夹时）
  closeFilesInPath: (folderPath) => {
    openFiles.update(files => {
      const remainingFiles = files.filter(file => {
        // 检查文件是否在被删除的文件夹内
        const filePath = file.path || file.id;
        return !filePath.startsWith(folderPath + '/') && filePath !== folderPath;
      });

      // 如果当前活动文件被关闭，切换到其他文件
      activeFile.update(current => {
        if (current) {
          const currentPath = current.path || current.id;
          if (currentPath.startsWith(folderPath + '/') || currentPath === folderPath) {
            return remainingFiles.length > 0 ? remainingFiles[remainingFiles.length - 1] : null;
          }
        }
        return current;
      });

      return remainingFiles;
    });
  }
};
