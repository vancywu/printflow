// 常量定义
const CONSTANTS = {
  MIN_CODE_AREA_WIDTH: 15,
  MAX_CODE_AREA_WIDTH: 70,
  COLLAPSED_HEIGHT_TOLERANCE: 10,
  MIN_RESULT_PANEL_HEIGHT: 100,
  MAX_RESULT_PANEL_HEIGHT_RATIO: 0.6,
  LAYOUT_RECALC_DELAY: 200,
  BLOCKLY_RESIZE_DELAY: 50
};

// 全局变量
let workspace = null;
let autoSave = null;

// 工作区保存和加载功能
function saveWorkspace(workspace, key) {
  try {
    const state = Blockly.serialization.workspaces.save(workspace);
    const stateText = JSON.stringify(state);
    localStorage.setItem(key, stateText);
    return stateText;
  } catch (e) {
    console.error('保存工作区时出错:', e);
    throw e;
  }
}

function loadWorkspace(workspace, key) {
  const stateText = localStorage.getItem(key);
  if (stateText) {
    try {
      workspace.clear();
      const state = JSON.parse(stateText);
      Blockly.serialization.workspaces.load(state, workspace);
      workspace.cleanUp();
      return true;
    } catch (e) {
      console.error('加载工作区失败:', e);
      return false;
    }
  }
  return false;
}

function exportWorkspaceToFile(workspace, filename = 'blockly-workspace.json') {
  try {
    const state = Blockly.serialization.workspaces.save(workspace);
    const stateText = JSON.stringify(state, null, 2);
    const blob = new Blob([stateText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (e) {
    console.error('导出工作区时出错:', e);
    throw e;
  }
}

// 自动保存功能
function initAutoSave(workspace, key = 'myBlocklyAutoSave', interval = 30000) {
  let autoSaveTimer = null;
  let changesSinceLastSave = false;

  const changeCallback = function (event) {
    if (event.type === Blockly.Events.BLOCK_CHANGE ||
      event.type === Blockly.Events.BLOCK_CREATE ||
      event.type === Blockly.Events.BLOCK_DELETE ||
      event.type === Blockly.Events.BLOCK_MOVE) {
      changesSinceLastSave = true;
    }
  };

  workspace.addChangeListener(changeCallback);

  const doAutoSave = function () {
    if (changesSinceLastSave) {
      try {
        saveWorkspace(workspace, key);
        changesSinceLastSave = false;
        console.log('自动保存成功:', new Date().toLocaleTimeString());
      } catch (e) {
        console.error('自动保存失败:', e);
      }
    }
  };

  const startAutoSave = function () {
    if (autoSaveTimer === null) {
      autoSaveTimer = setInterval(doAutoSave, interval);
    }
  };

  const stopAutoSave = function () {
    if (autoSaveTimer !== null) {
      clearInterval(autoSaveTimer);
      autoSaveTimer = null;
    }
  };

  setTimeout(doAutoSave, 1000);
  startAutoSave();

  try {
    const success = loadWorkspace(workspace, key);
    if (success) {
      console.log('已加载之前的自动保存');
    }
  } catch (e) {
    console.error('加载之前的自动保存失败:', e);
  }

  return {
    start: startAutoSave,
    stop: stopAutoSave,
    save: doAutoSave
  };
}

function importWorkspaceFromFile(workspace, file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const stateText = e.target.result;
        workspace.clear();
        const state = JSON.parse(stateText);
        Blockly.serialization.workspaces.load(state, workspace);
        workspace.cleanUp();
        resolve(true);
      } catch (error) {
        console.error('导入工作区失败:', error);
        reject(error);
      }
    };
    reader.onerror = (error) => {
      console.error('读取文件失败:', error);
      reject(error);
    };
    reader.readAsText(file);
  });
}

// 视图管理相关变量
let currentView = localStorage.getItem('currentView') || 'blockly'; // 'blockly' 或 'code'
let manualCode = localStorage.getItem('blocklyManualCode') || '';
let saveTimeout = null;

// 代码区域拖拽相关变量
let isCodeResizing = false;
let codeStartX = 0;
let codeStartWidth = 0;
let codeAreaWidth = parseInt(localStorage.getItem('codeAreaWidth')) || 35; // 存储为百分比
let codeResizeAnimationId = null;

// 底部结果框相关变量
let isResultPanelCollapsed = localStorage.getItem('resultPanelCollapsed') !== 'false';
let resultPanelHeight = parseInt(localStorage.getItem('resultPanelHeight')) || 200;
let isResultResizing = false;
let resultStartY = 0;
let resultStartHeight = 0;
let resultResizeAnimationId = null;

