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

  // 代码编辑器在语言切换时不重载 而是提示用户需刷新浏览器
  if (editor.type === editorManager.EDITOR_TYPES.CODE) {
    setEditorCurrentLocale(container, newLocale);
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

        // 根据容器对应的编辑器类型决定行为
        const entry = editorManager.findEditorEntryByContainer(containerEl);
        const editorType = entry && entry[1] && entry[1].type;
        const isBlockly = editorType === editorManager.EDITOR_TYPES.BLOCKLY;
        const isCode = editorType === editorManager.EDITOR_TYPES.CODE;

        // 请求重载（每个容器独立配置）
        requestReload(container, RELOAD_TYPES.LANGUAGE, newLocale, {
          // 代码编辑器显示“刷新”按钮并刷新浏览器 而可视化编程工作区重载自身
          refreshLabels: !!isCode,
          onDirectReload: async (container) => {
            if (isCode) {
              // 刷新整个页面以应用语言变化
              window.location.reload();
              return;
            }
            // 可视化编程工作区重建工作区
            await reloadSingleEditorForLocale(container, newLocale);
            updateCurrentState(container, RELOAD_TYPES.LANGUAGE, newLocale);
          },
          onSaveReload: async (container, reloadData) => {
            if (isBlockly) {
              await saveContainerBlocklyWorkspace(container, reloadData);
              return;
            }
            if (isCode) {
              try {
                const entry = editorManager.findEditorEntryByContainer(container);
                const editor = entry && entry[1];
                if (editor && typeof editor.save === 'function') {
                  await editor.save();
                } else if (editor && editor.file) {
                  // 兜底：保存到内存树
                  const { fileActions } = await import('../../../core/stores/index.js');
                  await fileActions.saveFileToTree(editor.file);
                }
              } catch { }
            }
          },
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


