// 主题系统模块
// 定义IDE的不同主题配置
import { i18nActions } from '../i18n/index.js';
import { requestReload, initializeEditorState, updateCurrentState, RELOAD_TYPES } from '../shared/reloadManager.js';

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

  // 获取 iframe 窗口对象
  const iframe = document.getElementById('blocklyEditorIframe');
  if (iframe && iframe.contentWindow) {
    const childWindow = iframe.contentWindow;
    childWindow.postMessage({payload: theme.id}, '*');
  }

  console.log(`Applied theme123456789123456789: ${themeId}`);

  // 使用新的重载管理器来处理重载请求
  showBlocklyReloadPrompt(themeId);

  // 更新当前应用的主题
  currentAppliedTheme = themeId;
}

// 显示Blockly工作区重新加载提示
function showBlocklyReloadPrompt(themeId) {
  // 查找所有包含 Blockly iframe 的编辑器容器
  const blocklyContainers = document.querySelectorAll('.editor-instance iframe[src*="/blockly/"]');

  blocklyContainers.forEach(iframe => {
    // 向子页面发送消息
    if (iframe && iframe.contentWindow) {
      const childWindow = iframe.contentWindow;
      childWindow.postMessage({payload: themeId}, '*');
    }
    // try {
    //   const container = iframe.parentElement;
    //   if (!container) return;

    //   // 初始化编辑器的主题状态（如果还没有的话）
    //   const containerEl = /** @type {HTMLElement} */(container);
    //   if (!containerEl.dataset.themeInitialized) {
    //     initializeEditorState(container, RELOAD_TYPES.THEME, currentAppliedTheme || 'dark');
    //     containerEl.dataset.themeInitialized = 'true';
    //   }

    //   // 请求重载
    //   requestReload(container, RELOAD_TYPES.THEME, themeId, {
    //     onDirectReload: async (container, newThemeId) => {
    //       // 直接使用找到的 iframe
    //       await reloadBlocklyWorkspace(container, { iframe, themeId: newThemeId });
    //       // 更新编辑器的当前主题状态
    //       updateCurrentState(container, RELOAD_TYPES.THEME, newThemeId);
    //     },
    //     onSaveReload: async (container, reloadData) => {
    //       // 直接使用找到的 iframe
    //       await saveCurrentBlocklyWorkspace(container, { iframe });
    //     }
    //   });
    // } catch (error) {
    //   console.warn('Failed to show Blockly theme reload prompt:', error);
    // }
  });
}


// 保存当前Blockly工作区
async function saveCurrentBlocklyWorkspace(container, reloadData) {
  const { iframe } = reloadData;
  return new Promise((resolve, reject) => {
    // 向iframe发送保存请求
    const handleMessage = (event) => {
      if (event.source === iframe.contentWindow) {
        if (event.data?.type === 'blocks-data') {
          window.removeEventListener('message', handleMessage);
          // 这里应该调用编辑器管理器的保存方法
          // 由于这是themes.js，我们通过事件通知编辑器管理器
          window.dispatchEvent(new CustomEvent('blockly-save-request', {
            detail: {
              iframe,
              workspaceData: event.data.data.blocks
            }
          }));
          resolve();
        }
      }
    };

    window.addEventListener('message', handleMessage);
    iframe.contentWindow.postMessage({ type: 'get-blocks' }, '*');

    // 设置超时
    setTimeout(() => {
      window.removeEventListener('message', handleMessage);
      reject(new Error('Save timeout'));
    }, 5000);
  });
}

// 重新加载Blockly工作区
async function reloadBlocklyWorkspace(container, reloadData) {
  const { iframe, themeId } = reloadData;
  return new Promise((resolve, reject) => {
    let isResolved = false;

    // 重新加载iframe
    const handleLoad = () => {
      iframe.removeEventListener('load', handleLoad);

      // 等待Blockly初始化完成
      const handleReady = (event) => {
        if (event.source === iframe.contentWindow && event.data?.type === 'blockly-ready') {
          window.removeEventListener('message', handleReady);

          // 延迟一段时间确保Blockly完全初始化
          setTimeout(() => {
            // 应用主题
            iframe.contentWindow.postMessage({
              type: 'apply-theme',
              data: { theme: themeId }
            }, '*');

            // 等待主题应用完成
            const handleThemeApplied = (event) => {
              if (event.source === iframe.contentWindow && event.data?.type === 'theme-applied') {
                window.removeEventListener('message', handleThemeApplied);

                // 记录该Blockly工作区当前应用的主题
                setBlocklyCurrentTheme(iframe, themeId);

                // 主题应用完成后，通知编辑器管理器重新加载工作区内容
                window.dispatchEvent(new CustomEvent('blockly-reload-complete', {
                  detail: { iframe }
                }));

                if (!isResolved) {
                  isResolved = true;
                  resolve();
                }
              }
            };

            window.addEventListener('message', handleThemeApplied);

            // 为主题应用设置超时
            setTimeout(() => {
              window.removeEventListener('message', handleThemeApplied);
              if (!isResolved) {
                console.warn('Theme application timeout, but continue with reload processing');

                // 即使主题应用超时，也要记录主题（假设应用成功）
                setBlocklyCurrentTheme(iframe, themeId);

                // 即使主题应用超时，也要通知编辑器管理器重新加载内容
                window.dispatchEvent(new CustomEvent('blockly-reload-complete', {
                  detail: { iframe }
                }));

                isResolved = true;
                resolve();
              }
            }, 3000);
          }, 500); // 延迟500ms确保Blockly完全准备好
        }
      };

      window.addEventListener('message', handleReady);

      // 为初始化设置超时
      setTimeout(() => {
        window.removeEventListener('message', handleReady);
        if (!isResolved) {
          isResolved = true;
          reject(new Error('Blockly initialization timeout'));
        }
      }, 10000);
    };

    iframe.addEventListener('load', handleLoad);

    // 强制重新加载iframe
    const currentSrc = iframe.src;
    iframe.src = 'about:blank';
    setTimeout(() => {
      iframe.src = currentSrc;
    }, 100);
  });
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