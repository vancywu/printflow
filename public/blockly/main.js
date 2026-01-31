let workspace;
let monacoEditor;
let isSidebarVisible = true;
let suppressChangeEvents = false; // 在程序化加载时抑制变更事件

console.log('[blockly] main.js loaded');

function postDebug(message, data) {
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'blockly-debug', data: { message, data } }, '*');
    }
  } catch { }
}

postDebug('main.js loaded');

// 拖拽相关状态
let isResizing = false;
let dragOverlay = null;
let sidebarWidth = 350; // 默认宽度
const sidebarMinWidthRatio = 0.15;
const sidebarMaxWidthRatio = 0.95;
let sidebarMinWidth = 0;
let sidebarMaxWidth = 0;
let toolboxManager;

function updateSidebarWidthLimits() {
  const w = window.innerWidth || 0;
  sidebarMinWidth = Math.floor(w * sidebarMinWidthRatio);
  sidebarMaxWidth = Math.floor(w * sidebarMaxWidthRatio);
  if (sidebarMaxWidth < sidebarMinWidth) sidebarMaxWidth = sidebarMinWidth;
}

function clampSidebarWidth(width) {
  return Math.max(sidebarMinWidth, Math.min(sidebarMaxWidth, width));
}

// 在全局变量区域添加
let highlightDecoration = null;
let currentHighlightBlockId = null;

// 深色主题
const DARK_THEME = Blockly.Theme.defineTheme('custom-dark', {
  name: 'custom-dark',
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#1e1e1e',
    toolboxBackgroundColour: '#2d2d30',
    toolboxForegroundColour: '#cccccc',
    flyoutBackgroundColour: '#252526',
    flyoutForegroundColour: '#cccccc',
    flyoutOpacity: 1,
    scrollbarColour: '#797979',
    insertionMarkerColour: '#ffffff',
    insertionMarkerOpacity: 0.3,
    scrollbarOpacity: 0.4,
    cursorColour: '#d0d0d0',
  },
});

// 浅色主题
const LIGHT_THEME = Blockly.Theme.defineTheme('custom-light', {
  name: 'custom-light',
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#ffffff',
    toolboxBackgroundColour: '#f3f3f3',
    toolboxForegroundColour: '#333333',
    flyoutBackgroundColour: '#f8f8f8',
    flyoutForegroundColour: '#333333',
    flyoutOpacity: 1,
    scrollbarColour: '#c4c4c4',
    insertionMarkerColour: '#000000',
    insertionMarkerOpacity: 0.2,
    scrollbarOpacity: 0.5,
    cursorColour: '#3a3a3a',
  },
});

async function insertXmlIntoBody(xmlPath) {
  const res = await fetch(xmlPath, { cache: 'no-cache' });
  if (!res.ok) throw new Error('加载失败: ' + res.status + ' ' + xmlPath);
  const xmlText = await res.text();
  const xmlDoc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const xmlRoot = xmlDoc.documentElement;
  const cloned = document.importNode(xmlRoot, true);
  document.body.appendChild(cloned);
  return cloned;
}

