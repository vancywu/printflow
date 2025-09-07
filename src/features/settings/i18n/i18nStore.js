import { writable, derived, get } from 'svelte/store';
import { zhCN } from './zh-cn.js';
import { en } from './en.js';

// 支持的语言
const supportedLanguages = {
  'zh-CN': {
    code: 'zh-CN',
    name: '中文',
    nativeName: '简体中文',
    translations: zhCN,
  },
  'en-US': {
    code: 'en-US',
    name: 'English',
    nativeName: 'English',
    translations: en,
  },
};

// 当前语言 Store
export const currentLocale = writable('zh-CN');

// 当前翻译 Store（基于当前语言自动更新）
export const currentTranslations = derived(currentLocale, ($locale) => {
  const language = supportedLanguages[$locale];
  return language ? language.translations : supportedLanguages['zh-CN'].translations;
});

// 翻译函数 Store
export const t = derived(currentTranslations, ($translations) => {
  return function (key, params = {}) {
    // 支持嵌套路径，如 'settings.items.theme.name'
    const keys = key.split('.');
    let value = $translations;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // 如果找不到翻译，返回key本身作为fallback
        console.warn(`Missing translation for key: ${key}`);
        return key;
      }
    }

    // 如果是字符串，进行参数替换
    if (typeof value === 'string') {
      return replaceParams(value, params);
    }

    // 如果不是字符串，返回key作为fallback
    console.warn(`Translation value is not a string for key: ${key}`);
    return key;
  };
});

// 参数替换函数
function replaceParams(text, params) {
  return text.replace(/\{(\w+)\}/g, (match, key) => {
    return params.hasOwnProperty(key) ? params[key] : match;
  });
}

// 国际化操作
export const i18nActions = {
  // 设置语言
  setLocale: (locale) => {
    if (supportedLanguages[locale]) {
      currentLocale.set(locale);
      // 保存到本地存储
      try {
        localStorage.setItem('app-locale', locale);
      } catch (error) {
        console.warn('Failed to save locale to localStorage:', error);
      }
    } else {
      console.warn(`Unsupported locale: ${locale}`);
    }
  },

  // 获取当前语言
  getCurrentLocale: () => {
    return get(currentLocale);
  },

  // 获取支持的语言列表
  getSupportedLanguages: () => {
    return Object.values(supportedLanguages);
  },

  // 获取语言信息
  getLanguageInfo: (locale) => {
    return supportedLanguages[locale] || null;
  },

  // 检查是否支持某个语言
  isLocaleSupported: (locale) => {
    return locale in supportedLanguages;
  },

  // 从本地存储加载语言设置
  loadLocaleFromStorage: () => {
    try {
      const savedLocale = localStorage.getItem('app-locale');
      if (savedLocale && supportedLanguages[savedLocale]) {
        currentLocale.set(savedLocale);
        return savedLocale;
      }
    } catch (error) {
      console.warn('Failed to load locale from localStorage:', error);
    }

    // 如果没有保存的语言设置，尝试使用浏览器语言
    const browserLocale = detectBrowserLocale();
    if (browserLocale) {
      currentLocale.set(browserLocale);
      return browserLocale;
    }

    // 默认使用中文
    return 'zh-CN';
  },

  // 获取翻译文本（非响应式）
  getTranslation: (key, params = {}) => {
    const translations = get(currentTranslations);
    const keys = key.split('.');
    let value = translations;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        console.warn(`Missing translation for key: ${key}`);
        return key;
      }
    }

    if (typeof value === 'string') {
      return replaceParams(value, params);
    }

    console.warn(`Translation value is not a string for key: ${key}`);
    return key;
  },

  // 切换语言（在中文和英文之间切换）
  toggleLanguage: () => {
    const current = get(currentLocale);
    const newLocale = current === 'zh-CN' ? 'en-US' : 'zh-CN';
    i18nActions.setLocale(newLocale);
  },
};

// 检测浏览器语言
function detectBrowserLocale() {
  if (typeof navigator === 'undefined') return null;

  const browserLang = navigator.language;

  // 精确匹配
  if (supportedLanguages[browserLang]) {
    return browserLang;
  }

  // 语言代码匹配（如 'en' 匹配 'en-US'）
  const langCode = browserLang.split('-')[0];
  for (const locale in supportedLanguages) {
    if (locale.startsWith(langCode)) {
      return locale;
    }
  }

  return null;
}

// 初始化时从存储加载语言设置
i18nActions.loadLocaleFromStorage();
