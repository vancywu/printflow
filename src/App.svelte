<script>
  import { writable } from 'svelte/store';
  import { setContext } from 'svelte';
  import Toolbar from './components/Toolbar.svelte';
  import FunctionSidebar from './components/FunctionSidebar.svelte';
  import EditorArea from './components/EditorArea.svelte';
  import StatusBar from './components/StatusBar.svelte';

  // 全局状态管理
  const openFiles = writable([]);
  const activeFile = writable(null);
  const fileTree = writable([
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

  // IDE状态
  let sidebarVisible = true;
  const showSettings = writable(false); // 控制设置页面在编辑区的显示

  // 设置上下文，使子组件可以访问这些stores
  setContext('openFiles', openFiles);
  setContext('activeFile', activeFile);
  setContext('fileTree', fileTree);
  setContext('showSettings', showSettings);
  setContext('openSettings', openSettings);
  setContext('closeSettings', closeSettings);

  function toggleSidebar() {
    sidebarVisible = !sidebarVisible;
  }

  // 显示设置页面
  function openSettings() {
    showSettings.set(true);
  }

  // 隐藏设置页面
  function closeSettings() {
    showSettings.set(false);
  }
</script>

<div class="ide-container">
  <Toolbar />

  <div class="main-area">
    <FunctionSidebar {sidebarVisible} {toggleSidebar} />

    <div class="editor-area">
      <EditorArea {openFiles} {activeFile} />
    </div>
  </div>

  <StatusBar {activeFile} />
</div>
