/**
 * Python代码执行服务
 */
import { settings } from '../../features/settings/settingsStore.js';
import { get } from 'svelte/store';

class PythonRunner {
  constructor() {
    // 后端API地址，Python服务器运行在端口5000
    this.apiUrl = 'http://localhost:5000/api/python/run';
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
      const currentSettings = get(settings);
      // 确保interpreterSettings是一个对象，包含所有必要的默认值
      const interpreterSettings = Object.assign({
        autoDetect: true,
        interpreterType: 'local',
        pythonPath: '',
        condaPath: '',
        condaEnv: 'base'
      }, currentSettings.interpreter || {});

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
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          interpreterSettings
        })
      });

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
      return {
        success: false,
        output: '',
        error: `API调用失败: ${error.message}`
      };
    }
  }
}

// 创建单例实例
export const pythonRunner = new PythonRunner();
