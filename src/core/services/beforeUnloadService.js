/**
 * 关闭前确认服务 - 处理页面关闭前的确认逻辑
 */

import { get } from 'svelte/store';
import { openFiles } from '../stores/files.js';
import { autoSaveService } from './autoSaveService.js';
import { isElectronFsAvailable } from './fileSystem.js';
import { dialog } from '../stores/modal.js';
import { t } from '../../features/settings/i18n/index.js';
import { settings } from '../../features/settings/settingsStore.js';

class BeforeUnloadService {
  constructor() {
    this.isInitialized = false;
    this.beforeUnloadHandler = this.handleBeforeUnload.bind(this);
    this.bypassNextBeforeUnload = false;
    this.isProcessingWindowClose = false;
  }

  /**
   * 初始化关闭前确认服务
   */
  initialize() {
    if (this.isInitialized) {
      return;
    }

    // 监听页面关闭前事件
    window.addEventListener('beforeunload', this.beforeUnloadHandler);
    this.isInitialized = true;
    console.log('关闭前确认服务已初始化');
  }

  /**
   * 销毁关闭前确认服务
   */
  destroy() {
    if (!this.isInitialized) {
      return;
    }

    window.removeEventListener('beforeunload', this.beforeUnloadHandler);
    this.isInitialized = false;
    console.log('关闭前确认服务已销毁');
  }

  /**
   * 处理页面关闭前事件
   * @param {BeforeUnloadEvent} event 
   */
  handleBeforeUnload(event) {
    if (this.bypassNextBeforeUnload) {
      this.bypassNextBeforeUnload = false;
      return;
    }
    const currentSettings = get(settings);
    const confirmBeforeClose = currentSettings.general?.confirmBeforeClose || false;

    // 如果设置中禁用了关闭前确认，直接返回
    if (!confirmBeforeClose) {
      return;
    }

    // 检查是否有未保存的更改
    const hasUnsavedChanges = this.hasUnsavedChanges();

    if (hasUnsavedChanges) {
      // 设置默认的确认消息
      const message = '您有未保存的更改，确定要离开吗？';
      event.preventDefault();
      event.returnValue = message;
      return message;
    }
  }

  /**
   * 检查是否有未保存的更改
   * @returns {boolean}
   */
  hasUnsavedChanges() {
    const files = get(openFiles);

    // 检查是否有修改过但未保存的文件
    const hasModifiedFiles = files.some(file => file.modified);

    // 检查自动保存服务是否有待保存的更改
    const hasPendingSaves = autoSaveService.hasUnsavedChanges();

    return hasModifiedFiles || hasPendingSaves;
  }

  /**
   * 手动检查并显示关闭确认对话框
   * @param {string} action - 执行的操作描述
   * @returns {Promise<boolean>} 用户是否确认继续
   */
  async checkBeforeAction(action = '执行此操作') {
    const currentSettings = get(settings);
    const confirmBeforeClose = currentSettings.general?.confirmBeforeClose || false;

    // 如果设置中禁用了关闭前确认，直接返回true
    if (!confirmBeforeClose) {
      return true;
    }

    // 检查是否有未保存的更改
    const hasUnsavedChanges = this.hasUnsavedChanges();

    if (hasUnsavedChanges) {
      try {
        const confirmed = await dialog.confirm(
          `您有未保存的更改，${action}将丢失这些更改。`,
          '确认操作',
          '继续',
          '取消'
        );
        return confirmed;
      } catch (error) {
        // 用户取消了操作
        return false;
      }
    }

    return true;
  }

  /**
   * 检查并保存所有未保存的更改
   * @returns {Promise<{saved: boolean, message: string}>}
   */
  async saveAllUnsavedChanges() {
    const hasUnsavedChanges = this.hasUnsavedChanges();

    if (!hasUnsavedChanges) {
      return { saved: true, message: '没有需要保存的更改' };
    }

    try {
      // 保存所有自动保存队列中的文件
      const autoSaveResult = await autoSaveService.saveAll();

      // 检查是否还有其他未保存的文件
      const files = get(openFiles);
      const modifiedFiles = files.filter(file => file.modified);

      let manualSaveCount = 0;
      for (const file of modifiedFiles) {
        try {
          if (file.handle && (isElectronFsAvailable() || file.handle.kind === 'file')) {
            const { fileActions } = await import('../stores/index.js');
            await fileActions.saveFileToLocal(file);
            manualSaveCount++;
          }
        } catch (error) {
          console.error(`保存文件 ${file.name} 失败:`, error);
        }
      }

      const totalSaved = autoSaveResult.successful + manualSaveCount;
      const totalFiles = autoSaveResult.total + modifiedFiles.length;

      return {
        saved: totalSaved > 0,
        message: `已保存 ${totalSaved}/${totalFiles} 个文件`
      };
    } catch (error) {
      console.error('保存所有更改失败:', error);
      return {
        saved: false,
        message: '保存失败: ' + error.message
      };
    }
  }

