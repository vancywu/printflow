<script>
  import { setContext, onMount } from 'svelte';
  import Toolbar from './components/common/Toolbar.svelte';
  import Sidebar from './features/sidebar/Sidebar.svelte';
  import EditorArea from './components/editor/EditorArea.svelte';
  import StatusBar from './components/common/StatusBar.svelte';

  // 导入新的状态管理
  import {
    openFiles,
    activeFile,
    fileTree,
    sidebarVisible,
    uiActions,
  } from './core/stores/index.js';

  import {
    settings,
    settingsActions,
  } from './features/settings/settingsStore.js';
  import { applyTheme } from './features/settings/themes/themes.js';

  // 设置上下文，使子组件可以访问这些stores
  setContext('openFiles', openFiles);
  setContext('activeFile', activeFile);
  setContext('fileTree', fileTree);
  setContext('openSettings', openSettings);

  // 组件挂载时初始化主题和设置
  onMount(() => {
    // 加载设置
    settingsActions.loadSettings();

    // 订阅设置变化，当主题设置改变时自动应用主题
    settings.subscribe($settings => {
      if ($settings.general && $settings.general.theme) {
        applyTheme($settings.general.theme);
      }
    });
  });

  function toggleSidebar() {
    uiActions.toggleSidebar();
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
    <Sidebar sidebarVisible={$sidebarVisible} {toggleSidebar} />

    <div class="editor-area">
      <EditorArea />
    </div>
  </div>

  <StatusBar />
</div>