// 初始化Blockly
function initBlockly() {
  const workspaceInstance = Blockly.inject('blocklyDiv', {
    toolbox: document.getElementById('toolbox'),
    media: '/node_modules/blockly/media/', // 媒体文件路径
    grid: {
      spacing: 20,
      length: 3,
      colour: '#ccc',
      snap: true
    },
    zoom: {
      controls: true,
      wheel: true,
      startScale: 1.0,
      maxScale: 3,
      minScale: 0.3,
      scaleSpeed: 1.2
    },
    trashcan: true
  });

  // 变化监听器，当块改变时生成代码
  workspaceInstance.addChangeListener(updateCode);

  // 初始化自动保存功能，每30秒保存一次
  const autoSave = initAutoSave(workspaceInstance, 'myBlocklyAutoSave', 30000);

  // 加载保存的工作区状态
  loadWorkspace(workspaceInstance, 'myBlocklyAutoSave');

  // 自动展开所有一级类别
  setTimeout(() => {
    try {
      // 获取工具箱的树状结构
      const toolbox = workspaceInstance.getToolbox();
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

  // 初始化代码区域宽度
  const codeDiv = document.getElementById('codeDiv');
  if (codeDiv) {
    // 确保宽度在合理范围内
    const validWidth = Math.max(CONSTANTS.MIN_CODE_AREA_WIDTH, Math.min(CONSTANTS.MAX_CODE_AREA_WIDTH, codeAreaWidth));
    if (validWidth !== codeAreaWidth) {
      codeAreaWidth = validWidth;
      localStorage.setItem('codeAreaWidth', codeAreaWidth.toString());
    }
    codeDiv.style.flexBasis = `${codeAreaWidth}%`;
  }

  // 返回workspace和autoSave对象
  return { workspace: workspaceInstance, autoSave };
}

// 视图管理功能
function switchView(viewName) {
  if (currentView === viewName) return;

  currentView = viewName;
  localStorage.setItem('currentView', viewName);

  // 更新侧边栏标签状态
  document.querySelectorAll('.sidebar-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  const activeTab = document.querySelector(`[data-view="${viewName}"]`);
  if (activeTab) {
    activeTab.classList.add('active');
  }

  // 更新视图容器显示状态
  document.querySelectorAll('.view-container').forEach(container => {
    container.classList.remove('active');
  });
  const viewContainer = document.getElementById(`${viewName}View`);
  if (viewContainer) {
    viewContainer.classList.add('active');
  }

  // 切换到代码编辑视图时不自动同步代码，保持用户编辑的内容

  // 调整Blockly工作区大小（如果切换到Blockly视图）
  if (viewName === 'blockly' && workspace) {
    setTimeout(() => {
      Blockly.svgResize(workspace);
    }, 100);
  }
}

// 同步生成的代码到编辑器（仅用于重置按钮）
function syncCodeToEditor() {
  const codeOutput = document.getElementById('codeOutput');
  const manualCodeOutput = document.getElementById('manualCodeOutput');

  if (codeOutput && manualCodeOutput) {
    manualCodeOutput.value = codeOutput.textContent;
    manualCode = manualCodeOutput.value;
    localStorage.setItem('blocklyManualCode', manualCode);
  }
}

// 底部结果框管理功能
function toggleResultPanel() {
  const resultPanel = document.getElementById('resultPanel');
  const toggleBtn = document.getElementById('toggleResults');

  isResultPanelCollapsed = !isResultPanelCollapsed;
  localStorage.setItem('resultPanelCollapsed', isResultPanelCollapsed);

  if (isResultPanelCollapsed) {
    resultPanel.classList.add('collapsed');
    // 收起时移除内联高度样式，让CSS类控制
    resultPanel.style.height = '';
    const icon = toggleBtn.querySelector('i');
    const tooltipText = toggleBtn.querySelector('.tooltip-text');
    if (icon) {
      icon.className = 'fas fa-chevron-up';
    }
    if (tooltipText) {
      tooltipText.textContent = '展开';
    }
    const contentArea = document.querySelector('.content-area');
    if (contentArea) {
      contentArea.style.height = 'calc(100% - var(--result-panel-collapsed-height))';
    }
  } else {
    resultPanel.classList.remove('collapsed');
    // 展开时设置具体高度
    resultPanel.style.height = `${resultPanelHeight}px`;
    const icon = toggleBtn.querySelector('i');
    const tooltipText = toggleBtn.querySelector('.tooltip-text');
    if (icon) {
      icon.className = 'fas fa-chevron-down';
    }
    if (tooltipText) {
      tooltipText.textContent = '收起';
    }
    const contentArea = document.querySelector('.content-area');
    if (contentArea) {
      contentArea.style.height = `calc(100% - ${resultPanelHeight}px)`;
    }
  }

  // 调整Blockly工作区大小
  if (workspace) {
    setTimeout(() => {
      Blockly.svgResize(workspace);
    }, 300);
  }
}

// 清空运行结果
function clearResults() {
  const resultOutput = document.getElementById('resultOutput');
  if (resultOutput) {
    resultOutput.innerHTML = '<div class="result-placeholder">运行代码后，结果将在这里显示...</div>';
  }
}

// 显示运行结果
function showResult(content, type = 'info') {
  const resultOutput = document.getElementById('resultOutput');

  if (resultOutput) {
    // 创建完整的时间戳（年月日 时分秒）
    const now = new Date();
    const timestamp = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

    // 如果是第一次显示结果，清空占位符
    if (resultOutput.querySelector('.result-placeholder')) {
      resultOutput.innerHTML = '';
    }

    // 清理HTML标签，转换为纯文本
    const cleanContent = content
      .replace(/<br\s*\/?>/gi, '\n')  // 将<br>标签转换为换行符
      .replace(/&nbsp;/g, ' ')        // 将&nbsp;转换为空格
      .replace(/&lt;/g, '<')          // 解码HTML实体
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");

    // 创建日志格式的文本
    const logPrefix = type === 'error' ? '[错误]' : '[输出]';
    const logText = `[${timestamp}] ${logPrefix}：\n${cleanContent}\n\n`;

    // 创建或获取日志文本区域
    let logTextArea = resultOutput.querySelector('.result-log');
    if (!logTextArea) {
      logTextArea = document.createElement('textarea');
      logTextArea.className = 'result-log';
      logTextArea.readOnly = true;
      resultOutput.innerHTML = '';
      resultOutput.appendChild(logTextArea);
    }

    // 添加新的日志内容
    logTextArea.value += logText;

    // 滚动到底部
    logTextArea.scrollTop = logTextArea.scrollHeight;

    // 自动展开结果框
    if (isResultPanelCollapsed) {
      toggleResultPanel();
    }
  }
}

// 手动代码编辑功能
function debounceSaveManualCode() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    const manualCodeOutput = document.getElementById('manualCodeOutput');
    if (manualCodeOutput) {
      manualCode = manualCodeOutput.value;
      localStorage.setItem('blocklyManualCode', manualCode);
    }
  }, 500);
}

// 重置手动代码为生成的代码
function resetManualCode() {
  if (confirm('确定要重置为生成的代码吗？这将覆盖当前编辑的内容。')) {
    syncCodeToEditor();
    if (window.monacoEditor) {
      window.monacoEditor.setValue(document.getElementById('codeOutput').textContent);
    }
  }
}


// 代码区域拖拽处理函数
function handleCodeResize(e) {
  if (!isCodeResizing) return;

  // 取消之前的动画帧
  if (codeResizeAnimationId) {
    cancelAnimationFrame(codeResizeAnimationId);
  }

  // 使用 requestAnimationFrame 优化性能
  codeResizeAnimationId = requestAnimationFrame(() => {
    if (!isCodeResizing) return;

    const container = document.querySelector('.blockly-container');
    if (!container) return;

    const containerWidth = container.clientWidth;
    const deltaX = e.clientX - codeStartX;

    // 计算新的宽度百分比
    const deltaPercent = (deltaX / containerWidth) * 100;
    const newWidth = Math.max(CONSTANTS.MIN_CODE_AREA_WIDTH, Math.min(CONSTANTS.MAX_CODE_AREA_WIDTH, codeStartWidth - deltaPercent));

    codeAreaWidth = newWidth;
    const codeDiv = document.getElementById('codeDiv');

    if (codeDiv) {
      // 使用 flex-basis 来调整宽度
      codeDiv.style.flexBasis = `${newWidth}%`;
    }

    codeResizeAnimationId = null;
  });
}

function stopCodeResize() {
  isCodeResizing = false;
  document.body.classList.remove('code-resizing');
  document.removeEventListener('mousemove', handleCodeResize);
  document.removeEventListener('mouseup', stopCodeResize);

  // 取消任何待处理的动画帧
  if (codeResizeAnimationId) {
    cancelAnimationFrame(codeResizeAnimationId);
    codeResizeAnimationId = null;
  }

  // 保存宽度设置
  localStorage.setItem('codeAreaWidth', codeAreaWidth.toString());

  // 调整Blockly工作区大小
  if (workspace) {
    setTimeout(() => {
      Blockly.svgResize(workspace);
    }, 100);
  }
}

// 底部结果框拖拽调整功能
function handleResultResize(e) {
  if (!isResultResizing) return;

  // 取消之前的动画帧
  if (resultResizeAnimationId) {
    cancelAnimationFrame(resultResizeAnimationId);
  }

  // 使用 requestAnimationFrame 优化性能
  resultResizeAnimationId = requestAnimationFrame(() => {
    if (!isResultResizing) return;

    const deltaY = resultStartY - e.clientY;
    const newHeight = Math.max(
      CONSTANTS.MIN_RESULT_PANEL_HEIGHT,
      Math.min(window.innerHeight * CONSTANTS.MAX_RESULT_PANEL_HEIGHT_RATIO, resultStartHeight + deltaY)
    );

    resultPanelHeight = newHeight;

    const resultPanel = document.getElementById('resultPanel');
    const contentArea = document.querySelector('.content-area');
    const toggleBtn = document.getElementById('toggleResults');

    if (resultPanel && contentArea) {
      resultPanel.style.height = `${newHeight}px`;
      contentArea.style.height = `calc(100% - ${newHeight}px)`;

      // 检查是否需要更新展开/收起状态
      const collapsedHeight = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--result-panel-collapsed-height')) || 32;
      const shouldBeCollapsed = newHeight <= collapsedHeight + CONSTANTS.COLLAPSED_HEIGHT_TOLERANCE;

      // 预先获取按钮元素，避免重复查询
      let icon = null;
      let tooltipText = null;
      if (toggleBtn) {
        icon = toggleBtn.querySelector('i');
        tooltipText = toggleBtn.querySelector('.tooltip-text');
      }

      if (shouldBeCollapsed && !isResultPanelCollapsed) {
        // 切换到收起状态
        isResultPanelCollapsed = true;
        resultPanel.classList.add('collapsed');
        if (icon) icon.className = 'fas fa-chevron-up';
        if (tooltipText) tooltipText.textContent = '展开';
      } else if (!shouldBeCollapsed && isResultPanelCollapsed) {
        // 切换到展开状态
        isResultPanelCollapsed = false;
        resultPanel.classList.remove('collapsed');
        if (icon) icon.className = 'fas fa-chevron-down';
        if (tooltipText) tooltipText.textContent = '收起';

        // 强制重新计算布局
        setTimeout(() => {
          const resultContent = resultPanel.querySelector('.result-content');
          if (resultContent) {
            resultContent.style.display = 'none';
            resultContent.offsetHeight; // 触发重排
            resultContent.style.display = 'flex';
          }
        }, 0);
      }
    }

    resultResizeAnimationId = null;
  });
}

function stopResultResize() {
  isResultResizing = false;
  document.body.style.cursor = '';
  document.body.classList.remove('result-resizing');
  document.removeEventListener('mousemove', handleResultResize);
  document.removeEventListener('mouseup', stopResultResize);

  // 取消任何待处理的动画帧
  if (resultResizeAnimationId) {
    cancelAnimationFrame(resultResizeAnimationId);
    resultResizeAnimationId = null;
  }

  // 保存高度设置和状态
  localStorage.setItem('resultPanelHeight', resultPanelHeight.toString());
  localStorage.setItem('resultPanelCollapsed', isResultPanelCollapsed.toString());

  // 调整Blockly工作区大小
  if (workspace) {
    setTimeout(() => {
      Blockly.svgResize(workspace);
    }, 100);
  }
}

// 更新代码显示
function updateCode() {
  // 生成Python代码
  let code = Blockly.Python.workspaceToCode(workspace);

  // 如果没有代码生成，显示Python的注释格式
  if (!code) code = '# 您的Python代码将在这里显示...';

  document.getElementById('codeOutput').textContent = code;
}

// 智能运行代码（根据当前视图选择代码源）
function runCode() {
  try {
    let code = '';
    if (window.monacoEditor) {
      code = window.monacoEditor.getValue();
    } else {
      code = document.getElementById('codeOutput').textContent;
    }

    if (currentView === 'code') {
      // 在代码编辑视图中，运行手动编辑的代码
      const manualCodeOutput = document.getElementById('manualCodeOutput');
      if (manualCodeOutput) {
        code = manualCodeOutput.value.trim();
        if (!code) {
          showResult('没有可运行的代码', 'error');
          return;
        }
      }
    } else {
      // 在Blockly视图中，运行生成的代码
      code = Blockly.Python.workspaceToCode(workspace);
      if (!code.trim()) {
        showResult('请先创建一些积木块', 'error');
        return;
      }
    }

    // Python代码需要发送到服务器执行
    sendPythonCodeToServer(code);
  } catch (e) {
    console.error('运行代码时出错:', e);
    showNotification('错误', '运行代码时出错: ' + e, 'error');
    showResult('运行代码时出错: ' + e.message, 'error');
  }
}

// 发送Python代码到服务器执行
function sendPythonCodeToServer(code) {
  // 只显示通知，不在结果框显示"正在执行代码..."
  showNotification('处理中', 'Python代码正在服务器上运行...', 'info');

  fetch('/run-python', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify({ code }),
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`服务器响应错误: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (data.error) {
        // 直接使用原始错误信息，不进行HTML格式化
        const errorMessage = escapeHtml(data.error);
        showNotification('错误', `执行Python代码出错: ${errorMessage}`, 'error');
        showResult(errorMessage, 'error');
      } else {
        // 如果有输出，在控制台和结果框显示
        if (data.output) {
          console.log('Python输出:', data.output);
          // 直接使用原始输出，不进行HTML格式化
          const cleanOutput = escapeHtml(data.output);
          showNotification('成功', `Python代码执行成功`, 'success');
          showResult(cleanOutput, 'success');
        } else {
          showNotification('成功', 'Python代码执行完成！', 'success');
          showResult('代码执行完成，无输出结果', 'success');
        }
      }
    })
    .catch(error => {
      console.error('发送Python代码时出错:', error);
      const errorMsg = `无法执行Python代码: ${error.message}`;
      showNotification('错误', errorMsg, 'error');
      showResult(errorMsg, 'error');
    });
}

// HTML转义函数，防止XSS攻击
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// 保存工作区到本地存储
function saveWorkspaceToLocal() {
  try {
    saveWorkspace(workspace, 'myBlocklyWorkspace');
    showNotification('成功', '工作区已保存！', 'success');

    // 关闭下拉菜单
    closeDropdownMenu();
  } catch (e) {
    console.error('保存工作区时出错:', e);
    showNotification('错误', '保存工作区时出错: ' + e, 'error');
  }
}

// 从本地存储加载工作区
function loadWorkspaceFromLocal() {
  try {
    const success = loadWorkspace(workspace, 'myBlocklyWorkspace');
    if (success) {
      updateCode();
      showNotification('成功', '工作区已加载！', 'success');
    } else {
      showNotification('提示', '没有找到保存的工作区！', 'warning');
    }

    // 关闭下拉菜单
    closeDropdownMenu();
  } catch (e) {
    console.error('加载工作区时出错:', e);
    showNotification('错误', '加载工作区时出错: ' + e, 'error');
  }
}

// 导出工作区为JSON文件
function exportWorkspaceToJSON() {
  try {
    const projectName = prompt('请输入项目名称:', 'my-blockly-project');
    if (projectName) {
      exportWorkspaceToFile(workspace, projectName + '.json');
      showNotification('成功', '工作区已导出！', 'success');
    }

    // 关闭下拉菜单
    closeDropdownMenu();
  } catch (e) {
    console.error('导出工作区时出错:', e);
    showNotification('错误', '导出工作区时出错: ' + e, 'error');
  }
}

// 从JSON文件导入工作区
function handleFileImport(event) {
  const file = event.target.files[0];
  if (file) {
    importWorkspaceFromFile(workspace, file)
      .then(() => {
        updateCode();
        showNotification('成功', '工作区已导入！', 'success');
      })
      .catch(error => {
        showNotification('错误', '导入工作区失败: ' + error, 'error');
      });
  }
  // 重置输入以允许选择同一个文件
  event.target.value = '';
}

// 切换自动保存
function toggleAutoSave() {
  autoSaveEnabled = !autoSaveEnabled;
  const button = document.getElementById('autoSaveToggle');

  if (autoSaveEnabled) {
    button.innerHTML = '<i class="fas fa-sync-alt"></i>自动保存: 开';
    button.classList.remove('inactive');
    button.classList.add('active');
    autoSave.start();
    showNotification('提示', '自动保存已开启', 'info');
  } else {
    button.innerHTML = '<i class="fas fa-sync-alt"></i>自动保存: 关';
    button.classList.remove('active');
    button.classList.add('inactive');
    autoSave.stop();
    showNotification('提示', '自动保存已关闭', 'info');
  }

  // 手动关闭下拉菜单
  document.getElementById('moreDropdown').classList.remove('show');
  document.removeEventListener('click', closeMoreMenuOnOutsideClick);
}

// 切换代码视图
function toggleCodeView() {
  const codeDiv = document.getElementById('codeDiv');
  const button = document.getElementById('toggleCodeView');
  const icon = button.querySelector('i');
  const tooltipText = button.querySelector('.tooltip-text');

  // 判断当前是否已折叠
  const isCollapsed = codeDiv.classList.contains('collapsed');

  // 防止在过渡期间重复点击
  if (codeDiv.dataset.transitioning === 'true') {
    return;
  }

  // 标记正在过渡
  codeDiv.dataset.transitioning = 'true';

  // 批量更新DOM，减少重排和重绘
  requestAnimationFrame(() => {
    if (isCollapsed) {
      // 如果是折叠状态，则展开
      codeDiv.classList.remove('collapsed');
      codeDiv.classList.add('expanded');
      icon.classList.remove('fa-expand-arrows-alt');
      icon.classList.add('fa-compress-arrows-alt');
      tooltipText.textContent = '收起代码面板';
    } else {
      // 如果是展开状态，则折叠
      codeDiv.classList.remove('expanded');
      codeDiv.classList.add('collapsed');
      icon.classList.remove('fa-compress-arrows-alt');
      icon.classList.add('fa-expand-arrows-alt');
      tooltipText.textContent = '展开代码面板';
    }

    // 在过渡开始前预先调整一次Blockly工作区大小，提前准备布局
    Blockly.svgResize(workspace);

    // 使用 transitionend 事件来确保在过渡完成后再更新 Blockly
    const onTransitionEnd = (e) => {
      // 只有当transform属性完成过渡时才触发，避免多次调整
      if (e.propertyName === 'transform') {
        // 完成过渡后移除标记
        codeDiv.dataset.transitioning = 'false';

        // 过渡完成后调整一次工作区大小
        Blockly.svgResize(workspace);

        // 移除事件监听器
        codeDiv.removeEventListener('transitionend', onTransitionEnd);
      }
    };

    // 监听过渡结束事件
    codeDiv.addEventListener('transitionend', onTransitionEnd);

    // 作为备份，如果由于某种原因 transitionend 事件没有触发
    // 确保 300ms 后无论如何都会执行更新
    setTimeout(() => {
      if (codeDiv.dataset.transitioning === 'true') {
        codeDiv.dataset.transitioning = 'false';
        Blockly.svgResize(workspace);
      }
    }, 300);
  });
}

// 通知系统
function showNotification(title, message, type) {
  // 获取或创建通知容器
  const notificationsContainer = document.getElementById('notifications-container');

  const notification = document.createElement('div');
  notification.className = 'notification ' + type;

  let icon = '';
  switch (type) {
    case 'success': icon = '<i class="fas fa-check-circle"></i>'; break;
    case 'error': icon = '<i class="fas fa-exclamation-circle"></i>'; break;
    case 'warning': icon = '<i class="fas fa-exclamation-triangle"></i>'; break;
    default: icon = '<i class="fas fa-info-circle"></i>'; break;
  }

  notification.innerHTML = `
    <div class="notification-header">
      ${icon}
      <strong>${escapeHtml(title)}</strong>
      <button class="notification-close" aria-label="关闭通知">&times;</button>
    </div>
    <div class="notification-body">${message}</div>
  `;

  notificationsContainer.appendChild(notification);

  // 淡入效果
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);

  // 关闭按钮
  notification.querySelector('.notification-close').addEventListener('click', function () {
    closeNotification(notification);
  });

  // 自动关闭
  setTimeout(() => {
    closeNotification(notification);
  }, 3000);
}

function closeNotification(notification) {
  notification.classList.remove('show');
  notification.classList.add('hiding');

  // 立即设置为不可点击，不等待动画结束
  notification.style.pointerEvents = 'none';

  notification.addEventListener('transitionend', function () {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  });
}

// 尝试恢复自动保存的工作区
function tryRestoreAutoSave() {
  try {
    const hasAutoSave = loadWorkspace(workspace, 'myBlocklyAutoSave');
    if (hasAutoSave) {
      updateCode();
      showNotification('自动恢复', '已从上次会话恢复工作区', 'info');
    }
  } catch (e) {
    console.error('恢复自动保存工作区时出错:', e);
  }
}

// 更新页脚年份
function updateFooterYear() {
  const copyrightElement = document.querySelector('.copyright');
  if (copyrightElement) {
    const currentYear = new Date().getFullYear();
    copyrightElement.textContent = `© ${currentYear} myBlockly - 可视化编程平台`;
  }
}

// 切换更多菜单显示/隐藏
function toggleMoreMenu() {
  const dropdown = document.getElementById('moreDropdown');
  dropdown.classList.toggle('show');

  // 点击页面其他地方关闭下拉菜单
  if (dropdown.classList.contains('show')) {
    // 只监听一次点击
    document.addEventListener('click', closeMoreMenuOnOutsideClick);

    // 为下拉菜单内的点击添加事件处理，防止冒泡到document
    dropdown.addEventListener('click', function (event) {
      // 只有当点击的不是功能按钮时才阻止冒泡
      const isActionButton = event.target.closest('.dropdown-item') !== null;
      if (!isActionButton) {
        event.stopPropagation();
      }
    });
  }
}

// 点击页面其他地方时关闭下拉菜单
function closeMoreMenuOnOutsideClick(event) {
  const dropdown = document.getElementById('moreDropdown');
  const moreButton = document.getElementById('moreButton');

  // 如果点击的不是下拉菜单内部元素且不是更多按钮本身
  if (!dropdown.contains(event.target) && event.target !== moreButton && !moreButton.contains(event.target)) {
    closeDropdownMenu();
  }
}

// 显示确认重置对话框
function showConfirmDialog() {
  const confirmDialog = document.getElementById('confirmDialog');
  confirmDialog.classList.add('show');

  // 关闭下拉菜单
  closeDropdownMenu();
}

// 隐藏确认重置对话框
function hideConfirmDialog() {
  const confirmDialog = document.getElementById('confirmDialog');
  confirmDialog.classList.remove('show');
}

// 恢复初始设置
function resetAllSettings() {
  try {
    // 清除所有本地存储
    const keysToRemove = [
      'myBlocklyWorkspace',
      'myBlocklyAutoSave',
      'pythonConfig',
      'myBlocklyLanguage',
      'codeDivWidth'
    ];

    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
    });

    // 清空工作区
    workspace.clear();

    // 重新初始化代码显示
    document.getElementById('codeOutput').textContent = '# 您的Python代码将在这里显示...';

    // 显示成功通知
    showNotification('成功', '所有设置已恢复为初始状态，页面将在2秒后刷新...', 'success');

    // 隐藏对话框
    hideConfirmDialog();

    // 延迟2秒后刷新页面，确保用户能看到通知
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  } catch (error) {
    console.error('恢复初始设置时出错:', error);
    showNotification('错误', '恢复初始设置失败: ' + error.message, 'error');
    hideConfirmDialog();
  }
}

// 初始化事件监听器
function initEventListeners() {
  // 侧边栏标签切换
  const sidebarTabs = document.querySelectorAll('.sidebar-tab');

  sidebarTabs.forEach(tab => {
    tab.addEventListener('click', function () {
      const viewName = this.getAttribute('data-view');
      switchView(viewName);
    });
  });

  // 底部结果框控制
  const toggleResultsBtn = document.getElementById('toggleResults');
  if (toggleResultsBtn) {
    toggleResultsBtn.addEventListener('click', toggleResultPanel);
  }

  const clearResultsBtn = document.getElementById('clearResults');
  if (clearResultsBtn) {
    clearResultsBtn.addEventListener('click', clearResults);
  }

  // 底部结果框拖拽调整
  const resultResizeHandle = document.querySelector('.result-resize-handle');
  if (resultResizeHandle) {
    resultResizeHandle.addEventListener('mousedown', (e) => {
      isResultResizing = true;
      resultStartY = e.clientY;
      resultStartHeight = resultPanelHeight;
      document.body.style.cursor = 'ns-resize';
      document.body.classList.add('result-resizing');
      document.addEventListener('mousemove', handleResultResize);
      document.addEventListener('mouseup', stopResultResize);
      e.preventDefault();
    });
  }

  // 代码区域拖拽调整
  const codeResizeHandle = document.querySelector('.code-resize-handle');
  if (codeResizeHandle) {
    codeResizeHandle.addEventListener('mousedown', (e) => {
      isCodeResizing = true;
      codeStartX = e.clientX;
      codeStartWidth = codeAreaWidth;
      document.body.classList.add('code-resizing');
      document.addEventListener('mousemove', handleCodeResize);
      document.addEventListener('mouseup', stopCodeResize);
      e.preventDefault();
    });
  }

  // 手动代码编辑功能
  const manualCodeOutput = document.getElementById('manualCodeOutput');
  if (manualCodeOutput) {
    manualCodeOutput.addEventListener('input', debounceSaveManualCode);
    // 初始化手动编辑器内容
    manualCodeOutput.value = manualCode;
  }

  const resetManualBtn = document.getElementById('resetManualCode');
  if (resetManualBtn) {
    resetManualBtn.addEventListener('click', resetManualCode);
  }

  // 更多按钮点击事件
  document.getElementById('moreButton').addEventListener('click', function (event) {
    event.stopPropagation();
    toggleMoreMenu();
  });

  // 运行代码
  document.getElementById('runButton').addEventListener('click', runCode);

  // 保存工作区
  document.getElementById('saveButton').addEventListener('click', saveWorkspaceToLocal);

  // 加载工作区
  document.getElementById('loadButton').addEventListener('click', loadWorkspaceFromLocal);

  // 导出工作区
  document.getElementById('exportButton').addEventListener('click', exportWorkspaceToJSON);

  // 导入工作区
  document.getElementById('importButton').addEventListener('click', function () {
    closeDropdownMenu();
    setTimeout(() => {
      document.getElementById('importInput').click();
    }, 100);
  });

  // 恢复初始设置按钮
  document.getElementById('resetButton').addEventListener('click', showConfirmDialog);

  // 确认对话框的按钮
  document.getElementById('confirmCancel').addEventListener('click', hideConfirmDialog);
  document.getElementById('confirmReset').addEventListener('click', resetAllSettings);

  // 点击确认对话框外部关闭
  document.getElementById('confirmDialog').addEventListener('click', function (event) {
    if (event.target === this) {
      hideConfirmDialog();
    }
  });

  // 文件选择后导入
  document.getElementById('importInput').addEventListener('change', handleFileImport);

  // 自动保存开关
  document.getElementById('autoSaveToggle').addEventListener('click', toggleAutoSave);

  // Python配置按钮
  document.getElementById('pythonConfigButton').addEventListener('click', openPythonConfigDialog);

  // Python配置对话框关闭按钮
  const closeButtons = document.querySelectorAll('#pythonConfigDialog .close');
  closeButtons.forEach(button => {
    button.addEventListener('click', closePythonConfigDialog);
  });

  // 点击对话框外部关闭
  const modal = document.getElementById('pythonConfigDialog');
  window.addEventListener('click', function (event) {
    if (event.target === modal) {
      closePythonConfigDialog();
    }
  });

  // Conda选项切换
  document.getElementById('enableConda').addEventListener('change', function () {
    const condaOptions = document.getElementById('condaOptions');
    condaOptions.style.display = this.checked ? 'block' : 'none';
  });

  // 保存Python配置
  document.getElementById('pythonConfigForm').addEventListener('submit', function (event) {
    event.preventDefault();
    savePythonConfig();
  });

  // 测试Python配置
  document.getElementById('testPythonConfig').addEventListener('click', testPythonConfig);
}

// 初始化代码区域
function initCodeArea() {
  require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.40.0/min/vs' } });
  require(['vs/editor/editor.main'], function () {
    const editor = monaco.editor.create(document.getElementById('monacoEditor'), {
      value: '',
      language: 'python',
      theme: 'vs',
      automaticLayout: true,
      minimap: { enabled: false }
    });

    // 保存编辑器实例到全局变量
    window.monacoEditor = editor;

    // 从 localStorage 恢复代码
    const savedCode = localStorage.getItem('monacoEditorCode');
    if (savedCode) {
      editor.setValue(savedCode);
    }

    // 监听内容变化并保存到 localStorage
    editor.onDidChangeModelContent(() => {
      localStorage.setItem('monacoEditorCode', editor.getValue());
    });
  });

  const codeDiv = document.getElementById('codeDiv');

  if (codeDiv) {
    // 确保宽度在合理范围内
    const validWidth = Math.max(CONSTANTS.MIN_CODE_AREA_WIDTH, Math.min(CONSTANTS.MAX_CODE_AREA_WIDTH, codeAreaWidth));
    if (validWidth !== codeAreaWidth) {
      codeAreaWidth = validWidth;
      localStorage.setItem('codeAreaWidth', codeAreaWidth.toString());
    }

    // 应用保存的宽度设置
    codeDiv.style.flexBasis = `${codeAreaWidth}%`;
    // 确保代码区域初始状态为显示
    codeDiv.classList.remove('collapsed');
    codeDiv.classList.add('expanded');

    // 强制重新计算布局
    setTimeout(() => {
      if (workspace) {
        Blockly.svgResize(workspace);
      }
    }, 100);
  }

  // 优化监听窗口大小变化，使用节流函数减少Blockly重绘频率
  window.addEventListener('resize', throttle(() => {
    if (workspace) {
      Blockly.svgResize(workspace);
    }
  }, 100));
}

// 防抖函数，避免频繁触发事件
function debounce(func, wait) {
  let timeout;
  return function () {
    const context = this;
    const args = arguments;
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      func.apply(context, args);
    }, wait);
  };
}

// 节流函数，限制函数执行频率
function throttle(func, limit) {
  let lastCall = 0;
  return function () {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      func.apply(this, arguments);
    }
  };
}

// 页面加载时初始化应用
let autoSaveEnabled = true;

// 初始化Python代码生成器
function initPythonGenerator() {
  // 添加Python代码的前缀（导入语句等）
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

// 打开Python配置对话框
function openPythonConfigDialog() {
  // 从本地存储加载已保存的配置
  loadPythonConfigFromLocal();
  document.getElementById('pythonConfigDialog').style.display = 'block';

  // 关闭下拉菜单
  closeDropdownMenu();
}

// 关闭Python配置对话框
function closePythonConfigDialog() {
  document.getElementById('pythonConfigDialog').style.display = 'none';
}

// 保存Python配置到本地存储
function savePythonConfigToLocal(config) {
  try {
    localStorage.setItem('pythonConfig', JSON.stringify(config));
    console.log('Python配置已保存到本地存储');
    return true;
  } catch (e) {
    console.error('保存Python配置到本地存储失败:', e);
    return false;
  }
}

// 从本地存储加载Python配置
function loadPythonConfigFromLocal() {
  try {
    const configJson = localStorage.getItem('pythonConfig');
    if (configJson) {
      const config = JSON.parse(configJson);
      console.log('已从本地存储加载Python配置:', config);

      // 填充表单
      document.getElementById('pythonPath').value = config.pythonPath || '';

      if (config.conda && config.conda.enabled) {
        document.getElementById('enableConda').checked = true;
        document.getElementById('condaPath').value = config.conda.condaPath || '';
        document.getElementById('condaEnv').value = config.conda.envName || 'base';
        document.getElementById('condaOptions').style.display = 'block';
      } else {
        document.getElementById('enableConda').checked = false;
        document.getElementById('condaOptions').style.display = 'none';
      }

      return config;
    }
  } catch (e) {
    console.error('从本地存储加载Python配置失败:', e);
  }
  return null;
}

// 应用本地存储的配置到服务器
function applyPythonConfigFromLocal() {
  const config = loadPythonConfigFromLocal();
  if (!config) return;

  // 将配置发送到服务器
  fetch('/config-python', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config),
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`服务器响应错误: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (data.success) {
        console.log('已应用本地Python配置到服务器:', data.message);
      } else {
        console.warn('应用本地Python配置警告:', data.message);
      }
    })
    .catch(error => {
      console.error('应用本地Python配置失败:', error);
    });
}