async function initWorkspace() {
  let toolboxDom;
  try {
    toolboxDom = await insertXmlIntoBody('new_new_new_toolbox.xml');
  } catch (e) {
    console.warn('未能加载外部 toolbox.xml', e);
    toolboxDom = document.getElementById('toolbox') || undefined;
  }

  updateSidebarWidthLimits();

  // 创建一个空的 flyout 工具箱
  const emptyToolbox = document.createElement('xml');
  emptyToolbox.id = 'empty-toolbox';
  emptyToolbox.style.display = 'none';
  document.body.appendChild(emptyToolbox);

  // 加载 extrabox.xml
  let extraboxDom;
  try {
    extraboxDom = await insertXmlIntoBody('blocks/extra/extrabox.xml');
  } catch (e) {
    console.warn('未能加载 extrabox.xml', e);
  }

  // // 加载 button.xml 并插入到 extrabox 的最后一个 category
  // if (extraboxDom) {
  //   try {
  //     const res = await fetch('blocks/extra/button.xml', { cache: 'no-cache' });
  //     if (res.ok) {
  //       const buttonXmlText = await res.text();
  //       const buttonXmlDoc = new DOMParser().parseFromString(buttonXmlText, 'text/xml');
  //       const buttonNode = buttonXmlDoc.documentElement;

  //       // 找到extrabox最后一个category
  //       const categories = extraboxDom.querySelectorAll('category');
  //       if (categories.length > 0) {
  //         categories[categories.length - 1].appendChild(buttonNode.cloneNode(true));
  //       }
  //     }
  //   } catch (e) {
  //     console.warn('未能加载 button.xml', e);
  //   }
  //   Array.from(extraboxDom.children).forEach(child => {
  //     toolboxDom.appendChild(child.cloneNode(true));
  //   });
  // }

  // 检测当前主题并设置初始主题
  let currentTheme = 'dark'; // 默认深色

  // 优先从URL参数获取主题
  try {
    const params = new URLSearchParams(window.location.search);
    const urlTheme = params.get('theme');
    if (urlTheme === 'light' || urlTheme === 'dark') {
      currentTheme = urlTheme;
    }
  } catch (e) {
    console.warn('解析URL主题参数失败:', e);
  }

  // 如果URL没有主题参数，从body class获取
  if (!new URLSearchParams(window.location.search).has('theme')) {
    const isDarkTheme = document.body.classList.contains('dark-theme');
    currentTheme = isDarkTheme ? 'dark' : 'light';
  }

  const initialBlocklyTheme = currentTheme === 'dark' ? DARK_THEME : LIGHT_THEME;

  workspace = Blockly.inject(document.getElementById('blocklyDiv'), {
    toolbox: emptyToolbox, // 初始使用空工具箱（flyout 模式）
    media: 'media/',
    theme: initialBlocklyTheme, // 应用初始主题
    grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
    zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 3, minScale: 0.3, scaleSpeed: 1.2 },
    trashcan: true,
    scrollbars: true  // 确保滚动条启用
  });

  // 兼容 iframe / 自定义样式导致的 Blockly 内置对话框不可见问题
  // 强制使用原生对话框
  try {
    if (Blockly?.dialog) {
      const ensureDialogRoot = () => {
        let root = document.getElementById('blockly-native-dialog-root');
        if (root) return root;

        root = document.createElement('div');
        root.id = 'blockly-native-dialog-root';
        root.style.position = 'fixed';
        root.style.left = '0';
        root.style.top = '0';
        root.style.right = '0';
        root.style.bottom = '0';
        root.style.zIndex = '999999';
        root.style.display = 'none';
        document.body.appendChild(root);
        return root;
      };

      const showModal = ({ title, message, showInput, defaultValue, showCancel }, done) => {
        const root = ensureDialogRoot();
        root.innerHTML = '';
        root.style.display = 'flex';
        root.style.alignItems = 'center';
        root.style.justifyContent = 'center';
        root.style.background = 'rgba(0,0,0,0.45)';

        const panel = document.createElement('div');
        panel.style.width = '420px';
        panel.style.maxWidth = '90vw';
        panel.style.background = document.body.classList.contains('dark-theme') ? '#1f1f1f' : '#ffffff';
        panel.style.color = document.body.classList.contains('dark-theme') ? '#e6e6e6' : '#111111';
        panel.style.border = '1px solid rgba(255,255,255,0.12)';
        panel.style.borderRadius = '10px';
        panel.style.boxShadow = '0 12px 36px rgba(0,0,0,0.35)';
        panel.style.padding = '14px 14px 12px 14px';

        const header = document.createElement('div');
        header.textContent = title || '提示';
        header.style.fontSize = '14px';
        header.style.fontWeight = '600';
        header.style.marginBottom = '10px';

        const body = document.createElement('div');
        body.textContent = message || '';
        body.style.fontSize = '13px';
        body.style.whiteSpace = 'pre-wrap';
        body.style.lineHeight = '1.5';
        body.style.marginBottom = '12px';

        let input = null;
        if (showInput) {
          input = document.createElement('input');
          input.type = 'text';
          input.value = defaultValue ?? '';
          input.style.width = '100%';
          input.style.boxSizing = 'border-box';
          input.style.padding = '8px 10px';
          input.style.borderRadius = '8px';
          input.style.border = document.body.classList.contains('dark-theme') ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(0,0,0,0.15)';
          input.style.background = document.body.classList.contains('dark-theme') ? '#2a2a2a' : '#fafafa';
          input.style.color = 'inherit';
          input.style.outline = 'none';
          input.style.marginBottom = '12px';
        }

        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.justifyContent = 'flex-end';
        actions.style.gap = '8px';

        const btnStyle = (btn) => {
          btn.style.padding = '7px 12px';
          btn.style.borderRadius = '8px';
          btn.style.border = '1px solid rgba(255,255,255,0.12)';
          btn.style.cursor = 'pointer';
          btn.style.fontSize = '12px';
          btn.style.background = document.body.classList.contains('dark-theme') ? '#2d2d2d' : '#f2f2f2';
          btn.style.color = 'inherit';
        };

        const close = (result) => {
          root.style.display = 'none';
          root.innerHTML = '';
          done(result);
        };

        if (showCancel) {
          const cancelBtn = document.createElement('button');
          cancelBtn.textContent = '取消';
          btnStyle(cancelBtn);
          cancelBtn.addEventListener('click', () => close(null));
          actions.appendChild(cancelBtn);
        }

        const okBtn = document.createElement('button');
        okBtn.textContent = '确定';
        btnStyle(okBtn);
        okBtn.style.background = document.body.classList.contains('dark-theme') ? '#3a3a3a' : '#e6e6e6';
        okBtn.addEventListener('click', () => {
          if (showInput) return close(input ? input.value : '');
          close(true);
        });
        actions.appendChild(okBtn);

        panel.appendChild(header);
        panel.appendChild(body);
        if (input) panel.appendChild(input);
        panel.appendChild(actions);
        root.appendChild(panel);

        setTimeout(() => {
          try {
            (input || okBtn).focus();
            if (input) input.select();
          } catch { }
        }, 0);

        root.addEventListener('click', (e) => {
          if (e.target === root && showCancel) close(null);
        }, { once: true });

        const keyHandler = (e) => {
          if (e.key === 'Escape' && showCancel) {
            e.preventDefault();
            window.removeEventListener('keydown', keyHandler, true);
            close(null);
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            window.removeEventListener('keydown', keyHandler, true);
            if (showInput) close(input ? input.value : '');
            else close(true);
          }
        };
        window.addEventListener('keydown', keyHandler, true);
      };

      const alertImpl = function (message, callback) {
        postDebug('dialog.alert called', message);
        showModal({ title: '提示', message, showInput: false, showCancel: false }, () => {
          if (typeof callback === 'function') callback();
        });
      };
      const confirmImpl = function (message, callback) {
        postDebug('dialog.confirm called', message);
        showModal({ title: '确认', message, showInput: false, showCancel: true }, (res) => {
          if (typeof callback === 'function') callback(!!res);
        });
      };
      const promptImpl = function (message, defaultValue, callback) {
        postDebug('dialog.prompt called', { message, defaultValue });
        showModal({ title: '输入', message, showInput: true, defaultValue, showCancel: true }, (res) => {
          if (typeof callback === 'function') callback(res);
        });
      };

      // Blockly v12+ 推荐通过 setPrompt/setAlert/setConfirm 设置实现；否则回退到直接覆盖。
      if (typeof Blockly.dialog.setAlert === 'function') Blockly.dialog.setAlert(alertImpl);
      else Blockly.dialog.alert = alertImpl;

      if (typeof Blockly.dialog.setConfirm === 'function') Blockly.dialog.setConfirm(confirmImpl);
      else Blockly.dialog.confirm = confirmImpl;

      if (typeof Blockly.dialog.setPrompt === 'function') Blockly.dialog.setPrompt(promptImpl);
      else Blockly.dialog.prompt = promptImpl;
    }
  } catch (e) {
    console.warn('设置 Blockly 对话框兼容失败:', e);
  }

  // 注册Blockly内置动态类别按钮（变量/函数）
  try {
    const varHandler = (btn) => {
      try {
        console.log('CREATE_VARIABLE clicked');
        if (Blockly?.Variables?.createVariableButtonHandler) {
          Blockly.Variables.createVariableButtonHandler(btn.getTargetWorkspace());
        } else {
          console.warn('Blockly.Variables.createVariableButtonHandler is not available');
        }
        toolboxManager?.refreshCurrentDynamicCategory?.();
      } catch (e) {
        console.error('CREATE_VARIABLE handler failed:', e);
      }
    };
    workspace.registerButtonCallback('CREATE_VARIABLE', varHandler);

    const procHandler = (btn) => {
      try {
        console.log('CREATE_PROCEDURE clicked');
        if (Blockly?.Procedures?.createProcedureDefCallback) {
          Blockly.Procedures.createProcedureDefCallback(btn.getTargetWorkspace());
        } else {
          console.warn('Blockly.Procedures.createProcedureDefCallback is not available');
        }
        toolboxManager?.refreshCurrentDynamicCategory?.();
      } catch (e) {
        console.error('CREATE_PROCEDURE handler failed:', e);
      }
    };
    workspace.registerButtonCallback('CREATE_FUNCTION', procHandler);
    workspace.registerButtonCallback('CREATE_PROCEDURE', procHandler);
  } catch (e) {
    console.warn('注册动态按钮回调失败:', e);
  }

  console.log('Blockly workspace initialized with theme:', currentTheme);

  // 初始化工具箱管理器
  toolboxManager = new ToolboxManager();
  await toolboxManager.init(workspace, toolboxDom);

  // 初始化菜单
  toolboxManager.initMenu();

  // 初始化完成后隐藏工具箱
  toolboxManager.hideToolbox();
  setTimeout(() => {
    Blockly.svgResize(workspace);
  }, 100);

  // 变更通知父页面，同时更新Python代码
  workspace.addChangeListener((event) => {
    // 程序化加载完成信号，解除抑制
    if (event && event.type === Blockly.Events.FINISHED_LOADING) {
      suppressChangeEvents = false;
      return;
    }

    // 抑制程序化加载阶段的事件
    if (suppressChangeEvents) {
      return;
    }
    //console.log('workspace change event:', event);
    if (event && event.type === 'selected') {
      //console.log('selected block id:', event.newElementId);
      const blockId = event.newElementId;
      const blockPositions = window.blockPositions || {};

      // 清除旧的高亮
      if (monacoEditor && highlightDecoration) {
        monacoEditor.deltaDecorations(highlightDecoration, []);
        highlightDecoration = null;
      }

      if (blockId && blockPositions[blockId]) {
        const { start, end } = blockPositions[blockId];
        currentHighlightBlockId = blockId;

        // 添加新装饰器（需要确保monaco已加载）
        if (monacoEditor && window.monaco) {
          // console.log(start,end);
          highlightDecoration = monacoEditor.deltaDecorations([], [
            {
              range: new window.monaco.Range(start, 1, end, 1),
              options: {
                isWholeLine: true,
                className: 'selectionHighlight', // 使用官方选择高亮样式
                minimap: {
                  color: { id: 'editor.selectionHighlightBackground' },
                  position: 1 // 显示在右侧
                }
              }
            }
          ]);

        }
      } else {
        currentHighlightBlockId = null;
      }
    }

    // 忽略纯UI事件（选择、滚动、点击等），仅对数据变更响应
    if (event && (event.isUiEvent || event.isUi)) {
      return;
    }

    // 通知父页面发生变化（用于自动保存与未保存指示器）
    window.parent.postMessage({ type: 'blockly-change' }, '*');
    updatePythonCode();
  });

  // 注册自定义代码块添加按钮回调
  workspace.registerButtonCallback('plus_button', function (button) {
    alert('你点击了自定义块添加按钮，正在跳转到 Block Factory 页面...');
    // window.location.href = '../blockfactory/index.html';
  });

  // 注册类别添加按钮回调
  workspace.registerButtonCallback('category_addition_button', function (button) {
    // 弹出窗口
    alert('你点击了类别添加按钮！');
    // TODO: 实现创建新类别的逻辑
  });

  // 注入完成后，立即进行一次尺寸与布局刷新，避免初始错位
  try { Blockly.svgResize(workspace); } catch { }

  // 初始化UI国际化
  initUIInternationalization();

  // 初始化Monaco编辑器
  initMonacoEditor();

  // 首次准备好
  window.parent.postMessage({ type: 'blockly-ready' }, '*');

  // 请求父页面的当前主题设置
  window.parent.postMessage({ type: 'request-current-theme' }, '*');

  // 初始化拖拽功能
  initResizeHandle();

  // 点击画布自动折叠左侧积木栏
  initAutoHideFlyoutOnWorkspaceClick();

  // 折叠状态点击 flyout 灰色条区域即可展开
  initClickToShowFlyoutOnCollapsedStrip();

  // 初始化Python代码生成器
  initPythonGenerator();
  // 初次生成代码
  setTimeout(() => updatePythonCode(), 100);
}

