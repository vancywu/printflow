<script>
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  import { Terminal } from 'xterm';
  import { FitAddon } from 'xterm-addon-fit';
  import 'xterm/css/xterm.css';
  import { t } from '../../features/settings/i18n/index.js';
  import { X, Trash2, RotateCcw } from 'lucide-svelte';

  export let visible = false;
  export let height = 300;

  const dispatch = createEventDispatcher();

  let panelHeight = height;
  let isResizing = false;
  let startY = 0;
  let startHeight = 0;
  let previewHeight = height;
  let previewLeft = 0;
  let previewWidth = 0;
  let previewBottom = 0;
  let rafSyncId = 0;

  let terminalContainer;
  let xtermHost;
  let resizeHandle;
  let dragOverlay;

  let term = null;
  let fitAddon = null;
  let sessionId = '';
  let terminalRunning = false;
  let unsubData = null;
  let unsubExit = null;
  let unsubXtermData = null;
  let themeObserver = null;

  function hardClearXterm() {
    if (!term) return;
    try {
      term.reset();
    } catch {
      try {
        term.clear();
      } catch {
        // ignore
      }
    }
    applyTermTheme();
    ensureXtermOpened();
    scheduleSyncPtySize();
  }

  function disposeUnsubXtermData() {
    try {
      if (typeof unsubXtermData === 'function') {
        unsubXtermData();
      } else {
        unsubXtermData?.dispose?.();
      }
    } catch {
      // ignore
    }
    unsubXtermData = null;
  }

  export async function sendCommand(command) {
    if (!command) return;
    try {
      if (!visible) {
        visible = true;
      }
      ensureXtermOpened();
      await ensureTerminal();
      if (!terminalRunning || !sessionId) {
        term?.writeln('\r\nTerminal not ready.\r\n');
        return;
      }
      const normalized = String(command).replace(/\r?\n/g, '\r');
      window.electronAPI?.terminalWrite?.({
        sessionId,
        data: normalized + '\r',
      });
      term?.focus();
    } catch {
      // ignore
    }
  }

  async function restartTerminal() {
    try {
      unsubData?.();
      unsubExit?.();
      disposeUnsubXtermData();
      unsubData = null;
      unsubExit = null;

      if (sessionId && window.electronAPI?.terminalKill) {
        await window.electronAPI.terminalKill({ sessionId });
      }
      terminalRunning = false;
      sessionId = '';

      ensureXtermOpened();
      hardClearXterm();
      await ensureTerminal();
      term?.focus();
    } catch {
      // ignore
    }
  }

  export async function writeRaw(data) {
    if (data === undefined || data === null) return;
    try {
      if (!visible) {
        visible = true;
      }
      ensureXtermOpened();
      await ensureTerminal();
      if (!terminalRunning || !sessionId) {
        term?.writeln('\r\nTerminal not ready.\r\n');
        return;
      }
      window.electronAPI?.terminalWrite?.({ sessionId, data: String(data) });
      term?.focus();
    } catch {
      // ignore
    }
  }

  export async function addResult(filePath, result) {
    try {
      const title = filePath ? String(filePath) : 'Run';
      ensureXtermOpened();
      await ensureTerminal();
      term?.writeln(`\r\n[${title}]`);
      if (result?.error) {
        term?.writeln(String(result.error));
      }
      if (result?.output) {
        term?.writeln(String(result.output));
      }
      term?.writeln('');
      term?.focus();
    } catch {
      // ignore
    }
  }

  function cleanup() {
    stopResize();
    unsubData?.();
    unsubExit?.();
    disposeUnsubXtermData();
    unsubData = null;
    unsubExit = null;

    if (sessionId && window.electronAPI?.terminalKill) {
      window.electronAPI.terminalKill({ sessionId });
    }
    terminalRunning = false;
    sessionId = '';

    try {
      term?.dispose();
    } catch {
      // ignore
    }
    term = null;
    fitAddon = null;
  }

  function applyTermTheme() {
    if (!term) return;
    const styles = getComputedStyle(document.documentElement);
    const bg =
      styles.getPropertyValue('--theme-panelBackground')?.trim() || '#2e3440';
    const fg = styles.getPropertyValue('--theme-text')?.trim() || '#d8dee9';
    const sel = styles.getPropertyValue('--theme-hover')?.trim() || '#434c5e';
    term.options.theme = {
      background: bg,
      foreground: fg,
      cursor: fg,
      selectionBackground: sel,
    };
    try {
      term.refresh(0, Math.max(0, (term?.rows ?? 1) - 1));
    } catch {
      // ignore
    }
  }

  function ensureXtermOpened() {
    if (!term || !xtermHost) return false;
    if (term.element && term.element.parentElement === xtermHost) return true;
    try {
      xtermHost.innerHTML = '';
    } catch {
      // ignore
    }
    term.open(xtermHost);
    syncPtySize();
    return true;
  }

  $: if (term) {
    applyTermTheme();
  }

  $: if (visible) {
    setTimeout(() => {
      term?.focus();
    }, 1);
  }

  $: if (visible && term && xtermHost) {
    setTimeout(() => {
      if (!ensureXtermOpened()) return;
      ensureTerminal();
      term?.focus();
    }, 0);
  }

  async function syncPtySize() {
    if (!term || !fitAddon || !terminalRunning || !sessionId) return;
    try {
      fitAddon.fit();
      const cols = term.cols;
      const rows = term.rows;
      await window.electronAPI?.terminalResize?.({ sessionId, cols, rows });
    } catch {
      // ignore
    }
  }

  function scheduleSyncPtySize() {
    if (rafSyncId) return;
    rafSyncId = requestAnimationFrame(async () => {
      rafSyncId = 0;
      await syncPtySize();
      try {
        term?.refresh(0, Math.max(0, (term?.rows ?? 1) - 1));
      } catch {
        // ignore
      }
    });
  }

  async function ensureTerminal() {
    if (terminalRunning && sessionId) return;
    if (!window.electronAPI?.terminalCreate) {
      term?.writeln('\r\nDesktop terminal backend not available.\r\n');
      return;
    }

    ensureXtermOpened();

    await syncPtySize();
    const res = await window.electronAPI.terminalCreate({
      rows: term?.rows || 30,
      cols: term?.cols || 120,
    });
    if (!res?.success) {
      term?.writeln(`\r\n${res?.error || 'Terminal create failed.'}\r\n`);
      return;
    }

    sessionId = res.sessionId;
    terminalRunning = true;

    unsubData?.();
    unsubExit?.();

    unsubData = window.electronAPI.onTerminalData(payload => {
      if (payload?.sessionId !== sessionId) return;
      if (!payload?.data) return;
      term?.write(payload.data);
    });

    unsubExit = window.electronAPI.onTerminalExit(payload => {
      if (payload?.sessionId !== sessionId) return;
      terminalRunning = false;
      term?.writeln(`\r\n[process exited code=${payload?.code ?? ''}]\r\n`);
    });

    disposeUnsubXtermData();
    unsubXtermData = term?.onData(data => {
      if (!terminalRunning || !sessionId) return;
      window.electronAPI?.terminalWrite?.({ sessionId, data });
    });

    await syncPtySize();
  }

  // 开始调整大小
  function startResize(e) {
    if (!visible) return;

    isResizing = true;
    startY = e.clientY;
    startHeight = panelHeight;
    previewHeight = panelHeight;
    try {
      const rect = terminalContainer?.getBoundingClientRect?.();
      if (rect) {
        previewLeft = rect.left;
        previewWidth = rect.width;
        previewBottom = window.innerHeight - rect.bottom;
      }
    } catch {
      // ignore
    }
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

    previewHeight = newHeight;

    // 防止默认行为
    e.preventDefault();
  }

  // 停止调整大小
  function stopResize() {
    if (!isResizing) return;

    isResizing = false;

    panelHeight = previewHeight;
    if (terminalContainer) {
      terminalContainer.style.height = `${panelHeight}px`;
    }
    scheduleSyncPtySize();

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

  function handleClose() {
    visible = false;
    dispatch('hide');
  }

  function handleClear() {
    hardClearXterm();
    try {
      if (terminalRunning && sessionId) {
        window.electronAPI?.terminalWrite?.({ sessionId, data: 'cls\r' });
      }
    } catch {
      // ignore
    }
    term?.focus();
  }

  onMount(() => {
    fitAddon = new FitAddon();
    term = new Terminal({
      cursorBlink: true,
      convertEol: true,
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
      fontSize: 14,
      scrollback: 5000,
    });
    term.loadAddon(fitAddon);
    applyTermTheme();
    ensureXtermOpened();

    try {
      themeObserver = new MutationObserver(() => {
        requestAnimationFrame(() => {
          if (!term) return;
          applyTermTheme();
        });
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme', 'data-color-scheme'],
      });
    } catch {
      // ignore
    }

    if (visible) {
      ensureTerminal();
      setTimeout(() => term?.focus(), 1);
    }

    document.addEventListener('mousemove', handleResize);
    document.addEventListener('mouseup', stopResize);
    window.addEventListener('beforeunload', cleanup);
  });

  onDestroy(() => {
    // 清理事件监听器
    document.removeEventListener('mousemove', handleResize);
    document.removeEventListener('mouseup', stopResize);
    window.removeEventListener('beforeunload', cleanup);
    try {
      themeObserver?.disconnect?.();
    } catch {
      // ignore
    }
    themeObserver = null;
    if (rafSyncId) {
      cancelAnimationFrame(rafSyncId);
      rafSyncId = 0;
    }
    cleanup();
  });
</script>

{#if visible}
  <div
    class="terminal-panel"
    class:frozen={isResizing}
    bind:this={terminalContainer}
    style="height: {panelHeight}px;"
  >
    <div class="terminal-header">
      <div class="title">{$t('terminalPanel.title')}</div>
      <div class="actions">
        <button
          class="action-btn"
          on:click={restartTerminal}
          aria-label="重启终端"
          title="重启终端"
        >
          <RotateCcw size={14} />
        </button>
        <button class="action-btn" on:click={handleClear} aria-label="清空终端">
          <Trash2 size={14} />
        </button>
        <button
          class="action-btn danger"
          on:click={handleClose}
          aria-label="关闭终端"
        >
          <X size={14} />
        </button>
      </div>
    </div>

    <!-- 调整大小手柄 -->
    <button
      class="resize-handle"
      class:resizing={isResizing}
      bind:this={resizeHandle}
      aria-label="调整终端高度"
      on:mousedown={startResize}
    ></button>

    <div class="xterm-shell">
      <div class="xterm-host" bind:this={xtermHost}></div>
    </div>
  </div>

  {#if isResizing}
    <div
      class="resize-preview"
      style="height: {previewHeight +
        2}px; left: {previewLeft}px; width: {previewWidth}px; bottom: {previewBottom}px;"
    ></div>
  {/if}
{/if}

<style>
  .terminal-panel {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    position: relative;
  }

  .terminal-panel.frozen {
    opacity: 0.6;
  }

  .resize-preview {
    position: fixed;
    left: 0;
    bottom: 0;
    background: rgba(120, 170, 255, 0.14);
    border-top: 1px solid rgba(120, 170, 255, 0.55);
    z-index: 9998;
    pointer-events: none;
  }

  .xterm-shell {
    flex: 1;
    width: 100%;
    height: 100%;
    background: var(--theme-panelBackground);
    color: var(--theme-text);
    overflow: hidden;
    padding: 8px 12px;
    box-sizing: border-box;
  }

  .xterm-host {
    width: 100%;
    height: 100%;
  }

  .terminal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    background: var(--theme-panelBackground);
    border-bottom: 1px solid var(--theme-border);
    font-size: 12px;
    color: var(--theme-text);
    flex-shrink: 0;
  }

  .actions {
    display: flex;
    gap: 8px;
  }

  .action-btn {
    padding: 4px;
    border: none;
    background: transparent;
    color: var(--theme-text);
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    transition:
      background 0.15s ease,
      border-color 0.15s ease;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
  }

  .action-btn:hover {
    background: var(--theme-hover);
  }

  .action-btn.danger {
    color: var(--theme-error);
  }

  .action-btn.danger:hover {
    background: rgba(248, 81, 73, 0.12);
  }

  :global(.xterm) {
    height: 100%;
    line-height: 1.6;
  }

  :global(.xterm-viewport) {
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  :global(.xterm-viewport::-webkit-scrollbar) {
    display: none;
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
</style>