// 保存Python配置
function savePythonConfig() {
  const pythonPath = document.getElementById('pythonPath').value.trim();
  const enableConda = document.getElementById('enableConda').checked;
  const condaPath = document.getElementById('condaPath').value.trim();
  const condaEnv = document.getElementById('condaEnv').value.trim() || 'base';

  const config = {
    pythonPath: pythonPath,
    conda: {
      enabled: enableConda,
      condaPath: condaPath,
      envName: condaEnv
    }
  };

  // 保存到本地存储
  savePythonConfigToLocal(config);

  fetch('/config-python', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config),
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`服务器响应错误: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (data.success) {
        showNotification('成功', data.message, 'success');
        closePythonConfigDialog();
      } else {
        showNotification('警告', data.message || '配置未更改', 'warning');
      }
    })
    .catch(error => {
      console.error('保存Python配置时出错:', error);
      showNotification('错误', `无法保存Python配置: ${error.message}`, 'error');
    });
}

// 测试Python配置
function testPythonConfig() {
  // 获取配置
  const pythonPath = document.getElementById('pythonPath').value.trim();
  const enableConda = document.getElementById('enableConda').checked;
  const condaPath = document.getElementById('condaPath').value.trim();
  const condaEnv = document.getElementById('condaEnv').value.trim() || 'base';

  const config = {
    pythonPath: pythonPath,
    conda: {
      enabled: enableConda,
      condaPath: condaPath,
      envName: condaEnv
    }
  };

  // 保存到本地存储
  savePythonConfigToLocal(config);

  // 保存配置
  fetch('/config-python', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(config),
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`服务器响应错误: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      if (!data.success) {
        showNotification('警告', data.message || '配置未更改', 'warning');
        return;
      }

      // 配置成功后，执行测试代码
      const testCode = 'print("Python配置测试成功！\\n版本信息:")\nimport sys\nprint(f"Python {sys.version}")\n# 测试中文输出\nprint("中文测试: 你好，世界！")';

      showNotification('处理中', 'Python配置测试中...', 'info');

      return fetch('/run-python', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify({ code: testCode }),
      })
        .then(response => {
          if (!response.ok) {
            throw new Error(`服务器响应错误: ${response.status}`);
          }
          return response.json();
        });
    })
    .then(result => {
      if (!result) return;

      if (result.error) {
        // 对错误信息进行HTML编码，避免XSS并保留格式
        const errorMessage = escapeHtml(result.error)
          .replace(/\n/g, '<br>')
          .replace(/\s{2}/g, '&nbsp;&nbsp;');

        showNotification('错误', `Python配置测试失败:<br>${errorMessage}`, 'error');
      } else {
        // 对输出进行HTML编码，避免XSS并保留格式
        const formattedOutput = escapeHtml(result.output)
          .replace(/\n/g, '<br>')
          .replace(/\s{2}/g, '&nbsp;&nbsp;');

        showNotification('成功', `Python配置测试成功！<br>${formattedOutput}`, 'success');
      }
    })
    .catch(error => {
      console.error('测试Python配置时出错:', error);
      showNotification('错误', `无法测试Python配置: ${error.message}`, 'error');
    });
}

