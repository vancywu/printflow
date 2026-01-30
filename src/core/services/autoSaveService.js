/**
 * 自动保存服务 - 管理编辑器和设置的自动保存功能
 */

import { get } from 'svelte/store';
import { fileActions } from '../stores/files.js';

class AutoSaveService {
  constructor() {
    // 自动保存定时器映射 fileId -> timerId
    this.saveTimers = new Map();
    // 自动保存状态映射 fileId -> { isEnabled, lastSave, pendingSave }
    this.saveStates = new Map();

    // 设置自动保存定时器
    this.settingsTimer = null;

    // 监听设置变化
    this.initializeSettingsListener();
  }

  async ensureSettingsStore() {
    if (this._settingsStore) return this._settingsStore;
    this._settingsStore = await import('../../features/settings/settingsStore.js');
    return this._settingsStore;
  }

  /**
   * 初始化设置监听器
   */
  initializeSettingsListener() {
    // 监听设置变化，当autoSave或autoSaveDelay改变时，更新所有编辑器的自动保存状态
    this.ensureSettingsStore()
      .then(({ settings }) => {
        this._settings = settings;
        settings.subscribe((currentSettings) => {
          const { autoSave, autoSaveDelay } = currentSettings.general || {};

          // 更新所有已注册编辑器的自动保存状态与延迟
          for (const [fileId, state] of this.saveStates) {
            // 更新延迟
            state.delay = autoSaveDelay || state.delay;

            // 保留启用和停用状态，便于再次启用
            if (autoSave) {
              state.isEnabled = true;
            } else {
              // 清理排队的保存但保留状态，避免需要重建
              if (this.saveTimers.has(fileId)) {
                clearTimeout(this.saveTimers.get(fileId));
                this.saveTimers.delete(fileId);
              }
              state.isEnabled = false;
            }
          }
        });
      })
      .catch(() => {
        // ignore
      });
  }

  /**
   * 获取当前自动保存设置
   */
  getAutoSaveSettings() {
    const currentSettings = this._settings ? get(this._settings) : { general: {} };
    return {
      enabled: currentSettings.general?.autoSave || false,
      delay: currentSettings.general?.autoSaveDelay || 1000
    };
  }

  /**
   * 为文件启用自动保存
   * @param {string} fileId - 文件ID
   * @param {Function} saveCallback - 保存回调函数
   * @param {number} customDelay - 自定义延迟时间（可选）
   */
  enableAutoSave(fileId, saveCallback, customDelay = null) {
    if (!fileId || typeof saveCallback !== 'function') {
      console.warn('启用自动保存失败：无效的参数');
      return;
    }

    const autoSaveSettings = this.getAutoSaveSettings();
    const delay = customDelay || autoSaveSettings.delay;

    // 若已有状态，先清理排队的保存
    if (this.saveTimers.has(fileId)) {
      clearTimeout(this.saveTimers.get(fileId));
      this.saveTimers.delete(fileId);
    }

    // 注册或更新自动保存状态（即使全局关闭也注册，以便后续开启立即生效）
    const prev = this.saveStates.get(fileId) || {};
    this.saveStates.set(fileId, {
      isEnabled: autoSaveSettings.enabled,
      saveCallback: saveCallback,
      delay: delay,
      lastSave: prev.lastSave || Date.now(),
      pendingSave: false
    });

    console.log(`已注册文件 ${fileId} 的自动保存（${autoSaveSettings.enabled ? '启用' : '停用'}），延迟 ${delay}ms`);
  }

  /**
   * 为文件禁用自动保存
   * @param {string} fileId - 文件ID
   */
  disableAutoSave(fileId, { hard = false } = {}) {
    // 清除定时器
    if (this.saveTimers.has(fileId)) {
      clearTimeout(this.saveTimers.get(fileId));
      this.saveTimers.delete(fileId);
    }

    if (hard) {
      // 硬删除：从状态中移除
      if (this.saveStates.has(fileId)) {
        this.saveStates.delete(fileId);
        console.log(`已移除文件 ${fileId} 的自动保存状态`);
      }
    } else {
      // 软禁用：仅标记关闭，保留状态
      const state = this.saveStates.get(fileId);
      if (state) {
        state.isEnabled = false;
        state.pendingSave = false;
        console.log(`已停用文件 ${fileId} 的自动保存`);
      }
    }
  }

