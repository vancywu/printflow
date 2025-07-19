/**
 * 自动保存功能
 */

/**
 * 初始化自动保存功能
 * @param {Blockly.Workspace} workspace - Blockly工作区
 * @param {string} key - 本地存储键名
 * @param {number} interval - 自动保存间隔（毫秒）
 * @returns {Object} 包含启动和停止自动保存的方法
 */
function initAutoSave(workspace, key = 'myBlocklyAutoSave', interval = 30000) {
  let autoSaveTimer = null;
  let lastSaveTime = null;
  let changesSinceLastSave = false;

  // 监听工作区变化 - 使用事件系统
  const changeCallback = function (event) {
    // 只有在实际修改内容的事件上才标记为有变化
    if (event.type === Blockly.Events.BLOCK_CHANGE ||
      event.type === Blockly.Events.BLOCK_CREATE ||
      event.type === Blockly.Events.BLOCK_DELETE ||
      event.type === Blockly.Events.BLOCK_MOVE) {
      changesSinceLastSave = true;
    }
  };

  // 使用事件系统添加监听器
  workspace.addChangeListener(changeCallback);

  // 执行自动保存
  const doAutoSave = function () {
    if (changesSinceLastSave) {
      try {
        saveWorkspace(workspace, key);
        lastSaveTime = new Date();
        changesSinceLastSave = false;
        console.log('自动保存成功:', lastSaveTime.toLocaleTimeString());

        // 可选：显示保存状态
        showSaveStatus('已自动保存');
      } catch (e) {
        console.error('自动保存失败:', e);
        showSaveStatus('自动保存失败');
      }
    }
  };

  // 显示保存状态（可选）
  const showSaveStatus = function (message) {
    // 检查是否已存在状态元素
    let statusElem = document.getElementById('autoSaveStatus');
    if (!statusElem) {
      // 创建状态元素
      statusElem = document.createElement('div');
      statusElem.id = 'autoSaveStatus';
      statusElem.style.position = 'absolute';
      statusElem.style.bottom = '10px';
      statusElem.style.right = '10px';
      statusElem.style.padding = '5px 10px';
      statusElem.style.backgroundColor = 'rgba(0, 0, 0, 0.6)';
      statusElem.style.color = 'white';
      statusElem.style.borderRadius = '3px';
      statusElem.style.fontSize = '12px';
      statusElem.style.zIndex = 1000;
      statusElem.style.transition = 'opacity 0.5s';
      statusElem.style.pointerEvents = 'auto'; // 设置初始状态为可交互
      document.body.appendChild(statusElem);
    }

    // 显示消息并设置淡出
    statusElem.textContent = message;
    statusElem.style.opacity = 1;
    statusElem.style.pointerEvents = 'auto'; // 显示时可交互

    // 2秒后淡出
    setTimeout(() => {
      statusElem.style.opacity = 0;
      statusElem.style.pointerEvents = 'none'; // 隐藏时设置为不可交互，不拦截点击事件
    }, 2000);
  };

  // 开始自动保存
  const startAutoSave = function () {
    if (autoSaveTimer === null) {
      autoSaveTimer = setInterval(doAutoSave, interval);
      console.log('自动保存已启动，间隔:', interval, '毫秒');
    }
  };

  // 停止自动保存
  const stopAutoSave = function () {
    if (autoSaveTimer !== null) {
      clearInterval(autoSaveTimer);
      autoSaveTimer = null;
      console.log('自动保存已停止');
    }
  };

  // 立即执行一次保存
  setTimeout(doAutoSave, 1000);

  // 开始自动保存
  startAutoSave();

  // 尝试加载之前的自动保存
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