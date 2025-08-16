import { writable } from 'svelte/store';

// 设置状态管理
export const settings = writable({
  general: {
    theme: 'dark',
    autoSave: true,
    autoSaveDelay: 1000,
    confirmBeforeClose: true,
    language: 'zh-CN',
    showStartupTips: true,
    enableTelemetry: false
  },
  editor: {
    fontSize: 14,
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    lineNumbers: 'on',
    wordWrap: 'on',
    tabSize: 2,
    insertSpaces: true,
    minimap: true,
    renderWhitespace: 'selection',
    cursorBlinking: 'smooth',
    cursorSmoothCaretAnimation: true,
    smoothScrolling: true,
    mouseWheelZoom: true,
    scrollBeyondLastLine: false,
    automaticLayout: true,
    bracketPairColorization: true,
    formatOnSave: false,
    formatOnPaste: false,
    autoClosingBrackets: 'languageDefined',
    autoClosingQuotes: 'languageDefined',
    autoIndent: 'advanced',
    quickSuggestions: true,
    parameterHints: true,
    folding: true,
    foldingStrategy: 'auto',
    showFoldingControls: 'mouseover',
    unfoldOnClickAfterEndOfLine: true,
    links: true,
    colorDecorators: true,
    codeLens: true,
    occurrencesHighlight: true,
    selectionHighlight: true,
    semanticHighlighting: true,
    hover: true,
    contextmenu: true,
    mouseWheelScrollSensitivity: 1,
    fastScrollSensitivity: 5,
  }
});

// 保存设置到localStorage
export function saveSettings(newSettings) {
  settings.update(current => {
    const updated = { ...current, ...newSettings };
    localStorage.setItem('blockly-ide-settings', JSON.stringify(updated));
    return updated;
  });
}

// 从localStorage加载设置
export function loadSettings() {
  try {
    const saved = localStorage.getItem('blockly-ide-settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      settings.set(parsed);
    }
  } catch (error) {
    console.warn('加载设置失败，使用默认设置:', error);
  }
}

// 重置设置到默认值
export function resetSettings() {
  const defaultSettings = {
    general: {
      theme: 'dark',
      autoSave: true,
      autoSaveDelay: 1000,
      confirmBeforeClose: true,
      language: 'zh-CN',
      showStartupTips: true,
      enableTelemetry: false
    },
    editor: {
      fontSize: 14,
      fontFamily: 'Consolas, Monaco, "Courier New", monospace',
      lineNumbers: 'on',
      wordWrap: 'on',
      tabSize: 2,
      insertSpaces: true,
      minimap: true,
      renderWhitespace: 'selection',
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: true,
      smoothScrolling: true,
      mouseWheelZoom: true,
      scrollBeyondLastLine: false,
      automaticLayout: true,
      bracketPairColorization: true,
      formatOnSave: false,
      formatOnPaste: false,
      autoClosingBrackets: 'languageDefined',
      autoClosingQuotes: 'languageDefined',
      autoIndent: 'advanced',
      quickSuggestions: true,
      parameterHints: true,
      folding: true,
      foldingStrategy: 'auto',
      showFoldingControls: 'mouseover',
      unfoldOnClickAfterEndOfLine: true,
      links: true,
      colorDecorators: true,
      codeLens: true,
      occurrencesHighlight: true,
      selectionHighlight: true,
      semanticHighlighting: true,
      hover: true,
      contextmenu: true,
      mouseWheelScrollSensitivity: 1,
      fastScrollSensitivity: 5,
    }
  };

  settings.set(defaultSettings);
  localStorage.setItem('blockly-ide-settings', JSON.stringify(defaultSettings));
}

// 导出设置
export function exportSettings() {
  return new Promise((resolve) => {
    settings.subscribe(current => {
      resolve(JSON.stringify(current, null, 2));
    })();
  });
}

// 导入设置
export function importSettings(settingsJson) {
  try {
    const imported = JSON.parse(settingsJson);
    saveSettings(imported);
    return true;
  } catch (error) {
    console.error('导入设置失败:', error);
    return false;
  }
}