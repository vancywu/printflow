let workspace;
let monacoEditor;
let isSidebarVisible = true;
let suppressChangeEvents = false; // 在程序化加载时抑制变更事件

// 拖拽相关状态
let isResizing = false;
let dragOverlay = null;
let sidebarWidth = 350; // 默认宽度
const sidebarMinWidth = 200; // 最小宽度
const sidebarMaxWidth = 600; // 最大宽度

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
    toolboxDom = await insertXmlIntoBody('toolbox.xml');
  } catch (e) {
    console.warn('未能加载外部 toolbox.xml', e);
    toolboxDom = document.getElementById('toolbox') || undefined;
  }

  // 加载 extrabox.xml
  let extraboxDom;
  try {
    extraboxDom = await insertXmlIntoBody('blocks/extra/extrabox.xml');
  } catch (e) {
    console.warn('未能加载 extrabox.xml', e);
  }

  // 加载 button.xml 并插入到 extrabox 的最后一个 category
  if (extraboxDom) {
    try {
      const res = await fetch('blocks/extra/button.xml', { cache: 'no-cache' });
      if (res.ok) {
        const buttonXmlText = await res.text();
        const buttonXmlDoc = new DOMParser().parseFromString(buttonXmlText, 'text/xml');
        const buttonNode = buttonXmlDoc.documentElement;

        // 找到extrabox最后一个category
        const categories = extraboxDom.querySelectorAll('category');
        if (categories.length > 0) {
          categories[categories.length - 1].appendChild(buttonNode.cloneNode(true));
        }
      }
    } catch (e) {
      console.warn('未能加载 button.xml', e);
    }
    Array.from(extraboxDom.children).forEach(child => {
      toolboxDom.appendChild(child.cloneNode(true));
    });
  }

  // // 加载 category_addition.xml 并合并
  // try {
  //   const catgoryAdditionDom = await insertXmlIntoBody('blocks/extra/category_addition.xml');
  //   // 插入 toolboxDom 的末尾
  //   if (toolboxDom && catgoryAdditionDom) {
  //     // 只插入 <button> 节点
  //     Array.from(catgoryAdditionDom.children).forEach(child => {
  //       if (child.tagName && child.tagName.toLowerCase() === 'button') {
  //         toolboxDom.appendChild(child.cloneNode(true));
  //       }
  //     });
  //   }
  // } catch (e) {
  //   console.warn('未能加载 category_addition.xml', e);
  // }


  workspace = Blockly.inject(document.getElementById('blocklyDiv'), {
    toolbox: toolboxDom,
    media: 'media/',
    grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
    zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 3, minScale: 0.3, scaleSpeed: 1.2 },
    trashcan: true
  });

  // 自动展开所有一级类别
  setTimeout(() => {
    try {
      // 获取工具箱的树状结构
      const toolbox = workspace.getToolbox();
      // 获取顶级类别节点
      const topLevelCategories = toolbox.getToolboxItems();
      // 遍历每个一级类别并展开
      topLevelCategories.forEach(category => {
        if (typeof category.setExpanded === 'function') {
          category.setExpanded(true);
        }
      });
    } catch (error) {
      console.error('展开工具箱类别时出错:', error);
    }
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
    window.location.href = '../blockfactory/index.html'; // 请根据实际路径修改
    // 通知父页面弹出新代码块输入窗口
    // window.parent.postMessage({ type: 'show-create-block-dialog' }, '*');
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

  // 初始化浮动按钮和拖拽功能
  initFloatingToggle();
  initResizeHandle();

  // 初始化Python代码生成器
  initPythonGenerator();

  // 初次生成代码
  setTimeout(() => updatePythonCode(), 100);

}

// 接收父页面的指令
window.addEventListener('message', (event) => {
  const { type, data } = event.data || {};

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
      const filename = data?.filename || 'blockly-project.bly';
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
      } else {
        theme = Blockly.Themes.Classic;
        document.body.classList.remove('dark-theme');
      }

      workspace.setTheme(theme);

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
    setSidebarWidth(data.width);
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
      const codeEditorContainer = document.getElementById('codeEditor');

      monacoEditor = monaco.editor.create(codeEditorContainer, {
        value: getUIMessage('GENERATED_CODE_DISPLAY'),
        language: 'python',
        theme: 'vs',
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

      // 监听窗口大小变化
      window.addEventListener('resize', () => {
        if (monacoEditor) {
          monacoEditor.layout();
        }
      });
    });
  };

  // 添加错误处理
  loaderScript.onerror = function () {
    console.error('Failed to load Monaco Editor loader.js');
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

// 生成Python代码
function generatePythonCode() {
  if (!workspace) {
    return getUIMessage('WORKSPACE_NOT_INITIALIZED');
  }

  try {
    // 使用Blockly内置Python生成器
    const code = Blockly.Python.workspaceToCode(workspace);
    return code || getUIMessage('START_CREATING');
  } catch (error) {
    console.error('代码生成失败:', error);
    return getUIMessage('CODE_GENERATION_ERROR', error.message);
  }
}

// 更新Python代码显示
function updatePythonCode() {
  if (monacoEditor) {
    const pythonCode = generatePythonCode();
    monacoEditor.setValue(pythonCode);
  }
}

// 初始化浮动按钮
function initFloatingToggle() {
  const floatingToggle = document.getElementById('floatingToggle');
  if (floatingToggle) {
    floatingToggle.addEventListener('click', toggleSidebar);
  }
}

// 初始化拖拽手柄
function initResizeHandle() {
  const resizeHandle = document.getElementById('resizeHandle');
  const sidebar = document.getElementById('sidebar');

  if (resizeHandle) {
    resizeHandle.addEventListener('mousedown', startResize);
  }

  // 初始化侧边栏宽度
  if (sidebar) {
    // 从 localStorage 读取保存的宽度
    const savedWidth = localStorage.getItem('blockly-sidebar-width');
    if (savedWidth) {
      sidebarWidth = Math.max(sidebarMinWidth, Math.min(sidebarMaxWidth, parseInt(savedWidth)));
    }
    applySidebarWidth();
  }
}

// 切换侧边栏显示/隐藏
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const floatingToggle = document.getElementById('floatingToggle');
  const toggleIcon = document.getElementById('toggleIcon');

  if (sidebar && floatingToggle) {
    isSidebarVisible = !isSidebarVisible;

    if (isSidebarVisible) {
      sidebar.classList.remove('collapsed');
      floatingToggle.classList.remove('collapsed');
      if (toggleIcon) toggleIcon.innerHTML = '&lt;/&gt;';
      applySidebarWidth();
    } else {
      sidebar.classList.add('collapsed');
      floatingToggle.classList.add('collapsed');
      if (toggleIcon) toggleIcon.innerHTML = '&lt;/&gt;';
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
    const oldWidth = sidebarWidth;
    sidebarWidth = Math.max(sidebarMinWidth, Math.min(sidebarMaxWidth, newWidth));

    // 应用新宽度
    applySidebarWidth();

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
    data: { width: sidebarWidth }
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
  sidebarWidth = Math.max(sidebarMinWidth, Math.min(sidebarMaxWidth, width));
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

  // 更新浮动按钮tooltip
  const floatingToggle = document.getElementById('floatingToggle');
  if (floatingToggle) {
    floatingToggle.title = getUIMessage('TOGGLE_CODE_PANEL');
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
  initUIInternationalization
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { initWorkspace(); });
} else {
  initWorkspace();
}