function initAutoHideFlyoutOnWorkspaceClick() {
  if (window.__blocklyAutoHideFlyoutAttached) return;
  window.__blocklyAutoHideFlyoutAttached = true;

  const shouldIgnoreTarget = (target) => {
    if (!target) return false;
    try {
      if (target.closest('#toolbox-container')) return true;
      if (target.closest('.blocklyFlyout')) return true;
      if (target.closest('#flyoutToggleBtn')) return true;
      if (target.closest('#sidebar')) return true;
      if (target.closest('#resizeHandle')) return true;
    } catch { }
    return false;
  };

  const tryHide = (e) => {
    if (isResizing) return;
    if (!toolboxManager || !toolboxManager.flyoutVisible) return;
    if (typeof toolboxManager.isAnyMenuOpen === 'function' && toolboxManager.isAnyMenuOpen()) return;
    if (shouldIgnoreTarget(e && e.target)) return;
    toolboxManager.hideFlyout();
    try {
      const btn = document.getElementById('flyoutToggleBtn');
      if (btn) btn.classList.add('closed');
    } catch { }
  };

  const container = document.getElementById('workspaceDiv') || document.getElementById('blocklyDiv');
  if (!container) return;
  container.addEventListener('pointerdown', tryHide, true);
}

function initClickToShowFlyoutOnCollapsedStrip() {
  if (window.__blocklyClickToShowFlyoutAttached) return;
  window.__blocklyClickToShowFlyoutAttached = true;

  const isFlyoutStripTarget = (target) => {
    if (!target) return false;
    try {
      // 折叠后遗留的灰色条一般在 flyout 的 SVG 背景/滚动条区域
      if (target.closest('.blocklyFlyout')) return true;
      if (target.closest('.blocklyFlyoutBackground')) return true;
      if (target.closest('.blocklyFlyoutScrollbar')) return true;
    } catch { }
    return false;
  };

  const tryShow = (e) => {
    if (isResizing) return;
    if (!toolboxManager || toolboxManager.flyoutVisible) return;
    if (!isFlyoutStripTarget(e && e.target)) return;
    try { toolboxManager.showFlyout(); } catch { }
  };

  document.addEventListener('pointerdown', tryShow, true);
}

