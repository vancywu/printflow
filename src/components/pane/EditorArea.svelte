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

  function requestBlocksFromIframe() {
    blocklyRef?.sendMessage({ type: 'get-blocks' });
  }

  function loadBlocksToIframe(blocks) {
    blocklyRef?.sendMessage({ type: 'load-blocks', data: { blocks } });
  }

  function handleBlocklyReady() {
    if ($activeFile && $currentLanguage === 'blockly') {
      try {
        const maybeBlocks = $activeFile?.content
          ? JSON.parse($activeFile.content)
          : null;
        if (maybeBlocks) {
          loadBlocksToIframe(maybeBlocks);
        }
      } catch {}
    }
  }

  function handleWindowMessage(event) {
    const { type, data } = event.data || {};
    if (
      type === 'blocks-data' &&
      $activeFile &&
      $currentLanguage === 'blockly'
    ) {
      try {
        const serialized = JSON.stringify(data.blocks);
        fileActions.updateFileContent($activeFile.id, serialized);
      } catch {}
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
  });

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
