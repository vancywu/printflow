(function () {
  'use strict';

  window.UIMessages = window.UIMessages || {};

  window.UIMessages['zh-hans'] = {
    clear_lib: "清除代码块库",
    import_lib: "导入代码块库",
    download_lib: "下载代码块库",
    export_new: "导出代码块库",
    block_lib: "代码块库",
    SAVE: '保存 "%1"',
    UPDATE: '更新 "%1"',
    DELETE: '删除 "%1"',
    view_label: "视图:",
  direction_ltr: "右插口",
  direction_rtl: "左插口",
  code_generator_label: "代码生成器定义",
  block_def_label: "代码块定义",
  };

  window.UIMessages['en'] = {
    clear_lib: "Clear Block Library",
    import_lib: "Import Block Library",
    download_lib: "Download Block Library",
    export_new: "Export Block Library",
    block_lib: "Block Library",
    SAVE: 'Save "%1"',
    UPDATE: 'Update "%1"',
    DELETE: 'Delete "%1"',
    view_label: "View:",
  direction_ltr: "Right socket",
  direction_rtl: "Left socket",
  code_generator_label: "Code Generator Definition",
  block_def_label: "Block Definition",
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

  // 获取语言文本
  window.getUIMessage = function (key, ...args) {
    const lang = getCurrentLanguage();
    const messages = window.UIMessages[lang] || window.UIMessages['zh-hans'];
    let message = messages[key] || key;

    // 参数替换
    args.forEach((arg, index) => {
      message = message.replace(new RegExp('%' + (index+1), 'g'), arg);
    });

    return message;
  };

  // 根据 data-i18n 自动刷新 DOM 文案
  window.applyUII18n = function () {
    const lang = getCurrentLanguage();
    const messages = window.UIMessages[lang];
    if (!messages) return;

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (messages[key]) el.textContent = messages[key];
    });
    document.querySelectorAll("[data-i18n-title]").forEach(el => {
      const key = el.dataset.i18nTitle;
      if (messages[key]) el.title = messages[key];
    });
  };

  // 子页面接收父页面语言切换消息
  window.addEventListener("message", (event) => {
    if (event.data?.type === "SET_LANG") {
      const lang = event.data.lang;

      // 更新 DOM 文案
      window.applyUII18n();

      // 更新 block 按钮
      if (window.view && window.currentBlockType) {
        const isInLibrary = window.checkIfBlockInLibrary(window.currentBlockType);
        const savedChanges = window.checkSavedChanges(window.currentBlockType);
        window.view.updateButtons(window.currentBlockType, isInLibrary, savedChanges);
      }
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    window.applyUII18n();
  });

})();
