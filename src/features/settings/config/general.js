// 常见设置分类配置
import { getThemeOptions } from '../themes/themes.js';

export const generalCategory = {
  id: 'general',
  name: '常见设置',
  description: '配置IDE的基本外观和行为设置',
  icon: 'settings',
  settings: [
    {
      key: 'theme',
      name: '主题',
      description: '选择IDE的整体外观主题',
      type: 'select',
      default: 'dark',
      options: getThemeOptions()
    },
    {
      key: 'autoSave',
      name: '自动保存',
      description: '启用文件的自动保存功能',
      type: 'checkbox',
      default: true
    },
    {
      key: 'autoSaveDelay',
      name: '自动保存延迟',
      description: '自动保存的延迟时间（毫秒）',
      type: 'number',
      default: 1000,
      min: 100,
      max: 10000,
      step: 100
    },
    {
      key: 'confirmBeforeClose',
      name: '关闭前确认',
      description: '关闭未保存的文件前显示确认对话框',
      type: 'checkbox',
      default: true
    },
    {
      key: 'language',
      name: '界面语言',
      description: '选择IDE界面显示语言',
      type: 'select',
      default: 'zh-CN',
      options: [
        { value: 'zh-CN', label: '中文（简体）' },
        { value: 'zh-TW', label: '中文（繁体）' },
        { value: 'en-US', label: 'English' },
        { value: 'ja-JP', label: '日本語' },
        { value: 'ko-KR', label: '한국어' }
      ]
    },
    {
      key: 'showStartupTips',
      name: '显示启动提示',
      description: '在IDE启动时显示每日提示',
      type: 'checkbox',
      default: true
    },
    {
      key: 'enableTelemetry',
      name: '启用遥测',
      description: '允许收集匿名使用数据以改进产品',
      type: 'checkbox',
      default: false
    }
  ]
};