// 接收父页面的指令
window.addEventListener('message', (event) => {
  const { type, data, payload } = event.data || {};

  // 处理来自父页面的主题切换消息（通过payload传递）
  if (payload && (payload === 'dark' || payload === 'light')) {
    try {
      // 更新Blockly工作区主题
      if (workspace) {
        const theme = payload === 'dark' ? DARK_THEME : LIGHT_THEME;
        workspace.setTheme(theme);

        // 更新body类名
        if (payload === 'dark') {
          document.body.classList.add('dark-theme');
          document.body.classList.remove('light-theme');
        } else {
          document.body.classList.remove('dark-theme');
          document.body.classList.add('light-theme');
        }
      }

      // 更新自定义工具箱主题
      if (toolboxManager) {
        toolboxManager.setTheme(payload);
      }

      // 更新Monaco编辑器主题
      if (monacoEditor) {
        const monacoTheme = payload === 'dark' ? 'vs-dark' : 'vs';
        monacoEditor.updateOptions({ theme: monacoTheme });
      }

      console.log('主题已切换到:', payload);
    } catch (error) {
      console.error('切换主题失败:', error);
    }
  }

  // 监听获取自定义块文件列表请求
  if (type === 'get_blocksList') {
    console.log('收到获取自定义块文件列表请求');
  }

  // 加载blocks数据
  if (type === 'load-blocks' && workspace && data?.blocks) {
    try {
      // 抑制程序化加载产生的事件
      suppressChangeEvents = true;
      // 清除当前工作区
      workspace.clear();

      // 加载新的blocks数据
      Blockly.serialization.workspaces.load(data.blocks, workspace);

      // 清理和更新工作区布局
      workspace.cleanUp();

      // 在加载新内容后立刻刷新一次布局，保证文本与网格正确对齐
      try { Blockly.svgResize(workspace); } catch { }

      // 加载完成后，延迟解除事件抑制并更新代码
      setTimeout(() => {
        suppressChangeEvents = false;
        // 触发代码更新
        updatePythonCode();
      }, 100);
    } catch (e) {
      console.error('加载 blocks 失败:', e);
      // 即使出错也要确保解除事件抑制
      setTimeout(() => {
        suppressChangeEvents = false;
      }, 100);
    }
  }

  // 获取blocks数据
  if (type === 'get-blocks' && workspace) {
    const blocksData = Blockly.serialization.workspaces.save(workspace);
    window.parent.postMessage({ type: 'blocks-data', data: { blocks: blocksData } }, '*');
  }

  // 获取工作区完整状态（blocks + view + sidebar 等）
  if (type === 'get-workspace-state' && workspace) {
    try {
      const blocksData = Blockly.serialization.workspaces.save(workspace);
      const selected = workspace.getSelected && workspace.getSelected();
      const state = {
        blocks: blocksData,
        view: {
          scale: typeof workspace.getScale === 'function' ? workspace.getScale() : workspace.scale,
          scrollX: typeof workspace.scrollX === 'number' ? workspace.scrollX : 0,
          scrollY: typeof workspace.scrollY === 'number' ? workspace.scrollY : 0,
          selectedBlockId: selected && selected.id ? selected.id : null,
        },
        sidebar: getSidebarState(),
      };
      window.parent.postMessage({ type: 'workspace-state', data: state }, '*');
    } catch (e) {
      window.parent.postMessage({ type: 'workspace-state', data: null }, '*');
    }
  }

  // 加载工作区完整状态（blocks + view + sidebar 等）
  if (type === 'load-workspace-state' && workspace && data) {
    try {
      const state = data;

      // 先恢复侧边栏状态（影响布局）
      if (state.sidebar) {
        try {
          if (typeof state.sidebar.width === 'number') {
            updateSidebarWidthLimits();
            sidebarWidth = clampSidebarWidth(state.sidebar.width);
            localStorage.setItem('blockly-sidebar-width', sidebarWidth.toString());
          }

          if (typeof state.sidebar.visible === 'boolean') {
            if (state.sidebar.visible !== isSidebarVisible) {
              toggleSidebar();
            } else if (isSidebarVisible) {
              applySidebarWidth();
            }
          }
        } catch { }
      }

      // 再恢复 blocks
      if (state.blocks) {
        suppressChangeEvents = true;
        try { workspace.clear(); } catch { }
        try {
          Blockly.serialization.workspaces.load(state.blocks, workspace);
        } catch { }
        try { workspace.cleanUp(); } catch { }
        setTimeout(() => {
          suppressChangeEvents = false;
          // 触发代码更新
          updatePythonCode();
        }, 100);
      }

      // 最后恢复视图（缩放/滚动/选中）
      const applyView = () => {
        try {
          if (state.view) {
            const scale = state.view.scale;
            if (typeof scale === 'number') {
              try {
                if (typeof workspace.setScale === 'function') {
                  workspace.setScale(scale);
                } else {
                  workspace.scale = scale;
                }
              } catch { }
            }

            const targetX = typeof state.view.scrollX === 'number' ? state.view.scrollX : 0;
            const targetY = typeof state.view.scrollY === 'number' ? state.view.scrollY : 0;
            try {
              if (typeof workspace.scroll === 'function' && typeof workspace.scrollX === 'number' && typeof workspace.scrollY === 'number') {
                workspace.scroll(targetX - workspace.scrollX, targetY - workspace.scrollY);
              } else if (workspace.scrollbar && typeof workspace.scrollbar.set === 'function') {
                workspace.scrollbar.set(targetX, targetY);
              }
            } catch { }

            if (state.view.selectedBlockId) {
              try {
                const blk = workspace.getBlockById && workspace.getBlockById(state.view.selectedBlockId);
                if (blk && typeof blk.select === 'function') {
                  blk.select();
                }
              } catch { }
            }
          }
        } finally {
          try { Blockly.svgResize(workspace); } catch { }
          requestAnimationFrame(() => {
            try { Blockly.svgResize(workspace); } catch { }
          });
        }
      };

      // 侧边栏 toggle 内部有 300ms 延迟 resize
      // 这里略微延后确保布局稳定
      setTimeout(applyView, 350);
    } catch (e) {
      // ignore
    }
  }

  // 处理工作区重新布局
  if (type === 'resize-workspace' && workspace) {
    try {
      // 触发Blockly工作区重新布局
      Blockly.svgResize(workspace);
      // 同时请求一次浏览器重排
      requestAnimationFrame(() => {
        try { Blockly.svgResize(workspace); } catch { }
      });
    } catch (error) {
      console.error('调整Blockly工作区大小失败:', error);
    }
  }

  // 导出为.bly文件
  if (type === 'export-bly' && workspace) {
    try {
      const metadata = data?.metadata || {};
      const filename = data?.filename || 'printflow3d-project.bly';
      const blyData = exportWorkspaceToBlyFile(workspace, metadata, filename);
      window.parent.postMessage({
        type: 'bly-exported',
        data: { success: true, metadata: blyData.metadata }
      }, '*');
    } catch (error) {
      window.parent.postMessage({
        type: 'bly-exported',
        data: { success: false, error: error.message }
      }, '*');
    }
  }

  // 加载.bly项目数据
  if (type === 'load-bly-data' && workspace && data?.blyData) {
    try {
      if (validateBlyFile(data.blyData)) {
        // 抑制程序化加载产生的事件
        suppressChangeEvents = true;
        workspace.clear();
        Blockly.serialization.workspaces.load(data.blyData.workspace, workspace);
        workspace.cleanUp();

        // 加载完成后，延迟解除事件抑制并更新代码
        setTimeout(() => {
          suppressChangeEvents = false;
          // 触发代码更新
          updatePythonCode();
        }, 100);

        window.parent.postMessage({
          type: 'bly-loaded',
          data: {
            success: true,
            metadata: data.blyData.metadata,
            version: data.blyData.version
          }
        }, '*');
      } else {
        throw new Error('无效的.bly文件格式');
      }
    } catch (error) {
      // 即使出错也要确保解除事件抑制
      setTimeout(() => {
        suppressChangeEvents = false;
      }, 100);
      window.parent.postMessage({
        type: 'bly-loaded',
        data: { success: false, error: error.message }
      }, '*');
    }
  }

  // 保存.bly项目到本地存储
  if (type === 'save-bly-project' && workspace) {
    try {
      const key = data?.key || 'default-bly-project';
      const metadata = data?.metadata || {};
      const blyData = saveBlyProject(workspace, key, metadata);
      window.parent.postMessage({
        type: 'bly-project-saved',
        data: { success: true, metadata: blyData.metadata }
      }, '*');
    } catch (error) {
      window.parent.postMessage({
        type: 'bly-project-saved',
        data: { success: false, error: error.message }
      }, '*');
    }
  }

  // 从本地存储加载.bly项目
  if (type === 'load-bly-project' && workspace) {
    try {
      const key = data?.key || 'default-bly-project';
      const projectData = loadBlyProject(workspace, key);

      // 如果成功加载了项目数据，触发代码更新
      if (projectData && projectData.success) {
        setTimeout(() => {
          suppressChangeEvents = false;
          updatePythonCode();
        }, 100);
      }

      window.parent.postMessage({
        type: 'bly-project-loaded',
        data: projectData || { success: false, error: '未找到保存的项目' }
      }, '*');
    } catch (error) {
      // 即使出错也要确保解除事件抑制
      setTimeout(() => {
        suppressChangeEvents = false;
      }, 100);
      window.parent.postMessage({
        type: 'bly-project-loaded',
        data: { success: false, error: error.message }
      }, '*');
    }
  }

  // 应用主题
  if (type === 'apply-theme' && workspace && data?.theme) {
    try {
      let theme;
      if (data.theme === 'dark') {
        theme = DARK_THEME;
        document.body.classList.add('dark-theme');
        document.body.classList.remove('light-theme');
      } else {
        theme = LIGHT_THEME;
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
      }

      workspace.setTheme(theme);

      // 更新自定义工具箱主题
      if (toolboxManager) {
        toolboxManager.setTheme(data.theme);
      }

      // 更新Monaco编辑器主题
      if (monacoEditor) {
        const monacoTheme = data.theme === 'dark' ? 'vs-dark' : 'vs';
        monacoEditor.updateOptions({ theme: monacoTheme });
      }

      // 通知父页面主题已应用
      window.parent.postMessage({
        type: 'theme-applied',
        data: { success: true, theme: data.theme }
      }, '*');
    } catch (error) {
      console.error('应用Blockly主题失败:', error);
      window.parent.postMessage({
        type: 'theme-applied',
        data: { success: false, error: error.message }
      }, '*');
    }
  }

  // 获取Python代码
  if (type === 'get-python-code' && workspace) {
    try {
      const pythonCode = generatePythonCode();
      window.parent.postMessage({
        type: 'python-code-data',
        data: { code: pythonCode, success: true }
      }, '*');
    } catch (error) {
      window.parent.postMessage({
        type: 'python-code-data',
        data: { success: false, error: error.message }
      }, '*');
    }
  }

  // 切换侧边栏显示
  if (type === 'toggle-sidebar') {
    toggleSidebar();
  }

  // 设置侧边栏宽度
  if (type === 'set-sidebar-width' && data?.width) {
    updateSidebarWidthLimits();
    sidebarWidth = clampSidebarWidth(data.width);
    if (isSidebarVisible) {
      applySidebarWidth();
      localStorage.setItem('blockly-sidebar-width', sidebarWidth.toString());
    }
  }

  // 获取侧边栏状态
  if (type === 'get-sidebar-state') {
    window.parent.postMessage({
      type: 'sidebar-state-data',
      data: getSidebarState()
    }, '*');
  }

  // 更新UI语言
  if (type === 'update-ui-language') {
    initUIInternationalization();
    // 重新生成代码以更新编辑器中的默认文本
    updatePythonCode();
    // 更新Monaco只读提示
    if (monacoEditor) {
      monacoEditor.updateOptions({
        readOnlyMessage: {
          value: getUIMessage('READ_ONLY_EDITOR'),
          isTrusted: true
        }
      });
    }
  }
});

