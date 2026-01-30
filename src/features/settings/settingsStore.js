import { writable, get } from 'svelte/store';

// 从新位置导入设置配置
import { getAllSettingsCategories, searchSettings as searchAllSettings } from './config/index.js';

// 导入国际化系统
import { i18nActions, currentLocale } from './i18n/index.js';

// 设置状态管理
export const settings = writable({
  general: {
    theme: 'dark',
    autoSave: true,
    autoSaveDelay: 1000,
    confirmBeforeClose: true,
    language: 'zh-CN',
    pyExportPath: '',
    jsonExportPath: ''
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
  },
  interpreter: {
    interpreterType: 'local',
    pythonPath: '',
    condaPath: '',
    condaEnv: 'base',
    enableSimulatorLib: true,
    _timestamp: Date.now()
  }
});

const defaultSettings = {
  general: {
    theme: 'dark',
    autoSave: true,
    autoSaveDelay: 1000,
    confirmBeforeClose: true,
    language: 'zh-CN',
    pyExportPath: '',
    jsonExportPath: ''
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
  },
  interpreter: {
    interpreterType: 'local',
    pythonPath: '',
    condaPath: '',
    condaEnv: 'base',
    enableSimulatorLib: true,
    _timestamp: Date.now()
  }
};

// 防止重复加载触发副作用
let settingsLoaded = false;

// 设置相关的 actions
export const settingsActions = {
  // 保存设置到localStorage
  saveSettings: (newSettings) => {
    settings.update(current => {
      const updated = { ...current, ...newSettings };
      localStorage.setItem('printflow3d-settings', JSON.stringify(updated));
      return updated;
    });
  },

  // 从localStorage加载设置
  loadSettings: () => {
    if (settingsLoaded) return;
    try {
      const saved = localStorage.getItem('printflow3d-settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        settings.set({
          ...defaultSettings,
          ...parsed,
          general: { ...defaultSettings.general, ...(parsed?.general || {}) },
          editor: { ...defaultSettings.editor, ...(parsed?.editor || {}) },
          interpreter: { ...defaultSettings.interpreter, ...(parsed?.interpreter || {}) },
        });
      }
    } catch (error) {
      console.warn('加载设置失败，使用默认设置:', error);
    } finally {
      settingsLoaded = true;
    }
  },

  // 更新单个设置
  updateSetting: (categoryId, settingKey, value) => {
    settings.update(current => {
      const newCategory = {
        ...current[categoryId],
        [settingKey]: value,
      };

      // 为interpreter分类添加时间戳用于缓存优化
      if (categoryId === 'interpreter') {
        newCategory._timestamp = Date.now();
      }

      const newSettings = {
        ...current,
        [categoryId]: newCategory,
      };
      localStorage.setItem('printflow3d-settings', JSON.stringify(newSettings));
      return newSettings;
    });
  },

  // 重置设置到默认值
  resetSettings: () => {
    settings.set(defaultSettings);
    localStorage.setItem('printflow3d-settings', JSON.stringify(defaultSettings));
  },

  // 导出设置
  exportSettings: () => {
    return new Promise((resolve) => {
      settings.subscribe(current => {
        resolve(JSON.stringify(current, null, 2));
      })();
    });
  },

  // 导入设置
  importSettings: (settingsJson) => {
    try {
      const imported = JSON.parse(settingsJson);
      settingsActions.saveSettings(imported);
      return true;
    } catch (error) {
      console.error('导入设置失败:', error);
      return false;
    }
  },

  // 搜索设置
  searchSettings: (query) => {
    if (query.trim()) {
      return searchAllSettings(query);
    } else {
      return [];
    }
  },

  // 获取所有设置分类
  getSettingsCategories: () => {
    return getAllSettingsCategories();
  }
};

// 语言设置与i18n系统同步
// 监听设置中的语言变化，同步到i18n系统
settings.subscribe(current => {
  const language = current.general?.language;
  if (language && language !== get(currentLocale)) {
    i18nActions.setLocale(language);
  }
});

// 监听i18n系统的语言变化，同步到设置
currentLocale.subscribe(locale => {
  settings.update(current => {
    if (current.general?.language !== locale) {
      const newSettings = {
        ...current,
        general: {
          ...current.general,
          language: locale,
        },
      };
      localStorage.setItem('printflow3d-settings', JSON.stringify(newSettings));
      return newSettings;
    }
    return current;
  });
});

// 初始化时同步语言设置
const initializeLanguage = () => {
  // 先从设置加载
  settingsActions.loadSettings();

  // 然后检查是否需要同步
  const currentSettings = get(settings);
  const settingsLanguage = currentSettings.general?.language;
  const i18nLanguage = get(currentLocale);

  if (settingsLanguage && settingsLanguage !== i18nLanguage) {
    i18nActions.setLocale(settingsLanguage);
  } else if (!settingsLanguage && i18nLanguage) {
    settingsActions.updateSetting('general', 'language', i18nLanguage);
  }
};

// 初始化语言同步
setTimeout(initializeLanguage, 0);
