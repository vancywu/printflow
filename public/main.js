// 手动编辑相关变量
let manualCode = localStorage.getItem('blocklyManualCode') || '';
let isManualEditMode = false;
let saveTimeout = null;
let isPanelMinimized = localStorage.getItem('panelMinimized') === 'true';
let panelWidth = parseInt(localStorage.getItem('panelWidth')) || 400;
let isDragging = false;
let isResizingHeight = false;
let startX = 0;
let startWidth = 0;
let startY = 0;
let startHeight = 0;
let panelHeight = parseInt(localStorage.getItem('panelHeight')) || 300;

// 代码区域拖拽相关变量
let isCodeResizing = false;
let codeStartX = 0;
let codeStartWidth = 0;
let codeAreaWidth = parseInt(localStorage.getItem('codeAreaWidth')) || 35; // 存储为百分比
let codeResizeAnimationId = null;

// 初始化Blockly
function initBlockly() {
  var workspace = Blockly.inject('blocklyDiv', {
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
  workspace.addChangeListener(updateCode);

  // 初始化自动保存功能，每30秒保存一次
  const autoSave = initAutoSave(workspace, 'myBlocklyAutoSave', 30000);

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

  // 添加手动编辑相关事件监听
  const panel = document.getElementById('manualCodePanel');
  const toggleBtn = document.getElementById('toggleManualEdit');
  const minimizeBtn = document.getElementById('minimizePanel');
  const closeBtn = document.getElementById('closeManualEdit');
  const resetBtn = document.getElementById('resetManualCode');
  const manualOutput = document.getElementById('manualCodeOutput');
  const resizeHandle = document.createElement('div');
  
  resizeHandle.className = 'resize-handle';
  panel.appendChild(resizeHandle);

  // 初始化面板状态
  panel.style.width = `${panelWidth}px`;
  if (isPanelMinimized) {
    panel.classList.add('minimized');
  }

  // 初始化代码区域宽度
  const codeDiv = document.getElementById('codeDiv');
  codeDiv.style.flexBasis = `${codeAreaWidth}%`;

  toggleBtn.addEventListener('click', toggleManualEdit);
  minimizeBtn.addEventListener('click', toggleMinimize);
  closeBtn.addEventListener('click', closeManualEdit);
  resetBtn.addEventListener('click', resetManualCode);
  manualOutput.addEventListener('input', debounceSaveManualCode);
  
  // 手动代码运行功能
  const runManualBtn = document.getElementById('runManualCode');
  runManualBtn.addEventListener('click', () => {
    const manualCode = manualOutput.value.trim();
    if (manualCode) {
      // 临时替换生成的代码为手动编辑的代码
      const originalCode = codeOutput.textContent;
      codeOutput.textContent = manualCode;
      
      try {
        runCode();
      } catch (error) {
        showNotification(`运行错误: ${error.message}`, 'error');
      } finally {
        // 恢复生成的代码
        codeOutput.textContent = originalCode;
      }
    } else {
      showNotification('没有可运行的代码', 'warning');
    }
  });

  // 拖拽调整宽度
  resizeHandle.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startWidth = panelWidth;
    document.body.style.cursor = 'ew-resize';
    document.addEventListener('mousemove', handleDrag);
    document.addEventListener('mouseup', stopDrag);
    e.preventDefault();
  });

  // 拖拽调整高度
  const resizeHandleBottom = document.querySelector('.resize-handle-bottom');
  
  // 初始化高度
  document.getElementById('manualCodeOutput').style.height = `${panelHeight}px`;

  resizeHandleBottom.addEventListener('mousedown', (e) => {
    isResizingHeight = true;
    startY = e.clientY;
    startHeight = panelHeight;
    document.body.style.cursor = 'ns-resize';
    document.addEventListener('mousemove', handleHeightDrag);
    document.addEventListener('mouseup', stopHeightDrag);
    e.preventDefault();
  });

  // 代码区域拖拽调整宽度
  const codeResizeHandle = document.querySelector('.code-resize-handle');

  codeResizeHandle.addEventListener('mousedown', (e) => {
    isCodeResizing = true;
    codeStartX = e.clientX;
    codeStartWidth = codeAreaWidth;
    document.body.classList.add('code-resizing');
    document.addEventListener('mousemove', handleCodeResize);
    document.addEventListener('mouseup', stopCodeResize);
    e.preventDefault();
  });

  return { workspace, autoSave };
}