// 初始化视图状态
function initViewState() {
  // 初始化当前视图
  switchView(currentView);

  // 初始化底部结果框状态
  const resultPanel = document.getElementById('resultPanel');
  const contentArea = document.querySelector('.content-area');
  const toggleBtn = document.getElementById('toggleResults');

  if (isResultPanelCollapsed) {
    resultPanel.classList.add('collapsed');
    if (contentArea) {
      contentArea.style.height = 'calc(100% - var(--result-panel-collapsed-height))';
    }
    if (toggleBtn) {
      const icon = toggleBtn.querySelector('i');
      const tooltipText = toggleBtn.querySelector('.tooltip-text');
      if (icon) icon.className = 'fas fa-chevron-up';
      if (tooltipText) tooltipText.textContent = '展开';
    }
  } else {
    resultPanel.classList.remove('collapsed');
    resultPanel.style.height = `${resultPanelHeight}px`;
    if (contentArea) {
      contentArea.style.height = `calc(100% - ${resultPanelHeight}px)`;
    }
    if (toggleBtn) {
      const icon = toggleBtn.querySelector('i');
      const tooltipText = toggleBtn.querySelector('.tooltip-text');
      if (icon) icon.className = 'fas fa-chevron-down';
      if (tooltipText) tooltipText.textContent = '收起';
    }
  }

  // 初始化代码预览区域宽度
  const codeDiv = document.getElementById('codeDiv');
  if (codeDiv) {
    codeDiv.style.flexBasis = `${codeAreaWidth}%`;
  }
}

