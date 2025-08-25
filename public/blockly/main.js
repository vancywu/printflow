let workspace;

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

  workspace = Blockly.inject(document.getElementById('blocklyDiv'), {
    toolbox: toolboxDom,
    media: 'media/',
    grid: { spacing: 20, length: 3, colour: '#ccc', snap: true },
    zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 3, minScale: 0.3, scaleSpeed: 1.2 },
    trashcan: true
  });

  // 变更通知父页面
  workspace.addChangeListener((event) => {
    if (event.type !== Blockly.Events.FINISHED_LOADING) {
      window.parent.postMessage({ type: 'blockly-change' }, '*');
    }
  });

  // 注入完成后，立即进行一次尺寸与布局刷新，避免初始错位
  try { Blockly.svgResize(workspace); } catch { }

  // 首次准备好
  window.parent.postMessage({ type: 'blockly-ready' }, '*');
}

// 接收父页面的指令
window.addEventListener('message', (event) => {
  const { type, data } = event.data || {};

  // 加载blocks数据
  if (type === 'load-blocks' && workspace && data?.blocks) {
    try {
      // 清除当前工作区
      workspace.clear();

      // 加载新的blocks数据
      Blockly.serialization.workspaces.load(data.blocks, workspace);

      // 清理和更新工作区布局
      workspace.cleanUp();

      // 在加载新内容后立刻刷新一次布局，保证文本与网格正确对齐
      try { Blockly.svgResize(workspace); } catch { }
    } catch (e) {
      console.error('加载 blocks 失败:', e);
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
        workspace.clear();
        Blockly.serialization.workspaces.load(data.blyData.workspace, workspace);
        workspace.cleanUp();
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
      window.parent.postMessage({
        type: 'bly-project-loaded',
        data: projectData || { success: false, error: '未找到保存的项目' }
      }, '*');
    } catch (error) {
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
      } else {
        theme = Blockly.Themes.Classic;
      }

      workspace.setTheme(theme);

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
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { initWorkspace(); });
} else {
  initWorkspace();
}