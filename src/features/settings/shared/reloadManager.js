// 统一的重载管理器
// 用于合并多个重载请求，避免同时修改主题和语言时出现多个重载提示

import { createReloadOverlay, removeReloadOverlay } from './reloadOverlay.js';
import { i18nActions } from '../i18n/index.js';

// 重载类型
export const RELOAD_TYPES = {
  THEME: 'theme',
  LANGUAGE: 'language'
};

// 每个编辑器容器的重载状态
class EditorReloadState {
  constructor() {
    this.pendingChanges = new Map(); // 存储待处理的更改 {type: newValue}
    this.currentStates = new Map(); // 存储当前状态 {type: currentValue}
    this.overlayVisible = false;
    this.debounceTimer = null;
  }

  // 设置当前状态
  setCurrentState(type, value) {
    this.currentStates.set(type, value);
  }

  // 获取当前状态
  getCurrentState(type) {
    return this.currentStates.get(type);
  }

  // 添加待处理的更改
  addPendingChange(type, newValue) {
    // 检查是否真的有变化
    const currentValue = this.getCurrentState(type);
    if (currentValue === newValue) {
      // 没有实际变化，移除待处理的更改
      this.pendingChanges.delete(type);
      return false;
    }

    this.pendingChanges.set(type, newValue);
    return true;
  }

  // 获取所有待处理的更改
  getPendingChanges() {
    return new Map(this.pendingChanges);
  }

  // 检查是否有待处理的更改
  hasPendingChanges() {
    return this.pendingChanges.size > 0;
  }

  // 清除所有待处理的更改
  clearPendingChanges() {
    this.pendingChanges.clear();
  }

  // 应用所有待处理的更改到当前状态
  applyPendingChanges() {
    this.pendingChanges.forEach((value, type) => {
      this.setCurrentState(type, value);
    });
    this.clearPendingChanges();
  }
}

// 管理器类
class ReloadManager {
  constructor() {
    this.editorStates = new WeakMap(); // container -> EditorReloadState
    this.debounceDelay = 100; // 防抖延迟时间（毫秒）
  }

  // 获取或创建编辑器重载状态
  getEditorState(container) {
    if (!this.editorStates.has(container)) {
      this.editorStates.set(container, new EditorReloadState());
    }
    return this.editorStates.get(container);
  }

  // 请求重载
  requestReload(container, type, newValue, config) {
    const editorState = this.getEditorState(container);

    // 添加待处理的更改
    const hasChange = editorState.addPendingChange(type, newValue);

    if (!hasChange && !editorState.hasPendingChanges()) {
      // 没有任何实际变化，移除现有的重载提示（如果有）
      this.removeReloadPrompt(container);
      return;
    }

    // 如果已经有防抖计时器，清除它
    if (editorState.debounceTimer) {
      clearTimeout(editorState.debounceTimer);
    }

    // 设置新的防抖计时器
    editorState.debounceTimer = setTimeout(() => {
      this.showCombinedReloadPrompt(container, editorState, config);
      editorState.debounceTimer = null;
    }, this.debounceDelay);
  }

  // 显示合并的重载提示
  showCombinedReloadPrompt(container, editorState, config) {
    // 如果没有待处理的更改，不显示提示
    if (!editorState.hasPendingChanges()) {
      return;
    }

    // 移除现有的重载提示
    this.removeReloadPrompt(container);

    const pendingChanges = editorState.getPendingChanges();

    // 生成综合的重载配置
    const combinedConfig = this.generateCombinedConfig(pendingChanges, config);

    // 创建重载覆盖层
    const overlay = createReloadOverlay(container, {
      ...combinedConfig,
      reloadData: { pendingChanges, originalConfig: config },
      onSaveReload: async (container, reloadData) => {
        if (config.onSaveReload) {
          await config.onSaveReload(container, reloadData);
        }
      },
      onDirectReload: async (container, reloadData) => {
        await this.executeReload(container, reloadData);
      }
    });

    editorState.overlayVisible = true;
  }