  /**
   * 触发文件的自动保存
   * @param {string} fileId - 文件ID
   */
  triggerAutoSave(fileId) {
    const state = this.saveStates.get(fileId);
    if (!state || !state.isEnabled) {
      return;
    }

    // 清除现有定时器
    if (this.saveTimers.has(fileId)) {
      clearTimeout(this.saveTimers.get(fileId));
    }

    // 设置新的定时器
    const timerId = setTimeout(async () => {
      try {
        // 标记为正在保存
        state.pendingSave = true;

        // 执行保存回调
        await state.saveCallback();

        // 更新最后保存时间
        state.lastSave = Date.now();
        state.pendingSave = false;

        console.log(`文件 ${fileId} 自动保存完成`);
      } catch (error) {
        console.error(`文件 ${fileId} 自动保存失败:`, error);
        state.pendingSave = false;
      }
    }, state.delay);

    this.saveTimers.set(fileId, timerId);
  }

  /**
   * 检查文件是否正在等待保存
   * @param {string} fileId - 文件ID
   * @returns {boolean}
   */
  isPendingSave(fileId) {
    const state = this.saveStates.get(fileId);
    return state ? state.pendingSave : false;
  }

  /**
   * 获取文件的最后保存时间
   * @param {string} fileId - 文件ID
   * @returns {number|null}
   */
  getLastSaveTime(fileId) {
    const state = this.saveStates.get(fileId);
    return state ? state.lastSave : null;
  }

  /**
   * 立即保存文件（跳过延迟）
   * @param {string} fileId - 文件ID
   */
  async saveImmediately(fileId) {
    const state = this.saveStates.get(fileId);
    if (!state || !state.isEnabled) {
      return false;
    }

    // 清除现有定时器
    if (this.saveTimers.has(fileId)) {
      clearTimeout(this.saveTimers.get(fileId));
      this.saveTimers.delete(fileId);
    }

    try {
      state.pendingSave = true;
      await state.saveCallback();
      state.lastSave = Date.now();
      state.pendingSave = false;
      console.log(`文件 ${fileId} 立即保存完成`);
      return true;
    } catch (error) {
      console.error(`文件 ${fileId} 立即保存失败:`, error);
      state.pendingSave = false;
      return false;
    }
  }

  /**
   * 保存所有待保存的文件
   */
  async saveAll() {
    const savePromises = [];

    for (const [fileId, state] of this.saveStates) {
      if (state.isEnabled) {
        savePromises.push(this.saveImmediately(fileId));
      }
    }

    const results = await Promise.allSettled(savePromises);
    const successful = results.filter(r => r.status === 'fulfilled' && r.value).length;
    const total = results.length;

    console.log(`批量保存完成: ${successful}/${total} 个文件保存成功`);
    return { successful, total };
  }

  /**
   * 检查是否有未保存的更改
   * @returns {boolean}
   */
  hasUnsavedChanges() {
    for (const [fileId, state] of this.saveStates) {
      if (state.pendingSave || this.saveTimers.has(fileId)) {
        return true;
      }
    }
    return false;
  }

  /**
   * 清理指定文件的自动保存
   * @param {string} fileId - 文件ID
   */
  cleanup(fileId) {
    this.disableAutoSave(fileId, { hard: true });
  }

  /**
   * 清理所有自动保存
   */
  cleanupAll() {
    // 清除所有定时器
    for (const timerId of this.saveTimers.values()) {
      clearTimeout(timerId);
    }

    // 清除设置定时器
    if (this.settingsTimer) {
      clearTimeout(this.settingsTimer);
      this.settingsTimer = null;
    }

    // 清除所有状态
    this.saveTimers.clear();
    this.saveStates.clear();

    console.log('已清理所有自动保存');
  }

  /**
   * 启用设置的自动保存
   */
  enableSettingsAutoSave() {
    const autoSaveSettings = this.getAutoSaveSettings();
    if (!autoSaveSettings.enabled) {
      return;
    }

    // 设置已经在settingsStore.js中自动保存到localStorage
    // 这里不需要额外的处理，设置更新时已经自动保存
    console.log('设置自动保存已启用');
  }

  /**
   * 获取自动保存状态报告
   */
  getStatusReport() {
    const report = {
      globalEnabled: this.getAutoSaveSettings().enabled,
      activeFiles: this.saveStates.size,
      pendingSaves: 0,
      queuedSaves: this.saveTimers.size
    };

    for (const state of this.saveStates.values()) {
      if (state.pendingSave) {
        report.pendingSaves++;
      }
    }

    return report;
  }
}

// 创建全局自动保存服务实例
export const autoSaveService = new AutoSaveService();
