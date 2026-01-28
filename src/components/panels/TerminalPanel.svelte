<script>
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  import { X, RotateCcw, Terminal } from 'lucide-svelte';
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

  // 运行结果输出内容
  let outputs = [];
  // CMD 实时流
  let cmdLogs = [];
  let cmdInput = '';
  let cmdStatus = 'stopped'; // 'running' | 'stopped'
  let cmdUnsub = null;
  let exitUnsub = null;

  // 终端容器引用
  let terminalContainer;
  let outputContainer;
  let consoleArea;
  let resizeHandle;
  let dragOverlay;
  let currentPrompt = '';
  const PROMPT_STORAGE_KEY = 'terminal:lastPrompt';
  function ensurePromptVisible() {
    if (consoleArea) {
      consoleArea.value = combinedText;
      scrollCmdToBottom();
    }
  }

  // 汇总文本
  $: consoleText = [
    ...cmdLogs.map(log => log.data),
    ...outputs.flatMap(output =>
      [output.output, output.error].filter(part => part != null && part !== ''),
    ),
  ].join('\n');

  // 展示 + 输入合并文本
  $: historyText = (() => {
    const base = (consoleText || '').replace(/\r/g, '');
    if (!currentPrompt) return base;
    const prompt = currentPrompt.replace(/\r/g, '');
    if (base === '') return prompt;
    if (base.endsWith(prompt)) return base;
    return `${base}\n${prompt}`;
  })();
  $: combinedText = `${historyText}${cmdInput}`;
  $: if (consoleArea) {
    ensurePromptVisible();
  }

  // 监听组件显示状态变化
  $: if (visible && outputContainer) {
    // 当面板显示时，滚动到底部
    scrollToBottom();
  }

  // 面板可见时自动启动 CMD
  $: if (visible && cmdStatus !== 'running') {
    startCmd();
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

  // 启动 CMD
  async function startCmd() {
    if (!window.electronAPI?.startCmd) {
      addResult('terminal', {
        success: false,
        output: '',
        error: '未检测到桌面端通信',
      });
      return;
    }
    const res = await window.electronAPI.startCmd();
    if (!res?.success) {
      addResult('terminal', {
        success: false,
        output: '',
        error: res?.error || '启动失败',
      });
      return;
    }
    cmdStatus = 'running';
    cmdLogs = [...cmdLogs, { type: 'info', data: 'CMD Running' }];
    registerCmdListeners();
    ensurePromptVisible();
    dispatch('show');
  }

  function registerCmdListeners() {
    cmdUnsub?.();
    exitUnsub?.();
    cmdUnsub = window.electronAPI?.onCmdData?.(payload => {
      cmdLogs = [...cmdLogs, payload];
      updatePromptFromText(payload?.data || '');
      setTimeout(() => scrollCmdToBottom(), 50);
    });
    exitUnsub = window.electronAPI?.onCmdExit?.(payload => {
      cmdLogs = [
        ...cmdLogs,
        { type: 'info', data: `CMD 退出，code=${payload?.code ?? ''}` },
      ];
      cmdStatus = 'stopped';
      setTimeout(() => scrollCmdToBottom(), 50);
    });
  }

  async function stopCmd() {
    await window.electronAPI?.stopCmd?.();
    cmdStatus = 'stopped';
  }

  async function sendCmd() {
    if (!cmdInput.trim()) return;
    if (cmdInput.trim().toLowerCase() === 'cls') {
      clearHistory();
      cmdInput = '';
      return;
    }
    if (cmdStatus !== 'running') {
      addResult('terminal', {
        success: false,
        output: '',
        error: 'CMD 未启动',
      });
      return;
    }
    await window.electronAPI?.sendCmdInput?.(`${cmdInput}\n`);
    cmdInput = '';
    setTimeout(() => scrollCmdToBottom(), 50);
  }

  function handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendCmd();
    }
  }

  function handleCombinedInput(e) {
    const value = e.target.value;
    const normalizedValue = value.replace(/\r/g, '');
    const normalizedHistory = historyText.replace(/\r/g, '');
    if (normalizedValue.startsWith(normalizedHistory)) {
      cmdInput = normalizedValue.slice(normalizedHistory.length);
    } else {
      // 阻止修改历史
      e.target.value = combinedText;
    }
    setTimeout(() => scrollCmdToBottom(), 0);
  }

  // 清除历史记录
  function clearHistory() {
    outputs = [];
    cmdLogs = [];
    cmdInput = '';
    // 保持当前提示符，确保输入前有路径
    if (consoleArea) {
      consoleArea.value = currentPrompt;
      scrollCmdToBottom();
    }
  }

  // 滚动到底部
  function scrollToBottom() {
    if (consoleArea) {
      consoleArea.scrollTop = consoleArea.scrollHeight;
    }
  }

  function scrollCmdToBottom() {
    if (consoleArea) {
      consoleArea.scrollTop = consoleArea.scrollHeight;
    }
  }

  function updatePromptFromText(text) {
    const lines = (text || '')
      .split(/\r?\n/)
      .filter(line => line.trim() !== '');
    const lastLine = lines[lines.length - 1];
    if (lastLine && />\s*$/.test(lastLine)) {
      currentPrompt = lastLine;
      sessionStorage.setItem(PROMPT_STORAGE_KEY, currentPrompt);
    }
  }

  // 开始调整大小
  function startResize(e) {
    if (!visible) return;

    isResizing = true;
    startY = e.clientY;
    startHeight = panelHeight;
    if (resizeHandle) {
      resizeHandle.classList.add('resizing');
    }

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

    if (resizeHandle) {
      resizeHandle.classList.remove('resizing');
    }

    // 恢复默认样式
    document.body.style.userSelect = '';
    document.body.style.cursor = '';

    // 移除拖拽状态样式
    // 移除拖拽遮罩层
    if (dragOverlay && dragOverlay.parentNode) {
      dragOverlay.parentNode.removeChild(dragOverlay);
      dragOverlay = null;
    }
  }

  onMount(() => {
    // 恢复上次提示符，确保输入前有路径
    const savedPrompt = sessionStorage.getItem(PROMPT_STORAGE_KEY);
    if (savedPrompt) {
      currentPrompt = savedPrompt;
    }
    ensurePromptVisible();
    // 添加全局事件监听器
    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);
  });

  onDestroy(() => {
    // 清理事件监听器
    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
    cmdUnsub?.();
    exitUnsub?.();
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
    <textarea
      class="console-area"
      bind:this={consoleArea}
      value={combinedText}
      on:input={handleCombinedInput}
      on:keydown={handleKeydown}
      disabled={cmdStatus !== 'running'}
      rows="10"
    ></textarea>
  </div>
{/if}

<style>
  .terminal-panel {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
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
    color: var(--theme-success);
  }

  .console-area {
    flex: 1;
    width: 100%;
    height: 100%;
    min-height: 260px;
    border: none;
    outline: none;
    resize: none;
    background: color-mix(
      in srgb,
      var(--theme-panelBackground) 70%,
      var(--theme-background) 30%
    );
    color: var(--theme-text);
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    font-size: 13px;
    line-height: 1.5;
    padding: 10px;
    border-radius: 0 0 6px 6px;
    box-shadow: inset 0 0 0 1px
      color-mix(in srgb, var(--theme-border) 70%, transparent);
    border-top: 1px solid var(--theme-border);
  }

  .resize-handle {
    position: absolute;
    top: -2px;
    left: 0;
    right: 0;
    height: 2px;
    cursor: row-resize;
    background: transparent;
    border: none;
    z-index: 10;
    transition:
      background-color 0.2s ease,
      height 0.15s ease;
  }

  .resize-handle:hover,
  .resize-handle.resizing {
    background: var(--theme-accent);
    height: 4px;
  }

  .resize-handle.resizing {
    box-shadow: 0 0 0 1px var(--theme-accent);
  }

  .console-area:disabled {
    opacity: 0.6;
  }

  .console-area::-webkit-scrollbar {
    width: 10px;
  }

  .console-area::-webkit-scrollbar-track {
    background: var(--theme-secondaryBackground);
  }

  .console-area::-webkit-scrollbar-thumb {
    background: color-mix(
      in srgb,
      var(--theme-border) 70%,
      var(--theme-panelBackground) 30%
    );
    border-radius: 6px;
  }

  .console-area::-webkit-scrollbar-thumb:hover {
    background: color-mix(
      in srgb,
      var(--theme-border) 50%,
      var(--theme-accent) 50%
    );
  }
</style>
