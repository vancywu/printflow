<!-- 设置面板 -->
<script>
  import { onMount } from 'svelte';
  import { Search, RotateCcw, Download, Upload } from 'lucide-svelte';
  import {
    settings,
    settingsActions,
  } from '../../features/settings/settingsStore.js';
  import { dialog } from '../../core/stores/index.js';
  import { toast } from '../../core/stores/toast.js';
  import CustomSelect from '../basic/CustomSelect.svelte';
  import { t, currentLocale } from '../../features/settings/i18n/index.js';
  import {
    currentLocale as i18nLocale,
    i18nActions,
  } from '../../features/settings/i18n/index.js';
  import { showEditorsReloadPromptForLanguage } from '../../features/settings/shared/languageReload.js';

  // 响应式状态
  let activeCategory = 'general'; // 默认显示常见设置
  let searchQuery = '';
  let currentSettings = {};

  // 获取所有设置分类
  let categories = settingsActions.getSettingsCategories();
  // 当翻译函数变更（语言切换）时，重新获取分类以更新名称与描述
  $: if ($t) {
    categories = settingsActions.getSettingsCategories();
  }

  // 搜索结果
  let searchResults = [];

  // 订阅设置状态
  settings.subscribe(value => {
    currentSettings = value;
  });

  // 组件挂载时加载设置
  onMount(() => {
    settingsActions.loadSettings();
  });

  // 切换分类
  function switchCategory(categoryId) {
    activeCategory = categoryId;
    searchQuery = ''; // 清除搜索
  }

  // 更新单个设置
  function updateSetting(categoryId, settingKey, value) {
    const isLanguageChange =
      categoryId === 'general' && settingKey === 'language';
    const prevLocale = $i18nLocale;
    settingsActions.updateSetting(categoryId, settingKey, value);
    if (isLanguageChange && value !== prevLocale) {
      // 同步到i18n，并提示重建所有编辑器
      i18nActions.setLocale(value);
      // 显示编辑器重载提示蒙版并处理重建
      showEditorsReloadPromptForLanguage(value);
    }
  }

  // 重置设置
  async function handleResetSettings() {
    try {
      const confirmed = await dialog.confirm(
        $t('settings.resetConfirm'),
        $t('settings.resetSettings'),
        $t('common.ok'),
        $t('common.cancel'),
      );
      if (confirmed) {
        settingsActions.resetSettings();
      }
    } catch {
      // 用户取消了操作
    }
  }

  // 导出设置
  async function handleExportSettings() {
    try {
      const settingsJson = await settingsActions.exportSettings();
      const dataBlob = new Blob([settingsJson], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'printflow3d-settings.json';
      link.click();
      URL.revokeObjectURL(url);
      toast.success($t('settings.exportSuccess'));
    } catch (error) {
      toast.error($t('settings.exportSettings') + ' failed');
    }
  }

  // 导入设置
  function handleImportSettings() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = event => {
      // @ts-ignore
      const file = event.target?.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async e => {
          try {
            const result = e.target?.result;
            if (typeof result === 'string') {
              if (settingsActions.importSettings(result)) {
                toast.success($t('settings.importSuccess'));
              } else {
                toast.error($t('settings.importError'));
              }
            }
          } catch (error) {
            toast.error($t('settings.importError'));
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  // 搜索设置
  function handleSearch() {
    if (searchQuery.trim()) {
      searchResults = settingsActions.searchSettings(searchQuery);
    } else {
      searchResults = [];
    }
  }

  // 监听搜索查询变化
  $: if (searchQuery !== undefined) {
    handleSearch();
  }

  // 获取当前显示的分类
  $: currentCategory = categories.find(cat => cat.id === activeCategory);

  // 获取当前分类的设置值
  $: categorySettings = currentSettings[activeCategory] || {};
</script>

<div class="settings-panel">
  <!-- 搜索栏 -->
  <div class="search-section">
    <div class="search-input-container">
      <Search size={16} class="search-icon" />
      <input
        type="text"
        bind:value={searchQuery}
        placeholder={$t('settings.search')}
        class="search-input"
      />
    </div>

    <div class="settings-actions">
      <button
        class="action-button"
        on:click={handleResetSettings}
        title={$t('settings.resetSettings')}
      >
        <RotateCcw size={14} />
      </button>
      <button
        class="action-button"
        on:click={handleExportSettings}
        title={$t('settings.exportSettings')}
      >
        <Download size={14} />
      </button>
      <button
        class="action-button"
        on:click={handleImportSettings}
        title={$t('settings.importSettings')}
      >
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
      {#if searchQuery && searchResults.length > 0}
        <!-- 搜索结果 -->
        <div class="settings-group">
          <h3 class="group-title">
            {$t('search.resultsFound', { count: searchResults.length })}
          </h3>
          {#each searchResults as result}
            <!-- 对解释器设置进行条件显示 -->
            {#if result.category.id === 'interpreter'}
              <!-- 始终显示解释器类型和自动检测设置 -->
              {#if result.setting.key === 'interpreterType' || result.setting.key === 'autoDetect' || result.setting.key === 'enableSimulatorLib'}
                <div class="setting-item">
                  <div class="setting-header">
                    <span class="setting-name">{result.setting.name}</span>
                    <span class="setting-description"
                      >{result.setting.description}</span
                    >
                    <span class="setting-category-label"
                      >{$t('common.category')}: {result.category.name}</span
                    >
                  </div>
                  <div class="setting-control-wrapper">
                    {#if result.setting.type === 'checkbox'}
                      <label class="checkbox-wrapper">
                        <input
                          type="checkbox"
                          checked={categorySettings[result.setting.key] !==
                          undefined
                            ? categorySettings[result.setting.key]
                            : result.setting.default}
                          on:change={e =>
                            updateSetting(
                              result.category.id,
                              result.setting.key,
                              // @ts-ignore
                              e.target.checked,
                            )}
                          class="setting-checkbox"
                        />
                        <span class="checkbox-mark"></span>
                      </label>
                    {:else if result.setting.type === 'select'}
                      <CustomSelect
                        value={categorySettings[result.setting.key] !==
                        undefined
                          ? categorySettings[result.setting.key]
                          : result.setting.default}
                        options={result.setting.options}
                        on:change={e =>
                          updateSetting(
                            result.category.id,
                            result.setting.key,
                            e.detail.value,
                          )}
                      />
                    {/if}
                  </div>
                </div>
              {:else}
                <!-- 条件显示其他解释器设置项 -->
                {#if (result.setting.key === 'pythonPath' && categorySettings.interpreterType === 'local') || (result.setting.key === 'condaPath' && categorySettings.interpreterType === 'conda') || (result.setting.key === 'condaEnv' && categorySettings.interpreterType === 'conda')}
                  <div class="setting-item">
                    <div class="setting-header">
                      <span class="setting-name">{result.setting.name}</span>
                      <span class="setting-description"
                        >{result.setting.description}</span
                      >
                      <span class="setting-category-label"
                        >{$t('common.category')}: {result.category.name}</span
                      >
                    </div>
                    <div class="setting-control-wrapper">
                      {#if result.setting.type === 'text'}
                        <input
                          type="text"
                          value={categorySettings[result.setting.key] !==
                          undefined
                            ? categorySettings[result.setting.key]
                            : result.setting.default}
                          placeholder={result.setting.placeholder || ''}
                          on:input={e =>
                            updateSetting(
                              result.category.id,
                              result.setting.key,
                              // @ts-ignore
                              e.target.value,
                            )}
                          class="setting-control"
                        />
                      {/if}
                    </div>
                  </div>
                {/if}
              {/if}
            {:else}
              <!-- 其他分类的搜索结果正常显示 -->
              <div class="setting-item">
                <div class="setting-header">
                  <span class="setting-name">{result.setting.name}</span>
                  <span class="setting-description"
                    >{result.setting.description}</span
                  >
                  <span class="setting-category-label"
                    >{$t('common.category')}: {result.category.name}</span
                  >
                </div>
                <div class="setting-control-wrapper">
                  {#if result.setting.type === 'checkbox'}
                    <label class="checkbox-wrapper">
                      <input
                        type="checkbox"
                        checked={categorySettings[result.setting.key] !==
                        undefined
                          ? categorySettings[result.setting.key]
                          : result.setting.default}
                        on:change={e =>
                          updateSetting(
                            result.category.id,
                            result.setting.key,
                            // @ts-ignore
                            e.target.checked,
                          )}
                        class="setting-checkbox"
                      />
                      <span class="checkbox-mark"></span>
                    </label>
                  {:else if result.setting.type === 'select'}
                    <CustomSelect
                      value={categorySettings[result.setting.key] !== undefined
                        ? categorySettings[result.setting.key]
                        : result.setting.default}
                      options={result.setting.options}
                      on:change={e =>
                        updateSetting(
                          result.category.id,
                          result.setting.key,
                          e.detail.value,
                        )}
                    />
                  {:else if result.setting.type === 'number'}
                    <input
                      type="number"
                      value={categorySettings[result.setting.key] !== undefined
                        ? categorySettings[result.setting.key]
                        : result.setting.default}
                      min={result.setting.min}
                      max={result.setting.max}
                      step={result.setting.step}
                      on:input={e =>
                        updateSetting(
                          result.category.id,
                          result.setting.key,
                          // @ts-ignore
                          parseFloat(e.target.value),
                        )}
                      class="setting-control setting-number"
                    />
                  {:else if result.setting.type === 'text'}
                    <input
                      type="text"
                      value={categorySettings[result.setting.key] !== undefined
                        ? categorySettings[result.setting.key]
                        : result.setting.default}
                      placeholder={result.setting.placeholder || ''}
                      on:input={e =>
                        updateSetting(
                          result.category.id,
                          result.setting.key,
                          // @ts-ignore
                          e.target.value,
                        )}
                      class="setting-control"
                    />
                  {/if}
                </div>
              </div>
            {/if}
          {/each}
        </div>
      {:else if searchQuery && searchResults.length === 0}
        <!-- 无搜索结果 -->
        <div class="empty-settings">
          <p>{$t('settings.noResults')}</p>
        </div>
      {:else if currentCategory}
        <!-- 当前分类的设置 -->
        <div class="settings-group">
          <h3 class="group-title">{currentCategory.name}</h3>
          <p class="group-description">{currentCategory.description}</p>

          {#if currentCategory.id === 'interpreter'}
            <!-- 特殊处理解释器设置，根据解释器类型条件显示设置项 -->
            {#each currentCategory.settings as setting}
              <!-- 始终显示解释器类型和自动检测设置 -->
              {#if setting.key === 'interpreterType' || setting.key === 'autoDetect' || setting.key === 'enableSimulatorLib'}
                <div class="setting-item">
                  <div class="setting-header">
                    <span class="setting-name">{setting.name}</span>
                    <span class="setting-description"
                      >{setting.description}</span
                    >
                  </div>
                  <div class="setting-control-wrapper">
                    {#if setting.type === 'checkbox'}
                      <label class="checkbox-wrapper">
                        <input
                          type="checkbox"
                          checked={categorySettings[setting.key] !== undefined
                            ? categorySettings[setting.key]
                            : setting.default}
                          on:change={e =>
                            updateSetting(
                              activeCategory,
                              setting.key,
                              // @ts-ignore
                              e.target.checked,
                            )}
                          class="setting-checkbox"
                        />
                        <span class="checkbox-mark"></span>
                      </label>
                    {:else if setting.type === 'select'}
                      <CustomSelect
                        value={categorySettings[setting.key] !== undefined
                          ? categorySettings[setting.key]
                          : setting.default}
                        options={setting.options}
                        on:change={e =>
                          updateSetting(
                            activeCategory,
                            setting.key,
                            e.detail.value,
                          )}
                      />
                    {/if}
                  </div>
                </div>
              {:else}
                <!-- 条件显示其他设置项 -->
                {#if (setting.key === 'pythonPath' && categorySettings.interpreterType === 'local') || (setting.key === 'condaPath' && categorySettings.interpreterType === 'conda') || (setting.key === 'condaEnv' && categorySettings.interpreterType === 'conda')}
                  <div class="setting-item">
                    <div class="setting-header">
                      <span class="setting-name">{setting.name}</span>
                      <span class="setting-description"
                        >{setting.description}</span
                      >
                    </div>
                    <div class="setting-control-wrapper">
                      {#if setting.type === 'text'}
                        <input
                          type="text"
                          value={categorySettings[setting.key] !== undefined
                            ? categorySettings[setting.key]
                            : setting.default}
                          placeholder={setting.placeholder || ''}
                          on:input={e =>
                            updateSetting(
                              activeCategory,
                              setting.key,
                              // @ts-ignore
                              e.target.value,
                            )}
                          class="setting-control"
                        />
                      {/if}
                    </div>
                  </div>
                {/if}
              {/if}
            {/each}
          {:else}
            <!-- 其他分类的设置 -->
            {#each currentCategory.settings as setting}
              <div class="setting-item">
                <div class="setting-header">
                  <span class="setting-name">{setting.name}</span>
                  <span class="setting-description">{setting.description}</span>
                </div>
                <div class="setting-control-wrapper">
                  {#if setting.type === 'checkbox'}
                    <label class="checkbox-wrapper">
                      <input
                        type="checkbox"
                        checked={categorySettings[setting.key] !== undefined
                          ? categorySettings[setting.key]
                          : setting.default}
                        on:change={e =>
                          updateSetting(
                            activeCategory,
                            setting.key,
                            // @ts-ignore
                            e.target.checked,
                          )}
                        class="setting-checkbox"
                      />
                      <span class="checkbox-mark"></span>
                    </label>
                  {:else if setting.type === 'select'}
                    <CustomSelect
                      value={categorySettings[setting.key] !== undefined
                        ? categorySettings[setting.key]
                        : setting.default}
                      options={setting.options}
                      on:change={e =>
                        updateSetting(
                          activeCategory,
                          setting.key,
                          e.detail.value,
                        )}
                    />
                  {:else if setting.type === 'number'}
                    <input
                      type="number"
                      value={categorySettings[setting.key] !== undefined
                        ? categorySettings[setting.key]
                        : setting.default}
                      min={setting.min}
                      max={setting.max}
                      step={setting.step}
                      on:input={e =>
                        updateSetting(
                          activeCategory,
                          setting.key,
                          // @ts-ignore
                          parseFloat(e.target.value),
                        )}
                      class="setting-control setting-number"
                    />
                  {:else if setting.type === 'text'}
                    <input
                      type="text"
                      value={categorySettings[setting.key] !== undefined
                        ? categorySettings[setting.key]
                        : setting.default}
                      placeholder={setting.placeholder || ''}
                      on:input={e =>
                        updateSetting(
                          activeCategory,
                          setting.key,
                          // @ts-ignore
                          e.target.value,
                        )}
                      class="setting-control"
                    />
                  {/if}
                </div>
              </div>
            {/each}
          {/if}
        </div>
      {:else}
        <!-- 无设置项 -->
        <div class="empty-settings">
          <p>{$t('settings.noSettingItems')}</p>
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
    background: var(--theme-background);
    color: var(--theme-text);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
      'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans',
      'Helvetica Neue', sans-serif;
  }

  .search-section {
    padding: 20px 20px 12px 20px;
    border-bottom: 1px solid var(--theme-border);
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .search-input-container {
    position: relative;
    display: flex;
    align-items: center;
    flex: 1;
  }

  :global(.search-icon) {
    position: absolute;
    left: 10px;
    color: var(--theme-secondaryText);
    pointer-events: none;
    z-index: 1;
  }

  .search-input {
    width: 100%;
    padding: 8px 12px 8px 36px;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    border-radius: 2px;
    font-size: 14px;
    transition: border-color 0.2s ease;
    height: 34px;
    box-sizing: border-box;
  }

  .search-input:focus {
    outline: none;
    border-color: var(--theme-accent);
    background: var(--theme-secondaryBackground);
  }

  .search-input::placeholder {
    color: var(--theme-secondaryText);
  }

  .settings-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
  }

  .action-button {
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    padding: 8px 12px;
    border-radius: 2px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s ease;
    height: 34px;
    box-sizing: border-box;
  }

  .action-button:hover {
    background: var(--theme-hover);
  }

  .action-button:active {
    background: var(--theme-active);
  }

  .settings-content {
    flex: 1;
    display: flex;
    overflow: hidden;
  }

  .categories {
    width: 240px;
    background: var(--theme-secondaryBackground);
    border-right: 1px solid var(--theme-border);
    padding: 8px 0;
    flex-shrink: 0;
    overflow-y: auto;
  }

  .category-button {
    width: 100%;
    background: none;
    border: none;
    color: var(--theme-text);
    padding: 8px 20px;
    text-align: left;
    cursor: pointer;
    font-size: 13px;
    font-weight: 400;
    transition: background-color 0.2s ease;
    border-left: 3px solid transparent;
  }

  .category-button:hover {
    background: var(--theme-hover);
  }

  .category-button.active {
    background: var(--theme-active);
    color: var(--theme-text);
    border-left-color: var(--theme-accent);
    font-weight: 500;
  }

  .settings-list {
    flex: 1;
    padding: 20px 40px;
    overflow-y: auto;
  }

  .empty-settings {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 200px;
    color: var(--theme-secondaryText);
    font-size: 14px;
    font-style: italic;
  }

  .empty-settings p {
    margin: 0;
  }

  .settings-group {
    margin-bottom: 32px;
  }

  .group-title {
    margin: 0 0 8px 0;
    color: var(--theme-text);
    font-size: 20px;
    font-weight: 600;
    border: none;
    padding: 0;
  }

  .group-description {
    margin: 0 0 20px 0;
    color: var(--theme-secondaryText);
    font-size: 13px;
    line-height: 1.4;
  }

  .setting-item {
    margin-bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 40px;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }

  .setting-item:last-child {
    border-bottom: none;
  }

  .setting-header {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .setting-name {
    color: var(--theme-text);
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 2px;
  }

  .setting-description {
    color: var(--theme-secondaryText);
    font-size: 12px;
    line-height: 1.4;
    max-width: 600px;
  }

  .setting-category-label {
    color: var(--theme-accent);
    font-size: 11px;
    font-weight: 500;
    margin-top: 4px;
  }

  .setting-control-wrapper {
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }

  .setting-control {
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    padding: 6px 8px;
    border-radius: 2px;
    font-size: 13px;
    min-width: 120px;
    transition: border-color 0.2s ease;
  }

  .setting-control:focus {
    outline: none;
    border-color: var(--theme-accent);
    background: var(--theme-secondaryBackground);
  }

  .setting-number {
    width: 80px;
    min-width: 80px;
    text-align: right;
  }

  input[type='text'].setting-control {
    min-width: 200px;
  }

  .checkbox-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    cursor: pointer;
  }

  .setting-checkbox {
    position: absolute;
    opacity: 0;
    cursor: pointer;
    height: 0;
    width: 0;
  }

  .checkbox-mark {
    height: 16px;
    width: 16px;
    background-color: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    border-radius: 2px;
    position: relative;
    transition: all 0.2s ease;
  }

  .checkbox-wrapper:hover .checkbox-mark {
    border-color: var(--theme-accent);
  }

  .setting-checkbox:checked ~ .checkbox-mark {
    background-color: var(--theme-accent);
    border-color: var(--theme-accent);
  }

  .setting-checkbox:checked ~ .checkbox-mark::after {
    content: '';
    position: absolute;
    left: 4px;
    top: 1px;
    width: 4px;
    height: 8px;
    border: solid white;
    border-width: 0 2px 2px 0;
    transform: rotate(45deg);
  }

  /* 隐藏数字输入控件的上增下减按钮 */
  input[type='number']::-webkit-outer-spin-button,
  input[type='number']::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
  input[type='number'] {
    -moz-appearance: textfield;
    appearance: textfield;
  }
</style>
