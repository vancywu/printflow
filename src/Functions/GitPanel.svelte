<!--
  以下是由AI生成的作为参考的代码，后续根据实际需求进行修改
-->
<script>
  import {
    GitBranch,
    GitCommit,
    Plus,
    RefreshCw,
    FileEdit,
    FilePlus,
    FileX,
    RotateCw,
    FileText,
    X,
  } from 'lucide-svelte';

  // Git 仓库状态
  let isRepository = false;
  let currentBranch = '';
  let changedFiles = [];
  let stagedFiles = [];
  let commitMessage = '';
  let isInitializing = false;

  // 模拟数据
  const mockChangedFiles = [
    { name: 'src/App.svelte', status: 'M', path: 'src/App.svelte' },
    {
      name: 'src/components/Toolbar.svelte',
      status: 'A',
      path: 'src/components/Toolbar.svelte',
    },
    { name: 'package.json', status: 'M', path: 'package.json' },
  ];

  // 初始化仓库
  async function initializeRepository() {
    isInitializing = true;
    // 模拟初始化过程
    setTimeout(() => {
      isRepository = true;
      currentBranch = 'main';
      changedFiles = [...mockChangedFiles];
      isInitializing = false;
    }, 1000);
  }

  // 刷新状态
  function refreshStatus() {
    if (isRepository) {
      changedFiles = [...mockChangedFiles];
    }
  }

  // 暂存文件
  function stageFile(file) {
    const index = changedFiles.findIndex(f => f.path === file.path);
    if (index !== -1) {
      stagedFiles = [...stagedFiles, changedFiles[index]];
      changedFiles = changedFiles.filter(f => f.path !== file.path);
    }
  }

  // 取消暂存
  function unstageFile(file) {
    const index = stagedFiles.findIndex(f => f.path === file.path);
    if (index !== -1) {
      changedFiles = [...changedFiles, stagedFiles[index]];
      stagedFiles = stagedFiles.filter(f => f.path !== file.path);
    }
  }

  // 提交更改
  function commitChanges() {
    if (commitMessage.trim() && stagedFiles.length > 0) {
      // 模拟提交
      stagedFiles = [];
      commitMessage = '';
      console.log('提交完成');
    }
  }

  // 获取文件状态图标
  function getStatusIcon(status) {
    switch (status) {
      case 'M':
        return FileEdit; // 修改
      case 'A':
        return FilePlus; // 新增
      case 'D':
        return FileX; // 删除
      case 'R':
        return RotateCw; // 重命名
      default:
        return FileText;
    }
  }

  // 获取文件状态文本
  function getStatusText(status) {
    switch (status) {
      case 'M':
        return '已修改';
      case 'A':
        return '新文件';
      case 'D':
        return '已删除';
      case 'R':
        return '已重命名';
      default:
        return '未知';
    }
  }
</script>

