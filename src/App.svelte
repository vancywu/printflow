<script>
  import { setContext, onMount, onDestroy } from 'svelte';
  import { tick } from 'svelte';
  import Toolbar from './components/pane/Toolbar.svelte';
  import Sidebar from './components/pane/Sidebar.svelte';
  import EditorArea from './components/pane/EditorArea.svelte';
  import StatusBar from './components/pane/StatusBar.svelte';
  import Modal from './components/basic/Modal.svelte';
  import ToastContainer from './components/pane/ToastContainer.svelte';
  import TerminalPanel from './components/panels/TerminalPanel.svelte';

  // 导入新的状态管理
  import {
    openFiles,
    activeFile,
    fileTree,
    sidebarVisible,
    uiActions,
    modalState,
    modalActions,
    projectActions,
    dialog,
  } from './core/stores/index.js';
  import { toast } from './core/stores/toast.js';
  import { t, currentLocale } from './features/settings/i18n/index.js';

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
  setContext('openBlockEditor', openBlockEditor);

  // 终端面板引用
  let terminalPanel;
  let terminalVisible = false;

  // 暴露终端API给子组件
  const terminalAPI = {
    showTerminal: () => {
      terminalVisible = true;
    },
    hideTerminal: () => {
      terminalVisible = false;
    },
    toggleTerminal: () => {
      terminalVisible = !terminalVisible;
    },
    sendCommand: async command => {
      terminalVisible = true;
      await tick();
      if (terminalPanel?.sendCommand) {
        await terminalPanel.sendCommand(command);
      }
    },
    writeRaw: async data => {
      terminalVisible = true;
      await tick();
      if (terminalPanel?.writeRaw) {
        await terminalPanel.writeRaw(data);
      }
    },
    addResult: async (filePath, result) => {
      terminalVisible = true;
      await tick();
      if (terminalPanel) terminalPanel.addResult(filePath, result);
    },
  };

  setContext('terminalAPI', terminalAPI);

  // 用于存储工具栏关闭菜单的函数
  let closeToolbarMenus = null;

  // 全局点击事件处理函数，用于关闭菜单
  function handleGlobalClick(event) {
    // 检查点击是否在工具栏区域内
    const toolbar = document.querySelector('.menubar');
    if (toolbar && !toolbar.contains(event.target)) {
      // 点击在工具栏外部，关闭菜单
      if (closeToolbarMenus) {
        closeToolbarMenus();
      }
    }
  }

  // 处理窗口失焦（例如点击 iframe）时关闭菜单
  function handleWindowBlur() {
    if (closeToolbarMenus) {
      closeToolbarMenus();
    }
  }

  // 接收工具栏关闭菜单函数的回调
  function handleMenuClose(closeMenuFn) {
    closeToolbarMenus = closeMenuFn;
  }

  // 组件挂载时初始化主题和设置
  onMount(async () => {
    // 加载设置
    settingsActions.loadSettings();

    // 订阅设置变化，当主题设置改变时自动应用主题
    settings.subscribe($settings => {
      if ($settings.general && $settings.general.theme) {
        applyTheme($settings.general.theme);
      }
    });

    // 添加全局点击事件监听器
    document.addEventListener('click', handleGlobalClick);
    window.addEventListener('blur', handleWindowBlur);

    // 导入空白项目服务
    const { blankProjectService } = await import(
      './core/services/blankProjectService.js'
    );

    // 尝试恢复上次打开的项目
    try {
      const result = await projectActions.restoreLastProject();
      if (result.success && result.restored) {
        console.log('项目已自动恢复:', result.message);
        toast.success($t('project.autoRestored') + ': ' + result.message);
      } else if (result.needsReopen) {
        // 提示用户重新打开项目
        const shouldReopen = await dialog.confirm(
          result.message + '\n\n' + $t('project.securityRestriction'),
          $t('project.restoreProject'),
          $t('project.reselect'),
          $t('common.cancel'),
        );

        if (shouldReopen) {
          // 立即打开项目选择器
          try {
            const openResult = await projectActions.restoreProjectBySelection(
              result.projectName,
            );
            if (openResult.success) {
              if (openResult.isExpectedProject) {
                console.log('项目已恢复:', openResult.message);
                toast.success(
                  $t('project.restored') + ': ' + openResult.message,
                );
              } else {
                console.log('项目已恢复:', openResult.message);
                toast.success(
                  $t('project.restored') + ': ' + openResult.message,
                );
              }
            } else {
              toast.error(
                $t('project.reopenFailed') + ': ' + openResult.message,
              );
              // 如果重新打开失败，创建空白工程
              await blankProjectService.createAndLoadBlankProject();
            }
          } catch (error) {
            console.log('发生错误:', error);
            toast.error($t('project.reopenError') + ': ' + error.message);
            // 如果发生错误，创建空白工程
            await blankProjectService.createAndLoadBlankProject();
          }
        } else {
          // 用户取消重新打开，创建空白工程
          await blankProjectService.createAndLoadBlankProject();
        }
      } else {
        // 没有找到上次打开的项目或恢复失败，创建空白工程
        await blankProjectService.createAndLoadBlankProject();
      }
    } catch (error) {
      console.warn('自动恢复项目时出错:', error);
      toast.error($t('project.autoRestoreError') + ': ' + error.message);
      // 发生错误，创建空白工程
      await blankProjectService.createAndLoadBlankProject();
    }
  });

  // 处理模态框事件
  function handleModalConfirm(event) {
    modalActions.handleConfirm(event.detail);
  }

  function handleModalSecondary(event) {
    modalActions.handleSecondary(event.detail);
  }

  function handleModalCancel() {
    modalActions.handleCancel();
  }

  function handleModalClose() {
    modalActions.close();
  }

  // 组件销毁时清理事件监听器
  onDestroy(() => {
    document.removeEventListener('click', handleGlobalClick);
    window.removeEventListener('blur', handleWindowBlur);
  });

  function toggleSidebar() {
    uiActions.toggleSidebar();
  }

  // 显示设置页面
  function openSettings() {
    // 创建设置页面文件对象
    const settingsFile = {
      id: '__settings__',
      name: $t('menu.settings'),
      type: 'settings',
      content: '',
      isSpecial: true,
    };

    // 检查是否已经打开设置页面
    const existingSettings = Array.isArray($openFiles)
      ? $openFiles.find(file => file.id === '__settings__')
      : null;
    if (existingSettings) {
      // 如果已经打开，直接切换到设置页面
      activeFile.set(existingSettings);
    } else {
      // 如果没有打开，添加到打开文件列表
      openFiles.update(files => [...files, settingsFile]);
      activeFile.set(settingsFile);
    }
  }

  const channel = new BroadcastChannel('BlockEditChannel');
  channel.onmessage = e => {
    console.log('模块收到:', e.data);
    openBlockEditor();
    const Subchannel = new BroadcastChannel('BlockEditChannel_Factory');
    setTimeout(() => {
      Subchannel.postMessage({ blockType: e.data });
      // 这里写后续逻辑
    }, 500);
  };

  // 显示块编辑页面
  function openBlockEditor() {
    // 创建页面文件对象
    const blockEditFile = {
      id: '__blockEdit__',
      name: $t('menu.blockEditor'),
      type: 'blockedit',
      content: '',
      isSpecial: true,
    };

    // 检查是否已经打开页面
    const existingBlockEdit = Array.isArray($openFiles)
      ? $openFiles.find(file => file.id === '__blockEdit__')
      : null;
    if (existingBlockEdit) {
      // 如果已经打开，直接切换到页面
      activeFile.set(existingBlockEdit);
    } else {
      // 如果没有打开，添加到打开文件列表
      openFiles.update(files => [...files, blockEditFile]);
      activeFile.set(blockEditFile);
    }
  }

  // 当语言变化时，更新已打开的“设置”标签的标题
  $: if ($currentLocale !== undefined) {
    const existingSettings =
      $openFiles && $openFiles.find(file => file.id === '__settings__');
    if (existingSettings) {
      const newName = $t('menu.settings');
      if (existingSettings.name !== newName) {
        openFiles.update(files =>
          files.map(f =>
            f.id === '__settings__' ? { ...f, name: newName } : f,
          ),
        );
      }
    }
  }
