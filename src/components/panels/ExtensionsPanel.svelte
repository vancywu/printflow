<!--
  以下是由AI生成的作为参考的代码，后续根据实际需求进行修改
-->
<script>
  import {
    Search,
    Download,
    Trash2,
    Settings,
    Star,
    Users,
    Palette,
    MessageSquare,
    Ruler,
    SearchIcon,
    GitBranch,
    Wrench,
    Moon,
    Sun,
    FileText as JSIcon,
    Layers,
  } from 'lucide-svelte';

  // 扩展状态
  let searchQuery = '';
  let activeTab = 'installed'; // installed, marketplace, recommended
  let installedExtensions = [];
  let marketplaceExtensions = [];
  let isLoading = false;

  // 模拟已安装的扩展
  const mockInstalledExtensions = [
    {
      id: 'theme-dark-plus',
      name: 'Dark+ Theme',
      description: 'VS Code 默认深色主题',
      version: '1.0.0',
      author: 'Microsoft',
      category: 'Themes',
      installed: true,
      enabled: true,
      rating: 4.8,
      downloads: '10M+',
    },
    {
      id: 'svelte-extension',
      name: 'Svelte for VS Code',
      description: 'Svelte 语言支持和语法高亮',
      version: '106.3.0',
      author: 'Svelte',
      category: 'Languages',
      installed: true,
      enabled: true,
      rating: 4.9,
      downloads: '2M+',
    },
    {
      id: 'prettier-code-formatter',
      name: 'Prettier - Code formatter',
      description: '代码格式化工具',
      version: '9.10.4',
      author: 'Prettier',
      category: 'Formatters',
      installed: true,
      enabled: false,
      rating: 4.7,
      downloads: '5M+',
    },
  ];

  // 模拟市场扩展
  const mockMarketplaceExtensions = [
    {
      id: 'eslint',
      name: 'ESLint',
      description: 'JavaScript 和 TypeScript 代码检查',
      version: '2.4.2',
      author: 'Microsoft',
      category: 'Linters',
      installed: false,
      rating: 4.6,
      downloads: '15M+',
    },
    {
      id: 'bracket-pair-colorizer',
      name: 'Bracket Pair Colorizer',
      description: '匹配括号着色器',
      version: '1.0.61',
      author: 'CoenraadS',
      category: 'Other',
      installed: false,
      rating: 4.5,
      downloads: '8M+',
    },
    {
      id: 'git-lens',
      name: 'GitLens',
      description: '增强 Git 功能',
      version: '13.5.0',
      author: 'GitKraken',
      category: 'SCM Providers',
      installed: false,
      rating: 4.8,
      downloads: '12M+',
    },
  ];

  // 初始化
  installedExtensions = [...mockInstalledExtensions];
  marketplaceExtensions = [...mockMarketplaceExtensions];

  // 切换标签页
  function switchTab(tab) {
    activeTab = tab;
    if (tab === 'marketplace' && marketplaceExtensions.length === 0) {
      loadMarketplaceExtensions();
    }
  }

  // 加载市场扩展
  function loadMarketplaceExtensions() {
    isLoading = true;
    setTimeout(() => {
      marketplaceExtensions = [...mockMarketplaceExtensions];
      isLoading = false;
    }, 1000);
  }

  // 搜索扩展
  function searchExtensions() {
    if (!searchQuery.trim()) return;

    isLoading = true;
    setTimeout(() => {
      const filtered = mockMarketplaceExtensions.filter(
        ext =>
          ext.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ext.description.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      marketplaceExtensions = filtered;
      isLoading = false;
    }, 500);
  }

  // 安装扩展
  function installExtension(extension) {
    const index = marketplaceExtensions.findIndex(
      ext => ext.id === extension.id,
    );
    if (index !== -1) {
      marketplaceExtensions[index].installed = true;
      installedExtensions = [
        ...installedExtensions,
        {
          ...marketplaceExtensions[index],
          enabled: true,
        },
      ];
    }
  }

  // 卸载扩展
  function uninstallExtension(extension) {
    installedExtensions = installedExtensions.filter(
      ext => ext.id !== extension.id,
    );
    const marketIndex = marketplaceExtensions.findIndex(
      ext => ext.id === extension.id,
    );
    if (marketIndex !== -1) {
      marketplaceExtensions[marketIndex].installed = false;
    }
  }

  // 启用/禁用扩展
  function toggleExtension(extension) {
    const index = installedExtensions.findIndex(ext => ext.id === extension.id);
    if (index !== -1) {
      installedExtensions[index].enabled = !installedExtensions[index].enabled;
      installedExtensions = [...installedExtensions];
    }
  }

  // 获取分类图标
  function getCategoryIcon(category) {
    switch (category) {
      case 'Themes':
        return Palette;
      case 'Languages':
        return MessageSquare;
      case 'Formatters':
        return Ruler;
      case 'Linters':
        return SearchIcon;
      case 'SCM Providers':
        return GitBranch;
      default:
        return Wrench;
    }
  }

  // 过滤扩展
  $: filteredInstalled = installedExtensions.filter(
    ext =>
      !searchQuery ||
      ext.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ext.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  $: filteredMarketplace = marketplaceExtensions.filter(
    ext =>
      !searchQuery ||
      ext.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ext.description.toLowerCase().includes(searchQuery.toLowerCase()),
  );
</script>

<div class="extensions-panel">
  <!-- 搜索栏 -->
  <div class="search-section">
    <div class="search-input-container">
      <Search size={16} class="search-icon" />
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="搜索扩展..."
        class="search-input"
        on:keydown={e => e.key === 'Enter' && searchExtensions()}
      />
    </div>
  </div>

  <!-- 标签页 -->
  <div class="tabs">
    <button
      class="tab-button"
      class:active={activeTab === 'installed'}
      on:click={() => switchTab('installed')}
    >
      已安装 ({installedExtensions.length})
    </button>
    <button
      class="tab-button"
      class:active={activeTab === 'marketplace'}
      on:click={() => switchTab('marketplace')}
    >
      市场
    </button>
    <button
      class="tab-button"
      class:active={activeTab === 'recommended'}
      on:click={() => switchTab('recommended')}
    >
      推荐
    </button>
  </div>

  <!-- 扩展列表 -->
  <div class="extensions-list">
    {#if isLoading}
      <div class="loading">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>
    {:else if activeTab === 'installed'}
      {#if filteredInstalled.length > 0}
        {#each filteredInstalled as extension}
          <div class="extension-item" class:disabled={!extension.enabled}>
            <div class="extension-header">
              <div class="extension-info">
                <span class="extension-category">
                  <svelte:component
                    this={getCategoryIcon(extension.category)}
                    size={16}
                  />
                </span>
                <div class="extension-details">
                  <h4 class="extension-name">{extension.name}</h4>
                  <p class="extension-description">{extension.description}</p>
                  <div class="extension-meta">
                    <span class="extension-author">{extension.author}</span>
                    <span class="extension-version">v{extension.version}</span>
                    <span class="extension-stats">
                      <Star size={12} />
                      {extension.rating}
                      <Users size={12} />
                      {extension.downloads}
                    </span>
                  </div>
                </div>
              </div>

              <div class="extension-actions">
                <button
                  class="action-button toggle"
                  class:enabled={extension.enabled}
                  on:click={() => toggleExtension(extension)}
                  title={extension.enabled ? '禁用' : '启用'}
                >
                  {extension.enabled ? '禁用' : '启用'}
                </button>
                <button
                  class="action-button uninstall"
                  on:click={() => uninstallExtension(extension)}
                  title="卸载"
                >
                  <Trash2 size={14} />
                </button>
                <button class="action-button settings" title="设置">
                  <Settings size={14} />
                </button>
              </div>
            </div>
          </div>
        {/each}
      {:else}
        <div class="empty-state">
          <p>没有找到匹配的已安装扩展</p>
        </div>
      {/if}
    {:else if activeTab === 'marketplace'}
      {#if filteredMarketplace.length > 0}
        {#each filteredMarketplace as extension}
          <div class="extension-item">
            <div class="extension-header">
              <div class="extension-info">
                <span class="extension-category">
                  <svelte:component
                    this={getCategoryIcon(extension.category)}
                    size={16}
                  />
                </span>
                <div class="extension-details">
                  <h4 class="extension-name">{extension.name}</h4>
                  <p class="extension-description">{extension.description}</p>
                  <div class="extension-meta">
                    <span class="extension-author">{extension.author}</span>
                    <span class="extension-version">v{extension.version}</span>
                    <span class="extension-stats">
                      <Star size={12} />
                      {extension.rating}
                      <Users size={12} />
                      {extension.downloads}
                    </span>
                  </div>
                </div>
              </div>

              <div class="extension-actions">
                {#if extension.installed}
                  <button class="action-button installed" disabled>
                    已安装
                  </button>
                {:else}
                  <button
                    class="action-button install"
                    on:click={() => installExtension(extension)}
                  >
                    <Download size={14} />
                    安装
                  </button>
                {/if}
              </div>
            </div>
          </div>
        {/each}
      {:else}
        <div class="empty-state">
          <p>没有找到匹配的扩展</p>
          <button class="action-button" on:click={loadMarketplaceExtensions}>
            刷新市场
          </button>
        </div>
      {/if}
    {:else if activeTab === 'recommended'}
      <div class="recommendations">
        <div class="recommendation-category">
          <h4>推荐主题</h4>
          <p>改变编辑器外观</p>
          <div class="recommendation-items">
            <div class="recommendation-item">
              <span style="display: flex; align-items: center; gap: 4px;">
                <Moon size={14} />
                One Dark Pro
              </span>
              <button class="action-button small">安装</button>
            </div>
            <div class="recommendation-item">
              <span style="display: flex; align-items: center; gap: 4px;">
                <Sun size={14} />
                Light Theme
              </span>
              <button class="action-button small">安装</button>
            </div>
          </div>
        </div>

        <div class="recommendation-category">
          <h4>推荐语言扩展</h4>
          <p>添加新的编程语言支持</p>
          <div class="recommendation-items">
            <div class="recommendation-item">
              <span style="display: flex; align-items: center; gap: 4px;">
                <JSIcon size={14} />
                JavaScript (ES6)
              </span>
              <button class="action-button small">安装</button>
            </div>
            <div class="recommendation-item">
              <span style="display: flex; align-items: center; gap: 4px;">
                <Layers size={14} />
                TypeScript
              </span>
              <button class="action-button small">安装</button>
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .extensions-panel {
    height: 100%;
    display: flex;
    flex-direction: column;
    min-width: 0; /* 防止 flex 子项超出容器 */
  }

  .search-section {
    padding: 12px;
    border-bottom: 1px solid var(--theme-border);
    flex-shrink: 0; /* 防止搜索区域被压缩 */
  }

  .search-input-container {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
  }

  :global(.search-icon) {
    position: absolute;
    left: 8px;
    color: var(--theme-secondaryText);
    pointer-events: none;
    z-index: 1;
  }

  .search-input {
    width: 100%;
    padding: 8px 8px 8px 32px;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    border-radius: 3px;
    font-size: 13px;
    box-sizing: border-box; /* 确保 padding 不会导致溢出 */
  }

  .search-input:focus {
    outline: none;
    border-color: var(--theme-accent);
  }

  .tabs {
    display: flex;
    border-bottom: 1px solid var(--theme-border);
    flex-shrink: 0; /* 防止标签栏被压缩 */
    overflow-x: auto; /* 在小屏幕上允许水平滚动 */
  }

  .tab-button {
    flex: 1;
    background: none;
    border: none;
    color: var(--theme-text);
    padding: 12px 8px;
    cursor: pointer;
    font-size: 13px;
    border-bottom: 2px solid transparent;
    white-space: nowrap; /* 防止文本换行 */
    min-width: fit-content; /* 确保按钮有最小宽度 */
  }

  .tab-button:hover {
    background: var(--theme-hover);
  }

  .tab-button.active {
    border-bottom-color: var(--theme-accent);
    color: var(--theme-text);
  }

  .extensions-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
    min-height: 0; /* 允许在 flex 容器中正确滚动 */
  }

  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 40px 20px;
    color: var(--theme-secondaryText);
  }

  .loading-spinner {
    width: 20px;
    height: 20px;
    border: 2px solid var(--theme-border);
    border-top: 2px solid var(--theme-accent);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    flex-shrink: 0;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .extension-item {
    border: 1px solid var(--theme-border);
    border-radius: 3px;
    margin-bottom: 8px;
    background: var(--theme-secondaryBackground);
    transition: opacity 0.2s;
    overflow: hidden; /* 防止内容溢出 */
  }

  .extension-item.disabled {
    opacity: 0.6;
  }

  .extension-item:hover {
    border-color: var(--theme-hover);
  }

  .extension-header {
    padding: 12px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    min-height: 0;
  }

  .extension-info {
    display: flex;
    gap: 12px;
    flex: 1;
    min-width: 0; /* 允许内容收缩 */
  }

  .extension-category {
    font-size: 20px;
    flex-shrink: 0;
    display: flex;
    align-items: flex-start;
    padding-top: 2px;
  }

  .extension-details {
    flex: 1;
    min-width: 0;
    overflow: hidden; /* 防止长文本溢出 */
  }

  .extension-name {
    margin: 0 0 4px 0;
    color: var(--theme-text);
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap; /* 防止换行 */
    overflow: hidden; /* 隐藏超出部分 */
    text-overflow: ellipsis; /* 显示省略号 */
  }

  .extension-description {
    margin: 0 0 8px 0;
    color: var(--theme-secondaryText);
    font-size: 13px;
    line-height: 1.4;
    white-space: nowrap; /* 防止换行 */
    overflow: hidden; /* 隐藏超出部分 */
    text-overflow: ellipsis; /* 显示省略号 */
  }

  .extension-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--theme-secondaryText);
    flex-wrap: nowrap; /* 不允许换行 */
    overflow: hidden; /* 隐藏超出部分 */
  }

  .extension-author {
    color: #4ec9b0;
    white-space: nowrap;
  }

  .extension-version {
    white-space: nowrap;
  }

  .extension-stats {
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }

  .extension-actions {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
    flex-wrap: nowrap; /* 不允许按钮换行 */
    align-items: flex-start;
  }

  .action-button {
    background: #0e639c;
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 3px;
    cursor: pointer;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
    min-width: fit-content;
  }

  .action-button:hover:not(:disabled) {
    background: #1177bb;
  }

  .action-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .action-button.small {
    padding: 4px 8px;
    font-size: 11px;
  }

  .action-button.toggle {
    padding: 6px 8px;
    height: 26px;
    line-height: 1;
    box-sizing: border-box;
  }

  .action-button.toggle.enabled {
    background: #e74c3c;
  }

  .action-button.toggle.enabled:hover {
    background: #c0392b;
  }

  .action-button.uninstall {
    background: #e74c3c;
    padding: 6px;
    height: 26px;
    box-sizing: border-box;
  }

  .action-button.uninstall:hover {
    background: #c0392b;
  }

  .action-button.settings {
    background: #6c757d;
    padding: 6px;
    height: 26px;
    box-sizing: border-box;
  }

  .action-button.settings:hover {
    background: #5a6268;
  }

  .action-button.install {
    background: #16a085;
  }

  .action-button.install:hover {
    background: #1abc9c;
  }

  .action-button.installed {
    background: #27ae60;
    opacity: 0.7;
  }

  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: var(--theme-secondaryText);
  }

  .empty-state p {
    margin-bottom: 16px;
  }

  .recommendations {
    padding: 8px;
  }

  .recommendation-category {
    margin-bottom: 24px;
    padding: 12px;
    border: 1px solid var(--theme-border);
    border-radius: 3px;
    background: var(--theme-secondaryBackground);
  }

  .recommendation-category h4 {
    margin: 0 0 4px 0;
    color: var(--theme-text);
    font-size: 14px;
  }

  .recommendation-category p {
    margin: 0 0 12px 0;
    color: var(--theme-secondaryText);
    font-size: 12px;
  }

  .recommendation-items {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .recommendation-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px;
    background: var(--theme-hover);
    border-radius: 3px;
    font-size: 13px;
    color: var(--theme-text);
    gap: 8px;
  }

  /* 响应式设计 - 针对较窄的面板 */
  @media (max-width: 400px) {
    .tab-button {
      padding: 10px 6px;
      font-size: 12px;
    }

    .search-section {
      padding: 8px;
    }

    .extensions-list {
      padding: 6px;
    }

    .extension-item {
      margin-bottom: 6px;
    }

    .extension-header {
      padding: 10px;
    }

    .extension-meta {
      gap: 6px;
      font-size: 11px;
    }

    .extension-actions {
      gap: 4px;
    }
  }

  /* 针对极窄的面板（如侧边栏收起状态） */
  @media (max-width: 280px) {
    .action-button {
      padding: 4px 6px;
      font-size: 11px;
    }

    .extension-name {
      font-size: 13px;
    }

    .extension-description {
      font-size: 12px;
    }

    .extension-meta {
      gap: 4px;
      font-size: 10px;
    }

    .extension-category {
      font-size: 16px;
    }

    .tabs {
      overflow-x: auto;
    }

    .tab-button {
      padding: 8px 4px;
      font-size: 11px;
      min-width: 60px;
    }
  }
</style>
