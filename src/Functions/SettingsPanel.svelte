<!--
  以下是由AI生成的作为参考的代码，后续根据实际需求进行修改
-->
<script>
  import { Search, RotateCcw, Download, Upload } from 'lucide-svelte';

  // 设置分类
  let activeCategory = 'commonly-used'; // commonly-used, editor, workbench, window, features, application, security, extensions
  let searchQuery = '';

  // 设置项状态
  let settings = {
    // 文件设置
    autoSave: 'afterDelay',

    // 编辑器设置
    fontSize: 14,
    fontFamily: 'Consolas, Monaco, monospace',
    tabSize: 2,
    renderWhitespace: 'selection',
    cursorStyle: 'line',
    multiCursorModifier: 'alt',
    wordWrap: 'off',
    lineNumbers: 'on',
    minimap: true,
    formatOnSave: true,

    // 工作台设置
    theme: 'dark',
    iconTheme: 'vs-seti',
    colorTheme: 'Dark+',
    activityBarPosition: 'side',
    sideBarLocation: 'left',

    // 窗口设置
    autoGuessEncoding: true,
    insertFinalNewline: true,
    trimTrailingWhitespace: true,
    defaultLanguage: 'javascript',
    excludePatterns: 'node_modules, .git, dist',

    // 扩展设置
    autoUpdate: true,
    enableTelemetry: false,
    showRecommendations: true,
  };

  // 设置分类配置
  const categories = [
    { id: 'commonly-used', name: '常用设置' },
    { id: 'editor', name: '文本编辑器' },
    { id: 'workbench', name: '工作台' },
    { id: 'window', name: '窗口' },
    { id: 'features', name: '功能' },
    { id: 'application', name: '应用程序' },
    { id: 'security', name: '安全性' },
    { id: 'extensions', name: '扩展' },
  ];

  // 主题选项
  const themes = [
    { value: 'dark', label: 'Dark (Visual Studio)' },
    { value: 'light', label: 'Light (Visual Studio)' },
    { value: 'high-contrast', label: 'High Contrast' },
    { value: 'one-dark', label: 'One Dark Pro' },
  ];

  // 字体大小选项
  const fontSizes = [10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24];

  // 自动保存选项
  const autoSaveOptions = [
    { value: 'off', label: '关闭' },
    { value: 'afterDelay', label: '延迟后' },
    { value: 'onFocusChange', label: '焦点改变时' },
    { value: 'onWindowChange', label: '窗口改变时' },
  ];

  // 换行选项
  const wordWrapOptions = [
    { value: 'off', label: '关闭' },
    { value: 'on', label: '开启' },
    { value: 'wordWrapColumn', label: '在列处换行' },
    { value: 'bounded', label: '在视口和列处换行' },
  ];

  // 行号选项
  const lineNumberOptions = [
    { value: 'off', label: '关闭' },
    { value: 'on', label: '开启' },
    { value: 'relative', label: '相对行号' },
    { value: 'interval', label: '间隔显示' },
  ];

  // 渲染空白字符选项
  const renderWhitespaceOptions = [
    { value: 'none', label: '无' },
    { value: 'boundary', label: '边界' },
    { value: 'selection', label: '选择' },
    { value: 'trailing', label: '尾随' },
    { value: 'all', label: '全部' },
  ];

  // 光标样式选项
  const cursorStyleOptions = [
    { value: 'line', label: '线条' },
    { value: 'block', label: '块状' },
    { value: 'underline', label: '下划线' },
    { value: 'line-thin', label: '细线' },
    { value: 'block-outline', label: '块状轮廓' },
    { value: 'underline-thin', label: '细下划线' },
  ];

  // 多光标修饰符选项
  const multiCursorModifierOptions = [
    { value: 'ctrlCmd', label: 'Ctrl/Cmd' },
    { value: 'alt', label: 'Alt' },
  ];

  // 切换分类
  function switchCategory(categoryId) {
    activeCategory = categoryId;
  }

  // 重置设置
  function resetSettings() {
    if (confirm('确定要重置所有设置到默认值吗？')) {
      settings = {
        autoSave: 'afterDelay',
        fontSize: 14,
        fontFamily: 'Consolas, Monaco, monospace',
        tabSize: 2,
        renderWhitespace: 'selection',
        cursorStyle: 'line',
        multiCursorModifier: 'alt',
        wordWrap: 'off',
        lineNumbers: 'on',
        minimap: true,
        formatOnSave: true,
        theme: 'dark',
        iconTheme: 'vs-seti',
        colorTheme: 'Dark+',
        activityBarPosition: 'side',
        sideBarLocation: 'left',
        autoGuessEncoding: true,
        insertFinalNewline: true,
        trimTrailingWhitespace: true,
        defaultLanguage: 'javascript',
        excludePatterns: 'node_modules, .git, dist',
        autoUpdate: true,
        enableTelemetry: false,
        showRecommendations: true,
      };
    }
  }

  // 导出设置
  function exportSettings() {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vscode-settings.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  // 导入设置
  function importSettings() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = event => {
      // @ts-ignore
      const file = event.target?.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => {
          try {
            const result = e.target?.result;
            if (typeof result === 'string') {
              const importedSettings = JSON.parse(result);
              settings = { ...settings, ...importedSettings };
              alert('设置导入成功！');
            }
          } catch (error) {
            alert('导入失败：文件格式错误');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  // 过滤设置项
  function shouldShowSetting(settingName, settingLabel) {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      settingName.toLowerCase().includes(query) ||
      settingLabel.toLowerCase().includes(query)
    );
  }
</script>

<div class="settings-panel">
  <!-- 搜索栏 -->
  <div class="search-section">
    <div class="search-input-container">
      <Search size={16} class="search-icon" />
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="搜索设置..."
        class="search-input"
      />
    </div>

    <div class="settings-actions">
      <button class="action-button" on:click={resetSettings} title="重置设置">
        <RotateCcw size={14} />
      </button>
      <button class="action-button" on:click={exportSettings} title="导出设置">
        <Download size={14} />
      </button>
      <button class="action-button" on:click={importSettings} title="导入设置">
        <Upload size={14} />
      </button>
    </div>
  </div>

  <div class="settings-content">
    <!-- 分类导航 -->
    {#if !searchQuery}
      <div class="categories">
        {#each categories as category}
          <button
            class="category-button"
            class:active={activeCategory === category.id}
            on:click={() => switchCategory(category.id)}
          >
            {category.name}
          </button>
        {/each}
      </div>
    {/if}

    <!-- 设置项 -->
    <div class="settings-list">
      <!-- 常用设置 -->
      {#if activeCategory === 'commonly-used' || searchQuery}
        <div class="settings-group">
          {#if !searchQuery}
            <h3 class="group-title">常用设置</h3>
          {/if}

          {#if shouldShowSetting('autoSave', 'Files: Auto Save')}
            <div class="setting-item">
              <div class="setting-header">
                <span class="setting-name">Files: Auto Save</span>
                <span class="setting-description"
                  >控制具有未保存的编辑器的自动保存。</span
                >
              </div>
              <select bind:value={settings.autoSave} class="setting-control">
                {#each autoSaveOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('fontSize', 'Editor: Font Size')}
            <div class="setting-item">
              <div class="setting-header">
                <span class="setting-name">Editor: Font Size</span>
                <span class="setting-description">控制字体大小（像素）。</span>
              </div>
              <input
                type="number"
                min="8"
                max="100"
                bind:value={settings.fontSize}
                class="setting-control setting-number"
              />
            </div>
          {/if}

          {#if shouldShowSetting('fontFamily', 'Editor: Font Family')}
            <div class="setting-item">
              <div class="setting-header">
                <span class="setting-name">Editor: Font Family</span>
                <span class="setting-description">控制字体系列。</span>
              </div>
              <input
                type="text"
                bind:value={settings.fontFamily}
                class="setting-control"
                placeholder="Consolas, 'Courier New', monospace"
              />
            </div>
          {/if}

          {#if shouldShowSetting('tabSize', 'Editor: Tab Size')}
            <div class="setting-item">
              <div class="setting-header">
                <span class="setting-name">Editor: Tab Size</span>
                <span class="setting-description"
                  >一个制表符等于的空格数。当 Editor: Detect Indentation
                  打开时，将根据文件内容代替设置。</span
                >
              </div>
              <input
                type="number"
                min="1"
                max="8"
                bind:value={settings.tabSize}
                class="setting-control setting-number"
              />
            </div>
          {/if}

          {#if shouldShowSetting('renderWhitespace', 'Editor: Render Whitespace')}
            <div class="setting-item">
              <div class="setting-header">
                <span class="setting-name">Editor: Render Whitespace</span>
                <span class="setting-description"
                  >控制编辑器如何呈现空白字符的方式。</span
                >
              </div>
              <select
                bind:value={settings.renderWhitespace}
                class="setting-control"
              >
                {#each renderWhitespaceOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('cursorStyle', 'Editor: Cursor Style')}
            <div class="setting-item">
              <div class="setting-header">
                <span class="setting-name">Editor: Cursor Style</span>
                <span class="setting-description"
                  >在插入模式下控制光标样式。</span
                >
              </div>
              <select bind:value={settings.cursorStyle} class="setting-control">
                {#each cursorStyleOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('multiCursorModifier', 'Editor: Multi Cursor Modifier')}
            <div class="setting-item">
              <div class="setting-header">
                <span class="setting-name">Editor: Multi Cursor Modifier</span>
                <span class="setting-description"
                  >用于添加多个光标的修饰符。</span
                >
              </div>
              <select
                bind:value={settings.multiCursorModifier}
                class="setting-control"
              >
                {#each multiCursorModifierOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          {/if}
        </div>
      {/if}

      <!-- 文本编辑器设置 -->
      {#if activeCategory === 'editor' || searchQuery}
        <div class="settings-group">
          {#if !searchQuery}
            <h3 class="group-title">编辑器</h3>
          {/if}

          {#if shouldShowSetting('fontSize', '字体大小')}
            <div class="setting-item">
              <label for="font-size" class="setting-label">
                <span class="setting-name">字体大小</span>
                <span class="setting-description">编辑器字体大小（像素）</span>
              </label>
              <select
                id="font-size"
                bind:value={settings.fontSize}
                class="setting-control"
              >
                {#each fontSizes as size}
                  <option value={size}>{size}px</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('fontFamily', '字体系列')}
            <div class="setting-item">
              <label for="font-family" class="setting-label">
                <span class="setting-name">字体系列</span>
                <span class="setting-description">编辑器字体</span>
              </label>
              <input
                id="font-family"
                type="text"
                bind:value={settings.fontFamily}
                class="setting-control"
              />
            </div>
          {/if}

          {#if shouldShowSetting('tabSize', '制表符大小')}
            <div class="setting-item">
              <label for="tab-size" class="setting-label">
                <span class="setting-name">制表符大小</span>
                <span class="setting-description">一个制表符等于的空格数</span>
              </label>
              <input
                id="tab-size"
                type="number"
                min="1"
                max="8"
                bind:value={settings.tabSize}
                class="setting-control"
              />
            </div>
          {/if}

          {#if shouldShowSetting('wordWrap', '自动换行')}
            <div class="setting-item">
              <label for="word-wrap" class="setting-label">
                <span class="setting-name">自动换行</span>
                <span class="setting-description">控制编辑器如何换行</span>
              </label>
              <select
                id="word-wrap"
                bind:value={settings.wordWrap}
                class="setting-control"
              >
                {#each wordWrapOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('lineNumbers', '行号')}
            <div class="setting-item">
              <label for="line-numbers" class="setting-label">
                <span class="setting-name">行号</span>
                <span class="setting-description">控制行号的显示</span>
              </label>
              <select
                id="line-numbers"
                bind:value={settings.lineNumbers}
                class="setting-control"
              >
                {#each lineNumberOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('minimap', '小地图')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.minimap}
                  class="setting-checkbox"
                />
                <span class="setting-name">显示小地图</span>
                <span class="setting-description">在编辑器右侧显示代码概览</span
                >
              </label>
            </div>
          {/if}

          {#if shouldShowSetting('autoSave', '自动保存')}
            <div class="setting-item">
              <label for="auto-save" class="setting-label">
                <span class="setting-name">自动保存</span>
                <span class="setting-description">控制何时自动保存文件</span>
              </label>
              <select
                id="auto-save"
                bind:value={settings.autoSave}
                class="setting-control"
              >
                {#each autoSaveOptions as option}
                  <option value={option.value}>{option.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('formatOnSave', '保存时格式化')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.formatOnSave}
                  class="setting-checkbox"
                />
                <span class="setting-name">保存时格式化</span>
                <span class="setting-description">保存文件时自动格式化代码</span
                >
              </label>
            </div>
          {/if}
        </div>
      {/if}

      <!-- 工作台设置 -->
      {#if activeCategory === 'workbench' || searchQuery}
        <div class="settings-group">
          {#if !searchQuery}
            <h3 class="group-title">工作台</h3>
          {/if}

          {#if shouldShowSetting('theme', '主题')}
            <div class="setting-item">
              <label for="theme" class="setting-label">
                <span class="setting-name">颜色主题</span>
                <span class="setting-description">选择编辑器的颜色主题</span>
              </label>
              <select
                id="theme"
                bind:value={settings.colorTheme}
                class="setting-control"
              >
                {#each themes as theme}
                  <option value={theme.value}>{theme.label}</option>
                {/each}
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('iconTheme', '图标主题')}
            <div class="setting-item">
              <label for="icon-theme" class="setting-label">
                <span class="setting-name">文件图标主题</span>
                <span class="setting-description">文件浏览器中显示的图标</span>
              </label>
              <select
                id="icon-theme"
                bind:value={settings.iconTheme}
                class="setting-control"
              >
                <option value="vs-seti">Seti (Visual Studio Code)</option>
                <option value="vs-minimal">Minimal (Visual Studio Code)</option>
                <option value="none">无</option>
              </select>
            </div>
          {/if}

          {#if shouldShowSetting('sideBarLocation', '侧边栏位置')}
            <div class="setting-item">
              <label for="sidebar-location" class="setting-label">
                <span class="setting-name">侧边栏位置</span>
                <span class="setting-description">控制侧边栏的位置</span>
              </label>
              <select
                id="sidebar-location"
                bind:value={settings.sideBarLocation}
                class="setting-control"
              >
                <option value="left">左侧</option>
                <option value="right">右侧</option>
              </select>
            </div>
          {/if}
        </div>
      {/if}

      <!-- 窗口设置 -->
      {#if activeCategory === 'window' || searchQuery}
        <div class="settings-group">
          {#if !searchQuery}
            <h3 class="group-title">窗口</h3>
          {/if}

          {#if shouldShowSetting('autoGuessEncoding', '自动检测编码')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.autoGuessEncoding}
                  class="setting-checkbox"
                />
                <span class="setting-name">自动检测编码</span>
                <span class="setting-description"
                  >打开文件时自动检测字符编码</span
                >
              </label>
            </div>
          {/if}

          {#if shouldShowSetting('insertFinalNewline', '插入最终换行符')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.insertFinalNewline}
                  class="setting-checkbox"
                />
                <span class="setting-name">插入最终换行符</span>
                <span class="setting-description"
                  >保存时在文件末尾插入换行符</span
                >
              </label>
            </div>
          {/if}

          {#if shouldShowSetting('trimTrailingWhitespace', '去除行尾空白')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.trimTrailingWhitespace}
                  class="setting-checkbox"
                />
                <span class="setting-name">去除行尾空白</span>
                <span class="setting-description">保存时去除行尾的空白字符</span
                >
              </label>
            </div>
          {/if}

          {#if shouldShowSetting('excludePatterns', '排除模式')}
            <div class="setting-item">
              <label for="exclude-patterns" class="setting-label">
                <span class="setting-name">文件排除模式</span>
                <span class="setting-description"
                  >从搜索和文件浏览器中排除的文件和文件夹</span
                >
              </label>
              <input
                id="exclude-patterns"
                type="text"
                bind:value={settings.excludePatterns}
                class="setting-control"
                placeholder="例如: node_modules, *.log"
              />
            </div>
          {/if}
        </div>
      {/if}

      <!-- 扩展设置 -->
      {#if activeCategory === 'extensions' || searchQuery}
        <div class="settings-group">
          {#if !searchQuery}
            <h3 class="group-title">扩展</h3>
          {/if}

          {#if shouldShowSetting('autoUpdate', '自动更新')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.autoUpdate}
                  class="setting-checkbox"
                />
                <span class="setting-name">自动更新扩展</span>
                <span class="setting-description">自动下载并安装扩展更新</span>
              </label>
            </div>
          {/if}

          {#if shouldShowSetting('enableTelemetry', '遥测数据')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.enableTelemetry}
                  class="setting-checkbox"
                />
                <span class="setting-name">启用遥测数据</span>
                <span class="setting-description"
                  >发送使用数据和错误报告以帮助改进产品</span
                >
              </label>
            </div>
          {/if}

          {#if shouldShowSetting('showRecommendations', '显示推荐')}
            <div class="setting-item">
              <label class="setting-label checkbox-label">
                <input
                  type="checkbox"
                  bind:checked={settings.showRecommendations}
                  class="setting-checkbox"
                />
                <span class="setting-name">显示扩展推荐</span>
                <span class="setting-description"
                  >根据打开的文件显示扩展推荐</span
                >
              </label>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .settings-panel {
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #1e1e1e;
    color: #cccccc;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
      'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans',
      'Helvetica Neue', sans-serif;
  }

  .search-section {
    padding: 20px 20px 12px 20px;
    border-bottom: 1px solid #2d2d30;
  }

  .search-input-container {
    position: relative;
    display: flex;
    align-items: center;
    max-width: 600px;
  }

  :global(.search-icon) {
    position: absolute;
    left: 10px;
    color: #969696;
    pointer-events: none;
    z-index: 1;
  }

  .search-input {
    width: 100%;
    padding: 8px 12px 8px 36px;
    background: #3c3c3c;
    border: 1px solid #3e3e42;
    color: #cccccc;
    border-radius: 2px;
    font-size: 14px;
    transition: border-color 0.2s ease;
  }

  .search-input:focus {
    outline: none;
    border-color: #007acc;
    background: #2d2d30;
  }

  .search-input::placeholder {
    color: #969696;
  }

  .settings-actions {
    display: none; /* 隐藏操作按钮，保持界面简洁 */
  }

  .settings-content {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  .categories {
    width: 240px;
    background: #252526;
    border-right: 1px solid #2d2d30;
    padding: 8px 0;
    flex-shrink: 0;
    overflow-y: auto;
  }

  .category-button {
    width: 100%;
    background: none;
    border: none;
    color: #cccccc;
    padding: 8px 20px;
    text-align: left;
    cursor: pointer;
    font-size: 13px;
    font-weight: 400;
    transition: background-color 0.2s ease;
    border-left: 3px solid transparent;
  }

  .category-button:hover {
    background: #2a2d2e;
  }

  .category-button.active {
    background: #37373d;
    color: #ffffff;
    border-left-color: #007acc;
    font-weight: 500;
  }

  .settings-list {
    flex: 1;
    padding: 20px 40px;
    overflow-y: auto;
  }

  .settings-group {
    margin-bottom: 32px;
  }

  .group-title {
    margin: 0 0 20px 0;
    color: #ffffff;
    font-size: 20px;
    font-weight: 600;
    border: none;
    padding: 0;
  }

  .setting-item {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 40px;
    padding: 12px 0;
  }

  .setting-header {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .setting-name {
    color: #cccccc;
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 2px;
  }

  .setting-description {
    color: #969696;
    font-size: 12px;
    line-height: 1.4;
    max-width: 600px;
  }

  .setting-control {
    background: #3c3c3c;
    border: 1px solid #464647;
    color: #cccccc;
    padding: 4px 8px;
    border-radius: 2px;
    font-size: 13px;
    min-width: 120px;
    transition: border-color 0.2s ease;
  }

  .setting-control:focus {
    outline: none;
    border-color: #007acc;
    background: #2d2d30;
  }

  .setting-number {
    width: 80px;
    min-width: 80px;
  }

  select.setting-control {
    min-width: 140px;
  }

  input[type='text'].setting-control {
    min-width: 300px;
  }

  .setting-checkbox {
    accent-color: #007acc;
    width: 16px;
    height: 16px;
  }

  /* 兼容旧的设置项样式 */
  .setting-label {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .setting-label.checkbox-label {
    flex-direction: row;
    align-items: center;
    gap: 8px;
  }

  .checkbox-label .setting-name {
    order: 2;
  }

  .checkbox-label .setting-description {
    order: 3;
    margin-left: 20px;
  }
</style>
