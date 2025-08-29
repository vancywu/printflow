// 语言切换后的编辑器重载提示与执行
import { i18nActions } from './index.js';
import { editorManager } from '../../../core/services/editorManager.js';
import { requestReload, initializeEditorState, updateCurrentState, RELOAD_TYPES } from '../shared/reloadManager.js';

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



function saveContainerBlocklyWorkspace(container, newLocale) {
  return new Promise((resolve) => {
    const iframe = container.querySelector('iframe[src*="/blockly/"]');
    if (!iframe) return resolve();

    const frame = /** @type {HTMLIFrameElement} */ (iframe);
    const handleMessage = (event) => {
      if (event.source === frame.contentWindow) {
        if (event.data?.type === 'blocks-data') {
          window.removeEventListener('message', handleMessage);
          // 通知编辑器管理器保存
          window.dispatchEvent(new CustomEvent('blockly-save-request', {
            detail: { iframe: frame, workspaceData: event.data.data.blocks }
          }));
          resolve();
        }
      }
    };

    window.addEventListener('message', handleMessage);
    try {
      frame.contentWindow.postMessage({ type: 'get-blocks' }, '*');
    } catch {
      resolve();
    }

    // 超时保护
    setTimeout(() => {
      try { window.removeEventListener('message', handleMessage); } catch { }
      resolve();
    }, 5000);
  });
}

// 重建单个编辑器容器的编辑器实例
async function reloadSingleEditorForLocale(container, newLocale) {
  // 查找对应的编辑器实例
  const editorEntry = editorManager.findEditorEntryByContainer(container);
  if (!editorEntry) return;

  const [editorKey, editor] = editorEntry;

  if (editor.type === editorManager.EDITOR_TYPES.BLOCKLY) {
    // 备份工作区数据
    let workspaceData = {};
    try {
      workspaceData = (await editor.getWorkspaceData()) || {};
    } catch { }

    // 销毁并重建
    try { editor.dispose(); } catch { }
    container.innerHTML = '';
    const newEditor = await editorManager.createBlocklyEditor(container, editor.file);
    try { newEditor.loadWorkspaceData(workspaceData); } catch { }
    editorManager.editors.set(editorKey, newEditor);
    setEditorCurrentLocale(container, newLocale);
    try { newEditor.layout && newEditor.layout(); } catch { }
    return;
  }

  if (editor.type === editorManager.EDITOR_TYPES.CODE) {
    // 备份内容与模型语言
    let codeValue = '';
    let langId = 'plaintext';
    try {
      codeValue = editor.getContent ? editor.getContent() : editor.instance.getValue();
      const model = editor.instance.getModel && editor.instance.getModel();
      langId = (model && model.getLanguageId && model.getLanguageId()) || langId;
    } catch { }

    // 销毁并重建
    try { editor.dispose(); } catch { }
    container.innerHTML = '';
    const newEditor = await editorManager.createCodeEditor(container, editor.file, langId);
    try { newEditor.setContent(codeValue); } catch { }
    editorManager.editors.set(editorKey, newEditor);
    setEditorCurrentLocale(container, newLocale);
    try { newEditor.layout && newEditor.layout(); } catch { }
    return;
  }

  // 设置面板或其他类型：无需处理
}

export function showEditorsReloadPromptForLanguage(newLocale) {
  // 确保当前语言已初始化
  initializeCurrentLocale();

  try {
    // 查找所有编辑器容器
    const containers = document.querySelectorAll('.editor-instance');

    containers.forEach(container => {
      try {
        // 初始化编辑器的语言状态（如果还没有的话）
        const containerEl = /** @type {HTMLElement} */(container);
        if (!containerEl.dataset.languageInitialized) {
          const currentLocale = getEditorCurrentLocale(container);
          initializeEditorState(container, RELOAD_TYPES.LANGUAGE, currentLocale);
          containerEl.dataset.languageInitialized = 'true';
        }

        // 请求重载
        requestReload(container, RELOAD_TYPES.LANGUAGE, newLocale, {
          onDirectReload: async (container, newLanguage) => {
            await reloadSingleEditorForLocale(container, newLanguage);
            // 更新编辑器的当前语言状态
            updateCurrentState(container, RELOAD_TYPES.LANGUAGE, newLanguage);
          },
          onSaveReload: async (container, reloadData) => {
            await saveContainerBlocklyWorkspace(container, reloadData);
          }
        });
      } catch (error) {
        console.warn('Failed to show editor reload prompt:', error);
      }
    });
  } catch (e) {
    console.warn('Failed to show language reload prompt:', e);
  }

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


