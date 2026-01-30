// 主题系统模块
// 定义IDE的不同主题配置
import { i18nActions } from '../i18n/index.js';
import { editorManager } from '../../../core/services/editorManager.js';

// 获取翻译函数
const getTranslation = (key, params = {}) => i18nActions.getTranslation(key, params);

// 主题类型枚举
export const THEME_TYPES = {
  LIGHT: 'light',
  DARK: 'dark',
  AUTO: 'auto'
};

// 主题定义
export const themes = {
  light: {
    id: 'light',
    get name() { return getTranslation('themes.light.name'); },
    get description() { return getTranslation('themes.light.description'); },
    type: THEME_TYPES.LIGHT,
    colors: {
      // 主要背景色
      background: '#ffffff',
      // 次要背景色
      secondaryBackground: '#f8f8f8',
      // 面板背景色
      panelBackground: '#f3f3f3',
      // 边框颜色
      border: '#e1e1e1',
      // 主要文字颜色
      text: '#333333',
      // 次要文字颜色
      secondaryText: '#666666',
      // 禁用文字颜色
      disabledText: '#999999',
      // 强调色
      accent: '#007acc',
      // 悬停色
      hover: '#f0f0f0',
      // 激活/选中色
      active: '#e1e9f4',
      // 成功色
      success: '#28a745',
      // 警告色
      warning: '#ffc107',
      // 错误色
      error: '#dc3545',
      // 信息色
      info: '#17a2b8'
    },
    editor: {
      // Monaco 编辑器主题
      monacoTheme: 'vs'
    }
  },

  dark: {
    id: 'dark',
    get name() { return getTranslation('themes.dark.name'); },
    get description() { return getTranslation('themes.dark.description'); },
    type: THEME_TYPES.DARK,
    colors: {
      // 主要背景色
      background: '#1e1e1e',
      // 次要背景色
      secondaryBackground: '#252526',
      // 面板背景色
      panelBackground: '#2d2d30',
      // 边框颜色
      border: '#3e3e42',
      // 主要文字颜色
      text: '#cccccc',
      // 次要文字颜色
      secondaryText: '#969696',
      // 禁用文字颜色
      disabledText: '#6d6d6d',
      // 强调色
      accent: '#007acc',
      // 悬停色
      hover: '#2a2d2e',
      // 激活/选中色
      active: '#37373d',
      // 成功色
      success: '#89d185',
      // 警告色
      warning: '#ffcc02',
      // 错误色
      error: '#f85149',
      // 信息色
      info: '#3794ff'
    },
    editor: {
      // Monaco 编辑器主题
      monacoTheme: 'vs-dark'
    }
  },

};

// 获取所有可用主题
export function getAllThemes() {
  return Object.values(themes);
}

// 根据ID获取主题
export function getThemeById(themeId) {
  return themes[themeId] || themes.dark;
}

// 获取主题选项（用于设置界面）
export function getThemeOptions() {
  return getAllThemes().map(theme => ({
    value: theme.id,
    label: theme.name,
    description: theme.description
  }));
}

// 当前应用的主题
let currentAppliedTheme = null;

let isReloadingBlocklyForTheme = false;
let pendingBlocklyThemeId = null;

// 存储每个Blockly iframe当前应用的主题
const blocklyThemeMap = new WeakMap();

