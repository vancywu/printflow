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
  import { activeFile } from '../../core/stores/index.js';
  import { editorManager } from '../../core/services/editorManager.js';
  import { getContext } from 'svelte';
  
  // 获取终端API
  const terminalAPI = getContext('terminalAPI');
  
  // 用于存储Python执行结果
  let pythonOutput = [];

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

  // 开始调试或运行
  async function startDebugging() {
    const currentFile = $activeFile;
    if (!currentFile) return;

    const fileName = currentFile.name.toLowerCase();
    
    if (fileName.endsWith('.bly')) {
      // 运行Blockly文件
      await runBlocklyFile(currentFile);
    } else if (fileName.endsWith('.py')) {
      // 运行Python文件
      await runPythonFile(currentFile);
    } else {
      // 其他文件使用常规调试
      if (!selectedConfig) return;
      isDebugging = true;
      showConsole = true;
      addOutput(`开始调试: ${selectedConfig.name}`);
      addOutput('正在启动调试会话...');
    }
  }

  // 运行Blockly文件
  async function runBlocklyFile(file) {
    showConsole = true;
    addOutput(`正在运行Blockly文件: ${file.name}`);
    
    try {
      const editor = editorManager.getEditor(file);
      if (!editor || !editor.instance) {
        throw new Error('找不到Blockly编辑器实例');
      }

      // 获取Python代码
      const pythonCode = await new Promise((resolve, reject) => {
        const handleMessage = (event) => {
          if (event.data?.type === 'python-code-data') {
            window.removeEventListener('message', handleMessage);
            const { success, code, error } = event.data.data;
            if (success) {
              resolve(code);
            } else {
              reject(new Error(error));
            }
          }
        };
        window.addEventListener('message', handleMessage);

        // 发送获取代码请求
        editor.instance.contentWindow.postMessage({
          type: 'get-python-code'
        }, '*');

        // 设置超时
        setTimeout(() => {
          window.removeEventListener('message', handleMessage);
          reject(new Error('获取Python代码超时'));
        }, 5000);
      });

      addOutput('已生成Python代码，开始执行...');
      
      // 执行Python代码
      await runPythonCode(pythonCode);
    } catch (error) {
      addOutput(`错误: ${error.message}`);
    }
  }

  // 运行Python文件
  async function runPythonFile(file) {
    showConsole = true;
    const currentPath = file.path || "工作区";
    addCommandOutput(currentPath, `python ${file.name}`);
    
    try {
      const pythonCode = file.content;
      await runPythonCode(pythonCode);
    } catch (error) {
      addErrorOutput(`错误: ${error.message}`);
    }
  }

  // 执行Python代码
  async function runPythonCode(code) {
    try {
      const { pythonRunner } = await import('../../core/services/pythonRunner.js');
      const result = await pythonRunner.runCode(code);
      
      // 使用终端面板显示结果
      const filePath = $activeFile.path || $activeFile.name;
      terminalAPI.addResult(filePath, result);
      
      // 同时保留原有的面板内控制台显示
      if (result.error) {
        addErrorOutput(result.error);
      } else if (result.output) {
        addTextOutput(result.output);
      }
    } catch (error) {
      const filePath = $activeFile.path || $activeFile.name;
      terminalAPI.addResult(filePath, {
        success: false,
        error: `执行失败: ${error.message}`
      });
      addErrorOutput(`执行失败: ${error.message}`);
    }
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
  function addOutput(output) {
    debugOutput = [...debugOutput, output];
  }

  // 添加命令输出
  function addCommandOutput(path, command) {
    addOutput({
      type: 'command',
      path,
      command
    });
  }

  // 添加错误输出
  function addErrorOutput(message) {
    addOutput({
      type: 'error',
      message
    });
  }

  // 添加普通输出
  function addTextOutput(message) {
    addOutput({
      type: 'text',
      message
    });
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
    addTextOutput('打开 launch.json 配置文件');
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

      <!-- 输出面板 -->
      {#if showConsole}
        <div class="output-panel">
          <div class="output-header">
            <div class="output-title">
              <Terminal size={14} />
              <span>输出</span>
            </div>
            <div class="output-actions">
              <button
                class="action-button"
                on:click={clearConsole}
                title="清除输出"
              >
                <X size={12} />
              </button>
            </div>
          </div>

          <div class="output-content">
            {#each debugOutput as output}
              {#if output.type === 'command'}
                <!-- 命令行 -->
                <div class="output-line command">
                  <span class="path">PS {output.path}></span>
                  <span class="command-text">{output.command}</span>
                </div>
              {:else if output.type === 'error'}
                <!-- 错误输出 -->
                <div class="output-line error">
                  <span class="error-text">{output.message}</span>
                </div>
              {:else}
                <!-- 普通输出 -->
                <div class="output-line">
                  <span class="output-text">{output.message}</span>
                </div>
              {/if}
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

  .output-panel {
    margin-top: auto;
    border-top: 1px solid var(--theme-border);
    height: 200px;
    display: flex;
    flex-direction: column;
    background: var(--theme-background);
  }

  .output-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 12px;
    background: var(--theme-secondaryBackground);
    border-bottom: 1px solid var(--theme-border);
  }

  .output-title {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--theme-text);
    font-size: 12px;
    font-weight: 600;
  }

  .output-actions {
    display: flex;
    gap: 4px;
  }

  .action-button {
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    padding: 4px;
    border-radius: 3px;
    display: flex;
    align-items: center;
    opacity: 0.7;
  }

  .action-button:hover {
    opacity: 1;
    background: var(--theme-hover);
  }

  .output-content {
    flex: 1;
    overflow-y: auto;
    padding: 8px 0;
    font-family: 'Consolas', 'Monaco', monospace;
    font-size: 12px;
    line-height: 1.4;
  }

  .output-line {
    padding: 0 12px;
    min-height: 18px;
    white-space: pre-wrap;
    word-wrap: break-word;
  }

  .output-line:hover {
    background: var(--theme-hover);
  }

  .output-line.command {
    color: var(--theme-text);
    margin-top: 8px;
  }

  .output-line.command .path {
    color: #0078d4;
    margin-right: 8px;
  }

  .output-line.command .command-text {
    color: var(--theme-text);
  }

  .output-line.error {
    color: #f14c4c;
  }

  .output-text {
    color: var(--theme-text);
  }
</style>