// 通用函数用于关闭下拉菜单
function closeDropdownMenu() {
  document.getElementById('moreDropdown').classList.remove('show');
  document.removeEventListener('click', closeMoreMenuOnOutsideClick);
}

document.addEventListener('DOMContentLoaded', function () {
  // 初始化Python代码生成器
  initPythonGenerator();

  // 初始化Blockly
  const blocklyInit = initBlockly();
  workspace = blocklyInit.workspace;
  autoSave = blocklyInit.autoSave;

  // 初始化代码区域
  initCodeArea();

  // 初始化视图状态
  initViewState();

  // 更新页脚年份
  updateFooterYear();

  // 初始化事件监听器
  initEventListeners();

  // 尝试恢复自动保存的工作区
  tryRestoreAutoSave();

  // 应用本地保存的Python配置
  applyPythonConfigFromLocal();

  // 初始化页面淡入效果
  document.body.classList.add('fade-in');

  // 延迟强制重新计算布局，防止空白间隙
  setTimeout(() => {
    const codeDiv = document.getElementById('codeDiv');
    if (codeDiv && workspace) {
      // 强制重新应用宽度设置
      const currentWidth = codeAreaWidth;
      codeDiv.style.flexBasis = `${currentWidth}%`;

      // 触发Blockly重新计算大小
      setTimeout(() => {
        Blockly.svgResize(workspace);
      }, CONSTANTS.BLOCKLY_RESIZE_DELAY);
    }
  }, CONSTANTS.LAYOUT_RECALC_DELAY);
});