function handleHeightDrag(e) {
  if (!isResizingHeight) return;
  const deltaY = e.clientY - startY;
  const newHeight = Math.max(200, Math.min(window.innerHeight * 0.7, startHeight + deltaY));
  panelHeight = newHeight;
  document.getElementById('manualCodeOutput').style.height = `${newHeight}px`;
}

function stopHeightDrag() {
  isResizingHeight = false;
  document.body.style.cursor = '';
  document.removeEventListener('mousemove', handleHeightDrag);
  document.removeEventListener('mouseup', stopHeightDrag);
  localStorage.setItem('panelHeight', panelHeight.toString());
}

function handleDrag(e) {
  if (!isDragging) return;
  const deltaX = e.clientX - startX;
  const newWidth = Math.max(300, Math.min(800, startWidth - deltaX));
  panelWidth = newWidth;
  document.getElementById('manualCodePanel').style.width = `${newWidth}px`;
}

function stopDrag() {
  isDragging = false;
  document.body.style.cursor = '';
  document.removeEventListener('mousemove', handleDrag);
  document.removeEventListener('mouseup', stopDrag);
  localStorage.setItem('panelWidth', panelWidth.toString());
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

    const container = document.querySelector('.container');
    const containerWidth = container.clientWidth;
    const deltaX = e.clientX - codeStartX;

    // 计算新的宽度百分比
    const deltaPercent = (deltaX / containerWidth) * 100;
    const newWidth = Math.max(20, Math.min(70, codeStartWidth - deltaPercent));

    codeAreaWidth = newWidth;
    const codeDiv = document.getElementById('codeDiv');

    // 使用 transform 而不是 flex-basis 来提高性能
    const widthPx = (containerWidth * newWidth) / 100;
    codeDiv.style.width = `${widthPx}px`;
    codeDiv.style.flexBasis = 'auto';
    codeDiv.style.flexShrink = '0';
    codeDiv.style.flexGrow = '0';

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

  // 拖拽结束后，恢复使用flex-basis以保持响应式布局
  const codeDiv = document.getElementById('codeDiv');
  codeDiv.style.width = '';
  codeDiv.style.flexBasis = `${codeAreaWidth}%`;
  codeDiv.style.flexShrink = '';
  codeDiv.style.flexGrow = '';

  localStorage.setItem('codeAreaWidth', codeAreaWidth.toString());

  // 调整完成后重新调整Blockly工作区大小
  requestAnimationFrame(() => {
    Blockly.svgResize(workspace);
  });
}

function toggleMinimize() {
  const panel = document.getElementById('manualCodePanel');
  isPanelMinimized = !isPanelMinimized;
  panel.classList.toggle('minimized');
  localStorage.setItem('panelMinimized', isPanelMinimized.toString());
}

// 切换手动编辑模式
function toggleManualEdit() {
  const panel = document.getElementById('manualCodePanel');
  isManualEditMode = !isManualEditMode;
  
  if (isManualEditMode) {
    panel.classList.add('active');
    // 初始化手动编辑区域内容
    const currentCode = document.getElementById('codeOutput').textContent;
    document.getElementById('manualCodeOutput').value = manualCode || currentCode;
  } else {
    panel.classList.remove('active');
  }
}

// 关闭手动编辑模式
function closeManualEdit() {
  const panel = document.getElementById('manualCodePanel');
  isManualEditMode = false;
  panel.classList.remove('active');
}

