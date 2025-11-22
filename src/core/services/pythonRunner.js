/**
 * Python代码执行服务
 */
import { settings } from '../../features/settings/settingsStore.js';
import { get } from 'svelte/store';

class PythonRunner {
  constructor() {
    // 后端API地址，Python服务器运行在端口5000
    this.apiUrl = 'http://localhost:5000/api/python/run';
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

      // 调用API执行代码，并传递解释器设置
      const result = await this.executeViaApi(code, interpreterSettings);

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
   * 通过API执行Python代码
   * @param {string} code 
   * @param {Object} interpreterSettings 解释器配置
   * @returns {Promise<{success: boolean, output: string, error?: string}>}
   */
  async executeViaApi(code, interpreterSettings = {}) {
    try {
      // 设置超时和keepAlive提升连接复用
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 100000); // 100秒超时

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          interpreterSettings,
          timeoutMs: 3000
        }),
        signal: controller.signal,
        keepalive: true // 连接复用
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: result.success,
        output: result.output || '',
        error: result.error
      };
    } catch (error) {
      const isTimeout = error.name === 'AbortError';
      return {
        success: false,
        output: '',
        error: isTimeout ? 'API调用超时10秒' : `API调用失败: ${error.message}`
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
      libPaths: ['E:\\IDEA_project\\low-code-platform-blockly\\python_libs']
    };
    this.settingsTimestamp = currentTimestamp;

    return this.cachedInterpreterSettings;
  }
}

// 创建单例实例
export const pythonRunner = new PythonRunner();