// Monaco编辑器初始化
function initMonacoEditor() {
  // 检查容器是否存在
  const codeEditorContainer = document.getElementById('codeEditor');
  if (!codeEditorContainer) {
    console.error('Monaco Editor container not found');
    return;
  }

  // 动态加载loader.js
  const loaderScript = document.createElement('script');
  loaderScript.src = 'libs/monaco-editor/vs/loader.js';
  loaderScript.onload = function () {
    // 配置 Monaco Environment - 返回空对象避免 AMD 加载问题
    window.MonacoEnvironment = {
      getWorker: function () {
        return new Promise((resolve) => {
          resolve({
            postMessage: () => { },
            addEventListener: () => { },
            removeEventListener: () => { },
            dispatchEvent: () => false,
            terminate: () => { },
            onerror: null,
            onmessage: null,
            onmessageerror: null,
          });
        });
      },
    };

    // 配置Monaco Editor
    require.config({ paths: { 'vs': 'libs/monaco-editor/vs' } });

    require(['vs/editor/editor.main'], function () {
      try {
        // 检测当前主题状态
        let currentTheme = 'dark';

        // 优先从URL参数获取主题
        try {
          const params = new URLSearchParams(window.location.search);
          const urlTheme = params.get('theme');
          if (urlTheme === 'light' || urlTheme === 'dark') {
            currentTheme = urlTheme;
          }
        } catch (e) {
          // 如果URL没有主题参数，从body class获取
          const isDarkTheme = document.body.classList.contains('dark-theme');
          currentTheme = isDarkTheme ? 'dark' : 'light';
        }

        const initialTheme = currentTheme === 'dark' ? 'vs-dark' : 'vs';

        monacoEditor = monaco.editor.create(codeEditorContainer, {
          value: getUIMessage('GENERATED_CODE_DISPLAY'),
          language: 'python',
          theme: initialTheme, // 根据当前主题初始化
          readOnly: true,
          readOnlyMessage: {
            value: getUIMessage('READ_ONLY_EDITOR'),
            isTrusted: true
          },
          automaticLayout: true,
          fontSize: 16,
          lineNumbers: 'on',
          roundedSelection: false,
          scrollBeyondLastLine: false,
          minimap: {
            enabled: false
          },
          contextmenu: false,
          selectOnLineNumbers: false,
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto'
          }
        });

        console.log('Monaco Editor initialized successfully with theme:', initialTheme);

        // 监听窗口大小变化
        window.addEventListener('resize', () => {
          if (monacoEditor) {
            try {
              monacoEditor.layout();
            } catch (e) {
              console.error('Monaco layout error:', e);
            }
          }
        });

        // 通知父页面Monaco编辑器已就绪
        window.parent.postMessage({ type: 'monaco-ready' }, '*');
      } catch (error) {
        console.error('Failed to create Monaco Editor:', error);
        // 重试一次
        setTimeout(() => {
          if (!monacoEditor) {
            console.log('Retrying Monaco Editor initialization...');
            initMonacoEditor();
          }
        }, 1000);
      }
    });
  };

  // 添加错误处理
  loaderScript.onerror = function (error) {
    console.error('Failed to load Monaco Editor loader.js:', error);
    // 重试一次
    setTimeout(() => {
      if (!monacoEditor && !document.querySelector('script[src*="monaco-editor/vs/loader.js"]')) {
        console.log('Retrying Monaco Editor loader...');
        initMonacoEditor();
      }
    }, 2000);
  };

  // 将脚本添加到DOM
  document.head.appendChild(loaderScript);
}

