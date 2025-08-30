// UI 界面国际化消息定义
(function () {
  'use strict';

  // 全局UI消息对象
  window.UIMessages = window.UIMessages || {};

  // 中文简体消息
  window.UIMessages['zh-hans'] = {
    'GENERATED_CODE': '生成代码',
    'TOGGLE_CODE_PANEL': '切换代码面板',
    'GENERATED_CODE_DISPLAY': '# 生成的代码将在这里显示\n# 请开始你的创作',
    'WORKSPACE_NOT_INITIALIZED': '# 工作区未初始化',
    'START_CREATING': '# 请开始你的创作',
    'CODE_GENERATION_ERROR': '# 代码生成错误: {0}',
    'READ_ONLY_EDITOR': '无法在只读编辑器中编辑'
  };

  // 英文消息
  window.UIMessages['en'] = {
    'GENERATED_CODE': 'Generated Code',
    'TOGGLE_CODE_PANEL': 'Toggle Code Panel',
    'GENERATED_CODE_DISPLAY': '# Generated code will be displayed here\n# Start your creation',
    'WORKSPACE_NOT_INITIALIZED': '# Workspace not initialized',
    'START_CREATING': '# Start your creation',
    'CODE_GENERATION_ERROR': '# Code generation error: {0}',
    'READ_ONLY_EDITOR': 'Cannot edit in read-only editor'
  };

  // 获取当前语言的消息
  window.getUIMessage = function (key, ...args) {
    const lang = getCurrentLanguage();
    const messages = window.UIMessages[lang] || window.UIMessages['zh-hans'];
    let message = messages[key] || key;

    // 简单的参数替换
    args.forEach((arg, index) => {
      message = message.replace(new RegExp('\\{' + index + '\\}', 'g'), arg);
    });

    return message;
  };

  // 获取当前语言
  window.getCurrentLanguage = function () {
    try {
      const params = new URLSearchParams(location.search || '');
      return params.get('lang') || 'zh-hans';
    } catch (e) {
      return 'zh-hans';
    }
  };

})();
