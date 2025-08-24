<!-- 工具栏组件 -->
<script>
  import {
    File,
    Save,
    Plus,
    Play,
    ChevronDown,
    Sidebar,
    Info,
    FolderPlus,
    FolderOpen,
    FolderX,
  } from 'lucide-svelte';
  import { getContext, onMount, onDestroy } from 'svelte';

  export let toggleSidebar;
  /** @type {((fn: () => void) => void) | null} */
  export let onMenuClose = null; // 导出关闭菜单的回调函数

  // 获取全局状态
  import {
    openFiles,
    activeFile,
    fileTree,
    fileActions,
    projectActions,
    hasProject,
    dialog,
    currentLanguage,
  } from '../../core/stores/index.js';

  let fileCounter = 1;

  // .bly 文件保存相关状态
  let isSavingBlyFile = false;
  let savePromiseResolve = null;

  // 检查是否是 .bly 文件
  function isBlyFile(fileName) {
    return fileName && fileName.toLowerCase().endsWith('.bly');
  }

  // 监听来自 Blockly iframe 的消息
  if (typeof window !== 'undefined') {
    window.addEventListener('message', handleBlocklyMessage);
  }

  function handleBlocklyMessage(event) {
    const { type, data } = event.data || {};

    // 处理保存时的 blocks-data 响应
    if (type === 'blocks-data' && isSavingBlyFile && savePromiseResolve) {
      isSavingBlyFile = false;
      savePromiseResolve(data.blocks);
      savePromiseResolve = null;
    }
  }

  // 从 Blockly iframe 获取工作区数据
  function getBlocklyWorkspaceData() {
    return new Promise(resolve => {
      isSavingBlyFile = true;
      savePromiseResolve = resolve;

      // 向所有 iframe 发送获取数据的消息
      const iframes = document.querySelectorAll('iframe');
      iframes.forEach(iframe => {
        if (iframe.contentWindow) {
          iframe.contentWindow.postMessage({ type: 'get-blocks' }, '*');
        }
      });

      // 设置超时，避免永久等待
      setTimeout(() => {
        if (isSavingBlyFile) {
          isSavingBlyFile = false;
          savePromiseResolve = null;
          resolve(null);
        }
      }, 5000);
    });
  }

  // 菜单状态管理
  let openMenus = {
    file: false,
    run: false,
    view: false,
    help: false,
  };

  // 菜单配置
  const menus = [
    {
      id: 'file',
      title: '文件',
      items: [
        {
          label: '新建项目',
          icon: FolderPlus,
          action: newProject,
          shortcut: 'Ctrl+Shift+P',
        },
        {
          label: '打开项目',
          icon: FolderOpen,
          action: openProject,
          shortcut: 'Ctrl+Shift+O',
        },
        {
          label: '关闭项目',
          icon: FolderX,
          action: closeProject,
          shortcut: 'Ctrl+Shift+W',
        },
        { label: '---', icon: null, action: null, shortcut: '' }, // 分隔线
        { label: '新建文件', icon: Plus, action: newFile, shortcut: 'Ctrl+N' },
        {
          label: '新建文件夹',
          icon: FolderPlus,
          action: newFolder,
          shortcut: 'Ctrl+Shift+N',
        },
        { label: '保存', icon: Save, action: saveFile, shortcut: 'Ctrl+S' },
      ],
    },
    {
      id: 'run',
      title: '运行',
      items: [
        { label: '运行代码', icon: Play, action: runCode, shortcut: 'F5' },
      ],
    },
    {
      id: 'view',
      title: '视图',
      items: [
        {
          label: '切换侧边栏',
          icon: Sidebar,
          action: toggleSidebar,
          shortcut: 'Ctrl+B',
        },
      ],
    },
    {
      id: 'help',
      title: '帮助',
      items: [{ label: '关于', icon: Info, action: showAbout, shortcut: '' }],
    },
  ];

  function toggleMenu(menuId) {
    // 关闭其他菜单，打开当前菜单
    openMenus = {
      file: menuId === 'file' ? !openMenus.file : false,
      run: menuId === 'run' ? !openMenus.run : false,
      view: menuId === 'view' ? !openMenus.view : false,
      help: menuId === 'help' ? !openMenus.help : false,
    };
  }

  function closeAllMenus() {
    openMenus = {
      file: false,
      run: false,
      view: false,
      help: false,
    };
  }

  // 导出关闭菜单功能给父组件
  export function closeMenus() {
    closeAllMenus();
  }

  // 在组件挂载时通知父组件关闭菜单的函数
  onMount(() => {
    if (onMenuClose && typeof onMenuClose === 'function') {
      onMenuClose(closeMenus);
    }
  });

  // 组件销毁时清理事件监听器
  onDestroy(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('message', handleBlocklyMessage);
    }
  });

  function executeAction(action) {
    if (action) {
      action();
    }
    closeAllMenus();
  }

  async function newProject() {
    const result = await projectActions.newProject();
    if (result.success) {
      await dialog.success(result.message);
    } else {
      await dialog.error(result.message);
    }
  }

  async function openProject() {
    const result = await projectActions.openProject();
    if (result.success) {
      await dialog.success(result.message);
    } else {
      await dialog.error(result.message);
    }
  }

  function newFile() {
    const fileName = `untitled-${fileCounter}.js`;
    fileActions.createNewFile(fileName, '');
    fileCounter++;
  }

  async function newFolder() {
    if (!$hasProject) {
      await dialog.warning('请先打开一个项目');
      return;
    }

    try {
      const folderName = await dialog.prompt(
        '请输入文件夹名称:',
        '',
        '新建文件夹',
        '文件夹名称',
      );
      if (!folderName || !folderName.trim()) {
        return;
      }

      // 验证文件夹名称
      const trimmedName = folderName.trim();
      if (!/^[a-zA-Z0-9_\-\u4e00-\u9fa5]+$/.test(trimmedName)) {
        await dialog.warning(
          '文件夹名称只能包含字母、数字、下划线、连字符和中文字符',
        );
        return;
      }

      const result = await projectActions.createFolder('', trimmedName);
      if (result.success) {
        await dialog.success(result.message);
      } else {
        await dialog.error('创建文件夹失败: ' + result.message);
      }
    } catch (error) {
      console.error('创建文件夹时发生错误:', error);
      await dialog.error('创建文件夹时发生错误: ' + error.message);
    }
  }

  async function saveFile() {
    if ($activeFile) {
      console.log('保存文件:', $activeFile.name);

      try {
        // 特殊处理 .bly 文件：需要先从 Blockly iframe 获取最新数据
        if (isBlyFile($activeFile.name) && $currentLanguage === 'blockly') {
          console.log('正在从 Blockly 工作区获取最新数据...');

          const workspaceData = await getBlocklyWorkspaceData();
          if (workspaceData) {
            // 构建 .bly 文件内容
            let existingMetadata = {};

            // 尝试从现有内容中提取元数据
            try {
              const existingContent = JSON.parse($activeFile.content || '{}');
              if (existingContent.metadata) {
                existingMetadata = existingContent.metadata;
                // 更新修改时间
                existingMetadata.modifiedAt = new Date().toISOString();
              }
            } catch {
              // 如果解析失败，使用默认元数据
            }

            // 如果没有现有元数据，创建默认元数据
            if (!existingMetadata.name) {
              existingMetadata = {
                name: $activeFile.name.replace('.bly', '') || '未命名项目',
                description: '',
                createdAt: new Date().toISOString(),
                modifiedAt: new Date().toISOString(),
                author: '',
                tags: [],
                blocklyVersion: 'unknown',
              };
            }

            const blyData = {
              version: '1.0',
              type: 'blockly-workspace',
              metadata: existingMetadata,
              workspace: workspaceData,
            };

            // 更新文件内容
            const updatedContent = JSON.stringify(blyData, null, 2);
            fileActions.updateFileContent($activeFile.id, updatedContent);

            console.log('Blockly 工作区数据已更新到文件');
          } else {
            console.warn('无法获取 Blockly 工作区数据，将保存当前文件内容');
          }
        }

        // 继续正常的保存流程
        // 如果是项目文件，直接保存到本地
        if ($activeFile.handle) {
          const result = await fileActions.saveFileToLocal($activeFile);
          if (result.success) {
            await dialog.success('文件已保存到本地!');
          } else {
            await dialog.error('保存失败: ' + result.message);
          }
        }
        // 如果是新文件且有打开的项目，提示是否保存到项目
        else if ($activeFile.isNew && $hasProject) {
          try {
            const saveToProject = await dialog.confirm(
              '是否将文件保存到当前项目中？\n点击"确定"保存到项目，点击"取消"选择其他位置。',
              '保存文件',
              '保存到项目',
              '选择位置',
            );

            if (saveToProject) {
              // 保存到项目内存树
              fileActions.saveFileToTree($activeFile);
              await dialog.success('文件已保存到项目!');
            } else {
              // 选择保存位置
              const result = await fileActions.saveNewFile($activeFile);
              if (result.success) {
                await dialog.success(result.message);
              } else {
                await dialog.error('保存失败: ' + result.message);
              }
            }
          } catch {
            // 用户取消了操作
          }
        }
        // 如果是新文件且没有项目，选择保存位置
        else if ($activeFile.isNew) {
          const result = await fileActions.saveNewFile($activeFile);
          if (result.success) {
            await dialog.success(result.message);
          } else {
            await dialog.error('保存失败: ' + result.message);
          }
        }
        // 其他情况保存到内存
        else {
          fileActions.saveFileToTree($activeFile);
          await dialog.success('文件已保存!');
        }
      } catch (error) {
        console.error('保存文件时发生错误:', error);
        await dialog.error('保存文件时发生错误: ' + error.message);
      }
    } else {
      await dialog.warning('没有文件需要保存');
    }
  }

  async function runCode() {
    if ($activeFile) {
      console.log('运行代码:', $activeFile.content);

      // 简单的代码执行示例（仅限JavaScript）
      if ($activeFile.name.endsWith('.js')) {
        try {
          // 注意：在实际应用中不建议使用eval，这里仅作演示
          const result = eval($activeFile.content);
          console.log('执行结果:', result);
          await dialog.success('代码执行完成，请查看控制台输出');
        } catch (error) {
          console.error('代码执行错误:', error);
          await dialog.error('代码执行出错: ' + error.message);
        }
      } else {
        await dialog.warning('当前只支持运行 JavaScript 文件');
      }
    } else {
      await dialog.warning('请先选择一个文件');
    }
  }

  async function closeProject() {
    if (!$hasProject) {
      await dialog.warning('当前没有打开的项目');
      return;
    }

    try {
      const confirmClose = await dialog.confirm(
        '确定要关闭当前项目吗？',
        '关闭项目',
        '确定',
        '取消',
      );

      if (confirmClose) {
        const result = await projectActions.closeProject();
        if (result.success) {
          await dialog.success(result.message);
        } else {
          await dialog.error('关闭项目失败: ' + result.message);
        }
      }
    } catch (error) {
      console.error('关闭项目时发生错误:', error);
      await dialog.error(
        '关闭项目时发生错误: ' + (error?.message || '用户取消或未知错误'),
      );
    }
  }

  async function showAbout() {
    await dialog.alert(
      'BlocklyIDE v1.0\n一个基于Svelte的轻量级代码编辑器',
      '关于',
    );
  }

  // 键盘快捷键处理
  function handleKeydown(event) {
    if (event.ctrlKey) {
      switch (event.key) {
        case 'n':
          event.preventDefault();
          if (event.shiftKey) {
            newFolder();
          } else {
            newFile();
          }
          break;
        case 'p':
          if (event.shiftKey) {
            event.preventDefault();
            newProject();
          }
          break;
        case 'o':
          if (event.shiftKey) {
            event.preventDefault();
            openProject();
          }
          break;
        case 'w':
          if (event.shiftKey) {
            event.preventDefault();
            closeProject();
          }
          break;
        case 's':
          event.preventDefault();
          saveFile();
          break;
        case 'b':
          event.preventDefault();
          toggleSidebar();
          break;
      }
    } else if (event.key === 'F5') {
      event.preventDefault();
      runCode();
    }
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="menubar" on:click={closeAllMenus} on:keydown={handleKeydown}>
  <!-- 网站图标 -->
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div
    class="site-logo"
    title="BlocklyIDE - 点击查看关于信息"
    on:click|stopPropagation={showAbout}
  >
    <img src="/icons/icon_128.png" alt="BlocklyIDE" class="logo-icon" />
    <span class="logo-text">BlocklyIDE</span>
  </div>

  {#each menus as menu}
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="menu-item" on:click|stopPropagation={() => toggleMenu(menu.id)}>
      <span class="menu-title">
        {menu.title}
        <ChevronDown
          size={12}
          class="chevron {openMenus[menu.id] ? 'rotated' : ''}"
        />
      </span>

      {#if openMenus[menu.id]}
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <div class="dropdown-menu" on:click|stopPropagation>
          {#each menu.items as item}
            {#if item.label === '---'}
              <!-- 分隔线 -->
              <div class="menu-separator"></div>
            {:else}
              <!-- svelte-ignore a11y-click-events-have-key-events -->
              <!-- svelte-ignore a11y-no-static-element-interactions -->
              <div
                class="menu-option"
                on:click={() => executeAction(item.action)}
              >
                <div class="option-content">
                  <svelte:component this={item.icon} size={14} />
                  <span class="option-label">{item.label}</span>
                </div>
                {#if item.shortcut}
                  <span class="shortcut">{item.shortcut}</span>
                {/if}
              </div>
            {/if}
          {/each}
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .menubar {
    display: flex;
    align-items: center;
    background: var(--theme-panelBackground);
    border-bottom: 1px solid var(--theme-border);
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      sans-serif;
    font-size: 13px;
    user-select: none;
    position: relative;
    z-index: 1000;
  }

  .site-logo {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    border-right: 1px solid var(--theme-border);
    margin-right: 8px;
  }

  .site-logo:hover {
    background-color: var(--theme-hover);
  }

  .logo-icon {
    width: 16px;
    height: 16px;
    object-fit: contain;
  }

  .logo-text {
    color: var(--theme-text);
    font-weight: 600;
    font-size: 13px;
    white-space: nowrap;
  }

  .menu-item {
    position: relative;
    display: flex;
    align-items: center;
  }

  .menu-title {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 12px;
    color: var(--theme-text);
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .menu-title:hover {
    background-color: var(--theme-hover);
  }

  .menu-item:focus-within .menu-title,
  .menu-item .menu-title:focus {
    background-color: var(--theme-accent);
    color: white;
  }

  :global(.chevron) {
    transition: transform 0.2s ease;
  }

  :global(.chevron.rotated) {
    transform: rotate(180deg);
  }

  .dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    min-width: 240px;
    white-space: nowrap;
    padding: 4px 0;
    z-index: 1001;
  }

  .menu-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 16px;
    color: var(--theme-text);
    cursor: pointer;
    transition: background-color 0.2s ease;
    gap: 24px;
  }

  .menu-option:hover {
    background-color: var(--theme-hover);
  }

  .menu-separator {
    height: 1px;
    background-color: var(--theme-border);
    margin: 4px 8px;
  }

  .option-content {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .option-label {
    font-size: 13px;
  }

  .shortcut {
    font-size: 11px;
    color: var(--theme-secondaryText);
  }

  /* 响应式调整 */
  @media (max-width: 768px) {
    .menubar {
      font-size: 12px;
    }

    .site-logo {
      padding: 6px 8px;
    }

    .logo-text {
      display: none;
    }

    .menu-title {
      padding: 6px 8px;
    }

    .dropdown-menu {
      min-width: 200px;
    }

    .shortcut {
      display: none;
    }
  }
</style>