// 初始化Python代码生成器
function initPythonGenerator() {
  // 添加Python代码的前缀
  Blockly.Python.addReservedWords('math,time,random,datetime,threading');

  const pythonImports = [
    'import math',
    'import time',
    'import random',
    'import datetime',
    'import threading'
  ];

  Blockly.Python.STATEMENT_PREFIX = '';
  Blockly.Python.INDENT = '    ';  // 4个空格的缩进

  // 保存原始的init函数以便后续调用
  const originalInit = Blockly.Python.init;

  // 设置Python代码的开头部分
  Blockly.Python.init = function (workspace) {
    // 调用原始的init函数
    if (originalInit) {
      originalInit.call(this, workspace);
    }

    // 添加导入语句
    for (let i = 0; i < pythonImports.length; i++) {
      this.definitions_['import_' + i] = pythonImports[i];
    }
  };
}

// 版本配置导入
let versionConfig;
try {
  // 尝试导入版本配置
  if (typeof module !== 'undefined' && module.exports) {
    versionConfig = require('./config/versionConfig.js');
  } else if (window.versionConfig) {
    versionConfig = window.versionConfig;
  } else {
    // 回退默认配置
    versionConfig = {
      generatorVersion: '1.0.0',
      apiVersion: '1.0.0',
      moduleMappings: {}
    };
  }
} catch (e) {
  // 导入失败时使用默认配置
  versionConfig = {
    generatorVersion: '1.0.0',
    apiVersion: '1.0.0',
    moduleMappings: {}
  };
  console.warn('无法加载版本配置文件，使用默认配置');
}

// 生成文件头注释
function generateHeaderComment() {
  const now = new Date();
  const dateString = now.toISOString().replace('T', ' ').substring(0, 19);

  const header = `"""
# 3D打印流程控制代码
# 生成时间: ${dateString}
# 生成器版本: ${versionConfig.generatorVersion}
# API版本: ${versionConfig.apiVersion}
# 一致性标定状态: 已标定

注意：
- 此代码由Blockly可视化编程工具自动生成
- 请确保运行环境中的3D打印运动控制库API版本与上述版本兼容
- 如需修改，请在Blockly编辑器中进行，直接修改此文件可能导致版本不匹配问题
"""
`;

  return header;
}

// 生成Python代码
function generatePythonCode() {
  if (!workspace) {
    return getUIMessage('WORKSPACE_NOT_INITIALIZED');
  }

  try {
    // 添加文件头注释
    const header = generateHeaderComment();
    // 使用Blockly内置Python生成器，并获取块位置映射
    const { cleanCode, blockPositions } = generateBlocksRange(workspace, header.split('\n').length);
    window.blockPositions = blockPositions;

    // 组合最终代码：文件头 + 生成的代码
    const finalCode = header + '\n' + (cleanCode || getUIMessage('START_CREATING'));

    return finalCode;
  } catch (error) {
    console.error('代码生成失败:', error);
    return getUIMessage('CODE_GENERATION_ERROR', error.message);
  }
}

