<!-- 编辑器区域组件 -->
<script>
  import { X, Settings, FileText, Globe, Palette } from 'lucide-svelte';
  import SettingsPanel from '../panels/SettingsPanel.svelte';
  import { onMount, onDestroy } from 'svelte';
  import {
    openFiles,
    activeFile,
    fileActions,
    sidebarWidth,
  } from '../../core/stores/index.js';
  import { currentLanguage } from '../../core/stores/language.js';
  import { settings } from '../../features/settings/settingsStore.js';
  import { editorManager } from '../../core/services/editorManager.js';
  import { autoSaveService } from '../../core/services/autoSaveService.js';
  import { beforeUnloadService } from '../../core/services/beforeUnloadService.js';
  import { t } from '../../features/settings/i18n/index.js';

  // 编辑器容器元素
  let editorContainer;

  // 设置面板显示状态
  let showSettingsPanel = false;

  // 块编辑面板显示状态
  let showBlockEditPanel = false;

  // 加载状态管理
  let isLoading = false;
  $: loadingText = $t('editor.loading');

  // 防重复调用的状态跟踪
  let currentFileId = null;
  let currentLanguageLocal = null;
  let isProcessing = false;
  $: isBlocklyActive =
    $activeFile &&
    editorManager.getEditorType($activeFile, $currentLanguage) ===
      editorManager.EDITOR_TYPES.BLOCKLY;

  // 监听文件和语言变化，统一处理编辑器切换
  $: if ($activeFile && editorContainer && !isProcessing) {
    // 如果目标文件对应的编辑器不存在（例如关闭后被销毁），需要重新创建
    const editorExists = !!editorManager.getEditor(
      $activeFile,
      $currentLanguage,
    );
    const needsSwitch =
      currentFileId !== $activeFile.id ||
      currentLanguageLocal !== $currentLanguage ||
      !editorExists;

    if (needsSwitch) {
      handleEditorSwitch($activeFile, $currentLanguage);
    }
  }

  // 当没有活动文件时，重置内部跟踪状态，避免下次打开同一文件时被误判为无需切换
  $: if (!$activeFile) {
    currentFileId = null;
    currentLanguageLocal = null;
  }

  // 监听打开文件变化，清理已关闭文件的编辑器
  $: if ($openFiles && editorContainer) {
    const openFileIds = $openFiles.map(f => f.id);
    editorManager.cleanupClosedFiles(openFileIds);
  }

  // 监听设置变化，更新所有代码编辑器的配置
  $: if ($settings) {
    updateAllCodeEditorSettings();
    // 自动保存开关/延迟变化后，更新已打开编辑器的自动保存状态
    // 重新注册所有已打开文件的自动保存（不销毁实例）
    try {
      editorManager.editors.forEach(editor => {
        if (editor && editor.file && typeof editor.save === 'function') {
          // 重新注册（服务内部会根据当前设置启用/停用）
          autoSaveService.enableAutoSave(editor.file.id, editor.save);
        }
      });
    } catch {}
  }

  // 监听侧边栏宽度变化，触发编辑器重新布局
  $: if ($sidebarWidth !== undefined) {
    triggerEditorsLayout();
  }

  /**
   * 统一处理编辑器切换（文件切换或语言切换）
   */
  async function handleEditorSwitch(file, language) {
    if (!file || !editorContainer || isProcessing) return;

    // 设置处理标记，防止重复调用
    isProcessing = true;

    try {
      // 设置面板特殊处理
      if (file.type === 'settings') {
        showSettingsPanel = true;
        currentFileId = file.id;
        currentLanguageLocal = language;
        editorManager.switchToEditor(file, language);
        return;
      } else {
        showSettingsPanel = false;
        // 块编辑面板特殊处理
        if (file.type === 'blockedit') {
          showBlockEditPanel = true;
          const existing = editorManager.getEditor(file, currentLanguageLocal);
          if (
            existing &&
            existing.type === editorManager.EDITOR_TYPES.BLOCKEDIT &&
            existing.currentLang !== language
          ) {
            console.log(
              '[BlockEdit] detected language change, force reload iframe',
            );

            editorManager.destroyEditor(
              file,
              editorManager.EDITOR_TYPES.BLOCKEDIT,
            );
          }
          currentFileId = file.id;
          currentLanguageLocal = language;
          const editorInfo = await editorManager.getOrCreateEditor(
            file,
            language,
            editorContainer,
          );
          editorManager.switchToEditor(file, language);
          return;
        } else {
          showBlockEditPanel = false;
        }
      }

      // 由语言直接推导本次期望的编辑器类型（不受偏好/扩展名影响）
      const desiredEditorType =
        language === 'blockly'
          ? editorManager.EDITOR_TYPES.BLOCKLY
          : editorManager.EDITOR_TYPES.CODE;

      // 检查是否只是代码语言变化（同一文件，同为代码编辑器）
      const existingEditor = editorManager.getEditor(
        file,
        currentLanguageLocal,
      );

      if (
        currentFileId === file.id &&
        existingEditor &&
        desiredEditorType === editorManager.EDITOR_TYPES.CODE &&
        existingEditor.type === editorManager.EDITOR_TYPES.CODE
      ) {
        // 同一文件的代码编辑器，只需要更新语言
        existingEditor.updateLanguage(language);
        editorManager.switchToEditor(file, language);
        currentLanguageLocal = language;
        return;
      }

      // 如果是切换编辑器类型，记录用户的偏好
      if (currentFileId === file.id && currentLanguageLocal !== language) {
        // 只为 .bly 文件记录编辑器偏好（其他文件类型不需要）
        if (editorManager.isBlyFile(file.name)) {
          editorManager.setFileEditorPreference(file.id, desiredEditorType);
          // 若切到代码语言，同时记录该文件最近一次代码语言
          if (desiredEditorType === editorManager.EDITOR_TYPES.CODE) {
            editorManager.setFileCodeLanguage(file.id, language);
          }
        }
      }

      // 需要创建新编辑器或切换到不同的编辑器
      setLoadingState($t('editor.loadingWorkspace'));

      // 获取或创建编辑器实例
      const editorInfo = await editorManager.getOrCreateEditor(
        file,
        language,
        editorContainer,
      );

      // 如果是新创建的编辑器且为 .bly 文件，记录编辑器偏好
      if (editorInfo.isNew && editorManager.isBlyFile(file.name)) {
        editorManager.setFileEditorPreference(file.id, editorInfo.type);
        // 若新创建的是代码编辑器，同时记录代码语言
        if (
          editorInfo.type === editorManager.EDITOR_TYPES.CODE &&
          language !== 'blockly'
        ) {
          editorManager.setFileCodeLanguage(file.id, language);
        }
      }

      // 切换到目标编辑器
      editorManager.switchToEditor(file, language);

      // 更新状态跟踪
      currentFileId = file.id;
      currentLanguageLocal = language;

      // 如果是新创建的编辑器，需要等待初始化完成
      if (
        editorInfo.isNew &&
        editorInfo.type === editorManager.EDITOR_TYPES.BLOCKLY
      ) {
        // Blockly编辑器需要等待初始化完成
        setTimeout(() => setEditorReady(), 500);
      } else {
        setEditorReady();
      }
    } catch (error) {
      console.error($t('editor.switchEditorFailed'), error);
      setEditorReady(); // 即使失败也要清除加载状态
    } finally {
      // 清除处理标记
      isProcessing = false;
    }
  }

  /**
   * 更新所有代码编辑器的设置
   */
  function updateAllCodeEditorSettings() {
    editorManager.editors.forEach(editor => {
      if (
        editor.type === editorManager.EDITOR_TYPES.CODE &&
        editor.applySettings
      ) {
        editor.applySettings($settings);
      }
    });
  }

  /**
   * 触发所有编辑器重新布局
   */
  function triggerEditorsLayout() {
    setTimeout(() => {
      editorManager.editors.forEach(editor => {
        if (editor.layout) {
          editor.layout();
        }
      });
      // 再次在动画帧中触发布局，确保iframe内部完成布局
      requestAnimationFrame(() => {
        editorManager.editors.forEach(editor => {
          if (editor.layout) {
            editor.layout();
          }
        });
      });
    }, 50);
  }

  /**
   * 设置加载状态
   */
  function setLoadingState(text = '加载中...') {
    isLoading = true;
    loadingText = text;
  }

  /**
   * 设置编辑器准备完成
   */
  function setEditorReady() {
    isLoading = false;
  }

  /**
   * 获取当前文件的编辑器实例（用于外部访问）
   */
  export function getCurrentEditor() {
    if (!$activeFile) return null;
    return editorManager.getEditor($activeFile, $currentLanguage);
  }

  /**
   * 刷新当前编辑器（用于外部访问）
   */
  export function refreshCurrentEditor() {
    const editor = getCurrentEditor();
    if (editor && editor.layout) {
      editor.layout();
    }
  }

  // 组件挂载时的初始化
  onMount(() => {
    console.log('EditorArea 挂载完成');
    // 启用设置的自动保存
    autoSaveService.enableSettingsAutoSave();
    // 初始化关闭前确认服务
    beforeUnloadService.initialize();
  });

  // 组件销毁时的清理
  onDestroy(() => {
    console.log('EditorArea 销毁，清理所有编辑器');
    editorManager.destroyAllEditors();
    // 清理自动保存服务
    autoSaveService.cleanupAll();
    // 销毁关闭前确认服务
    beforeUnloadService.destroy();
  });

  // 文件操作函数
  async function closeFile(file) {
    console.log('请求关闭文件:', file);
    if (!file) return;

    // 检查文件是否有未保存的更改
    if (file.modified) {
      const shouldProceed =
        await beforeUnloadService.checkBeforeAction('关闭文件');
      if (!shouldProceed) {
        return; // 用户取消了关闭操作
      }
    }

    // 在关闭文件前销毁对应的编辑器
    const editorTypes = [
      editorManager.EDITOR_TYPES.CODE,
      editorManager.EDITOR_TYPES.BLOCKLY,
      editorManager.EDITOR_TYPES.SETTINGS,
      editorManager.EDITOR_TYPES.BLOCKEDIT,
    ];

    editorTypes.forEach(type => {
      const editorKey = `${file.id}_${type}`;
      console.log('检查并销毁编辑器:', editorKey);
      if (editorManager.editors.has(editorKey)) {
        editorManager.destroyEditor(file, type);
      }
    });

    fileActions.closeFile(file);
  }

  function switchToFile(file) {
    fileActions.switchToFile(file);
  }

  function getFileIcon(file) {
    // 如果是设置文件，返回设置图标
    if (file.type === 'settings') {
      return Settings;
    }

    const ext = file.name.split('.').pop();
    switch (ext) {
      case 'html':
        return Globe;
      case 'css':
        return Palette;
      default:
        return FileText;
    }
  }

  /**
   * 切换Blockly代码侧边栏显示（通过iframe消息）
   */
  function toggleBlocklySidebar() {
    if (!isBlocklyActive) return;
    const editor = editorManager.getEditor($activeFile, $currentLanguage);
    const frameWin = editor?.instance?.contentWindow;
    frameWin?.postMessage({ type: 'toggle-sidebar' }, '*');
  }
