// 主题系统模块
// 定义IDE的不同主题配置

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
    name: '浅色主题',
    description: '适合白天使用的浅色主题',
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
    name: '深色主题',
    description: '适合夜间使用的深色主题',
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
    label: theme.name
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

  // 检查主题是否真的发生了变化
  const hasThemeChanged = currentAppliedTheme !== themeId;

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

  // 只有在主题真正发生变化时才显示Blockly工作区重新加载提示
  if (hasThemeChanged && currentAppliedTheme !== null) {
    showBlocklyReloadPrompt(themeId);
  }

  // 更新当前应用的主题
  currentAppliedTheme = themeId;
}

// 显示Blockly工作区重新加载提示
function showBlocklyReloadPrompt(themeId) {
  // 查找所有Blockly iframe容器
  const blocklyContainers = document.querySelectorAll('.editor-instance iframe[src*="/blockly/"]');

  blocklyContainers.forEach(iframe => {
    try {
      const container = iframe.parentElement;
      if (container) {
        // 先移除已存在的重载提示蒙版（如果有的话）
        const existingOverlay = container.querySelector('.blockly-reload-overlay');
        if (existingOverlay) {
          existingOverlay.remove();
        }

        // 检查该Blockly工作区是否真的需要重载
        const currentBlocklyTheme = getBlocklyCurrentTheme(iframe);
        if (currentBlocklyTheme !== themeId) {
          // 只有在主题真正不同时才显示重载提示
          createBlocklyReloadOverlay(container, iframe);
          console.log(`Blockly工作区需要从 ${currentBlocklyTheme} 切换到 ${themeId}`);
        } else {
          console.log(`Blockly工作区已经是 ${themeId} 主题，无需重载`);
        }
      }
    } catch (error) {
      console.warn('显示Blockly重新加载提示失败:', error);
    }
  });
}

// 创建Blockly重新加载提示蒙版
function createBlocklyReloadOverlay(container, iframe) {
  const overlay = document.createElement('div');
  overlay.className = 'blockly-reload-overlay';
  overlay.innerHTML = `
    <div class="reload-modal">
      <div class="reload-header">
        <h3>主题已更改</h3>
        <p>Blockly工作区需要重新加载以应用新主题</p>
      </div>
      <div class="reload-content">
        <p>请确保您的工作已保存，重新加载将清除未保存的更改</p>
      </div>
      <div class="reload-actions">
        <button class="reload-btn reload-btn-secondary" data-action="direct-reload">
          直接重载
        </button>
        <button class="reload-btn reload-btn-primary" data-action="save-reload">
          保存后重载
        </button>
      </div>
    </div>
  `;

  // 添加样式
  overlay.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(4px);
  `;

  // 添加样式表
  addBlocklyReloadStyles();

  // 添加事件监听器
  overlay.addEventListener('click', (e) => {
    const target = /** @type {HTMLElement} */ (e.target);
    const action = target.getAttribute('data-action');
    if (action) {
      // 使用当前全局主题，而不是创建蒙版时的themeId
      const currentTheme = getCurrentAppliedTheme();
      handleBlocklyReloadAction(action, container, iframe, currentTheme, overlay);
    }
  });

  container.appendChild(overlay);
}

// 处理重新加载操作
async function handleBlocklyReloadAction(action, container, iframe, themeId, overlay) {
  try {
    if (action === 'save-reload') {
      // 保存后重载
      await saveCurrentBlocklyWorkspace(iframe);
    }

    // 重新加载Blockly工作区
    await reloadBlocklyWorkspace(iframe, themeId);

    // 移除蒙版
    overlay.remove();
  } catch (error) {
    console.error('重新加载Blockly工作区失败:', error);
    // 可以在这里显示错误提示
  }
}

// 保存当前Blockly工作区
async function saveCurrentBlocklyWorkspace(iframe) {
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
      reject(new Error('保存超时'));
    }, 5000);
  });
}

// 重新加载Blockly工作区
async function reloadBlocklyWorkspace(iframe, themeId) {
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
                console.warn('主题应用超时，但继续处理重新加载');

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
          reject(new Error('Blockly初始化超时'));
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

// 添加重新加载提示的样式
function addBlocklyReloadStyles() {
  if (document.getElementById('blockly-reload-styles')) {
    return; // 样式已存在
  }

  const style = document.createElement('style');
  style.id = 'blockly-reload-styles';
  style.textContent = `
    .reload-modal {
      background: var(--theme-background);
      border: 1px solid var(--theme-border);
      border-radius: 8px;
      padding: 24px;
      max-width: 420px;
      width: 90%;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }

    .reload-header h3 {
      margin: 0 0 8px 0;
      color: var(--theme-text);
      font-size: 18px;
      font-weight: 600;
    }

    .reload-header p {
      margin: 0 0 16px 0;
      color: var(--theme-secondaryText);
      font-size: 14px;
      line-height: 1.4;
    }

    .reload-content p {
      margin: 0 0 20px 0;
      color: var(--theme-warning);
      font-size: 13px;
      line-height: 1.4;
      padding: 12px;
      background: rgba(255, 193, 7, 0.1);
      border: 1px solid rgba(255, 193, 7, 0.3);
      border-radius: 4px;
    }

    .reload-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .reload-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.2s ease;
      min-width: 100px;
    }

    .reload-btn-primary {
      background: var(--theme-accent);
      color: white;
    }

    .reload-btn-primary:hover {
      background: color-mix(in srgb, var(--theme-accent) 85%, black);
    }

    .reload-btn-secondary {
      background: var(--theme-panelBackground);
      color: var(--theme-text);
      border: 1px solid var(--theme-border);
    }

    .reload-btn-secondary:hover {
      background: var(--theme-hover);
    }

    .reload-btn:active {
      transform: translateY(1px);
    }
  `;

  document.head.appendChild(style);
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