function generateBlocksRange(workspace, headerLineCount) {
  // 获取整个工作区的python代码
  // 用正则表达式来匹配所有的定位注释
  // function wrapWithComments(code, blockType) {//这是注释的生成格式
  //     return `#BLOCKLY START:${blockType}#${code}#BLOCKLY END:${blockType}#`;
  // }
  //将blockType作为键值，将在代码块中的上下限存入Map<String,vector<Pair<Integer,Integer>>>中
  // 其中Pair<Integer,Integer>表示代码块的起始位置和结束位置
  //而且一个块可能用了多个，所以每一种块都需要vector存下所有的位置

  //然后遍历工作区中所有的块，按照块的类型，得到vector<Pair<Integer,Integer>>，然后再按照同种块，不同先后顺序，得到块id和位置的唯一对应关系，存入Map<String,Pair<Integer,Integer>>中
  //返回块id和位置的唯一对应关系Map<String,Pair<Integer,Integer>>和去掉定位注释的python代码

  let code = Blockly.Python.workspaceToCode(workspace);
  const lines = code.split('\n');
  const blockMap = new Map();
  const stack = [];

  // 直接修改原始行数组
  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    let line = lines[lineIdx];
    let newLine = line;
    let offset = 0;

    // 处理当前行中的所有标记
    while (true) {
      const startIndex = newLine.indexOf('#BLOCKLY START:', offset);
      const endIndex = newLine.indexOf('#BLOCKLY END:', offset);

      let markerPos = -1;
      let isStart = false;

      // 确定最先出现的标记
      if (startIndex !== -1 && (endIndex === -1 || startIndex < endIndex)) {
        markerPos = startIndex;
        isStart = true;
      } else if (endIndex !== -1) {
        markerPos = endIndex;
        isStart = false;
      }

      if (markerPos === -1) break;

      if (isStart) {
        // 处理开始标记
        const prefixLength = 15; // "#BLOCKLY START:".length
        const endTagIndex = newLine.indexOf('#', markerPos + prefixLength);
        // 直接截取类型部分
        const blockType = newLine.substring(markerPos + prefixLength, endTagIndex);
        stack.push({ type: blockType, line: lineIdx + 1 });

        // 替换标记为空字符串
        newLine = newLine.substring(0, markerPos) + newLine.substring(endTagIndex + 1);
        offset = markerPos;
      } else {
        // 处理结束标记
        const prefixLength = 13; // "#BLOCKLY END:".length
        const endTagIndex = newLine.indexOf('#', markerPos + prefixLength);
        // 直接截取类型部分
        const blockType = newLine.substring(markerPos + prefixLength, endTagIndex);

        if (!stack.length || stack[stack.length - 1].type !== blockType) {
          throw new Error(`Unmatched END tag for ${blockType} at line ${lineIdx + 1}`);
        }

        const started = stack.pop();
        if (!blockMap.has(blockType)) {
          blockMap.set(blockType, []);
        }
        blockMap.get(blockType).push({
          start: started.line + headerLineCount,
          end: lineIdx + 1 + headerLineCount
        });

        // 替换标记为空字符串
        newLine = newLine.substring(0, markerPos) + newLine.substring(endTagIndex + 1);
        offset = markerPos;
      }
    }

    // 保留原始行（仅修改内容）
    lines[lineIdx] = newLine;
    if (lines[lineIdx].length === 0) {
      lines[lineIdx] += ' ';
    }
  }

  // 排序逻辑保持不变
  for (const [type, positions] of blockMap) {
    positions.sort((a, b) => a.start - b.start);
  }
  //将blockly块id和位置一一对应，步骤：
  //预处理出来所有顶级块（无父节点）
  //创建一个Map<String,vector<String>> ,key是块类型，value是所有该类型块的id，按照遍历到的先后顺序排序
  //遍历所有顶级块,将出现的所有块类型和块id存入Map<String,vector<String>>中
  //将现在得到的Map和之前处理代码时候得到的Map进行一一对应，得到Map<String,String>块id和位置的唯一对应关系
  // 返回最终的Map<String,String>块id和位置的唯一对应关系

  const idToPositions = new Map();
  const allBlocks = [];
  // 第一阶段：获取所有顶级块（无父块的块）
  const topBlocks = workspace.getTopBlocks(false);
  // console.log('顶级块数量:', topBlocks.length, '详情:', topBlocks);

  const collectSubBlocks = (block) => {
    allBlocks.push(block);
    // console.log('收集块:', block.id, block.type);
    // 获取直接子块（不包含嵌套子块）
    const children = block.getChildren(false);
    children.forEach(child => {
      // console.log('处理子块:', child.id, '属于父块:', block.id);
      collectSubBlocks(child);
    });
  };

  // 遍历所有顶级块
  topBlocks.forEach(topBlock => {
    // console.log('开始处理顶级块:', topBlock.id);
    collectSubBlocks(topBlock);
  });

  // console.log('总收集块数量:', allBlocks.length);

  const typeToIds = new Map();
  allBlocks.forEach(block => {
    const type = block.type;
    if (!typeToIds.has(type)) {
      typeToIds.set(type, []);
    }
    typeToIds.get(type).push(block.id);
  });
  // console.log('typeToIds',typeToIds);
  for (const [type, ids] of typeToIds.entries()) {
    const positions = blockMap.get(type) || [];
    //console.log('正在处理类型:', type, '找到位置:', positions, '对应IDs:', ids);

    if (positions.length === 0) {
      // console.warn(`类型 ${type} 在代码注释中未找到对应位置`);
      // console.log('blockMap',blockMap);
      continue;
    }

    // 添加更严格的长度校验
    if (positions.length !== ids.length) {
      // console.warn(`类型 ${type} 位置数量(${positions.length})与块数量(${ids.length})不匹配`,
      //     '位置:', positions, 'IDs:', ids);
      continue;
    }

    // 建立映射关系时添加索引输出
    positions.forEach((pos, index) => {
      // console.log(`映射 ${type}[${index}] -> ${ids[index]}`, pos);
      idToPositions.set(ids[index], pos);
    });
  }
  // console.log('blockMap',blockMap);
  // console.log('topBlocks',workspace.getTopBlocks(false));
  // console.log('idToPositions',idToPositions);
  return {
    cleanCode: lines.join('\n'),
    blockPositions: Object.fromEntries(idToPositions)
  };
}

// 更新Python代码显示
function updatePythonCode() {
  if (monacoEditor) {
    const pythonCode = generatePythonCode();
    monacoEditor.setValue(pythonCode);
  }
}