// 重置手动编辑内容
function resetManualCode() {
  const currentCode = document.getElementById('codeOutput').textContent;
  document.getElementById('manualCodeOutput').value = currentCode;
  manualCode = currentCode;
  localStorage.setItem('blocklyManualCode', manualCode);
}

// 防抖保存手动编辑内容
function debounceSaveManualCode() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    manualCode = document.getElementById('manualCodeOutput').value;
    localStorage.setItem('blocklyManualCode', manualCode);
  }, 500);
}

// 更新代码显示
function updateCode() {
  // 生成Python代码
  let code = Blockly.Python.workspaceToCode(workspace);

  // 如果没有代码生成，显示Python的注释格式
  if (!code) code = '# 您的Python代码将在这里显示...';

  document.getElementById('codeOutput').textContent = code;
}

// 运行生成的代码
function runCode() {
  try {
    const code = Blockly.Python.workspaceToCode(workspace);

    // Python代码需要发送到服务器执行
    sendPythonCodeToServer(code);
  } catch (e) {
    console.error('运行代码时出错:', e);
    showNotification('错误', '运行代码时出错: ' + e, 'error');
  }
}

// 发送Python代码到服务器执行
function sendPythonCodeToServer(code) {
  // 显示加载通知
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
        // 对错误信息进行HTML编码，避免XSS并保留格式
        const errorMessage = escapeHtml(data.error)
          .replace(/\n/g, '<br>')
          .replace(/\s{2}/g, '&nbsp;&nbsp;');

        showNotification('错误', `执行Python代码出错:<br>${errorMessage}`, 'error');
      } else {
        // 如果有输出，在控制台显示
        if (data.output) {
          console.log('Python输出:', data.output);

          // 对输出进行HTML编码，避免XSS并保留格式
          const formattedOutput = escapeHtml(data.output)
            .replace(/\n/g, '<br>')
            .replace(/\s{2}/g, '&nbsp;&nbsp;');

          showNotification('成功', `Python代码执行结果:<br>${formattedOutput}`, 'success');
        } else {
          showNotification('成功', 'Python代码执行完成！', 'success');
        }
      }
    })
    .catch(error => {
      console.error('发送Python代码时出错:', error);
      showNotification('错误', `无法执行Python代码: ${error.message}`, 'error');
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
  const blocklyDiv = document.getElementById('blocklyDiv');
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
  // 更多按钮点击事件
  document.getElementById('moreButton').addEventListener('click', function (event) {
    // 阻止冒泡，这样点击"更多"按钮时不会触发document的click事件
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
    // 关闭下拉菜单，然后打开文件选择框
    closeDropdownMenu();
    // 使用setTimeout确保下拉菜单动画完成后再打开文件选择框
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

  // 切换代码视图
  document.getElementById('toggleCodeView').addEventListener('click', toggleCodeView);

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
  const codeDiv = document.getElementById('codeDiv');
  const toggleButton = document.getElementById('toggleCodeView');
  const icon = toggleButton.querySelector('i');
  const tooltipText = toggleButton.querySelector('.tooltip-text');

  // 初始化过渡状态标记
  codeDiv.dataset.transitioning = 'false';

  // 确保代码区域初始状态为显示
  codeDiv.classList.remove('collapsed');
  codeDiv.classList.add('expanded');

  // 应用保存的宽度设置
  codeDiv.style.flexBasis = `${codeAreaWidth}%`;

  // 设置正确的图标
  icon.classList.remove('fa-expand-arrows-alt');
  icon.classList.add('fa-compress-arrows-alt');
  tooltipText.textContent = '收起代码面板';

  // 优化监听窗口大小变化，使用节流函数减少Blockly重绘频率
  window.addEventListener('resize', throttle(() => {
    // 如果不在过渡状态才执行resize
    if (codeDiv.dataset.transitioning !== 'true') {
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
let workspace, autoSave, autoSaveEnabled = true;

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
}); 