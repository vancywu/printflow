<script>
  import {
    File,
    Save,
    Plus,
    Play,
    ChevronDown,
    Sidebar,
    Info,
  } from 'lucide-svelte';
  import { getContext } from 'svelte';

  export let toggleSidebar;

  // 获取全局状态
  const openFiles = getContext('openFiles');
  const activeFile = getContext('activeFile');
  const fileTree = getContext('fileTree');

  let fileCounter = 1;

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
        { label: '新建文件', icon: Plus, action: newFile, shortcut: 'Ctrl+N' },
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

  function executeAction(action) {
    action();
    closeAllMenus();
  }

  function newFile() {
    const fileName = `untitled-${fileCounter}.js`;
    const newFile = {
      id: `new-${Date.now()}`,
      name: fileName,
      type: 'file',
      content: '',
      isNew: true,
    };

    // 添加到已打开文件列表
    openFiles.update(files => [...files, newFile]);
    activeFile.set(newFile);

    fileCounter++;
  }

  function saveFile() {
    if ($activeFile) {
      console.log('保存文件:', $activeFile.name);

      // 如果是新文件，添加到文件树
      if ($activeFile.isNew) {
        fileTree.update(tree => {
          const newFileInTree = {
            id: $activeFile.id,
            name: $activeFile.name,
            type: 'file',
            content: $activeFile.content,
          };
          return [...tree, newFileInTree];
        });

        // 移除新文件标记
        openFiles.update(files =>
          files.map(file =>
            file.id === $activeFile.id ? { ...file, isNew: false } : file,
          ),
        );

        activeFile.update(file => ({ ...file, isNew: false }));
      }

      // 这里可以添加实际保存到服务器的逻辑
      alert('文件已保存!');
    } else {
      alert('没有文件需要保存');
    }
  }

  function runCode() {
    if ($activeFile) {
      console.log('运行代码:', $activeFile.content);

      // 简单的代码执行示例（仅限JavaScript）
      if ($activeFile.name.endsWith('.js')) {
        try {
          // 注意：在实际应用中不建议使用eval，这里仅作演示
          const result = eval($activeFile.content);
          console.log('执行结果:', result);
          alert('代码执行完成，请查看控制台输出');
        } catch (error) {
          console.error('代码执行错误:', error);
          alert('代码执行出错: ' + error.message);
        }
      } else {
        alert('当前只支持运行 JavaScript 文件');
      }
    } else {
      alert('请先选择一个文件');
    }
  }

  function showAbout() {
    alert('BlocklyIDE v1.0\n一个基于Svelte的轻量级代码编辑器');
  }

  // 键盘快捷键处理
  function handleKeydown(event) {
    if (event.ctrlKey) {
      switch (event.key) {
        case 'n':
          event.preventDefault();
          newFile();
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
    min-width: 180px;
    padding: 4px 0;
    z-index: 1001;
  }

  .menu-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    color: var(--theme-text);
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .menu-option:hover {
    background-color: var(--theme-hover);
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
    font-family: monospace;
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
      min-width: 150px;
    }

    .shortcut {
      display: none;
    }
  }
</style>
