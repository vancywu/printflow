<!--
  以下是由AI生成的作为参考的代码，后续根据实际需求进行修改
-->
<script>
  import {
    Play,
    Square,
    RotateCcw,
    Settings,
    FileText,
    Terminal,
    X,
  } from 'lucide-svelte';

  // 调试状态
  let isDebugging = false;
  let debugConfigs = [];
  let hasLaunchConfig = false;
  let selectedConfig = null;
  let debugOutput = [];
  let showConsole = false;

  // 模拟调试配置
  const mockConfigs = [
    {
      id: 'launch-browser',
      name: 'Launch Chrome',
      type: 'browser',
      description: '在 Chrome 中启动应用程序',
    },
    {
      id: 'node-debug',
      name: 'Node.js Debug',
      type: 'node',
      description: '调试 Node.js 应用程序',
    },
    {
      id: 'svelte-dev',
      name: 'Svelte Dev Server',
      type: 'svelte',
      description: '启动 Svelte 开发服务器',
    },
  ];

  // 创建 launch.json 配置文件
  function createLaunchConfig() {
    hasLaunchConfig = true;
    debugConfigs = [...mockConfigs];
    selectedConfig = debugConfigs[0];
    addOutput('已创建 launch.json 配置文件');
  }

  // 开始调试
  function startDebugging() {
    if (!selectedConfig) return;

    isDebugging = true;
    showConsole = true;
    addOutput(`开始调试: ${selectedConfig.name}`);
    addOutput('正在启动调试会话...');

    // 模拟调试过程
    setTimeout(() => {
      addOutput('调试器已连接');
      addOutput('应用程序正在运行');
    }, 1000);
  }

  // 停止调试
  function stopDebugging() {
    isDebugging = false;
    addOutput('调试会话已结束');
  }

  // 重启调试
  function restartDebugging() {
    if (isDebugging) {
      stopDebugging();
      setTimeout(() => {
        startDebugging();
      }, 500);
    }
  }

  // 添加输出日志
  function addOutput(message) {
    const timestamp = new Date().toLocaleTimeString();
    debugOutput = [...debugOutput, { time: timestamp, message }];
  }

  // 清除控制台
  function clearConsole() {
    debugOutput = [];
  }

  // 选择调试配置
  function selectConfig(config) {
    selectedConfig = config;
  }

  // 打开调试配置文件
  function openLaunchJson() {
    addOutput('打开 launch.json 配置文件');
  }
</script>

