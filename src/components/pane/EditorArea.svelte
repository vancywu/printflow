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

  // 检查是否是 .bly 文件
  function isBlyFile(fileName) {
    return fileName && fileName.toLowerCase().endsWith('.bly');
  }

  // 尝试加载数据到 Blockly 工作区
  function tryLoadDataToBlockly() {
    if (!blocklyReady || !$activeFile || $currentLanguage !== 'blockly') {
      return;
    }

    try {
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
          }
        } else {
          loadBlocksToIframe(parsedContent);
        }
      }
    } catch (error) {
      console.error('解析 Blockly 文件内容失败:', error);
    }
  }

  // 响应式加载：当文件或语言变化时尝试加载
  $: if ($activeFile && $currentLanguage === 'blockly' && blocklyReady) {
    // 使用微任务延迟，确保状态更新完成
    setTimeout(() => tryLoadDataToBlockly(), 100);
  }

  function requestBlocksFromIframe() {
    blocklyRef?.sendMessage({ type: 'get-blocks' });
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

    // 延迟确保Blockly完全初始化
    setTimeout(() => {
      tryLoadDataToBlockly();
    }, 200);
  }

  function handleWindowMessage(event) {
    const { type, data } = event.data || {};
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
  });

  // 当语言切换时重置Blockly准备状态
  $: if ($currentLanguage !== 'blockly') {
    blocklyReady = false;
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
