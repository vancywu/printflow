<!-- 编辑器区域组件 -->
<script>
  import {
    X,
    Settings,
    FileText,
    Globe,
    Palette,
    FileEdit,
  } from 'lucide-svelte';
  import CodeEditor from '../basic/CodeEditor.svelte';
  import SettingsPanel from '../panels/SettingsPanel.svelte';
  import BlocklyWorkspace from '../basic/BlocklyWorkspace.svelte';
  import { getContext } from 'svelte';
  import {
    openFiles,
    activeFile,
    fileActions,
  } from '../../core/stores/index.js';
  import { currentLanguage } from '../../core/stores/language.js';
  import { onDestroy } from 'svelte';

  let blocklyRef;
  let pendingInitTimer;
  let blocklyReady = false;
  let lastLoadedFileId = null; // 跟踪最后加载的文件ID

  // 加载状态管理
  let isLoading = false;
  let loadingText = '加载中...';
  let editorReady = false;
  let currentEditorType = null;

  // 工作暂存机制 - 存储未保存的工作区内容
  const workspaceTemporaryStorage = new Map(); // fileId -> {content, timestamp}
  let isLoadingFromTemp = false; // 标记是否正在从暂存加载，避免递归暂存

  // 检查是否是 .bly 文件
  function isBlyFile(fileName) {
    return fileName && fileName.toLowerCase().endsWith('.bly');
  }

  // 获取当前编辑器类型
  function getCurrentEditorType() {
    if (!$activeFile) return null;
    if ($activeFile.type === 'settings') return 'settings';
    if ($currentLanguage === 'blockly') return 'blockly';
    return 'code';
  }

  // 设置加载状态
  function setLoadingState(type, text = '加载中...') {
    const newType = getCurrentEditorType();
    if (newType !== currentEditorType) {
      isLoading = true;
      loadingText = text;
      editorReady = false;
      currentEditorType = newType;

      // 自动在延迟后设置为准备状态（防止无限加载）
      setTimeout(() => {
        if (currentEditorType === newType) {
          setEditorReady();
        }
      }, 3000);
    }
  }

  // 设置编辑器准备完成
  function setEditorReady() {
    editorReady = true;
    isLoading = false;
  }

  // 尝试加载数据到 Blockly 工作区
  function tryLoadDataToBlockly(forceReload = false) {
    if (!blocklyReady || !$activeFile || $currentLanguage !== 'blockly') {
      return;
    }

    // 检查是否需要重新加载（文件切换或强制重新加载）
    const needsReload = forceReload || lastLoadedFileId !== $activeFile.id;

    if (!needsReload) {
      return; // 如果是同一个文件且不是强制重新加载，跳过
    }

    isLoadingFromTemp = true; // 设置标记，避免在加载过程中触发暂存

    try {
      // 首先检查是否有暂存的工作区内容
      const tempData = workspaceTemporaryStorage.get($activeFile.id);
      if (tempData && tempData.content) {
        console.log('从暂存加载工作区内容:', $activeFile.name);
        loadBlocksToIframe(tempData.content);
        lastLoadedFileId = $activeFile.id;
        isLoadingFromTemp = false;
        return;
      }

      // 如果没有暂存内容，从文件内容加载
      const content = $activeFile?.content;
      if (content) {
        const parsedContent = JSON.parse(content);

        // 检查是否是 .bly 文件格式
        if (
          isBlyFile($activeFile.name) &&
          parsedContent.type === 'blockly-workspace'
        ) {
          if (parsedContent.workspace) {
            loadBlocksToIframe(parsedContent.workspace);
            lastLoadedFileId = $activeFile.id; // 更新最后加载的文件ID
          }
        } else {
          loadBlocksToIframe(parsedContent);
          lastLoadedFileId = $activeFile.id; // 更新最后加载的文件ID
        }
      } else {
        // 空文件，清空工作区
        loadBlocksToIframe({});
        lastLoadedFileId = $activeFile.id;
      }
    } catch (error) {
      console.error('解析 Blockly 文件内容失败:', error);
    } finally {
      isLoadingFromTemp = false; // 无论如何都要重置标记
    }
  }

  // 响应式加载：当文件或语言变化时尝试加载
  $: if ($activeFile && $currentLanguage === 'blockly' && blocklyReady) {
    // 使用微任务延迟，确保状态更新完成
    setTimeout(() => tryLoadDataToBlockly(), 100);
  }

  // 专门监听活动文件变化，确保文件切换时重新加载
  $: if ($activeFile) {
    // 重置文件跟踪，确保下次 tryLoadDataToBlockly 会重新加载
    if (
      lastLoadedFileId !== $activeFile.id &&
      $currentLanguage === 'blockly' &&
      blocklyReady
    ) {
      setTimeout(() => tryLoadDataToBlockly(true), 150); // 强制重新加载
    }
  }

  // 当语言切换时，重置文件跟踪状态
  $: if ($currentLanguage !== 'blockly') {
    lastLoadedFileId = null;
  }

  function requestBlocksFromIframe() {
    blocklyRef?.sendMessage({ type: 'get-blocks' });
  }

  // 强制刷新当前Blockly工作区内容
  export function refreshBlocklyWorkspace() {
    if ($activeFile && $currentLanguage === 'blockly' && blocklyReady) {
      tryLoadDataToBlockly(true);
    }
  }

  function loadBlocksToIframe(blocks) {
    if (!blocklyRef) {
      console.error('Blockly引用不存在，无法发送数据');
      return;
    }

    try {
      blocklyRef.sendMessage({ type: 'load-blocks', data: { blocks } });
    } catch (error) {
      console.error('发送数据到iframe失败:', error);
    }
  }

  function handleBlocklyReady() {
    blocklyReady = true;

    // 延迟确保Blockly完全初始化，并强制重新加载
    setTimeout(() => {
      tryLoadDataToBlockly(true); // 强制重新加载，因为工作区刚刚初始化
      // Blockly 准备完成，设置编辑器准备状态
      if (getCurrentEditorType() === 'blockly') {
        setEditorReady();
      }
    }, 100);
  }

  function handleWindowMessage(event) {
    const { type, data } = event.data || {};

    // 处理Blockly工作区变化事件，进行工作暂存
    if (
      type === 'blockly-change' &&
      $activeFile &&
      $currentLanguage === 'blockly' &&
      !isLoadingFromTemp
    ) {
      // 延迟请求当前工作区内容进行暂存
      setTimeout(() => {
        if (blocklyRef && $activeFile) {
          blocklyRef.sendMessage({ type: 'get-blocks-for-temp' });
        }
      }, 300); // 延迟300ms，避免频繁触发
    }

    // 处理获取到的blocks数据用于暂存
    if (
      type === 'blocks-data-temp' &&
      $activeFile &&
      $currentLanguage === 'blockly'
    ) {
      try {
        // 暂存当前工作区内容
        workspaceTemporaryStorage.set($activeFile.id, {
          content: data.blocks,
          timestamp: Date.now(),
        });
        console.log('暂存工作区内容:', $activeFile.name);
      } catch (error) {
        console.error('暂存工作区内容失败:', error);
      }
    }

    if (
      type === 'blocks-data' &&
      $activeFile &&
      $currentLanguage === 'blockly'
    ) {
      try {
        let contentToSave;

        // 检查是否是 .bly 文件
        if (isBlyFile($activeFile.name)) {
          // 构建完整的 .bly 文件结构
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
            workspace: data.blocks,
          };

          contentToSave = JSON.stringify(blyData, null, 2);
        } else {
          // 普通的 Blockly 数据格式
          contentToSave = JSON.stringify(data.blocks);
        }

        fileActions.updateFileContent($activeFile.id, contentToSave);

        // 文件内容更新后，清除对应的暂存内容
        workspaceTemporaryStorage.delete($activeFile.id);
        console.log('文件已保存，清除暂存内容:', $activeFile.name);
      } catch (error) {
        console.error('更新 Blockly 文件内容失败:', error);
      }
    }
  }

  // 监听 window 的消息
  if (typeof window !== 'undefined') {
    window.addEventListener('message', handleWindowMessage);
  }

  onDestroy(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('message', handleWindowMessage);
    }
    if (pendingInitTimer) {
      clearTimeout(pendingInitTimer);
    }
    blocklyReady = false;
    lastLoadedFileId = null; // 重置文件跟踪
    workspaceTemporaryStorage.clear(); // 清理所有暂存数据
  });

  // 当语言切换时重置Blockly准备状态
  $: if ($currentLanguage !== 'blockly') {
    blocklyReady = false;
  }

  // 监听编辑器类型变化，设置加载状态
  $: if ($activeFile) {
    const newEditorType = getCurrentEditorType();
    if (newEditorType !== currentEditorType) {
      switch (newEditorType) {
        case 'settings':
          setLoadingState('settings', '正在加载设置面板...');
          // 设置面板加载较快，短延迟后设置为准备状态
          setTimeout(() => {
            if (getCurrentEditorType() === 'settings') {
              setEditorReady();
            }
          }, 100);
          break;
        case 'blockly':
          setLoadingState('blockly', '正在加载 Blockly 工作区...');
          // Blockly的准备状态由 handleBlocklyReady 处理
          break;
        case 'code':
          setLoadingState('code', '正在加载代码编辑器...');
          // 代码编辑器加载较快，短延迟后设置为准备状态
          setTimeout(() => {
            if (getCurrentEditorType() === 'code') {
              setEditorReady();
            }
          }, 100);
          break;
        default:
          setEditorReady();
      }
    }
  }

  // 当没有活动文件时，清除加载状态
  $: if (!$activeFile) {
    isLoading = false;
    editorReady = false;
    currentEditorType = null;
  }

  function closeFile(file) {
    fileActions.closeFile(file);
  }

  function switchToFile(file) {
    fileActions.switchToFile(file);
  }

  function getFileIcon(file) {
    // 如果是设置文件，返回设置图标
    if (file.type === 'settings') {
      return Settings;
    }

    const ext = file.name.split('.').pop();
    switch (ext) {
      case 'js':
        return FileText;
      case 'html':
        return Globe;
      case 'css':
        return Palette;
      case 'md':
        return FileEdit;
      case 'bly':
        return Globe;
      default:
        return FileText;
    }
  }
