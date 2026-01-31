<!-- 文件浏览器面板 -->
<script>
  import {
    File,
    Folder,
    FolderOpen,
    ChevronRight,
    ChevronDown,
    FileText,
    Globe,
    Palette,
    FileEdit,
    FolderPlus,
    RefreshCw,
    Loader2,
    Plus,
    Copy,
    Clipboard,
    Edit,
    Trash2,
    AppWindow,
    FilePlusIcon,
    CircleMinus,
  } from 'lucide-svelte';

  import { getContext } from 'svelte';
  import {
    fileTree,
    openFiles,
    activeFile,
    fileActions,
    projectTree,
    projectActions,
    hasProject,
    currentProjectName,
    loadingDirectories,
    directoryPickerWaiting,
    directoryPickerCountdown,
    uiActions,
    dialog,
  } from '../../core/stores/index.js';
  import {
    readFileContent,
    getAbsolutePath,
    revealInSystemExplorer,
  } from '../../core/services/fileSystem.js';
  import { getCurrentProjectRoot } from '../../core/stores/project.js';
  import { toast } from '../../core/stores/toast.js';
  import ContextMenu from '../basic/ContextMenu.svelte';
  import { t } from '../../features/settings/i18n/index.js';

  let expandedFolders = new Set();

  //最后打开的文件夹
  let theLastFolderOpened = null;

  // 右键菜单状态
  let contextMenuVisible = false;
  let contextMenuX = 0;
  let contextMenuY = 0;
  let contextMenuTarget = null;

  // 剪贴板状态
  let clipboardItem = null; // 存储复制的文件/文件夹信息

  // 判断是否高亮
  function isFolderHighlighted(folderPath) {
    return theLastFolderOpened === folderPath;
  }

  //折叠所有文件夹
  function collapseAllFolders() {
    expandedFolders.clear(); // 清空Set
    expandedFolders = expandedFolders; // 触发响应式更新
  }

  // 切换文件夹展开状态
  async function toggleFolder(item) {
    const folderId = item.path || item.id;

    if (item.type === 'folder') {
      theLastFolderOpened = item;
    }

    if (expandedFolders.has(folderId)) {
      expandedFolders.delete(folderId);
    } else {
      expandedFolders.add(folderId);

      // 如果是懒加载的文件夹，需要加载子项
      if (item.lazy && item.handle) {
        await projectActions.loadDirectoryChildren(item.path, item.handle);
      }
    }
    // 触发响应式更新
    expandedFolders = expandedFolders;
  }

  // 打开文件
  async function openFile(item) {
    if (item.type === 'file' && item.handle) {
      try {
        const content = await readFileContent(item.handle);
        const file = {
          id: item.path,
          name: item.name,
          type: 'file',
          content: content,
          handle: item.handle,
          path: item.path,
        };
        fileActions.openFile(file);
      } catch (error) {
        console.error('打开文件失败:', error);
        toast.error($t('fileExplorer.openFileFailed') + ': ' + error.message);
      }
    }
  }

  // 刷新项目
  async function handleRefreshProject() {
    const result = await projectActions.refreshProject();
    if (!result.success) {
      toast.error(result.message);
    }
  }

  function getFileIcon(fileName) {
    const ext = fileName.split('.').pop();
    switch (ext) {
      case 'js':
        return FileText;
      case 'html':
        return Globe;
      case 'css':
        return Palette;
      case 'md':
        return FileEdit;
      default:
        return FileText;
    }
  }

  // 递归渲染文件树项目，支持懒加载
  function renderTreeItem(item, depth = 0) {
    const result = [{ item, depth }];

    const itemId = item.path || item.id;
    const isExpanded = expandedFolders.has(itemId);

    if (
      item.type === 'folder' &&
      isExpanded &&
      item.children &&
      Array.isArray(item.children)
    ) {
      for (const child of item.children) {
        result.push(...renderTreeItem(child, depth + 1));
      }
    }

    return result;
  }

  // 处理右键菜单
  function handleRightClick(event, item) {
    event.preventDefault();

    // 记录右键菜单触发信息
    if (item && item.type === 'file') {
      console.log('右键点击文件:', item.name);
    } else if (item && item.type === 'folder') {
      console.log('右键点击文件夹:', item.name);
    } else {
      console.log('右键点击空白区域');
    }

    contextMenuX = event.clientX;
    contextMenuY = event.clientY;
    contextMenuTarget = item;
    contextMenuVisible = true;
  }

  // 获取右键菜单项
  function getContextMenuItems(item) {
    const items = [];

    if (item) {
      if (item.type === 'folder') {
        // 文件夹右键菜单
        items.push(
          {
            label: $t('fileExplorer.createFile'),
            icon: Plus,
            action: 'create-file',
            data: item,
          },
          {
            label: $t('fileExplorer.createFolder'),
            icon: FolderPlus,
            action: 'create-folder',
            data: item,
          },
          {
            label: $t('fileExplorer.revealInFileExplorer'),
            icon: AppWindow,
            action: 'reveal-in-file-explorer',
            data: item,
          },
          { separator: true },
          {
            label: $t('fileExplorer.copy'),
            icon: Copy,
            action: 'copy',
            data: item,
          },
          {
            label: $t('fileExplorer.paste'),
            icon: Clipboard,
            action: 'paste',
            data: item,
            disabled: !clipboardItem,
          },
          {
            label: $t('fileExplorer.rename'),
            icon: Edit,
            action: 'rename',
            data: item,
          },
          { separator: true },
          {
            label: $t('fileExplorer.copyPath'),
            icon: Copy,
            action: 'copy-path',
            data: item,
          },
          {
            label: $t('fileExplorer.copyRelativePath'),
            icon: Copy,
            action: 'copy-relative-path',
            data: item,
          },
          { separator: true },
          {
            label: $t('fileExplorer.delete'),
            icon: Trash2,
            action: 'delete',
            data: item,
          },
        );
      } else if (item.type === 'file') {
        // 文件右键菜单
        items.push(
          {
            label: $t('fileExplorer.copy'),
            icon: Copy,
            action: 'copy',
            data: item,
          },
          {
            label: $t('fileExplorer.rename'),
            icon: Edit,
            action: 'rename',
            data: item,
          },
          {
            label: $t('fileExplorer.revealInFileExplorer'),
            icon: AppWindow,
            action: 'reveal-in-file-explorer',
            data: item,
          },
          { separator: true },
          {
            label: $t('fileExplorer.copyPath'),
            icon: Copy,
            action: 'copy-path',
            data: item,
          },
          {
            label: $t('fileExplorer.copyRelativePath'),
            icon: Copy,
            action: 'copy-relative-path',
            data: item,
          },
          { separator: true },
          {
            label: $t('fileExplorer.delete'),
            icon: Trash2,
            action: 'delete',
            data: item,
          },
        );
      }
    } else {
      // 空白区域菜单项（项目根目录）
      if ($hasProject) {
        items.push(
          {
            label: $t('fileExplorer.createFile'),
            icon: Plus,
            action: 'create-file-root',
            data: null,
          },
          {
            label: $t('fileExplorer.createFolder'),
            icon: FolderPlus,
            action: 'create-folder-root',
            data: null,
          },
          { separator: true },
          {
            label: $t('fileExplorer.paste'),
            icon: Clipboard,
            action: 'paste-root',
            data: null,
            disabled: !clipboardItem,
          },
        );
      }
    }

    return items;
  }

  // 处理右键菜单选择
  async function handleContextMenuSelect(event) {
    const { action, data } = event.detail;
    contextMenuVisible = false;

    switch (action) {
      case 'create-file':
        // 在指定文件夹中创建文件
        await createFileInFolder(data);
        break;
      case 'create-folder':
        // 在指定文件夹中创建文件夹
        await createFolderInFolder(data);
        break;
      case 'create-file-root':
        // 在项目根目录创建文件
        await createFileInFolder(null);
        break;
      case 'create-folder-root':
        // 在项目根目录创建文件夹
        await createFolderInFolder(null);
        break;
      case 'copy':
        // 复制文件或文件夹
        copyItem(data);
        break;
      case 'paste':
        // 粘贴到指定文件夹
        await pasteToDirectory(data);
        break;
      case 'paste-root':
        // 粘贴到项目根目录
        await pasteToDirectory(null);
        break;
      case 'rename':
        // 重命名文件或文件夹
        await renameItem(data);
        break;
      case 'delete':
        // 删除文件或文件夹
        await deleteItem(data);
        break;
      case 'reveal-in-file-explorer':
        // 在资源管理器中打开文件或文件夹(未完成)
        await revealInFileExplorer(data);
        break;
      case 'copy-path':
        // 复制文件或文件夹的绝对路径(未完成)
        await copyPath(data);
        break;
      case 'copy-relative-path':
        // 复制文件或文件夹的相对路径
        await copyRelativePath(data);
        break;
    }
  }

  // 在文件夹中创建文件
  async function createFileInFolder(parentItem) {
    const locationText = parentItem
      ? $t('fileExplorer.inFolder', { name: parentItem.name })
      : $t('fileExplorer.inProjectRoot');

    try {
      const fileName = await dialog.prompt(
        $t('fileExplorer.enterFileName'),
        '',
        $t('fileExplorer.createFile'),
        $t('fileExplorer.fileName'),
      );
      if (!fileName || !fileName.trim()) {
        return;
      }

      const trimmedName = fileName.trim();

      // 验证文件名
      if (!/^[a-zA-Z0-9_\-\.\u4e00-\u9fa5]+$/.test(trimmedName)) {
        toast.warning($t('fileExplorer.fileNameValidation'));
        return;
      }

      const parentPath = parentItem ? parentItem.path : '';
      const parentHandle = parentItem ? parentItem.handle : null;
      const result = await projectActions.createFile(
        parentPath,
        trimmedName,
        '',
        parentHandle,
      );

      if (result.success) {
        // 如果创建在文件夹中，展开该文件夹
        if (parentItem) {
          const itemId = parentItem.path || parentItem.id;
          expandedFolders.add(itemId);
          expandedFolders = expandedFolders;
        }
        toast.success(
          $t('fileExplorer.fileCreated', {
            name: trimmedName,
            location: locationText,
          }),
        );
      } else {
        toast.error(
          $t('fileExplorer.createFileFailed') + ': ' + result.message,
        );
      }
    } catch (error) {
      console.error('创建文件时发生错误:', error);
      toast.error($t('fileExplorer.createFileError') + ': ' + error.message);
    }
  }

  // 在文件夹中创建文件夹
  async function createFolderInFolder(parentItem) {
    const locationText = parentItem
      ? $t('fileExplorer.inFolder', { name: parentItem.name })
      : $t('fileExplorer.inProjectRoot');

    try {
      const folderName = await dialog.prompt(
        $t('fileExplorer.enterFolderName') + ':',
        '',
        $t('fileExplorer.createFolder'),
        $t('fileExplorer.folderName'),
      );
      if (!folderName || !folderName.trim()) {
        return;
      }

      const trimmedName = folderName.trim();
      if (!/^[a-zA-Z0-9_\-\u4e00-\u9fa5]+$/.test(trimmedName)) {
        toast.warning($t('fileExplorer.folderNameValidation'));
        return;
      }

      const parentPath = parentItem ? parentItem.path : '';
      const parentHandle = parentItem ? parentItem.handle : null;
      const result = await projectActions.createFolder(
        parentPath,
        trimmedName,
        parentHandle,
      );

      if (result.success) {
        // 如果创建在文件夹中，展开该文件夹
        if (parentItem) {
          const itemId = parentItem.path || parentItem.id;
          expandedFolders.add(itemId);
          expandedFolders = expandedFolders;
        }
        toast.success(
          $t('fileExplorer.folderCreated', {
            name: trimmedName,
            location: locationText,
          }),
        );
      } else {
        toast.error(
          $t('fileExplorer.createFolderFailed') + ': ' + result.message,
        );
      }
    } catch (error) {
      console.error('创建文件夹时发生错误:', error);
      toast.error($t('fileExplorer.createFolderError') + ': ' + error.message);
    }
  }

  // 复制文件或文件夹
  function copyItem(item) {
    clipboardItem = {
      ...item,
      copyTime: Date.now(), // 记录复制时间
    };
    toast.info(
      $t('fileExplorer.itemCopied', {
        type: $t('fileExplorer.' + item.type + 'Item'),
        name: item.name,
      }),
    );
  }

  // 重命名文件或文件夹
  async function renameItem(item) {
    const isFile = item.type === 'file';
    const itemType = isFile
      ? $t('fileExplorer.fileItem')
      : $t('fileExplorer.folderItem');

    try {
      const newName = await dialog.prompt(
        $t('fileExplorer.enterNewName', { type: itemType }),
        item.name,
        $t('fileExplorer.renameItem', { type: itemType }),
        $t('fileExplorer.itemName', { type: itemType }),
      );

      if (!newName || !newName.trim() || newName.trim() === item.name) {
        return;
      }

      const trimmedName = newName.trim();

      // 验证名称格式
      const namePattern = isFile
        ? /^[a-zA-Z0-9_\-\.\u4e00-\u9fa5]+$/
        : /^[a-zA-Z0-9_\-\u4e00-\u9fa5]+$/;

      if (!namePattern.test(trimmedName)) {
        const errorMsg = isFile
          ? $t('fileExplorer.fileNameValidation')
          : $t('fileExplorer.folderNameValidation');
        toast.warning(errorMsg);
        return;
      }

      // 调用项目操作重命名
      const result = await projectActions.renameItem(
        item.path,
        trimmedName,
        item.handle,
      );

      if (result.success) {
        toast.success(
          $t('fileExplorer.renameSuccess', {
            type: itemType,
            oldName: item.name,
            newName: trimmedName,
          }),
        );

        // 如果是文件，需要同步更新已打开的文件信息
        if (isFile && result.oldPath && result.newPath) {
          fileActions.updateOpenFileInfo(
            result.oldPath,
            result.newName,
            result.newPath,
            result.newHandle,
          );
        }
      } else {
        toast.error(
          $t('fileExplorer.renameFailed', { type: itemType }) +
            ': ' +
            result.message,
        );
      }
    } catch (error) {
      console.error(`重命名${itemType}时发生错误:`, error);
      toast.error(
        $t('fileExplorer.renameError', { type: itemType }) +
          ': ' +
          error.message,
      );
    }
  }

  // 粘贴到指定目录
  async function pasteToDirectory(targetItem) {
    if (!clipboardItem) {
      toast.warning($t('fileExplorer.clipboardEmpty'));
      return;
    }

    const targetPath = targetItem ? targetItem.path : '';
    const targetHandle = targetItem ? targetItem.handle : null;
    const locationText = targetItem
      ? $t('fileExplorer.inFolder', { name: targetItem.name })
      : $t('fileExplorer.inProjectRoot');

    try {
      // 使用底层的copyItem方法处理冲突
      const newName = clipboardItem.name;

      const result = await projectActions.copyItem(
        clipboardItem.path,
        targetPath,
        newName,
        clipboardItem.handle,
        targetHandle,
      );

      if (result.success) {
        // 如果粘贴到文件夹中，展开该文件夹
        if (targetItem) {
          const itemId = targetItem.path || targetItem.id;
          expandedFolders.add(itemId);
          expandedFolders = expandedFolders;
        }

        const itemType =
          clipboardItem.type === 'file'
            ? $t('fileExplorer.fileItem')
            : $t('fileExplorer.folderItem');
        const finalName = result.finalName || newName;
        toast.success(
          $t('fileExplorer.pasteSuccess', {
            type: itemType,
            oldName: clipboardItem.name,
            location: locationText,
            newName: finalName,
          }),
        );
      } else {
        toast.error($t('fileExplorer.pasteFailed') + ': ' + result.message);
      }
    } catch (error) {
      console.error('粘贴时发生错误:', error);
      toast.error($t('fileExplorer.pasteError') + ': ' + error.message);
    }
  }

  // 删除文件或文件夹
  async function deleteItem(item) {
    const isFile = item.type === 'file';
    const itemType = isFile
      ? $t('fileExplorer.fileItem')
      : $t('fileExplorer.folderItem');

    try {
      // 显示确认对话框
      const confirmed = await dialog.confirm(
        $t('fileExplorer.confirmDelete', { type: itemType, name: item.name }),
        $t('fileExplorer.deleteItem', { type: itemType }),
        $t('common.delete'),
        $t('common.cancel'),
      );

      if (!confirmed) {
        return;
      }

      // 调用项目操作删除
      const result = await projectActions.deleteItem(item.path, item.handle);

      if (result.success) {
        toast.success(
          $t('fileExplorer.itemDeleted', { type: itemType, name: item.name }),
        );

        // 关闭相关的已打开文件
        if (isFile) {
          // 如果是文件，关闭该文件
          fileActions.closeFile({ id: item.path, path: item.path });
        } else {
          // 如果是文件夹，关闭该文件夹内的所有文件
          fileActions.closeFilesInPath(item.path);
        }
      } else {
        toast.error(
          $t('fileExplorer.deleteItemFailed', { type: itemType }) +
            ': ' +
            result.message,
        );
      }
    } catch (error) {
      console.error(`删除${itemType}时发生错误:`, error);
      toast.error(
        $t('fileExplorer.deleteItemError', { type: itemType }) +
          ': ' +
          error.message,
      );
    }
  }

  //复制相对路径
  async function copyRelativePath(item) {
    try {
      await navigator.clipboard.writeText(item.path);
      toast.success($t('fileExplorer.relativePathCopied', {}));
    } catch (error) {
      toast.error($t('fileExplorer.failToCopyRelativePath', {}));
      console.log('复制失败');
    }
  }

  //复制绝对路径
  async function copyPath(item) {
    try {
      const absolutePath = await getAbsolutePath(item.handle || item.path);
      await navigator.clipboard.writeText(absolutePath);
      toast.success($t('fileExplorer.PathCopied', {}));
    } catch (error) {
      toast.error($t('fileExplorer.failToCopyPath', {}));
      console.log('复制失败');
    }
  }

  //文件在资源管理器中显示
  async function revealInFileExplorer(item) {
    try {
      if (!item || !item.handle) {
        throw new Error('无效的目标');
      }
      const targetPath = item.handle; // Electron 模式下 handle 已是绝对路径
      await revealInSystemExplorer(targetPath);
      toast.success($t('fileExplorer.revealSuccess'));
    } catch (error) {
      toast.error($t('fileExplorer.failToOpenExplorer', {}));
      console.log(error.message);
    }
  }
