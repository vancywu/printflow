import { writable, get } from 'svelte/store';
import { openFiles, activeFile } from '../stores/files.js';
import { t } from '../../features/settings/i18n/index.js';
import { toast } from '../stores/toast.js';

/**
 * 空白项目服务
 * 用于创建和管理空白项目
 */
export const blankProjectService = {
  /**
   * 创建并加载空白建模工程
   * 这个工程将包含Blockly编辑器所需的所有组件
   */
  async createAndLoadBlankProject() {
    try {
      console.log('创建空白建模工程');
      
      // 创建一个新的空白文件，使用.bly扩展名确保加载Blockly编辑器
      const blankFile = {
        id: `blank-${Date.now()}`,
        name: '空白工程.bly',
        type: 'file',
        content: JSON.stringify({
          type: 'blockly-workspace',
          version: '1.0.0',
          metadata: {
            name: '空白工程.bly',
            description: '由PrintFlow3D创建',
            created: new Date().toISOString(),
            modified: new Date().toISOString()
          },
          workspace: {}
        }, null, 2),
        isNew: true
      };

      // 添加到打开文件列表并设置为活动文件
      openFiles.update(files => [...files, blankFile]);
      activeFile.set(blankFile);
      
      console.log('已创建空白工程:', blankFile.name);
      return { success: true, file: blankFile };
    } catch (error) {
      console.error('创建空白工程失败:', error);
      toast.error(get(t)('project.createBlankFailed') + ': ' + error.message);
      return { success: false, error: error };
    }
  },
  
  /**
   * 检查是否需要创建空白工程
   * @returns {boolean} 如果需要创建空白工程，返回true
   */
  shouldCreateBlankProject() {
    let shouldCreate = false;
    
    // 检查当前是否有打开的文件
    openFiles.subscribe(files => {
      shouldCreate = files.length === 0;
    })();
    
    // 检查当前是否有活动文件
    activeFile.subscribe(file => {
      if (file) {
        shouldCreate = false;
      }
    })();
    
    return shouldCreate;
  }
};