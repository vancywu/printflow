<script>
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  import { X, RotateCcw, Terminal } from 'lucide-svelte';
  import { activeFile } from '../../core/stores/index.js';
  import { t } from '../../features/settings/i18n/index.js';

  const dispatch = createEventDispatcher();

  // 属性
  export let visible = false;
  export let height = 300;

  // 绑定高度的变量
  let panelHeight = height;

  // 拖动相关状态
  let isResizing = false;
  let startY = 0;
  let startHeight = 0;

  // 终端输出内容
  let outputs = [];

  // 终端容器引用
  let terminalContainer;
  let outputContainer;
  let resizeHandle;
  let dragOverlay;

  // 监听组件显示状态变化
  $: if (visible && outputContainer) {
    // 当面板显示时，滚动到底部
    scrollToBottom();
  }

  // 监听高度变化
  $: if (panelHeight !== height && terminalContainer && visible) {
    terminalContainer.style.height = `${panelHeight}px`;
  }

  // 添加运行结果
  export function addResult(filePath, result) {
    const timestamp = new Date().toLocaleTimeString();
    const newOutput = {
      id: Date.now(),
      timestamp,
      filePath: filePath || $t('toolbar.noFileSelected'),
      success: result.success,
      output: result.output,
      error: result.error,
    };

    outputs = [...outputs, newOutput];

    // 确保面板显示并滚动到底部
    if (outputContainer) {
      setTimeout(() => scrollToBottom(), 100);
    }

    // 自动显示面板
    dispatch('show');
  }

  // 清除历史记录
  function clearHistory() {
    outputs = [];
  }

  // 滚动到底部
  function scrollToBottom() {
    if (outputContainer) {
      outputContainer.scrollTop = outputContainer.scrollHeight;
    }
  }

  // 开始调整大小
  function startResize(e) {
    if (!visible) return;

    isResizing = true;
    startY = e.clientY;
    startHeight = panelHeight;

    // 防止文本选择和默认拖拽行为
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'row-resize';

    // 创建拖拽遮罩层，防止 iframe 或其他元素拦截鼠标事件
    dragOverlay = document.createElement('div');
    dragOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 9999;
      cursor: row-resize;
      background: transparent;
    `;
    document.body.appendChild(dragOverlay);

    // 添加拖拽状态样式
    if (resizeHandle) {
      resizeHandle.classList.add('resizing');
    }

    // 防止默认行为
    e.preventDefault();
    e.stopPropagation();
  }

  // 调整大小过程
  function handleResize(e) {
    if (!isResizing) return;

    const deltaY = startY - e.clientY;
    // 限制最小高度为100px，最大高度为视口高度的80%
    const newHeight = Math.max(
      100,
      Math.min(window.innerHeight * 0.8, startHeight + deltaY),
    );

    panelHeight = newHeight;
    terminalContainer.style.height = `${newHeight}px`;

    // 防止默认行为
    e.preventDefault();
  }

  // 停止调整大小
  function stopResize() {
    if (!isResizing) return;

    isResizing = false;

    // 恢复默认样式
    document.body.style.userSelect = '';
    document.body.style.cursor = '';

    // 移除拖拽状态样式
    if (resizeHandle) {
      resizeHandle.classList.remove('resizing');
    }

    // 移除拖拽遮罩层
    if (dragOverlay && dragOverlay.parentNode) {
      dragOverlay.parentNode.removeChild(dragOverlay);
      dragOverlay = null;
    }
  }

  onMount(() => {
    // 添加全局事件监听器
    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);
  });

  onDestroy(() => {
    // 清理事件监听器
    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
  });
</script>

{#if visible}
  <div
    class="terminal-panel"
    bind:this={terminalContainer}
    style="height: {panelHeight}px;"
  >
    <!-- 调整大小手柄 -->
    <button
      class="resize-handle"
      class:resizing={isResizing}
      bind:this={resizeHandle}
      aria-label="调整终端高度"
      on:mousedown={startResize}
    ></button>

    <!-- 终端头部 -->
    <div class="terminal-header">
      <div class="terminal-title">
        <Terminal size={14} />
        <span>{$t('terminalPanel.title')}</span>
      </div>
      <div class="terminal-actions">
        <button
          class="action-button"
          on:click={clearHistory}
          title={$t('runPanel.clearConsole')}
        >
          <RotateCcw size={14} />
        </button>
        <button
          class="action-button close-button"
          on:click={() => (visible = false)}
          title={$t('modal.close')}
        >
          <X size={14} />
        </button>
      </div>
    </div>

    <!-- 终端内容区域 -->
    <div class="terminal-content" bind:this={outputContainer}>
      {#if outputs.length === 0}
        <div class="terminal-empty">{$t('search.noResults')}</div>
      {:else}
        {#each outputs as output}
          <!-- 输出块 -->
          <div class="output-block">
            <!-- 文件路径和时间戳 -->
            <div class="output-header">
              <span class="timestamp">[{output.timestamp}]</span>
              <span class="file-path">{output.filePath}</span>
            </div>

            <!-- 输出内容 -->
            {#if output.output && output.output.trim()}
              <pre class="output-text">{output.output}</pre>
            {/if}

            <!-- 错误内容 -->
            {#if output.error && output.error.trim()}
              <pre class="output-error">{output.error}</pre>
            {/if}

            <!-- 分隔线 -->
            <div class="output-separator"></div>
          </div>
        {/each}
      {/if}
    </div>
  </div>
{/if}

<style>
  .terminal-panel {
    background: var(--theme-background);
    border-top: 1px solid var(--theme-border);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.3);
    position: relative;
  }

  .terminal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 12px;
    background: var(--theme-panelBackground);
    border-bottom: 1px solid var(--theme-border);
  }

  .terminal-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    color: var(--theme-text);
  }

  .terminal-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .action-button {
    background: none;
    border: none;
    color: var(--theme-text);
    width: 24px;
    height: 24px;
    border-radius: 3px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .action-button:hover {
    background: var(--theme-hover);
  }

  .close-button:hover {
    background: var(--theme-error);
    color: white;
  }

  .terminal-content {
    flex: 1;
    padding: 12px;
    overflow-y: auto;
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    font-size: 13px;
    line-height: 1.5;
  }

  .terminal-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--theme-secondaryText);
    font-style: italic;
  }

  .output-block {
    margin-bottom: 12px;
  }

  .output-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
    font-size: 12px;
  }

  .timestamp {
    color: var(--theme-info);
  }

  .file-path {
    color: var(--theme-secondaryText);
  }

  .output-text,
  .output-error {
    margin: 0;
    padding: 0;
    white-space: pre-wrap;
    word-wrap: break-word;
  }

  .output-text {
    color: var(--theme-text);
  }

  .output-error {
    color: var(--theme-error);
  }

  .output-separator {
    margin-top: 8px;
    height: 1px;
    background: var(--theme-border);
    opacity: 0.5;
  }

  .resize-handle {
    position: absolute;
    top: -2px;
    left: 0;
    right: 0;
    height: 4px;
    cursor: row-resize;
    background: transparent;
    border: none;
    z-index: 10;
    transition: background-color 0.2s ease;
  }

  .resize-handle:hover,
  .resize-handle.resizing {
    background: var(--theme-accent);
  }

  .resize-handle.resizing {
    box-shadow: 0 0 0 1px var(--theme-accent);
  }

  /* 滚动条样式 */
  .terminal-content::-webkit-scrollbar {
    width: 12px;
  }

  .terminal-content::-webkit-scrollbar-track {
    background: var(--theme-secondaryBackground);
  }

  .terminal-content::-webkit-scrollbar-thumb {
    background: var(--theme-border);
    border-radius: 6px;
    border: 3px solid var(--theme-secondaryBackground);
  }

  .terminal-content::-webkit-scrollbar-thumb:hover {
    background: var(--theme-text);
  }
</style>
