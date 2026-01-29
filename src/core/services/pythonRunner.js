/**
 * Python代码执行服务
 */
import { settings } from '../../features/settings/settingsStore.js';
import { get } from 'svelte/store';

class PythonRunner {
  constructor() {
    // 缓存解释器设置
    this.cachedInterpreterSettings = null;
    this.settingsTimestamp = 0;
  }

  /**
   * 执行Python代码
   * @param {string} code Python代码
   * @returns {Promise<{success: boolean, output: string, error?: string}>}
   */
  async runCode(code) {
    try {
      // 在控制台显示要执行的代码
      console.log('执行Python代码:', code);

      // 获取当前解释器设置
      const interpreterSettings = this.getCachedInterpreterSettings();

      // 通过 Electron IPC 执行代码
      const result = await this.executeViaIpc(code, interpreterSettings);

      return result;
    } catch (error) {
      console.error('执行Python代码失败:', error);
      return {
        success: false,
        output: '',
        error: error.message
      };
    }
  }

  /**
   * 通过 Electron IPC 执行Python代码
   * @param {string} code 
   * @param {Object} interpreterSettings 解释器配置
   * @returns {Promise<{success: boolean, output: string, error?: string}>}
   */
  async executeViaIpc(code, interpreterSettings = {}) {
    try {
      if(!window.electronAPI)console.log('未找到electronAPI');
      if(typeof window.electronAPI.runPython !== 'function'!=='function')console.log('未找到electronAPI.runPython');
      if (!window.electronAPI || typeof window.electronAPI.runPython !== 'function') {
        return {
          success: false,
          output: '',
          error: '桌面端通信未准备好，请重启应用'
        };
      }

      const result = await window.electronAPI.runPython({
        code,
        interpreterSettings,
        timeoutMs: 3000
      });

      return {
        success: result.success,
        output: result.output || '',
        error: result.error
      };
    } catch (error) {
      return {
        success: false,
        output: '',
        error: `执行失败: ${error.message}`
      };
    }
  }

  /**
   * 获取缓存的解释器设置
   */
  getCachedInterpreterSettings() {
    const currentSettings = get(settings);
    const currentTimestamp = currentSettings.interpreter?._timestamp || Date.now();

    // 如果设置没有变化，返回缓存
    if (this.cachedInterpreterSettings && this.settingsTimestamp === currentTimestamp) {
      return this.cachedInterpreterSettings;
    }

    // 重新构建设置
    this.cachedInterpreterSettings = {
      interpreterType: 'local',
      pythonPath: '',
      condaPath: '',
      condaEnv: 'base',
      ...currentSettings.interpreter,
      libPaths: ['./python_libs']
    };
    this.settingsTimestamp = currentTimestamp;

    return this.cachedInterpreterSettings;
  }
}

// 创建单例实例
export const pythonRunner = new PythonRunner();