</script>

{#if $openFiles.length > 0}
  <div class="tab-bar">
    <div class="tabs">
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
          {#if file.modified}
            <div class="unsaved-indicator"></div>
          {/if}
          <svelte:component this={getFileIcon(file)} size={14} />
          <span>{file.name}</span>
          <button
            class="tab-close"
            on:click|stopPropagation={async () => await closeFile(file)}
            title="关闭"
          >
            <X size={12} />
          </button>
        </div>
      {/each}
    </div>

    <div class="tab-actions">
      <button
        class="tab-action-btn"
        on:click={toggleBlocklySidebar}
        disabled={!isBlocklyActive}
        title="切换代码面板"
      >
        <span class="code-toggle-icon">&lt;/&gt;</span>
        <span>代码面板</span>
      </button>
    </div>
  </div>

  <div class="editor-container">
    {#if $activeFile}
      <!-- 加载动画覆盖层 -->
      {#if isLoading}
        <div class="loading-overlay">
          <div class="loading-spinner">
            <div class="spinner"></div>
            <div class="loading-text">{loadingText}</div>
          </div>
        </div>
      {/if}

      <!-- 栈式编辑器容器 -->
      <div
        class="editor-stack"
        class:loading={isLoading}
        bind:this={editorContainer}
      >
        <!-- 设置面板特殊处理 -->
        {#if showSettingsPanel}
          <div class="settings-panel-container">
            <SettingsPanel />
          </div>
        {/if}

        <!-- 其他编辑器实例由 editorManager 动态创建和管理 -->
      </div>
    {/if}
  </div>
{:else}
  <div class="welcome-screen">
    <h2>{$t('app.welcome')}</h2>
    <p>{$t('app.welcomeDescription')}</p>
  </div>
{/if}

<style>
  .tab-bar {
    display: flex;
    align-items: center;
    background: var(--theme-panelBackground);
    border-bottom: 1px solid var(--theme-border);
    gap: 8px;
  }

  .tabs {
    display: flex;
    flex: 1;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  .tabs::-webkit-scrollbar {
    display: none;
  }

  .tab-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-right: 8px;
    flex-shrink: 0;
  }

  .tab-action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border: none;
    background: transparent;
    color: var(--theme-text);
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    transition:
      background 0.15s ease,
      color 0.15s ease;
  }

  .code-toggle-icon {
    font-weight: 700;
    font-size: 12px;
    line-height: 1;
  }

  .tab-action-btn:hover:enabled {
    background: var(--theme-hover);
  }

  .tab-action-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .tab {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    background: var(--theme-panelBackground);
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    border-right: 1px solid var(--theme-border);
    min-width: 0;
    flex-shrink: 0;
  }

  .unsaved-indicator {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--theme-accent);
    flex-shrink: 0;
    margin-right: 2px;
  }

  .tab:hover {
    background: var(--theme-hover);
  }

  .tab.active {
    background: var(--theme-background);
    color: var(--theme-text);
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
    position: relative;
  }

  .editor-stack {
    width: 100%;
    height: 100%;
    position: relative;
    transition: opacity 0.1s ease-in-out;
  }

  .editor-stack.loading {
    opacity: 0.5;
  }

  .settings-panel-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
  }

  /* 编辑器实例容器样式 */
  :global(.editor-instance) {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: var(--theme-background);
    overflow: hidden;
  }

  /* Blockly iframe */
  :global(.editor-instance iframe) {
    width: 100%;
    height: 100%;
    border: none;
    display: block;
    background: white;
  }

  .loading-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(var(--theme-background-rgb, 30, 30, 30), 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    -webkit-backdrop-filter: blur(2px);
    backdrop-filter: blur(2px);
  }

  .loading-spinner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid var(--theme-border);
    border-top: 3px solid var(--theme-accent, #007acc);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  .loading-text {
    color: rgb(176, 176, 176);
    font-size: 14px;
    font-weight: 500;
    text-align: center;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  .welcome-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    text-align: center;
    color: var(--theme-text);
    background: var(--theme-background);
  }

  .welcome-screen h2 {
    margin-bottom: 16px;
    color: var(--theme-text);
  }

  .welcome-screen p {
    margin: 8px 0;
    color: var(--theme-secondaryText);
  }
</style>