<div class="debug-panel">
  {#if !hasLaunchConfig}
    <div class="no-config">
      <h3>运行和调试</h3>
      <p>要开始调试，请打开一个包含项目的文件夹。</p>

      <div class="actions">
        <button class="action-button primary" on:click={createLaunchConfig}>
          <FileText size={14} />
          创建 launch.json 文件
        </button>

        <button class="action-button">
          <Settings size={14} />
          配置调试环境
        </button>
      </div>
    </div>
  {:else}
    <div class="debug-view">
      <!-- 调试配置选择 -->
      <div class="config-section">
        <div class="config-header">
          <select bind:value={selectedConfig} class="config-select">
            {#each debugConfigs as config}
              <option value={config}>{config.name}</option>
            {/each}
          </select>

          <button
            class="config-settings"
            on:click={openLaunchJson}
            title="打开 launch.json"
          >
            <Settings size={14} />
          </button>
        </div>

        {#if selectedConfig}
          <div class="config-description">
            {selectedConfig.description}
          </div>
        {/if}
      </div>

      <!-- 调试控制按钮 -->
      <div class="debug-controls">
        {#if !isDebugging}
          <button
            class="control-button start"
            on:click={startDebugging}
            disabled={!selectedConfig}
            title="开始调试"
          >
            <Play size={16} />
            开始调试
          </button>
        {:else}
          <div class="active-controls">
            <button
              class="control-button stop"
              on:click={stopDebugging}
              title="停止调试"
            >
              <Square size={16} />
            </button>

            <button
              class="control-button restart"
              on:click={restartDebugging}
              title="重新启动"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        {/if}
      </div>

      <!-- 调试状态 -->
      {#if isDebugging}
        <div class="debug-status">
          <div class="status-indicator running"></div>
          <span class="status-text">调试会话活跃</span>
        </div>
      {/if}

      <!-- 调试功能区域 -->
      <div class="debug-features">
        <div class="feature-section">
          <h4>断点</h4>
          <div class="feature-content">
            <div class="empty-state">未设置断点</div>
          </div>
        </div>

        <div class="feature-section">
          <h4>调用堆栈</h4>
          <div class="feature-content">
            {#if isDebugging}
              <div class="stack-item">
                <span class="stack-function">main</span>
                <span class="stack-file">app.js:15</span>
              </div>
              <div class="stack-item">
                <span class="stack-function">init</span>
                <span class="stack-file">main.js:8</span>
              </div>
            {:else}
              <div class="empty-state">未在调试</div>
            {/if}
          </div>
        </div>

        <div class="feature-section">
          <h4>变量</h4>
          <div class="feature-content">
            {#if isDebugging}
              <div class="variable-item">
                <span class="variable-name">count</span>
                <span class="variable-value">0</span>
              </div>
              <div class="variable-item">
                <span class="variable-name">message</span>
                <span class="variable-value">"Hello World"</span>
              </div>
            {:else}
              <div class="empty-state">未在调试</div>
            {/if}
          </div>
        </div>
      </div>

      <!-- 调试控制台 -->
      {#if showConsole}
        <div class="debug-console">
          <div class="console-header">
            <h4>
              <Terminal size={14} />
              调试控制台
            </h4>
            <button
              class="clear-console"
              on:click={clearConsole}
              title="清除控制台"
            >
              <X size={12} />
            </button>
          </div>

          <div class="console-output">
            {#each debugOutput as output}
              <div class="console-line">
                <span class="console-time">[{output.time}]</span>
                <span class="console-message">{output.message}</span>
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .debug-panel {
    padding: 12px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .no-config h3 {
    margin-bottom: 12px;
    color: var(--theme-text);
    font-size: 14px;
  }

  .no-config p {
    color: var(--theme-secondaryText);
    font-size: 13px;
    margin-bottom: 16px;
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
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .action-button :global(svg) {
    flex-shrink: 0;
  }

  .action-button.primary {
    background: #0e639c;
  }

  .action-button:hover:not(:disabled) {
    background: #1177bb;
  }

  .action-button.primary:hover:not(:disabled) {
    background: #1177bb;
  }

  .debug-view {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .config-section {
    border-bottom: 1px solid var(--theme-border);
    padding-bottom: 12px;
  }

  .config-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .config-select {
    flex: 1;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    padding: 6px 8px;
    border-radius: 3px;
    font-size: 13px;
  }

  .config-settings {
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    padding: 6px;
    border-radius: 3px;
  }

  .config-settings:hover {
    background: var(--theme-hover);
  }

  .config-description {
    color: var(--theme-secondaryText);
    font-size: 12px;
  }

  .debug-controls {
    display: flex;
    gap: 8px;
  }

  .control-button {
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
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .control-button :global(svg) {
    flex-shrink: 0;
  }

  .control-button:hover:not(:disabled) {
    background: #1177bb;
  }

  .control-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .control-button.start {
    background: #16a085;
  }

  .control-button.start:hover:not(:disabled) {
    background: #1abc9c;
  }

  .control-button.stop {
    background: #e74c3c;
    padding: 8px;
  }

  .control-button.stop:hover {
    background: #c0392b;
  }

  .control-button.restart {
    background: #f39c12;
    padding: 8px;
  }

  .control-button.restart:hover {
    background: #e67e22;
  }

  .active-controls {
    display: flex;
    gap: 8px;
  }

  .debug-status {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: #1e3a1e;
    border-radius: 3px;
  }

  .status-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .status-indicator.running {
    background: #16a085;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.5;
    }
  }

  .status-text {
    color: var(--theme-text);
    font-size: 13px;
  }

  .debug-features {
    flex: 1;
    overflow-y: auto;
  }

  .feature-section {
    margin-bottom: 16px;
  }

  .feature-section h4 {
    margin: 0 0 8px 0;
    color: var(--theme-text);
    font-size: 12px;
    text-transform: uppercase;
    font-weight: 600;
  }

  .feature-content {
    background: var(--theme-secondaryBackground);
    border: 1px solid var(--theme-border);
    border-radius: 3px;
    padding: 8px;
    max-height: 120px;
    overflow-y: auto;
  }

  .empty-state {
    color: var(--theme-secondaryText);
    font-size: 12px;
    text-align: center;
    padding: 12px;
  }

  .stack-item,
  .variable-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 8px;
    border-radius: 2px;
    font-size: 12px;
  }

  .stack-item:hover,
  .variable-item:hover {
    background: var(--theme-hover);
  }

  .stack-function,
  .variable-name {
    color: #4ec9b0;
  }

  .stack-file {
    color: var(--theme-secondaryText);
  }

  .variable-value {
    color: #ce9178;
  }

  .debug-console {
    margin-top: auto;
    border-top: 1px solid var(--theme-border);
    padding-top: 12px;
    max-height: 200px;
    display: flex;
    flex-direction: column;
  }

  .console-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .console-header h4 {
    margin: 0;
    color: var(--theme-text);
    font-size: 12px;
    text-transform: uppercase;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .clear-console {
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    padding: 4px;
    border-radius: 2px;
    font-size: 12px;
  }

  .clear-console:hover {
    background: var(--theme-hover);
  }

  .console-output {
    flex: 1;
    overflow-y: auto;
    background: var(--theme-background);
    border: 1px solid var(--theme-border);
    border-radius: 3px;
    padding: 8px;
    font-family: 'Consolas', 'Monaco', monospace;
  }

  .console-line {
    margin-bottom: 4px;
    font-size: 12px;
  }

  .console-time {
    color: var(--theme-secondaryText);
    margin-right: 8px;
  }

  .console-message {
    color: var(--theme-text);
  }
</style>
