import { writable } from 'svelte/store';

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
    let newFiles = [];
    let currentActiveFile = null;

    // 获取当前状态
    openFiles.subscribe(files => {
      newFiles = files.filter(f => f.id !== file.id);
    })();

    activeFile.subscribe(current => {
      currentActiveFile = current;
    })();

    // 更新打开的文件列表
    openFiles.set(newFiles);

    // 如果关闭的是当前活动文件，切换到其他文件
    if (currentActiveFile && currentActiveFile.id === file.id) {
      if (newFiles.length > 0) {
        activeFile.set(newFiles[newFiles.length - 1]);
      } else {
        activeFile.set(null);
      }
    }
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
        file.id === fileId ? { ...file, content } : file
      )
    );

    activeFile.update(current =>
      current?.id === fileId ? { ...current, content } : current
    );
  }
};