</script>

<div class="ide-container">
  <Toolbar {toggleSidebar} onMenuClose={handleMenuClose} />

  <div class="main-area">
    <Sidebar sidebarVisible={$sidebarVisible} {toggleSidebar} />

    <div class="editor-area">
      <div class="editor-host">
        <EditorArea />
      </div>
      <!-- 终端面板放置在编辑器区域下方 -->
      <TerminalPanel
        bind:this={terminalPanel}
        bind:visible={terminalVisible}
        on:show={() => (terminalVisible = true)}
      />
    </div>
  </div>

  <StatusBar />
</div>

<!-- 模态对话框 -->
<Modal
  isOpen={$modalState.isOpen}
  title={$modalState.title}
  message={$modalState.message}
  type={$modalState.type}
  showCancel={$modalState.showCancel}
  showSecondary={$modalState.showSecondary}
  confirmText={$modalState.confirmText}
  secondaryText={$modalState.secondaryText}
  cancelText={$modalState.cancelText}
  input={$modalState.input}
  inputPlaceholder={$modalState.inputPlaceholder}
  inputValue={$modalState.inputValue}
  on:confirm={handleModalConfirm}
  on:secondary={handleModalSecondary}
  on:cancel={handleModalCancel}
  on:close={handleModalClose}
/>

<!-- Toast通知容器 -->
<ToastContainer />

<style>
  .editor-host {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
</style>