// 初始化拖拽手柄
function initResizeHandle() {
  const resizeHandle = document.getElementById('resizeHandle');
  if (resizeHandle) {
    resizeHandle.addEventListener('mousedown', startResize);
  }

  updateSidebarWidthLimits();

  if (!window.__blocklySidebarResizeListenerAttached) {
    window.__blocklySidebarResizeListenerAttached = true;
    window.addEventListener('resize', () => {
      updateSidebarWidthLimits();
      sidebarWidth = clampSidebarWidth(sidebarWidth);
      applySidebarWidth();
      if (workspace) {
        try { Blockly.svgResize(workspace); } catch { }
      }
    });
  }

  // 初始化侧边栏宽度
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    // 从 localStorage 读取保存的宽度
    const savedWidth = localStorage.getItem('blockly-sidebar-width');
    if (savedWidth) {
      sidebarWidth = clampSidebarWidth(parseInt(savedWidth, 10));
    }
    sidebarWidth = clampSidebarWidth(sidebarWidth);
    applySidebarWidth();
  }
}

// 切换侧边栏显示/隐藏
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');

  if (sidebar) {
    isSidebarVisible = !isSidebarVisible;

    if (isSidebarVisible) {
      sidebar.classList.remove('collapsed');
      applySidebarWidth();
    } else {
      sidebar.classList.add('collapsed');
      sidebar.style.width = '0';
    }

    // 重新调整Blockly工作区大小
    setTimeout(() => {
      if (workspace) {
        Blockly.svgResize(workspace);
      }
    }, 300);

    // 通知父页面侧边栏状态变化
    window.parent.postMessage({
      type: 'sidebar-toggled',
      data: { visible: isSidebarVisible, width: isSidebarVisible ? sidebarWidth : 0 }
    }, '*');
  }
}

// 应用侧边栏宽度
function applySidebarWidth() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar && isSidebarVisible) {
    sidebar.style.width = sidebarWidth + 'px';
  }
}

// 拖拽开始
function startResize(e) {
  isResizing = true;
  const resizeHandle = document.getElementById('resizeHandle');
  const sidebar = document.getElementById('sidebar');

  // 防止文本选择和默认拖拽行为
  document.body.style.userSelect = 'none';
  document.body.style.cursor = 'col-resize';

  // 禁用侧边栏的transition动画以防止卡顿
  if (sidebar) {
    sidebar.classList.add('no-transition');
  }

  // 添加拖拽状态样式
  if (resizeHandle) {
    resizeHandle.classList.add('resizing');
  }

  // 创建拖拽遮罩层，防止iframe捕获鼠标事件
  dragOverlay = document.createElement('div');
  dragOverlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 9999;
    cursor: col-resize;
    background: transparent;
  `;
  document.body.appendChild(dragOverlay);

  document.addEventListener('mousemove', handleResize);
  document.addEventListener('mouseup', stopResize);

  // 防止默认行为
  e.preventDefault();
  e.stopPropagation();
}

// 拖拽过程中
function handleResize(e) {
  if (isResizing) {
    const containerRect = document.getElementById('container').getBoundingClientRect();
    const newWidth = containerRect.right - e.clientX;

    // 限制宽度范围
    updateSidebarWidthLimits();
    const oldWidth = sidebarWidth;
    if (
      isSidebarVisible &&
      oldWidth <= sidebarMinWidth + 1 &&
      newWidth < sidebarMinWidth - 20
    ) {
      sidebarWidth = sidebarMinWidth;
      localStorage.setItem('blockly-sidebar-width', sidebarWidth.toString());
      toggleSidebar();
      stopResize();
      return;
    }

    sidebarWidth = clampSidebarWidth(newWidth);

    // 应用新宽度
    applySidebarWidth();

    //立即更新Blockly(消除黑色空隙)
    if (workspace) {
      Blockly.svgResize(workspace);
    }

    // 防止默认行为
    e.preventDefault();
  }
}

// 拖拽结束
function stopResize() {
  isResizing = false;
  const resizeHandle = document.getElementById('resizeHandle');
  const sidebar = document.getElementById('sidebar');

  // 恢复默认样式
  document.body.style.userSelect = '';
  document.body.style.cursor = '';

  // 恢复侧边栏的transition动画
  if (sidebar) {
    sidebar.classList.remove('no-transition');
  }

  // 移除拖拽状态样式
  if (resizeHandle) {
    resizeHandle.classList.remove('resizing');
  }

  // 移除拖拽遮罩层
  if (dragOverlay && dragOverlay.parentNode) {
    dragOverlay.parentNode.removeChild(dragOverlay);
    dragOverlay = null;
  }

  document.removeEventListener('mousemove', handleResize);
  document.removeEventListener('mouseup', stopResize);

  // 保存宽度到localStorage
  localStorage.setItem('blockly-sidebar-width', sidebarWidth.toString());

  // 重新调整Blockly工作区大小
  setTimeout(() => {
    if (workspace) {
      Blockly.svgResize(workspace);
    }
  }, 100);

  // 通知父页面宽度变化
  window.parent.postMessage({
    type: 'sidebar-resized',
    data: { width: isSidebarVisible ? sidebarWidth : 0 }
  }, '*');
}

// 获取侧边栏状态
function getSidebarState() {
  return {
    visible: isSidebarVisible,
    width: sidebarWidth
  };
}

// 设置侧边栏宽度
function setSidebarWidth(width) {
  updateSidebarWidthLimits();
  sidebarWidth = clampSidebarWidth(width);
  if (isSidebarVisible) {
    applySidebarWidth();
    localStorage.setItem('blockly-sidebar-width', sidebarWidth.toString());
  }
}

// 提供对外的获取Python代码接口
function getPythonCode() {
  return generatePythonCode();
}

// 初始化UI国际化
function initUIInternationalization() {
  // 更新标题文本
  const codeHeaderTitle = document.getElementById('codeHeaderTitle');
  if (codeHeaderTitle) {
    codeHeaderTitle.textContent = getUIMessage('GENERATED_CODE');
  }
}

// 将接口暴露到全局
window.BlocklyCodeAPI = {
  getPythonCode,
  updateCode: updatePythonCode,
  toggleSidebar,
  isSidebarVisible: () => isSidebarVisible,
  getSidebarState,
  setSidebarWidth,
  initUIInternationalization,
  // 版本控制相关接口
  getVersionInfo: () => ({
    generatorVersion: versionConfig.generatorVersion,
    apiVersion: versionConfig.apiVersion,
    moduleMappings: versionConfig.moduleMappings
  }),
  // 检查API兼容性
  checkApiCompatibility: (apiVersion) => {
    if (versionConfig.checkCompatibility) {
      return versionConfig.checkCompatibility(apiVersion);
    }
    return { compatible: true };
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { initWorkspace(); });
} else {
  initWorkspace();
}