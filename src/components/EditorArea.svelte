<script>
  import { X } from 'lucide-svelte';
  import CodeEditor from './CodeEditor.svelte';
  import SettingsPanel from '../Functions/SettingsPanel.svelte';
  import { getContext } from 'svelte';

  export let openFiles;
  export let activeFile;

  // 获取设置相关的上下文
  const showSettings = getContext('showSettings');
  const closeSettings = getContext('closeSettings');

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

  function getFileIcon(fileName) {
    const ext = fileName.split('.').pop();
    switch (ext) {
      case 'js':
        return '📄';
      case 'html':
        return '🌐';
      case 'css':
        return '🎨';
      case 'md':
        return '📝';
      default:
        return '📄';
    }
  }
</script>

{#if $showSettings}
  <!-- 设置页面 -->
  <div class="settings-container">
    <div class="settings-header">
      <h2>设置</h2>
      <button class="close-settings" on:click={closeSettings} title="关闭设置">
        <X size={16} />
      </button>
    </div>
    <div class="settings-content">
      <SettingsPanel />
    </div>
  </div>
{:else if $openFiles.length > 0}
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
        <span>{getFileIcon(file.name)}</span>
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
      <CodeEditor file={$activeFile} />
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
  .settings-container {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #1e1e1e;
  }

  .settings-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 16px;
    background: #2d2d30;
    border-bottom: 1px solid #3e3e42;
    flex-shrink: 0;
    height: 35px;
  }

  .settings-header h2 {
    margin: 0;
    color: #cccccc;
    font-size: 14px;
    font-weight: 600;
  }

  .close-settings {
    background: none;
    border: none;
    color: #cccccc;
    cursor: pointer;
    padding: 6px;
    border-radius: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-settings:hover {
    background: #37373d;
  }

  .settings-content {
    flex: 1;
    overflow: hidden;
  }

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
