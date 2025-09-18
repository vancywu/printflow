// 常见设置分类配置
import { getThemeOptions } from '../themes/themes.js';
import { i18nActions } from '../i18n/index.js';

// 获取翻译函数
const getTranslation = (key, params = {}) => i18nActions.getTranslation(key, params);

export const generalCategory = {
  id: 'general',
  get name() { return getTranslation('settings.categories.general.name'); },
  get description() { return getTranslation('settings.categories.general.description'); },
  icon: 'settings',
  settings: [
    {
      key: 'theme',
      get name() { return getTranslation('settings.items.theme.name'); },
      get description() { return getTranslation('settings.items.theme.description'); },
      type: 'select',
      default: 'dark',
      get options() { return getThemeOptions(); }
    },
    {
      key: 'autoSave',
      get name() { return getTranslation('settings.items.autoSave.name'); },
      get description() { return getTranslation('settings.items.autoSave.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'autoSaveDelay',
      get name() { return getTranslation('settings.items.autoSaveDelay.name'); },
      get description() { return getTranslation('settings.items.autoSaveDelay.description'); },
      type: 'number',
      default: 1000,
      min: 100,
      max: 10000,
      step: 100
    },
    {
      key: 'confirmBeforeClose',
      get name() { return getTranslation('settings.items.confirmBeforeClose.name'); },
      get description() { return getTranslation('settings.items.confirmBeforeClose.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'language',
      get name() { return getTranslation('settings.items.language.name'); },
      get description() { return getTranslation('settings.items.language.description'); },
      type: 'select',
      default: 'zh-CN',
      get options() {
        return i18nActions.getSupportedLanguages().map(lang => ({
          value: lang.code,
          label: lang.nativeName,
          description: `${lang.nativeName} interface`
        }));
      }
    },
    {
      key: 'pyExportPath',
      get name() { return getTranslation('settings.items.pyExportPath.name'); },
      get description() { return getTranslation('settings.items.pyExportPath.description'); },
      type: 'text',
      default: '',
      placeholder: getTranslation('settings.items.pathPlaceholder')
    },
    {
      key: 'jsonExportPath',
      get name() { return getTranslation('settings.items.jsonExportPath.name'); },
      get description() { return getTranslation('settings.items.jsonExportPath.description'); },
      type: 'text',
      default: '',
      placeholder: getTranslation('settings.items.pathPlaceholder')
    }
  ]
};