<script>
  import {
    FolderOpen,
    Search,
    GitBranch,
    Play,
    Package,
    Settings,
    ChevronLeft,
    ChevronRight,
  } from 'lucide-svelte';
  import FileExplorer from '../Functions/FileExplorer.svelte';
  import SearchPanel from '../Functions/SearchPanel.svelte';
  import GitPanel from '../Functions/GitPanel.svelte';
  import DebugPanel from '../Functions/DebugPanel.svelte';
  import ExtensionsPanel from '../Functions/ExtensionsPanel.svelte';
  import { getContext } from 'svelte';

  export let sidebarVisible = true;
  export let toggleSidebar;

  // 获取全局状态
  const openFiles = getContext('openFiles');
  const activeFile = getContext('activeFile');
  const fileTree = getContext('fileTree');
  const openSettings = getContext('openSettings');

  // 侧边栏状态
  let activePanel = 'explorer'; // 激活面板
  let panelWidth = 200; // 面板宽度

  // 侧边栏功能项配置
  const sidebarItems = [
    {
      id: 'explorer',
      icon: FolderOpen,
      title: '资源管理器',
      shortcut: 'Ctrl+Shift+E',
    },
    { id: 'search', icon: Search, title: '搜索', shortcut: 'Ctrl+Shift+F' },
    {
      id: 'git',
      icon: GitBranch,
      title: '源代码管理',
      shortcut: 'Ctrl+Shift+G',
    },
    { id: 'debug', icon: Play, title: '运行和调试', shortcut: 'Ctrl+Shift+D' },
    {
      id: 'extensions',
      icon: Package,
      title: '扩展',
      shortcut: 'Ctrl+Shift+X',
    },
  ];

  // 设置按钮单独配置
  const settingsItem = {
    id: 'settings',
    icon: Settings,
    title: '设置',
    shortcut: 'Ctrl+,',
  };

  // 响应式计算当前面板标题
  $: currentPanelTitle = (() => {
    const mainItem = sidebarItems.find(item => item.id === activePanel);
    if (mainItem) return mainItem.title;
    if (activePanel === settingsItem.id) return settingsItem.title;
    return '资源管理器'; // 默认标题
  })();

  function selectPanel(panelId) {
    // 如果是设置面板，在编辑区打开设置页面
    if (panelId === 'settings') {
      openSettings();
      return;
    }

    if (activePanel === panelId && sidebarVisible) {
      // 如果点击的是当前已激活的面板，则隐藏侧边栏
      toggleSidebar();
    } else {
      // 切换到新面板
      activePanel = panelId;
      if (!sidebarVisible) {
        toggleSidebar();
      }
    }
  }

  // 拖拽调整面板宽度
  let isResizing = false;

  function startResize(e) {
    isResizing = true;

    // 防止文本选择和默认拖拽行为
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);

    // 防止默认行为
    e.preventDefault();
    e.stopPropagation();
  }

  function handleResize(e) {
    if (isResizing) {
      const newWidth = e.clientX - 40; // 减去图标栏宽度
      if (newWidth >= 160 && newWidth <= 500) {
        panelWidth = newWidth;
      }

      // 防止默认行为
      e.preventDefault();
    }
  }

  function stopResize() {
    isResizing = false;

    // 恢复默认样式
    document.body.style.userSelect = '';
    document.body.style.cursor = '';

    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
  }
</script>

<div class="function-sidebar">
  <!-- 左侧图标栏 -->
  <div class="sidebar-icons">
    <div class="top-icons">
      {#each sidebarItems as item}
        <button
          class="sidebar-icon"
          class:active={activePanel === item.id && sidebarVisible}
          on:click={() => selectPanel(item.id)}
          title="{item.title} ({item.shortcut})"
        >
          <svelte:component this={item.icon} size={20} />
        </button>
      {/each}
    </div>

    <div class="bottom-icons">
      <button
        class="sidebar-icon"
        class:active={activePanel === settingsItem.id && sidebarVisible}
        on:click={() => selectPanel(settingsItem.id)}
        title="{settingsItem.title} ({settingsItem.shortcut})"
      >
        <svelte:component this={settingsItem.icon} size={20} />
      </button>
    </div>
  </div>

  <!-- 右侧内容面板 -->
  {#if sidebarVisible}
    <div class="sidebar-panel" style="width: {panelWidth}px;">
      <!-- 面板头部 -->
      <div class="panel-header">
        <span class="panel-title">
          {currentPanelTitle}
        </span>
        <button class="panel-close" on:click={toggleSidebar} title="关闭侧边栏">
          <ChevronLeft size={16} />
        </button>
      </div>

      <!-- 面板内容 -->
      <div class="panel-content">
        {#if activePanel === 'explorer'}
          <FileExplorer {fileTree} {openFiles} {activeFile} />
        {:else if activePanel === 'search'}
          <SearchPanel />
        {:else if activePanel === 'git'}
          <GitPanel />
        {:else if activePanel === 'debug'}
          <DebugPanel />
        {:else if activePanel === 'extensions'}
          <ExtensionsPanel />
        {/if}
      </div>

      <!-- 调整大小的拖拽条 -->
      <button
        class="resize-handle"
        class:resizing={isResizing}
        aria-label="调整侧边栏宽度"
        on:mousedown={startResize}
      ></button>
    </div>
  {/if}
</div>

<style>
  .function-sidebar {
    display: flex;
    height: 100%;
  }

  .sidebar-icons {
    width: 40px;
    background: var(--theme-secondaryBackground);
    border-right: 1px solid var(--theme-border);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 6px 0;
    flex-shrink: 0;
  }

  .top-icons {
    display: flex;
    flex-direction: column;
  }

  .bottom-icons {
    display: flex;
    flex-direction: column;
  }

  .sidebar-icon {
    width: 40px;
    height: 40px;
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: background-color 0.2s;
  }

  .sidebar-icon:hover {
    background: var(--theme-hover);
  }

  .sidebar-icon.active {
    background: var(--theme-active);
    color: var(--theme-text);
  }

  .sidebar-icon.active::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    bottom: 6px;
    width: 2px;
    background: var(--theme-accent);
  }

  .sidebar-panel {
    background: var(--theme-secondaryBackground);
    border-right: 1px solid var(--theme-border);
    display: flex;
    flex-direction: column;
    position: relative;
    margin-left: -1px;
  }

  .panel-header {
    height: 30px;
    background: var(--theme-panelBackground);
    border-bottom: 1px solid var(--theme-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0 0 10px;
  }

  .panel-title {
    font-size: 11px;
    text-transform: uppercase;
    font-weight: 600;
    color: var(--theme-text);
  }

  .panel-close {
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    padding: 4px;
    border-radius: 3px;
    margin: 0;
  }

  .panel-close:hover {
    background: var(--theme-hover);
  }

  .panel-content {
    flex: 1;
    overflow-y: auto;
    position: relative;
  }

  .resize-handle {
    position: absolute;
    right: -2px;
    top: 0;
    bottom: 0;
    width: 4px;
    cursor: col-resize;
    background: transparent;
    border: none;
    z-index: 10;
    transition: background-color 0.2s ease;
  }

  .resize-handle:hover,
  .resize-handle.resizing {
    background: var(--theme-accent);
  }

  .resize-handle.resizing {
    box-shadow: 0 0 0 1px var(--theme-accent);
  }
</style>