  // 生成合并的配置
  generateCombinedConfig(pendingChanges, originalConfig) {
    const changeTypes = Array.from(pendingChanges.keys());

    // 根据变化类型生成合适的提示文案
    if (changeTypes.includes(RELOAD_TYPES.THEME) && changeTypes.includes(RELOAD_TYPES.LANGUAGE)) {
      // 主题和语言都发生了变化
      return {
        overlayClass: 'combined-reload-overlay',
        titleKey: 'themes.settingsChanged',
        messageKey: 'themes.reloadNeeded',
        warningKey: 'themes.workspaceSaveWarning',
        directReloadKey: 'themes.directReload',
        saveReloadKey: 'themes.saveAndReload'
      };
    } else if (changeTypes.includes(RELOAD_TYPES.THEME)) {
      // 只有主题变化
      return {
        overlayClass: 'theme-reload-overlay',
        titleKey: 'themes.themeChanged',
        messageKey: 'themes.reloadNeeded',
        warningKey: 'themes.workspaceSaveWarning',
        directReloadKey: 'themes.directReload',
        saveReloadKey: 'themes.saveAndReload'
      };
    } else if (changeTypes.includes(RELOAD_TYPES.LANGUAGE)) {
      // 只有语言变化
      return {
        overlayClass: 'lang-reload-overlay',
        titleKey: 'themes.languageChanged',
        messageKey: 'themes.browserRefreshNotice',
        warningKey: 'themes.workspaceSaveWarning',
        directReloadKey: originalConfig && originalConfig.refreshLabels ? 'themes.refresh' : 'themes.directReload',
        saveReloadKey: originalConfig && originalConfig.refreshLabels ? 'themes.saveAndRefresh' : 'themes.saveAndReload'
      };
    }

    // 默认配置
    return originalConfig;
  }

  // 执行重载
  async executeReload(container, reloadData) {
    const editorState = this.getEditorState(container);
    const { pendingChanges, originalConfig } = reloadData;

    try {
      // 应用所有待处理的更改
      editorState.applyPendingChanges();

      // 执行原始的重载逻辑
      if (originalConfig.onDirectReload) {
        // 为每种类型的变化执行相应的重载逻辑
        for (const [type, newValue] of pendingChanges) {
          await originalConfig.onDirectReload(container, newValue);
        }
      }

      // 移除重载提示
      this.removeReloadPrompt(container);

    } catch (error) {
      console.error('重载执行失败:', error);
      // 即使失败也要移除提示
      this.removeReloadPrompt(container);
    }
  }

  // 移除重载提示
  removeReloadPrompt(container) {
    const editorState = this.getEditorState(container);

    if (editorState.overlayVisible) {
      // 移除所有可能的重载覆盖层类型
      const overlayClasses = [
        'combined-reload-overlay',
        'theme-reload-overlay',
        'lang-reload-overlay',
        'blockly-reload-overlay'
      ];

      overlayClasses.forEach(className => {
        removeReloadOverlay(container, className);
      });

      editorState.overlayVisible = false;
    }

    // 清除防抖计时器
    if (editorState.debounceTimer) {
      clearTimeout(editorState.debounceTimer);
      editorState.debounceTimer = null;
    }
  }

  // 初始化编辑器状态
  initializeEditorState(container, type, currentValue) {
    const editorState = this.getEditorState(container);
    editorState.setCurrentState(type, currentValue);
  }

  // 更新编辑器当前状态（不触发重载）
  updateCurrentState(container, type, newValue) {
    const editorState = this.getEditorState(container);
    editorState.setCurrentState(type, newValue);
  }
}

// 创建全局实例
export const reloadManager = new ReloadManager();

// 导出便捷函数
export function requestReload(container, type, newValue, config) {
  return reloadManager.requestReload(container, type, newValue, config);
}

export function initializeEditorState(container, type, currentValue) {
  return reloadManager.initializeEditorState(container, type, currentValue);
}

export function updateCurrentState(container, type, newValue) {
  return reloadManager.updateCurrentState(container, type, newValue);
}

export function removeReloadPrompt(container) {
  return reloadManager.removeReloadPrompt(container);
}
