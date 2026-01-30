// 语言切换后的编辑器重载提示与执行
import { i18nActions } from '../i18n/index.js';
import { editorManager } from '../../../core/services/editorManager.js';
import { initializeEditorState, updateCurrentState, RELOAD_TYPES } from './reloadManager.js';

// 当前应用的界面语言
let currentAppliedLocale = null;

// 存储每个编辑器容器当前应用的界面语言
const editorLocaleMap = new WeakMap();

// 初始化当前应用的语言
function initializeCurrentLocale() {
  if (currentAppliedLocale === null) {
    currentAppliedLocale = i18nActions.getCurrentLocale();
  }
}

// 确保在模块加载时初始化
setTimeout(() => {
  initializeCurrentLocale();
}, 0);

// 重建单个编辑器容器的编辑器实例
async function reloadSingleEditorForLocale(container, newLocale) {
  // 容器可能在快速切换标签/主题时被移除
  if (!container || !container.isConnected) return;
  const el = /** @type {HTMLElement} */ (container);
  if (el.dataset.blocklyReloading === '1') return;
  el.dataset.blocklyReloading = '1';

  try {
    // 查找对应的编辑器实例
    const editorEntry = editorManager.findEditorEntryByContainer(container);
    if (!editorEntry) return;

    const [editorKey, editor] = editorEntry;

    if (editor.type === editorManager.EDITOR_TYPES.BLOCKLY) {
      // 备份工作区完整状态
      let workspaceState = null;
      try {
        if (typeof editor.getWorkspaceState === 'function') {
          workspaceState = await editor.getWorkspaceState();
        }
        if (!workspaceState) {
          const blocks = (await editor.getWorkspaceData()) || {};
          workspaceState = { blocks };
        }
      } catch { }

      // 销毁并重建
      try { editor.dispose(); } catch { }
      container.innerHTML = '';
      // 容器可能在异步创建前已被移除
      if (!container.isConnected) return;

      const newEditor = await editorManager.createBlocklyEditor(container, editor.file);

      // 创建期间容器可能被移除或覆盖
      if (!container.isConnected) return;
      try {
        if (workspaceState && typeof newEditor.loadWorkspaceState === 'function') {
          newEditor.loadWorkspaceState(workspaceState);
        } else if (workspaceState && workspaceState.blocks) {
          newEditor.loadWorkspaceData(workspaceState.blocks);
        }
      } catch { }
      editorManager.editors.set(editorKey, newEditor);
      setEditorCurrentLocale(container, newLocale);
      try { newEditor.layout && newEditor.layout(); } catch { }
      return;
    }

    if (editor.type === editorManager.EDITOR_TYPES.CODE) {
      // 备份内容、语法语言、视图状态
      let codeValue = '';
      let langId = 'plaintext';
      let viewState = null;
      try {
        codeValue = editor.getContent ? editor.getContent() : editor.instance.getValue();
        const model = editor.instance.getModel && editor.instance.getModel();
        langId = (model && model.getLanguageId && model.getLanguageId()) || langId;
        if (editor.instance && typeof editor.instance.saveViewState === 'function') {
          viewState = editor.instance.saveViewState();
        }
      } catch { }

      // 销毁并重建（Monaco NLS 语言只有 init 时生效）
      try { editor.dispose(); } catch { }
      container.innerHTML = '';

      const newEditor = await editorManager.createCodeEditor(container, editor.file, langId);
      try { newEditor.setContent(codeValue); } catch { }
      try {
        if (viewState && newEditor.instance && typeof newEditor.instance.restoreViewState === 'function') {
          newEditor.instance.restoreViewState(viewState);
          newEditor.instance.focus && newEditor.instance.focus();
        }
      } catch { }

      editorManager.editors.set(editorKey, newEditor);
      return;
    }

    // 设置面板或其他类型：无需处理
  } finally {
    el.dataset.blocklyReloading = '0';
  }
}

export function showEditorsReloadPromptForLanguage(newLocale) {
  // 确保当前语言已初始化
  initializeCurrentLocale();

  try {
    const containers = Array.from(document.querySelectorAll('.editor-instance'));

    // 先同步记录状态（保持与 reloadManager 兼容）
    containers.forEach((container) => {
      try {
        const containerEl = /** @type {HTMLElement} */ (container);
        if (!containerEl.dataset.languageInitialized) {
          const currentLocale = getEditorCurrentLocale(container);
          initializeEditorState(container, RELOAD_TYPES.LANGUAGE, currentLocale);
          containerEl.dataset.languageInitialized = 'true';
        }
      } catch { }
    });

    // 不弹确认：自动保存（尽力）并立即重载
    (async () => {
      for (const container of containers) {
        try {
          const entry = editorManager.findEditorEntryByContainer(container);
          const editor = entry && entry[1];
          if (editor && typeof editor.save === 'function') {
            try { await editor.save(); } catch { }
          } else if (editor && editor.file) {
            try {
              const { fileActions } = await import('../../../core/stores/index.js');
              await fileActions.saveFileToTree(editor.file);
            } catch { }
          }

          await reloadSingleEditorForLocale(container, newLocale);
          updateCurrentState(container, RELOAD_TYPES.LANGUAGE, newLocale);
        } catch { }
      }
    })();
  } catch { }

  // 更新当前应用的语言
  currentAppliedLocale = newLocale;
}

// 设置编辑器容器当前语言
export function setEditorCurrentLocale(container, locale) {
  editorLocaleMap.set(container, locale);
}

// 获取编辑器容器当前语言
function getEditorCurrentLocale(container) {
  return editorLocaleMap.get(container) || i18nActions.getCurrentLocale();
}