  /**
   * 获取未保存更改的详细信息
   * @returns {Object}
   */
  getUnsavedChangesInfo() {
    const files = get(openFiles);
    const modifiedFiles = files.filter(file => file.modified);
    const autoSaveStatus = autoSaveService.getStatusReport();

    return {
      modifiedFiles: modifiedFiles.map(file => ({
        id: file.id,
        name: file.name,
        path: file.path
      })),
      autoSaveStatus: autoSaveStatus,
      hasChanges: modifiedFiles.length > 0 || autoSaveStatus.pendingSaves > 0 || autoSaveStatus.queuedSaves > 0
    };
  }

  /**
   * 静默保存所有可以保存的文件（不显示错误）
   * @returns {Promise<number>} 成功保存的文件数量
   */
  async silentSaveAll() {
    let savedCount = 0;

    try {
      // 自动保存服务中的文件
      const autoSaveResult = await autoSaveService.saveAll();
      savedCount += autoSaveResult.successful;

      // 手动保存修改过的文件
      const files = get(openFiles);
      const modifiedFiles = files.filter(file => file.modified && file.handle);

      for (const file of modifiedFiles) {
        try {
          if (file.handle && (isElectronFsAvailable() || file.handle.kind === 'file')) {
            const { fileActions } = await import('../stores/index.js');
            await fileActions.saveFileToLocal(file);
            savedCount++;
          }
        } catch (error) {
          // 静默忽略错误
          console.warn(`静默保存文件 ${file.name} 失败:`, error);
        }
      }
    } catch (error) {
      console.warn('静默保存过程中出现错误:', error);
    }

    return savedCount;
  }

  async handleWindowCloseRequest() {
    if (this.isProcessingWindowClose) {
      return;
    }
    this.isProcessingWindowClose = true;
    try {
      const currentSettings = get(settings);
      const confirmBeforeClose = currentSettings.general?.confirmBeforeClose || false;

      if (!confirmBeforeClose) {
        this.bypassNextBeforeUnload = true;
        globalThis?.electronAPI?.windowControls?.close?.();
        return;
      }

      const files = get(openFiles);
      const unsavedFiles = files.filter(f => f && f.modified);

      for (const file of unsavedFiles) {
        try {
          const { fileActions } = await import('../stores/index.js');
          fileActions.switchToFile(file);
        } catch { }

        const latestFiles = get(openFiles);
        const latest = latestFiles.find(f => f?.id === file.id);
        if (!latest || !latest.modified) {
          continue;
        }

        let choice;
        try {
          choice = await dialog.choice(
            `文件“${latest.name}”尚未保存。关闭窗口将丢失这些更改`,
            '关闭窗口确认',
            '保存',
            '放弃',
            '取消'
          );
        } catch {
          return;
        }

        if (choice === 'primary') {
          const { fileActions } = await import('../stores/index.js');

          if (latest.handle) {
            const res = await fileActions.saveFileToLocal(latest);
            if (!res?.success) {
              return;
            }
          } else {
            const res = await fileActions.saveNewFile(latest);
            if (!res?.success) {
              return;
            }
          }
        } else if (choice === 'secondary') {
          const { openFiles: openFilesStore, activeFile: activeFileStore } = await import('../stores/files.js');
          openFilesStore.update(fs => fs.map(f => (f.id === latest.id ? { ...f, modified: false } : f)));
          activeFileStore.update(f => (f?.id === latest.id ? { ...f, modified: false } : f));
        } else {
          return;
        }
      }

      try {
        await autoSaveService.saveAll();
      } catch { }

      this.bypassNextBeforeUnload = true;
      globalThis?.electronAPI?.windowControls?.close?.();
    } finally {
      this.isProcessingWindowClose = false;
    }
  }
}

// 创建全局关闭前确认服务实例
export const beforeUnloadService = new BeforeUnloadService();