<div class="git-panel">
  {#if !isRepository}
    <div class="no-repository">
      <h3>源代码管理</h3>
      <p>还没有打开存储库</p>

      <div class="actions">
        <button
          class="action-button primary"
          on:click={initializeRepository}
          disabled={isInitializing}
        >
          {#if isInitializing}
            <RefreshCw size={14} class="spinning" />
            初始化中...
          {:else}
            初始化存储库
          {/if}
        </button>

        <button class="action-button"> 克隆存储库 </button>
      </div>
    </div>
  {:else}
    <div class="repository-view">
      <!-- 分支信息 -->
      <div class="branch-info">
        <GitBranch size={16} />
        <span class="branch-name">{currentBranch}</span>
        <button class="refresh-button" on:click={refreshStatus} title="刷新">
          <RefreshCw size={14} />
        </button>
      </div>

      <!-- 更改区域 -->
      <div class="changes-section">
        <div class="section-header">
          <h4>更改 ({changedFiles.length})</h4>
        </div>

        {#if changedFiles.length > 0}
          <div class="file-list">
            {#each changedFiles as file}
              <div class="file-item">
                <div class="file-info">
                  <span class="file-status" title={getStatusText(file.status)}>
                    <svelte:component
                      this={getStatusIcon(file.status)}
                      size={14}
                    />
                  </span>
                  <span class="file-name">{file.name}</span>
                </div>
                <button
                  class="stage-button"
                  on:click={() => stageFile(file)}
                  title="暂存更改"
                >
                  <Plus size={14} />
                </button>
              </div>
            {/each}
          </div>
        {:else}
          <div class="empty-state">没有更改</div>
        {/if}
      </div>

      <!-- 暂存区域 -->
      {#if stagedFiles.length > 0}
        <div class="staged-section">
          <div class="section-header">
            <h4>暂存的更改 ({stagedFiles.length})</h4>
          </div>

          <div class="file-list">
            {#each stagedFiles as file}
              <div class="file-item staged">
                <div class="file-info">
                  <span class="file-status" title={getStatusText(file.status)}>
                    <svelte:component
                      this={getStatusIcon(file.status)}
                      size={14}
                    />
                  </span>
                  <span class="file-name">{file.name}</span>
                </div>
                <button
                  class="unstage-button"
                  on:click={() => unstageFile(file)}
                  title="取消暂存"
                >
                  <X size={14} />
                </button>
              </div>
            {/each}
          </div>

          <!-- 提交区域 -->
          <div class="commit-section">
            <textarea
              bind:value={commitMessage}
              placeholder="提交消息"
              class="commit-message"
              rows="3"
            ></textarea>
            <button
              class="commit-button"
              on:click={commitChanges}
              disabled={!commitMessage.trim() || stagedFiles.length === 0}
            >
              <GitCommit size={14} />
              提交
            </button>
          </div>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .git-panel {
    padding: 12px;
    height: 100%;
  }

  .no-repository h3 {
    margin-bottom: 12px;
    color: var(--theme-text);
    font-size: 14px;
  }

  .no-repository p {
    color: var(--theme-secondaryText);
    font-size: 13px;
    margin-bottom: 12px;
  }

  .actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .action-button {
    background: #0e639c;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 3px;
    cursor: pointer;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
  }

  .action-button:hover:not(:disabled) {
    background: #1177bb;
  }

  .action-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .action-button.primary {
    background: #0e639c;
  }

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

  .repository-view {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .branch-info {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    border-bottom: 1px solid var(--theme-border);
    margin-bottom: 12px;
  }

  .branch-name {
    color: #4ec9b0;
    font-weight: 500;
    font-size: 13px;
  }

  .refresh-button {
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    padding: 4px;
    border-radius: 3px;
    margin-left: auto;
  }

  .refresh-button:hover {
    background: var(--theme-hover);
  }

  .changes-section,
  .staged-section {
    margin-bottom: 16px;
  }

  .section-header {
    margin-bottom: 8px;
  }

  .section-header h4 {
    margin: 0;
    color: var(--theme-text);
    font-size: 12px;
    text-transform: uppercase;
    font-weight: 600;
  }

  .file-list {
    max-height: 200px;
    overflow-y: auto;
  }

  .file-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 8px;
    border-radius: 3px;
    cursor: pointer;
  }

  .file-item:hover {
    background: var(--theme-secondaryBackground);
  }

  .file-item.staged {
    background: #1e3a1e;
  }

  .file-item.staged:hover {
    background: #2a4a2a;
  }

  .file-info {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
  }

  .file-status {
    font-size: 12px;
  }

  .file-name {
    color: var(--theme-text);
    font-size: 13px;
    flex: 1;
  }

  .stage-button,
  .unstage-button {
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    padding: 4px;
    border-radius: 3px;
    opacity: 0.7;
  }

  .stage-button:hover,
  .unstage-button:hover {
    background: var(--theme-hover);
    opacity: 1;
  }

  .empty-state {
    color: var(--theme-secondaryText);
    font-size: 13px;
    text-align: center;
    padding: 20px;
  }

  .commit-section {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid var(--theme-border);
  }

  .commit-message {
    width: 100%;
    padding: 8px;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    border-radius: 3px;
    font-size: 13px;
    font-family: inherit;
    resize: vertical;
    min-height: 60px;
    margin-bottom: 8px;
  }

  .commit-message:focus {
    outline: none;
    border-color: var(--theme-accent);
  }

  .commit-button {
    background: #0e639c;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 3px;
    cursor: pointer;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    justify-content: center;
  }

  .commit-button:hover:not(:disabled) {
    background: #1177bb;
  }

  .commit-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
