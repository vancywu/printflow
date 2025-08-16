<script>
  import { writable } from 'svelte/store';
  import { setContext, onMount } from 'svelte';
  import Toolbar from './components/Toolbar.svelte';
  import FunctionSidebar from './components/FunctionSidebar.svelte';
  import EditorArea from './components/EditorArea.svelte';
  import StatusBar from './components/StatusBar.svelte';
  import { settings, loadSettings } from './settings/store.js';
  import { applyTheme } from './settings/themes.js';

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

  // 设置上下文，使子组件可以访问这些stores
  setContext('openFiles', openFiles);
  setContext('activeFile', activeFile);
  setContext('fileTree', fileTree);
  setContext('openSettings', openSettings);

  // 组件挂载时初始化主题和设置
  onMount(() => {
    // 加载设置
    loadSettings();

    // 订阅设置变化，当主题设置改变时自动应用主题
    settings.subscribe($settings => {
      if ($settings.general && $settings.general.theme) {
        applyTheme($settings.general.theme);
      }
    });
  });

  function toggleSidebar() {
    sidebarVisible = !sidebarVisible;
  }

  // 显示设置页面
  function openSettings() {
    // 创建设置页面文件对象
    const settingsFile = {
      id: '__settings__',
      name: '设置',
      type: 'settings',
      content: '',
      isSpecial: true,
    };

    // 检查是否已经打开设置页面
    const existingSettings = $openFiles.find(
      file => file.id === '__settings__',
    );
    if (existingSettings) {
      // 如果已经打开，直接切换到设置页面
      activeFile.set(existingSettings);
    } else {
      // 如果没有打开，添加到打开文件列表
      openFiles.update(files => [...files, settingsFile]);
      activeFile.set(settingsFile);
    }
  }
</script>

<div class="ide-container">
  <Toolbar {toggleSidebar} />

  <div class="main-area">
    <FunctionSidebar {sidebarVisible} {toggleSidebar} />

    <div class="editor-area">
      <EditorArea {openFiles} {activeFile} />
    </div>
  </div>

  <StatusBar {activeFile} />
</div>