// 应用主题到文档
export function applyTheme(themeId) {
  const theme = getThemeById(themeId);
  if (!theme) return;

  // 设置CSS自定义属性
  const root = document.documentElement;

  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--theme-${key}`, value);
  });

  // 设置主题类型类名
  root.classList.remove('theme-light', 'theme-dark');
  root.classList.add(`theme-${theme.type}`);

  // 设置数据属性，方便CSS选择器使用
  root.setAttribute('data-theme', themeId);

  // Blockly 在该版本下会出现文字偏移等渲染问题
  // 主题切换时需要完全重载工作区
  reloadBlocklyEditorsForTheme(themeId);

  try {
    // Monaco 主题是全局主题，使用官方 API 设置
    const monacoTheme = theme.editor?.monacoTheme || 'vs-dark';
    const anyWindow = /** @type {any} */ (window);
    if (anyWindow.monaco && anyWindow.monaco.editor && typeof anyWindow.monaco.editor.setTheme === 'function') {
      anyWindow.monaco.editor.setTheme(monacoTheme);
    }

    // 对已经存在的代码编辑器，再补一次 updateOptions 以覆盖其他设置
    editorManager.editors.forEach((ed) => {
      if (ed && ed.type === editorManager.EDITOR_TYPES.CODE) {
        try {
          if (ed.instance && typeof ed.instance.updateOptions === 'function') {
            ed.instance.updateOptions({ theme: monacoTheme });
          }
        } catch { }
      }
    });
  } catch { }

  // 更新当前应用的主题
  currentAppliedTheme = themeId;
}

async function reloadBlocklyEditorsForTheme(themeId) {
  if (isReloadingBlocklyForTheme) {
    pendingBlocklyThemeId = themeId;
    return;
  }

  isReloadingBlocklyForTheme = true;
  pendingBlocklyThemeId = null;

  try {
    const entries = Array.from(editorManager.editors.entries());
    for (const [editorKey, editor] of entries) {
      try {
        if (!editor || editor.type !== editorManager.EDITOR_TYPES.BLOCKLY) continue;
        const container = editorManager.containers.get(editorKey);
        if (!container || !container.isConnected) continue;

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

        try { editor.dispose(); } catch { }
        try { container.innerHTML = ''; } catch { }
        if (!container.isConnected) continue;

        const newEditor = await editorManager.createBlocklyEditor(container, editor.file);
        if (!container.isConnected) continue;
        try {
          if (workspaceState && typeof newEditor.loadWorkspaceState === 'function') {
            newEditor.loadWorkspaceState(workspaceState);
          } else if (workspaceState && workspaceState.blocks) {
            newEditor.loadWorkspaceData(workspaceState.blocks);
          }
        } catch { }

        editorManager.editors.set(editorKey, newEditor);
        try { newEditor.layout && newEditor.layout(); } catch { }
      } catch { }
    }
  } finally {
    isReloadingBlocklyForTheme = false;
    const next = pendingBlocklyThemeId;
    pendingBlocklyThemeId = null;
    if (next && next !== themeId) {
      reloadBlocklyEditorsForTheme(next);
    }
  }
}

// 检测系统主题偏好
export function detectSystemTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark'; // 默认深色
}

// 监听系统主题变化
export function watchSystemTheme(callback) {
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handler = (e) => {
      callback(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handler);

    // 返回清理函数
    return () => {
      mediaQuery.removeEventListener('change', handler);
    };
  }

  return () => { }; // TODO: 实现清理函数
}

// 根据主题类型获取推荐的编辑器主题
export function getEditorThemeForTheme(themeId) {
  const theme = getThemeById(themeId);
  return theme.editor.monacoTheme;
}

// 获取当前真实应用的主题
export function getCurrentAppliedTheme() {
  // 从DOM获取当前主题
  const root = document.documentElement;
  const currentTheme = root.getAttribute('data-theme');
  if (currentTheme) {
    return currentTheme;
  }

  // 根据CSS类名判断
  if (root.classList.contains('theme-light')) {
    return 'light';
  } else if (root.classList.contains('theme-dark')) {
    return 'dark';
  }

  // 返回当前应用的主题变量
  return currentAppliedTheme || 'dark'; // 默认深色
}

// 设置Blockly工作区当前主题
export function setBlocklyCurrentTheme(iframe, theme) {
  blocklyThemeMap.set(iframe, theme);
}

// 获取Blockly工作区当前主题
function getBlocklyCurrentTheme(iframe) {
  return blocklyThemeMap.get(iframe) || 'dark';
}