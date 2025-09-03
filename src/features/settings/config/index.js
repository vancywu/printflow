import { editorCategory } from './editor.js';
import { generalCategory } from './general.js';
import { interpreterCategory } from './interpreter.js';

// 所有设置分类
export const settingsCategories = [
  generalCategory,
  editorCategory,
  interpreterCategory
];

// 根据分类ID获取设置分类
export function getSettingsCategory(categoryId) {
  return settingsCategories.find(category => category.id === categoryId);
}

// 获取所有设置分类
export function getAllSettingsCategories() {
  return settingsCategories;
}

// 根据分类和设置键获取设置配置
export function getSettingConfig(categoryId, settingKey) {
  const category = getSettingsCategory(categoryId);
  if (!category) return null;

  return category.settings.find(setting => setting.key === settingKey);
}

// 验证设置值
export function validateSettingValue(categoryId, settingKey, value) {
  const config = getSettingConfig(categoryId, settingKey);
  if (!config) return false;

  switch (config.type) {
    case 'number':
      const num = Number(value);
      if (isNaN(num)) return false;
      if (config.min !== undefined && num < config.min) return false;
      if (config.max !== undefined && num > config.max) return false;
      return true;

    case 'select':
      return config.options.some(option => option.value === value);

    case 'checkbox':
      return typeof value === 'boolean';

    case 'text':
      return typeof value === 'string';

    default:
      return true;
  }
}

// 获取设置的默认值
export function getDefaultValue(categoryId, settingKey) {
  const config = getSettingConfig(categoryId, settingKey);
  return config ? config.default : undefined;
}

// 获取分类的所有默认设置
export function getDefaultSettings(categoryId) {
  const category = getSettingsCategory(categoryId);
  if (!category) return {};

  const defaults = {};
  category.settings.forEach(setting => {
    defaults[setting.key] = setting.default;
  });

  return defaults;
}

// 搜索设置
export function searchSettings(query) {
  const results = [];
  const searchTerm = query.toLowerCase();

  settingsCategories.forEach(category => {
    category.settings.forEach(setting => {
      const matches =
        setting.name.toLowerCase().includes(searchTerm) ||
        setting.description.toLowerCase().includes(searchTerm) ||
        setting.key.toLowerCase().includes(searchTerm);

      if (matches) {
        results.push({
          category: category,
          setting: setting
        });
      }
    });
  });

  return results;
}