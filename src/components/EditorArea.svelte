<script>
  import {
    X,
    Settings,
    FileText,
    Globe,
    Palette,
    FileEdit,
  } from 'lucide-svelte';
  import CodeEditor from './CodeEditor.svelte';
  import SettingsPanel from '../Functions/SettingsPanel.svelte';
  import { getContext } from 'svelte';

  export let openFiles;
  export let activeFile;

  function closeFile(file) {
    openFiles.update(files => {
      const newFiles = files.filter(f => f.id !== file.id);

      // 如果关闭的是当前活动文件，切换到其他文件
      if ($activeFile && $activeFile.id === file.id) {
        if (newFiles.length > 0) {
          activeFile.set(newFiles[newFiles.length - 1]);
        } else {
          activeFile.set(null);
        }
      }

      return newFiles;
    });
  }

  function switchToFile(file) {
    activeFile.set(file);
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
      {:else}
        <CodeEditor file={$activeFile} />
      {/if}
    {/if}
  </div>
{:else}
  <div class="welcome-screen">
    <h2>欢迎使用 BlocklyIDE</h2>
    <p>从左侧文件资源管理器中选择一个文件开始编辑</p>
    <p>或者点击工具栏中的"新建"按钮创建新文件</p>
  </div>
{/if}

<style>
  .tab-bar {
    display: flex;
    background: #2d2d30;
    border-bottom: 1px solid #3e3e42;
    overflow-x: auto;
  }

  .tab {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    background: #2d2d30;
    border: none;
    color: #cccccc;
    cursor: pointer;
    border-right: 1px solid #3e3e42;
    min-width: 0;
    flex-shrink: 0;
  }

  .tab:hover {
    background: #37373d;
  }

  .tab.active {
    background: #1e1e1e;
    color: #ffffff;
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
    color: #cccccc;
    background: #1e1e1e;
  }

  .welcome-screen h2 {
    margin-bottom: 16px;
    color: #ffffff;
  }

  .welcome-screen p {
    margin: 8px 0;
    color: #969696;
  }
</style>