</script>

{#if $openFiles.length > 0}
  <div class="tab-bar">
    {#each $openFiles as file}
      <div
        class="tab"
        class:active={$activeFile && $activeFile.id === file.id}
        role="tab"
        tabindex="0"
        on:click={() => switchToFile(file)}
        on:keydown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            switchToFile(file);
          }
        }}
      >
        <svelte:component this={getFileIcon(file)} size={14} />
        <span>{file.name}</span>
        <button
          class="tab-close"
          on:click|stopPropagation={() => closeFile(file)}
          title="关闭"
        >
          <X size={12} />
        </button>
      </div>
    {/each}
  </div>

  <div class="editor-container">
    {#if $activeFile}
      <!-- 加载动画覆盖层 -->
      {#if isLoading && !editorReady}
        <div class="loading-overlay">
          <div class="loading-spinner">
            <div class="spinner"></div>
            <div class="loading-text">{loadingText}</div>
          </div>
        </div>
      {/if}

      <!-- 编辑器内容 -->
      <div class="editor-content" class:loading={isLoading && !editorReady}>
        {#if $activeFile.type === 'settings'}
          <SettingsPanel />
        {:else if $currentLanguage === 'blockly'}
          <BlocklyWorkspace
            bind:this={blocklyRef}
            on:ready={handleBlocklyReady}
          />
        {:else}
          <CodeEditor file={$activeFile} />
        {/if}
      </div>
    {/if}
  </div>
{:else}
  <div class="welcome-screen">
    <h2>欢迎使用 BlocklyIDE</h2>
    <p>Welcome to BlocklyIDE, a lightweight code editor based on Svelte.</p>
  </div>
{/if}

<style>
  .tab-bar {
    display: flex;
    background: var(--theme-panelBackground);
    border-bottom: 1px solid var(--theme-border);
    overflow-x: auto;
  }

  .tab {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    background: var(--theme-panelBackground);
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    border-right: 1px solid var(--theme-border);
    min-width: 0;
    flex-shrink: 0;
  }

  .tab:hover {
    background: var(--theme-hover);
  }

  .tab.active {
    background: var(--theme-background);
    color: var(--theme-text);
  }

  .tab-close {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    padding: 2px;
    border-radius: 2px;
    margin-left: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .tab-close:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  .editor-container {
    flex: 1;
    overflow: hidden;
    position: relative;
  }

  .editor-content {
    width: 100%;
    height: 100%;
    transition: opacity 0.1s ease-in-out;
  }

  .editor-content.loading {
    opacity: 0.5;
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

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .welcome-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    text-align: center;
    color: var(--theme-text);
    background: var(--theme-background);
  }

  .welcome-screen h2 {
    margin-bottom: 16px;
    color: var(--theme-text);
  }

  .welcome-screen p {
    margin: 8px 0;
    color: var(--theme-secondaryText);
  }
</style>