</script>

<div class="explorer-container">
  {#if $directoryPickerWaiting}
    <div class="loading-overlay" role="status" aria-live="polite">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <div class="loading-text">正在加载</div>
        <div class="loading-subtext">
          超时倒计时：{$directoryPickerCountdown}s
        </div>
        <button
          class="loading-cancel"
          type="button"
          on:click={() => uiActions.cancelDirectoryPickerWait()}
        >
          取消
        </button>
      </div>
    </div>
  {/if}

  <!-- 项目头部 -->
  <div class="project-header">
    {#if $hasProject}
      <div class="project-info">
        <Folder size={16} color="#dcb67a" />
        <span class="project-name">{$currentProjectName}</span>
        <!-- 新建文件按钮 -->
        <button
          class="icon-button"
          title={$t('fileExplorer.createFile')}
          on:click={() => createFileInFolder(theLastFolderOpened)}
        >
          <FilePlusIcon size={14} />
        </button>
        <!-- 新建文件夹按钮 -->
        <button
          class="icon-button"
          title={$t('fileExplorer.createFolder')}
          on:click={() => createFolderInFolder(theLastFolderOpened)}
        >
          <FolderPlus size={14} />
        </button>
        <!-- 全部折叠按钮 -->
        <button
          class="icon-button"
          title={$t('fileExplorer.foldAllFolders')}
          on:click={collapseAllFolders}
        >
          <CircleMinus size={14} />
        </button>
        <!-- 刷新按钮 -->
        <button
          class="icon-button"
          title={$t('fileExplorer.refreshProject')}
          on:click={handleRefreshProject}
        >
          <RefreshCw size={14} />
        </button>
      </div>
    {:else}
      <div class="empty-placeholder">
        <span class="empty-text">{$t('fileExplorer.noOpenProject')}</span>
      </div>
    {/if}
  </div>

  <!-- 文件树 -->
  {#if $hasProject}
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="file-tree" on:contextmenu={e => handleRightClick(e, null)}>
      {#each $projectTree as item}
        {@const itemId = item.path || item.id}
        {@const isExpanded = expandedFolders.has(itemId)}
        {@const isLoading = $loadingDirectories.has(itemId)}

        <!-- 渲染文件树项目 -->
        {#each renderTreeItem(item, 0) as treeItem}
          {@const depth = treeItem.depth}
          {@const treeItemId = treeItem.item.path || treeItem.item.id}
          {@const treeItemExpanded = expandedFolders.has(treeItemId)}
          {@const treeItemLoading = $loadingDirectories.has(treeItemId)}

          <div
            class="file-item {item.type === 'folder' &&
            isFolderHighlighted(item.path)
              ? 'highlighted'
              : ''}"
            style="padding-left: {8 + depth * 16}px; cursor: pointer;"
            role="button"
            tabindex="0"
            on:click={() =>
              treeItem.item.type === 'folder'
                ? toggleFolder(treeItem.item)
                : openFile(treeItem.item)}
            on:contextmenu={e => {
              e.stopPropagation();
              handleRightClick(e, treeItem.item);
            }}
            on:keydown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                treeItem.item.type === 'folder'
                  ? toggleFolder(treeItem.item)
                  : openFile(treeItem.item);
              }
            }}
          >
            {#if treeItem.item.type === 'folder'}
              <span class="folder-toggle" style="margin-right: 4px;">
                {#if treeItemLoading}
                  <Loader2 size={14} class="spinning" />
                {:else if treeItemExpanded}
                  <ChevronDown size={14} />
                {:else}
                  <ChevronRight size={14} />
                {/if}
              </span>
              {#if treeItemExpanded}
                <FolderOpen size={16} color="#dcb67a" />
              {:else}
                <Folder size={16} color="#dcb67a" />
              {/if}
              <span class="item-name">{treeItem.item.name}</span>
              {#if treeItem.item.lazy}
                <span
                  class="lazy-indicator"
                  title={$t('fileExplorer.lazyDirectory')}>...</span
                >
              {/if}
            {:else}
              <span style="width: 18px;"></span>
              <svelte:component
                this={getFileIcon(treeItem.item.name)}
                size={16}
                color="#519aba"
              />
              <span class="item-name">{treeItem.item.name}</span>
            {/if}
          </div>
        {/each}
      {/each}
    </div>
  {:else}
    <!-- 空状态 -->
    <div class="empty-state">
      <div class="empty-content">
        <Folder size={48} color="#666" />
        <p>{$t('fileExplorer.noProject')}</p>
        <p class="empty-hint">{$t('fileExplorer.pleaseOpenProject')}</p>
      </div>
    </div>
  {/if}
</div>

<!-- 右键菜单 -->
<ContextMenu
  bind:visible={contextMenuVisible}
  x={contextMenuX}
  y={contextMenuY}
  items={getContextMenuItems(contextMenuTarget)}
  on:select={handleContextMenuSelect}
/>

<style>
  .explorer-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--theme-secondaryBackground);
    position: relative;
  }

  .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(var(--theme-background-rgb, 30, 30, 30), 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    -webkit-backdrop-filter: blur(2px);
    backdrop-filter: blur(2px);
  }

  .loading-spinner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid var(--theme-border);
    border-top: 3px solid var(--theme-accent, #007acc);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  .loading-text {
    color: rgb(176, 176, 176);
    font-size: 14px;
    font-weight: 500;
    text-align: center;
  }

  .loading-subtext {
    color: rgb(176, 176, 176);
    font-size: 12px;
    font-weight: 400;
    text-align: center;
    margin-top: -8px;
  }

  .loading-cancel {
    margin-top: -6px;
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--theme-border);
    background: var(--theme-panelBackground);
    opacity: 0.6;
    color: var(--theme-text);
    cursor: pointer;
  }

  .loading-cancel:hover {
    background: var(--theme-hover);
  }

  .project-header {
    padding: 8px;
    border-bottom: 1px solid var(--theme-border);
    background: var(--theme-panelBackground);
  }

  .project-info {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: var(--theme-text);
  }

  .project-name {
    flex: 1;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .icon-button {
    background: none;
    border: none;
    padding: 4px;
    border-radius: 3px;
    color: var(--theme-secondaryText);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .icon-button:hover {
    background-color: var(--theme-hover);
    color: var(--theme-text);
  }

  .empty-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px 16px;
    text-align: center;
  }

  .empty-text {
    color: var(--theme-secondaryText);
    font-size: 12px;
    font-style: italic;
  }

  .file-tree {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
  }

  .file-item {
    display: flex;
    align-items: center;
    padding: 2px 4px;
    margin: 1px 4px;
    border-radius: 3px;
    transition: background-color 0.2s ease;
    font-size: 13px;
    min-height: 22px;
  }

  .file-item:hover {
    background-color: var(--theme-hover);
  }

  .file-item:focus {
    background-color: var(--theme-hover);
    outline: none;
  }

  .folder-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
  }

  .item-name {
    margin-left: 4px;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .lazy-indicator {
    color: var(--theme-secondaryText);
    font-size: 10px;
    margin-left: 4px;
  }

  .empty-state {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .empty-content {
    text-align: center;
    color: var(--theme-secondaryText);
  }

  .empty-content p {
    margin: 8px 0;
    font-size: 13px;
  }

  .empty-hint {
    font-size: 11px !important;
    opacity: 0.7;
  }

  /* 加载动画 */
  :global(.spinning) {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  /* 滚动条样式 */
  .file-tree::-webkit-scrollbar {
    width: 6px;
  }

  .file-tree::-webkit-scrollbar-track {
    background: transparent;
  }

  .file-tree::-webkit-scrollbar-thumb {
    background: var(--theme-border);
    border-radius: 3px;
  }

  .file-tree::-webkit-scrollbar-thumb:hover {
    background: var(--theme-secondaryText);
  }
</style>
