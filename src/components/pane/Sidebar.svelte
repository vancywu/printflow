<!-- 侧边栏主组件 -->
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
  import FileExplorer from '../panels/FileExplorer.svelte';
  import SearchPanel from '../panels/SearchPanel.svelte';
  import GitPanel from '../panels/GitPanel.svelte';
  import DebugPanel from '../panels/RunPanel.svelte';
  import ExtensionsPanel from '../panels/ExtensionsPanel.svelte';
  import { getContext, onDestroy } from 'svelte';
  import {
    openFiles,
    activeFile,
    fileTree,
    activeSidebarPanel,
    sidebarWidth,
    uiActions,
    sidebarPanels,
  } from '../../core/stores/index.js';
  import { t } from '../../features/settings/i18n/index.js';

  export let sidebarVisible = true;
  export let toggleSidebar;

  const ICON_BAR_WIDTH = 40;
  const MIN_SIDEBAR_WIDTH = 20;

  // 获取设置相关的上下文
  const openSettings = getContext('openSettings');
  // 获取块编辑器的上下文
  const openBlockEditor = getContext('openBlockEditor');

  // 图标映射
  const iconMap = {
    FolderOpen: FolderOpen,
    Search: Search,
    GitBranch: GitBranch,
    Play: Play,
    Package: Package,
  };

  // 设置按钮单独配置
  $: settingsItem = {
    id: 'settings',
    icon: Settings,
    title: $t('menu.settings'),
    shortcut: 'Ctrl+,',
  };

  // 根据面板ID获取国际化标题
  function getPanelTitleById(panelId) {
    switch (panelId) {
      case 'explorer':
        return $t('sidebar.explorer');
      case 'search':
        return $t('sidebar.search');
      case 'git':
        return $t('sidebar.git');
      case 'debug':
        return $t('sidebar.debug');
      case 'extensions':
        return $t('sidebar.extensions');
      case 'settings':
        return $t('menu.settings');
      default:
        return $t('fileExplorer.title');
    }
  }

  // 响应式计算当前面板标题
  $: currentPanelTitle = (() => {
    if ($activeSidebarPanel === settingsItem.id) return settingsItem.title;
    return getPanelTitleById($activeSidebarPanel);
  })();

  export function selectPanel(panelId) {
    // 如果是设置面板，在编辑区打开设置页面
    if (panelId === 'settings') {
      console.log('打开设置面板');
      openSettings();
      return;
    } else if (panelId === 'blockedit') {
      console.log('打开块编辑面板');
      openBlockEditor();
      return;
    }

    uiActions.switchSidebarPanel(panelId);
  }

  // 拖拽调整面板宽度
  let isResizing = false;
  let dragOverlay;

  function startResize(e) {
    isResizing = true;

    // 防止文本选择和默认拖拽行为
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    // 创建拖拽遮罩层，防止iframe捕获鼠标事件
    dragOverlay = document.createElement('div');
    dragOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 9999;
      cursor: col-resize;
      background: transparent;
    `;
    document.body.appendChild(dragOverlay);

    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);

    // 防止默认行为
    e.preventDefault();
    e.stopPropagation();
  }

  function handleResize(e) {
    if (isResizing) {
      const newWidth = e.clientX - ICON_BAR_WIDTH; // 减去图标栏宽度

      if (newWidth < MIN_SIDEBAR_WIDTH) {
        uiActions.setSidebarVisible(false);
        stopResize();
        return;
      }

      uiActions.setSidebarWidth(newWidth);

      // 防止默认行为
      e.preventDefault();
    }
  }

  function stopResize() {
    isResizing = false;

    // 恢复默认样式
    document.body.style.userSelect = '';
    document.body.style.cursor = '';

    // 移除拖拽遮罩层
    if (dragOverlay && dragOverlay.parentNode) {
      dragOverlay.parentNode.removeChild(dragOverlay);
      dragOverlay = null;
    }

    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
  }

  // 组件销毁时清理拖拽状态
  onDestroy(() => {
    if (isResizing) {
      stopResize();
    }
  });
</script>

<div class="function-sidebar">
  <!-- 左侧图标栏 -->
  <div class="sidebar-icons">
    <div class="top-icons">
      {#each sidebarPanels as item}
        <button
          class="sidebar-icon"
          class:active={$activeSidebarPanel === item.id && sidebarVisible}
          on:click={() => selectPanel(item.id)}
          title="{getPanelTitleById(item.id)} ({item.shortcut})"
        >
          <svelte:component this={iconMap[item.icon]} size={20} />
        </button>
      {/each}
    </div>

    <div class="bottom-icons">
      <button
        class="sidebar-icon"
        class:active={$activeSidebarPanel === settingsItem.id && sidebarVisible}
        on:click={() => selectPanel(settingsItem.id)}
        title="{settingsItem.title} ({settingsItem.shortcut})"
      >
        <svelte:component this={settingsItem.icon} size={20} />
      </button>
    </div>
  </div>

  <!-- 右侧内容面板 -->
  {#if sidebarVisible}
    <div class="sidebar-panel" style="width: {$sidebarWidth}px;">
      <!-- 面板头部 -->
      <div class="panel-header">
        <span class="panel-title">
          {currentPanelTitle}
        </span>
        <button
          class="panel-close"
          on:click={toggleSidebar}
          title={$t('sidebar.closeSidebar')}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      <!-- 面板内容 -->
      <div class="panel-content">
        {#if $activeSidebarPanel === 'explorer'}
          <FileExplorer />
        {:else if $activeSidebarPanel === 'search'}
          <SearchPanel />
        {:else if $activeSidebarPanel === 'git'}
          <GitPanel />
        {:else if $activeSidebarPanel === 'debug'}
          <DebugPanel />
        {:else if $activeSidebarPanel === 'extensions'}
          <ExtensionsPanel />
        {/if}
      </div>

      <!-- 调整大小的拖拽条 -->
      <button
        class="resize-handle"
        class:resizing={isResizing}
        aria-label={$t('sidebar.adjustWidth')}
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
