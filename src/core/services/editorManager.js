/**
 * 编辑器管理器 - 管理所有编辑器实例的创建、销毁和切换
 */

import { writable } from 'svelte/store';
import { i18nActions } from '../../features/settings/i18n/index.js';
import { setEditorCurrentLocale } from '../../features/settings/shared/languageReload.js';
import { autoSaveService } from './autoSaveService.js';
import { beforeUnloadService } from './beforeUnloadService.js';
import { isElectronFsAvailable } from './fileSystem.js';

class EditorManager {
  constructor() {
    // 存储所有编辑器实例的映射 fileId -> editorInstance
    this.editors = new Map();

    // 存储编辑器容器元素的映射 fileId -> containerElement
    this.containers = new Map();

    // 存储每个文件的编辑器类型偏好 fileId -> editorType
    this.fileEditorPreferences = new Map();

    // 存储每个 .bly 文件的代码语言偏好 fileId -> languageId（非 blockly）
    this.fileCodeLanguages = new Map();

    // 当前活动的编辑器ID
    this.activeEditorId = writable(null);

    // 编辑器类型枚举
    this.EDITOR_TYPES = {
      CODE: 'code',
      BLOCKLY: 'blockly',
      SETTINGS: 'settings',
      BLOCKEDIT: 'blockedit'
    };

    // 监听Blockly相关事件
    this.setupBlocklyEventListeners();
  }

  /**
   * 获取文件的编辑器类型
   */
  getEditorType(file, currentLanguage) {
    if (!file) return null;
    if (file.type === 'settings') return this.EDITOR_TYPES.SETTINGS;
    if (file.type === 'blockedit') return this.EDITOR_TYPES.BLOCKEDIT;

    // 优先使用文件的编辑器类型偏好
    if (this.fileEditorPreferences.has(file.id)) {
      return this.fileEditorPreferences.get(file.id);
    }

    // 对于 .bly 文件，如果没有设置偏好，默认使用 Blockly 编辑器
    if (this.isBlyFile(file.name)) {
      return this.EDITOR_TYPES.BLOCKLY;
    }

    return this.EDITOR_TYPES.CODE;
  }

  /**
   * 检查是否是.bly文件
   */
  isBlyFile(fileName) {
    return fileName && fileName.toLowerCase().endsWith('.bly');
  }

  /**
   * 设置文件的编辑器类型偏好
   */
  setFileEditorPreference(fileId, editorType) {
    if (fileId && editorType) {
      this.fileEditorPreferences.set(fileId, editorType);
      console.log(`设置文件编辑器偏好: ${fileId} -> ${editorType}`);
    }
  }

  /**
   * 获取文件的编辑器类型偏好
   */
  getFileEditorPreference(fileId) {
    return this.fileEditorPreferences.get(fileId);
  }

  /**
   * 清除文件的编辑器类型偏好
   */
  clearFileEditorPreference(fileId) {
    if (this.fileEditorPreferences.has(fileId)) {
      this.fileEditorPreferences.delete(fileId);
      console.log(`清除文件编辑器偏好: ${fileId}`);
    }
  }

  /**
   * 设置 .bly 文件的代码语言偏好
   */
  setFileCodeLanguage(fileId, languageId) {
    if (fileId && languageId && languageId !== 'blockly') {
      this.fileCodeLanguages.set(fileId, languageId);
      console.log(`设置文件代码语言偏好: ${fileId} -> ${languageId}`);
    }
  }

  /**
   * 获取 .bly 文件的代码语言偏好
   */
  getFileCodeLanguage(fileId) {
    return this.fileCodeLanguages.get(fileId);
  }

  /**
   * 创建或获取编辑器实例
   */
  async getOrCreateEditor(file, currentLanguage, parentContainer) {
    const editorType = this.getEditorType(file, currentLanguage);
    const editorKey = `${file.id}:${editorType}`;

    // 如果编辑器已存在，直接返回
    if (this.editors.has(editorKey)) {
      return {
        instance: this.editors.get(editorKey),
        container: this.containers.get(editorKey),
        type: editorType,
        isNew: false
      };
    }

    // 创建新的编辑器容器
    const container = document.createElement('div');
    container.className = 'editor-instance';
    container.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: none;
    `;

    parentContainer.appendChild(container);

    let editorInstance = null;

    try {
      // 根据类型创建不同的编辑器实例
      switch (editorType) {
        case this.EDITOR_TYPES.CODE:
          editorInstance = await this.createCodeEditor(container, file, currentLanguage);
          break;
        case this.EDITOR_TYPES.BLOCKLY:
          editorInstance = await this.createBlocklyEditor(container, file);
          break;
        case this.EDITOR_TYPES.SETTINGS:
          editorInstance = await this.createSettingsEditor(container);
          break;
        case this.EDITOR_TYPES.BLOCKEDIT:
          editorInstance = await this.createBlocksEditEditor(container);
          break;
        default:
          throw new Error(`未知的编辑器类型: ${editorType}`);
      }

      // 存储编辑器实例和容器
      this.editors.set(editorKey, editorInstance);
      this.containers.set(editorKey, container);

      // 记录编辑器容器当前应用的界面语言
      try {
        setEditorCurrentLocale(container, i18nActions.getCurrentLocale());
      } catch { }

      console.log(`创建编辑器实例: ${file.name} (${editorType})`);

      return {
        instance: editorInstance,
        container: container,
        type: editorType,
        isNew: true
      };
    } catch (error) {
      console.error('创建编辑器失败:', error);
      console.error('错误详情:', {
        fileName: file.name,
        fileId: file.id,
        editorType: editorType,
        currentLanguage: currentLanguage,
        errorMessage: error.message,
        errorStack: error.stack
      });
      parentContainer.removeChild(container);

      // 重新抛出错误
      const detailedError = /** @type {any} */ (new Error(
        `创建${editorType}编辑器失败: ${error.message}`
      ));
      detailedError.originalError = error;
      throw detailedError;
    }
  }

  /**
   * 创建代码编辑器实例
   */
  async createCodeEditor(container, file, currentLanguage) {
    const { getEditorConfig } = await import('../services/editorConfig.js');
    const anyWindow = /** @type {any} */ (window);

    let monaco;

    const baseUrl = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL)
      ? import.meta.env.BASE_URL
      : '/';
    const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const monacoVsPath = `${normalizedBaseUrl}blockly/libs/monaco-editor/vs`;

    const monacoLocale = this.getMonacoLocaleForCurrent();

    // 优先使用全局Monaco对象
    if (anyWindow.monaco && anyWindow.monaco.editor && anyWindow.__monacoLocale === monacoLocale) {
      console.log('使用已加载的全局Monaco对象');
      monaco = anyWindow.monaco;
    } else {
      // 如果全局对象不存在，使用loader初始化
      console.log('全局Monaco对象不存在，使用loader初始化...');

      const { default: loader } = await import('@monaco-editor/loader');

      // 如果已经加载过 Monaco，但 locale 不一致，需要强制重置后再按新 locale 加载
      try {
        if (anyWindow.monaco && anyWindow.monaco.editor) {
          try {
            const models = anyWindow.monaco.editor.getModels && anyWindow.monaco.editor.getModels();
            if (Array.isArray(models)) {
              models.forEach((m) => {
                try { m.dispose && m.dispose(); } catch { }
              });
            }
          } catch { }
        }
      } catch { }

      // 清理 AMD loader 全局，避免 requirejs 缓存导致 nls 语言无法切换
      try {
        if (anyWindow.require) {
          try { delete anyWindow.require; } catch { anyWindow.require = undefined; }
        }
        if (anyWindow.define) {
          try { delete anyWindow.define; } catch { anyWindow.define = undefined; }
        }
        if (anyWindow.requirejs) {
          try { delete anyWindow.requirejs; } catch { anyWindow.requirejs = undefined; }
        }
      } catch { }

      // 清理 VSCode NLS 全局缓存（Monaco 的 UI 文案/右键菜单依赖它）
      try {
        const anyGlobal = /** @type {any} */ (globalThis);
        if (anyGlobal && '_VSCODE_NLS_MESSAGES' in anyGlobal) {
          try { delete anyGlobal._VSCODE_NLS_MESSAGES; } catch { anyGlobal._VSCODE_NLS_MESSAGES = undefined; }
        }
        if (anyGlobal && '_VSCODE_NLS_LANGUAGE' in anyGlobal) {
          try { delete anyGlobal._VSCODE_NLS_LANGUAGE; } catch { anyGlobal._VSCODE_NLS_LANGUAGE = undefined; }
        }
        if (anyGlobal && '_VSCODE_NLS_CONFIG' in anyGlobal) {
          try { delete anyGlobal._VSCODE_NLS_CONFIG; } catch { anyGlobal._VSCODE_NLS_CONFIG = undefined; }
        }
      } catch { }

      // 尽力移除已注入的 Monaco AMD 脚本（避免后续 init 复用旧上下文）
      try {
        const scripts = Array.from(document.querySelectorAll('script[src*="/blockly/libs/monaco-editor/vs/"]'));
        scripts.forEach((s) => {
          try { s.parentNode && s.parentNode.removeChild(s); } catch { }
        });
      } catch { }

      try {
        if (anyWindow.monaco) {
          try { delete anyWindow.monaco; } catch { anyWindow.monaco = undefined; }
        }
      } catch { }

      try {
        const anyLoader = /** @type {any} */ (loader);
        if (anyLoader && typeof anyLoader.__reset === 'function') {
          try { anyLoader.__reset(); } catch { }
        }
      } catch { }

      // 配置 VSCode NLS 全局（Monaco UI 文案依赖此配置）
      try {
        const anyGlobal = /** @type {any} */ (globalThis);
        anyGlobal._VSCODE_NLS_CONFIG = {
          locale: monacoLocale,
          availableLanguages: { '*': monacoLocale },
          pseudo: false
        };
        anyGlobal._VSCODE_NLS_LANGUAGE = monacoLocale;
      } catch { }

      // 配置 Monaco Environment（始终写入最新 locale，避免沿用旧语言）
      const workerGetter = function () {
        return new Promise((resolve) => {
          resolve({
            postMessage: () => { },
            addEventListener: () => { },
            removeEventListener: () => { },
            dispatchEvent: () => false,
            terminate: () => { },
            onerror: null,
            onmessage: null,
            onmessageerror: null
          });
        });
      };
      const existingEnv = anyWindow.MonacoEnvironment || {};
      anyWindow.MonacoEnvironment = {
        ...existingEnv,
        locale: monacoLocale,
        getWorker: existingEnv.getWorker || workerGetter
      };
      console.log('已配置Monaco Environment，locale:', monacoLocale);

      loader.config({
        paths: {
          vs: monacoVsPath,
        },
        'vs/nls': {
          availableLanguages: { '*': monacoLocale },
        },
      });

      monaco = await loader.init();

      // 验证loader初始化结果
      if (!monaco || !monaco.editor) {
        // loader.init()返回undefined，检查全局对象
        if (anyWindow.monaco && anyWindow.monaco.editor) {
          console.log('loader已将Monaco加载到全局对象，使用全局monaco对象');
          monaco = anyWindow.monaco;
        } else {
          const errorMsg = 'Monaco Editor初始化失败：loader.init()返回undefined且全局对象不可用';
          console.error(errorMsg);
          throw new Error(errorMsg);
        }
      } else {
        console.log('loader.init()成功返回Monaco对象');
      }

      try {
        anyWindow.__monacoLocale = monacoLocale;
      } catch { }
    }

    const editorConfig = getEditorConfig();

    // 创建编辑器实例
    console.log('创建Monaco编辑器实例，语言:', currentLanguage);
    const editor = monaco.editor.create(container, {
      value: file.content || '',
      language: currentLanguage,
      ...editorConfig,
    });

    // 监听内容变化
    let updateTimeout;
    let isUpdatingFromExternal = false; // 防止循环更新的标记

    editor.onDidChangeModelContent((event) => {
      // 如果是外部更新导致的变化，忽略
      if (isUpdatingFromExternal) {
        return;
      }

      const value = editor.getValue();
      if (file.content !== value) {
        file.content = value;
        // 使用防抖来避免频繁更新
        clearTimeout(updateTimeout);
        updateTimeout = setTimeout(async () => {
          const { fileActions } = await import('../stores/index.js');
          fileActions.updateFileContent(file.id, value);

          // 触发自动保存
          autoSaveService.triggerAutoSave(file.id);
        }, 300);
      }
    });

    // 创建保存函数
    const saveFunction = async () => {
      try {
        const content = editor.getValue();
        // 如果文件有handle（本地文件），保存到本地
        if (file.handle && (isElectronFsAvailable() || file.handle.kind === 'file')) {
          const { fileActions } = await import('../stores/index.js');
          await fileActions.saveFileToLocal(file);
        }
      } catch (error) {
        console.error('自动保存文件失败:', error);
        throw error;
      }
    };

    // 启用自动保存
    autoSaveService.enableAutoSave(file.id, saveFunction);

    // 返回编辑器实例包装对象
    return {
      type: this.EDITOR_TYPES.CODE,
      instance: editor,
      monaco: monaco,
      file: file,

      // 获取内容
      getContent: () => editor.getValue(),

      // 设置内容（防止循环更新）
      setContent: (content) => {
        isUpdatingFromExternal = true;
        editor.setValue(content || '');
        // 短暂延迟后重置标记
        setTimeout(() => {
          isUpdatingFromExternal = false;
        }, 100);
      },

      // 更新语言
      updateLanguage: (language) => {
        isUpdatingFromExternal = true;
        const currentModel = editor.getModel();
        if (currentModel) {
          // 保留视图状态（光标/滚动位置等）
          let viewState = null;
          try {
            viewState = editor.saveViewState();
          } catch { }

          // 使用官方 API 更新语言，避免重建 model 导致的状态丢失
          try {
            if (monaco.editor && typeof monaco.editor.setModelLanguage === 'function') {
              monaco.editor.setModelLanguage(currentModel, language);
            } else {
              // 旧实现兜底
              const newModel = monaco.editor.createModel(currentModel.getValue(), language);
              editor.setModel(newModel);
              currentModel.dispose();
            }
          } catch {
            // ignore
          }

          try {
            if (viewState) {
              editor.restoreViewState(viewState);
            }
          } catch { }
          try { editor.focus(); } catch { }
        }
        // 短暂延迟后重置标记
        setTimeout(() => {
          isUpdatingFromExternal = false;
        }, 100);
      },

      // 应用设置
      applySettings: (settings) => {
        const config = getEditorConfig(settings);
        editor.updateOptions(config);
      },

      // 手动保存
      save: saveFunction,

      // 布局调整
      layout: () => editor.layout(),

      // 销毁
      dispose: () => {
        clearTimeout(updateTimeout);
        // 清理自动保存
        autoSaveService.cleanup(file.id);
        editor.dispose();
      }
    };
  }

  /**
   * 创建Blockly编辑器实例
   */
  async createBlocklyEditor(container, file) {
    // 在初始化期间确保容器具有可测量尺寸（避免 0x0 导致的文字上移/布局错位）
    const prevDisplay = container.style.display;
    const prevVisibility = container.style.visibility;
    container.style.display = 'block';
    container.style.visibility = 'hidden';

    // 获取当前主题
    let currentTheme = 'dark'; // 默认深色主题
    try {
      const { getCurrentAppliedTheme } = await import('../../features/settings/themes/themes.js');
      currentTheme = getCurrentAppliedTheme() || 'dark';
    } catch (e) {
      console.warn('无法获取当前主题，使用默认深色主题');
    }

    // 创建iframe容器（附带界面语言和主题）
    const iframe = document.createElement('iframe');
    const blocklyLang = this.getBlocklyLangForCurrent();
    const baseUrl = import.meta.env.BASE_URL || './';
    const blocklyPath = `${baseUrl}blockly/index.html`;
    const cacheBust = Date.now();
    iframe.src = `${blocklyPath}?lang=${encodeURIComponent(blocklyLang)}&theme=${encodeURIComponent(currentTheme)}&v=${cacheBust}`;
    iframe.style.cssText = `
      width: 100%;
      height: 100%;
      border: none;
      background: white;
      display: block;
    `;

    container.appendChild(iframe);

    let blocklyReadyTimer = null;
    let blocklyReadyResolve;
    let blocklyReadyReject;
    const blocklyReadyPromise = new Promise((resolve, reject) => {
      blocklyReadyResolve = resolve;
      blocklyReadyReject = reject;
    });

    const handleBlocklyReady = (event) => {
      if (event.source === iframe.contentWindow && event.data?.type === 'blockly-ready') {
        try { window.removeEventListener('message', handleBlocklyReady); } catch { }
        if (blocklyReadyTimer) {
          clearTimeout(blocklyReadyTimer);
          blocklyReadyTimer = null;
        }
        setTimeout(() => blocklyReadyResolve(), 200);
      }
    };

    window.addEventListener('message', handleBlocklyReady);
    blocklyReadyTimer = setTimeout(() => {
      try { window.removeEventListener('message', handleBlocklyReady); } catch { }
      blocklyReadyReject(new Error('Blockly 初始化超时'));
    }, 15000);

    // 等待iframe加载完成
    await new Promise((resolve, reject) => {
      iframe.onload = resolve;
      iframe.onerror = reject;

      // 设置超时
      setTimeout(() => reject(new Error('Blockly iframe加载超时')), 10000);
    });

    // 等待Blockly初始化完成
    try {
      await blocklyReadyPromise;
    } finally {
      try { window.removeEventListener('message', handleBlocklyReady); } catch { }
      if (blocklyReadyTimer) {
        clearTimeout(blocklyReadyTimer);
        blocklyReadyTimer = null;
      }
    }

    // 初始化完成后应用当前主题
    await this.applyCurrentThemeToNewBlockly(iframe);

    // 加载文件内容到工作区
    await this.loadBlocklyContent(iframe, file);

    // 还原容器的可见性与显示属性（避免一直保持 hidden 而显示为空白）
    try {
      container.style.visibility = prevVisibility || 'visible';
      container.style.display = prevDisplay || '';
    } catch { }

    // 创建Blockly保存函数
    const saveBlocklyFunction = async () => {
      try {
        // 获取当前工作区数据
        const workspaceData = await new Promise((resolve) => {
          const handleMessage = (event) => {
            if (event.source === iframe.contentWindow &&
              event.data?.type === 'blocks-data') {
              window.removeEventListener('message', handleMessage);
              resolve(event.data.data.blocks);
            }
          };
          window.addEventListener('message', handleMessage);

          // 请求工作区数据
          iframe.contentWindow.postMessage({ type: 'get-blocks' }, '*');

          // 设置超时
          setTimeout(() => {
            window.removeEventListener('message', handleMessage);
            resolve(null);
          }, 5000);
        });

        if (workspaceData) {
          // 准备保存的数据
          let saveData;
          if (this.isBlyFile(file.name)) {
            // .bly文件格式
            saveData = JSON.stringify({
              type: 'blockly-workspace',
              version: '1.0.0',
              metadata: {
                name: file.name,
                description: '由PrintFlow3D创建',
                created: file.created || new Date().toISOString(),
                modified: new Date().toISOString()
              },
              workspace: workspaceData
            }, null, 2);
          } else {
            // 普通JSON文件
            saveData = JSON.stringify(workspaceData, null, 2);
          }

          // 更新文件内容
          file.content = saveData;

          // 如果文件有handle（本地文件），保存到本地
          if (file.handle && (isElectronFsAvailable() || file.handle.kind === 'file')) {
            const { fileActions } = await import('../stores/index.js');
            await fileActions.saveFileToLocal(file);
          } else {
            // 更新文件内容到内存
            const { fileActions } = await import('../stores/index.js');
            await fileActions.updateFileContent(file.id, saveData);
          }
        }
      } catch (error) {
        console.error('自动保存Blockly工作区失败:', error);
        throw error;
      }
    };

    // 启用自动保存
    autoSaveService.enableAutoSave(file.id, saveBlocklyFunction);

    // 监听Blockly工作区变化事件
    let blocklyChangeTimer;
    const handleBlocklyChange = (event) => {
      if (event.source === iframe.contentWindow && event.data?.type === 'blockly-change') {
        // 防抖合并频繁事件
        if (blocklyChangeTimer) clearTimeout(blocklyChangeTimer);
        blocklyChangeTimer = setTimeout(async () => {
          try {
            // 获取当前工作区序列化数据
            const workspaceData = await new Promise((resolve) => {
              const handleMessage = (e) => {
                if (e.source === iframe.contentWindow && e.data?.type === 'blocks-data') {
                  window.removeEventListener('message', handleMessage);
                  resolve(e.data.data.blocks);
                }
              };
              window.addEventListener('message', handleMessage);
              iframe.contentWindow.postMessage({ type: 'get-blocks' }, '*');
              setTimeout(() => {
                window.removeEventListener('message', handleMessage);
                resolve(null);
              }, 3000);
            });

            if (workspaceData) {
              // 构造与保存一致的内容字符串
              let candidate;
              if (this.isBlyFile(file.name)) {
                candidate = JSON.stringify({
                  type: 'blockly-workspace',
                  version: '1.0.0',
                  metadata: {
                    name: file.name,
                    description: '由PrintFlow3D创建'
                  },
                  workspace: workspaceData
                }, null, 2);
              } else {
                candidate = JSON.stringify(workspaceData, null, 2);
              }

              // 仅在确实发生内容变化时标记未保存
              if (candidate !== file.content) {
                import('../stores/index.js').then(({ fileActions }) => {
                  fileActions.markFileAsModified(file.id);
                });
              }
            }

            // 始终尝试触发自动保存（服务内部会判断是否启用）
            autoSaveService.triggerAutoSave(file.id);
          } catch {
            // 忽略比较失败
            autoSaveService.triggerAutoSave(file.id);
          }
        }, 200);
      }
    };
    window.addEventListener('message', handleBlocklyChange);

    // 返回Blockly编辑器实例包装对象
    return {
      type: this.EDITOR_TYPES.BLOCKLY,
      instance: iframe,
      file: file,

      // 获取工作区数据
      getWorkspaceData: () => {
        return new Promise((resolve) => {
          const handleMessage = (event) => {
            if (event.source === iframe.contentWindow &&
              event.data?.type === 'blocks-data') {
              window.removeEventListener('message', handleMessage);
              resolve(event.data.data.blocks);
            }
          };
          window.addEventListener('message', handleMessage);

          // 请求工作区数据
          iframe.contentWindow.postMessage({ type: 'get-blocks' }, '*');

          // 设置超时
          setTimeout(() => {
            window.removeEventListener('message', handleMessage);
            resolve(null);
          }, 5000);
        });
      },

      // 获取工作区完整状态（blocks + view + sidebar 等）
      getWorkspaceState: () => {
        return new Promise((resolve) => {
          const handleMessage = (event) => {
            if (event.source === iframe.contentWindow && event.data?.type === 'workspace-state') {
              window.removeEventListener('message', handleMessage);
              resolve(event.data.data);
            }
          };
          window.addEventListener('message', handleMessage);

          try {
            if (!iframe || !iframe.contentWindow || !iframe.isConnected) {
              resolve(null);
              return;
            }
            iframe.contentWindow.postMessage({ type: 'get-workspace-state' }, '*');
          } catch {
            resolve(null);
            return;
          }

          // 超时保护
          setTimeout(() => {
            try { window.removeEventListener('message', handleMessage); } catch { }
            resolve(null);
          }, 5000);
        });
      },

      // 加载工作区数据
      loadWorkspaceData: (data) => {
        try {
          if (!iframe || !iframe.contentWindow || !iframe.isConnected) return;
          iframe.contentWindow.postMessage({
            type: 'load-blocks',
            data: { blocks: data }
          }, '*');
        } catch { }
      },

      // 加载完整状态（blocks + view + sidebar 等）
      loadWorkspaceState: (state) => {
        try {
          if (!iframe || !iframe.contentWindow || !iframe.isConnected) return;
          iframe.contentWindow.postMessage({
            type: 'load-workspace-state',
            data: state
          }, '*');
        } catch { }
      },

      // 清空工作区
      clearWorkspace: () => {
        try {
          if (!iframe || !iframe.contentWindow || !iframe.isConnected) return;
          iframe.contentWindow.postMessage({
            type: 'load-blocks',
            data: { blocks: {} }
          }, '*');
        } catch { }
      },

      // 手动保存
      save: saveBlocklyFunction,

      // 触发布局更新
      layout: () => {
        // 向iframe发送重新布局的消息
        try {
          if (!iframe || !iframe.contentWindow || !iframe.isConnected) return;
          iframe.contentWindow.postMessage({
            type: 'resize-workspace'
          }, '*');
        } catch { }
      },

      // 销毁
      dispose: () => {
        // 移除事件监听器
        window.removeEventListener('message', handleBlocklyChange);
        // 清理自动保存
        autoSaveService.cleanup(file.id);
        try {
          if (iframe && iframe.parentNode === container) {
            container.removeChild(iframe);
          }
        } catch { }
      }
    };
  }

  /**
   * 依据当前界面语言获取Monaco的NLS语言代码
   */
  getMonacoLocaleForCurrent() {
    const locale = i18nActions.getCurrentLocale();
    switch (locale) {
      case 'zh-CN':
        return 'zh-cn';
      case 'en-US':
      default:
        return 'en';
    }
  }

  /**
   * 依据当前界面语言获取Blockly消息语言代码
   */
  getBlocklyLangForCurrent() {
    const locale = i18nActions.getCurrentLocale();
    switch (locale) {
      case 'en-US':
        return 'en';
      case 'zh-CN':
      default:
        return 'zh-hans';
    }
  }

  /**
   * 语言切换后重建所有编辑器实例
   */
  async reloadEditorsForLocale(newLocale) {
    const entries = Array.from(this.editors.entries());

    for (const [editorKey, editor] of entries) {
      const container = this.containers.get(editorKey);
      if (!container) continue;

      if (editor.type === this.EDITOR_TYPES.BLOCKLY) {
        // 备份工作区
        let workspaceData = {};
        try {
          workspaceData = (await editor.getWorkspaceData()) || {};
        } catch { }

        // 移除旧实例
        try { editor.dispose(); } catch { }
        container.innerHTML = '';

        // 重新创建
        const newEditor = await this.createBlocklyEditor(container, editor.file);
        // 加载备份数据
        try { newEditor.loadWorkspaceData(workspaceData); } catch { }
        this.editors.set(editorKey, newEditor);
      } else if (editor.type === this.EDITOR_TYPES.CODE) {
        // 备份内容与语言
        let codeValue = '';
        let langId = 'plaintext';
        try {
          codeValue = editor.getContent ? editor.getContent() : editor.instance.getValue();
          const model = editor.instance.getModel && editor.instance.getModel();
          langId = (model && model.getLanguageId && model.getLanguageId()) || langId;
        } catch { }

        // 销毁旧实例
        try { editor.dispose(); } catch { }
        container.innerHTML = '';

        // 重新创建（使用原语言）
        const newEditor = await this.createCodeEditor(container, editor.file, langId);
        try { newEditor.setContent(codeValue); } catch { }
        this.editors.set(editorKey, newEditor);
      }
    }

    // 触发布局
    this.editors.forEach((e) => { try { e.layout && e.layout(); } catch { } });
  }

  /**
   * 根据容器查找编辑器条目
   */
  findEditorEntryByContainer(container) {
    for (const [key, c] of this.containers.entries()) {
      if (c === container) {
        return [key, this.editors.get(key)];
      }
    }
    return null;
  }

  /**
   * 创建设置编辑器实例
   */
  async createSettingsEditor(container) {
    return {
      type: this.EDITOR_TYPES.SETTINGS,
      instance: null,

      dispose: () => {
        // 设置面板不需要特殊销毁逻辑
      }
    };
  }

  /**
   * 创建设置Block编辑器实例
   */
  async createBlocksEditEditor(container, options = {}) {
    const lang = options.lang || "zh-CN";
    //记录语言（如果外部传入则覆盖，否则使用 getBlocklyLangForCurrent）
    const passedLang = options.lang;
    const finalLang = passedLang || this.getBlocklyLangForCurrent();

    /** @type {HTMLIFrameElement} */
    const iframe = document.createElement('iframe');
    iframe.id = 'blocklyEditorIframe';

    // 保留你原本的逻辑，但使用 finalLang（实现语言切换）
    iframe.src = `../../../public/blockfactory/index.html?lang=${encodeURIComponent(finalLang)}`;

    iframe.style.cssText = `
    width: 100%;
    height: 100%;
    border: none;
    background: white;
    display: block;
  `;

    container.appendChild(iframe);

    return {
      type: this.EDITOR_TYPES.BLOCKEDIT,
      instance: iframe,
      dispose: () => {
        container.removeChild(iframe);
      }
    };
  }


  /**
   * 加载Blockly文件内容
   */
  async loadBlocklyContent(iframe, file) {
    // 在极快的标签/主题切换下 iframe 可能已被销毁或未就绪，需防护
    if (!iframe || !iframe.isConnected || !iframe.contentWindow) {
      console.warn('跳过加载Blockly内容：iframe 未就绪或已被移除');
      return;
    }

    if (!file.content) {
      // 空文件，加载空工作区
      try {
        iframe.contentWindow.postMessage({
          type: 'load-blocks',
          data: { blocks: {} }
        }, '*');
      } catch { /* noop */ }
      return;
    }

    try {
      const parsedContent = JSON.parse(file.content);
      let workspaceData;

      // 检查是否是.bly文件格式
      if (this.isBlyFile(file.name) &&
        parsedContent.type === 'blockly-workspace') {
        workspaceData = parsedContent.workspace || {};
      } else {
        workspaceData = parsedContent;
      }

      // 加载到工作区
      if (iframe && iframe.isConnected && iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          type: 'load-blocks',
          data: { blocks: workspaceData }
        }, '*');
      } else {
        console.warn('加载Blockly内容时 iframe 已断开，跳过 postMessage');
      }
    } catch (error) {
      console.error('解析Blockly文件内容失败:', error);
      // 加载空工作区
      try {
        if (iframe && iframe.isConnected && iframe.contentWindow) {
          iframe.contentWindow.postMessage({
            type: 'load-blocks',
            data: { blocks: {} }
          }, '*');
        }
      } catch { /* noop */ }
    }
  }

  /**
   * 切换到指定的编辑器
   */
  switchToEditor(file, currentLanguage) {
    const editorType = this.getEditorType(file, currentLanguage);
    const editorKey = `${file.id}:${editorType}`;

    // 隐藏所有编辑器
    this.containers.forEach((container) => {
      container.style.display = 'none';
    });

    // 显示目标编辑器
    const targetContainer = this.containers.get(editorKey);
    if (targetContainer) {
      targetContainer.style.display = 'block';

      // 触发布局更新
      const editor = this.editors.get(editorKey);
      if (editor && editor.layout) {
        setTimeout(() => {
          try { editor.layout(); } catch { }
        }, 50);
      }
    }

    // 更新活动编辑器ID
    this.activeEditorId.set(editorKey);
  }

  /**
   * 获取指定文件的编辑器实例
   */
  getEditor(file, currentLanguage) {
    const editorType = this.getEditorType(file, currentLanguage);
    const editorKey = `${file.id}:${editorType}`;
    return this.editors.get(editorKey);
  }

  /**
   * 销毁指定文件的编辑器
   */
  destroyEditor(file, currentLanguage) {
    const editorType = this.getEditorType(file, currentLanguage);
    const editorKey = `${file.id}:${editorType}`;

    const editor = this.editors.get(editorKey);
    const container = this.containers.get(editorKey);

    if (editor) {
      editor.dispose();
      this.editors.delete(editorKey);
    }

    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
      this.containers.delete(editorKey);
    }

    console.log(`销毁编辑器实例: ${file.name} (${editorType})`);
  }

  /**
   * 销毁所有编辑器实例
   */
  destroyAllEditors() {
    this.editors.forEach((editor) => {
      if (editor.dispose) {
        editor.dispose();
      }
    });

    this.containers.forEach((container) => {
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    });

    this.editors.clear();
    this.containers.clear();
    this.fileEditorPreferences.clear();
    this.fileCodeLanguages.clear();
    this.activeEditorId.set(null);

    console.log('销毁所有编辑器实例');
  }

  /**
   * 清理关闭文件的编辑器
   */
  cleanupClosedFiles(openFileIds) {
    const keysToDelete = [];
    const fileIdsToDelete = new Set();

    this.editors.forEach((editor, key) => {
      const fileId = key.split(':')[0];
      if (!openFileIds.includes(fileId)) {
        keysToDelete.push(key);
        fileIdsToDelete.add(fileId);
      }
    });

    keysToDelete.forEach(key => {
      const editor = this.editors.get(key);
      const container = this.containers.get(key);

      if (editor && editor.dispose) {
        editor.dispose();
      }

      if (container && container.parentNode) {
        container.parentNode.removeChild(container);
      }

      this.editors.delete(key);
      this.containers.delete(key);
    });

    // 清除已关闭文件的编辑器偏好
    fileIdsToDelete.forEach(fileId => {
      this.clearFileEditorPreference(fileId);
      if (this.fileCodeLanguages.has(fileId)) {
        this.fileCodeLanguages.delete(fileId);
      }
    });

    if (keysToDelete.length > 0) {
      console.log(`清理了 ${keysToDelete.length} 个已关闭文件的编辑器`);
    }
  }

  /**
   * 设置Blockly事件监听器
   */
  setupBlocklyEventListeners() {
    // 监听Blockly保存请求
    window.addEventListener('blockly-save-request', async (event) => {
      const customEvent = /** @type {CustomEvent} */ (event);
      const { iframe, workspaceData } = customEvent.detail;
      await this.handleBlocklySaveRequest(iframe, workspaceData);
    });

    // 监听Blockly重新加载完成
    window.addEventListener('blockly-reload-complete', async (event) => {
      const customEvent = /** @type {CustomEvent} */ (event);
      const { iframe } = customEvent.detail;
      await this.handleBlocklyReloadComplete(iframe);
    });

    // 监听来自Blockly iframe的消息
    window.addEventListener('message', async (event) => {
      const { type } = event.data || {};

      if (type === 'blockly-debug') {
        try {
          const payload = event.data?.data;
          console.log('[blockly-debug]', payload?.message, payload?.data ?? '');
        } catch { }
      }

      // 处理主题请求
      if (type === 'request-current-theme') {
        try {
          // 动态导入主题模块
          const { getCurrentAppliedTheme } = await import('../../features/settings/themes/themes.js');
          const currentTheme = getCurrentAppliedTheme();

          // 向请求的iframe发送当前主题
          if (event.source && event.source.postMessage) {
            // @ts-ignore - postMessage accepts string as second parameter
            event.source.postMessage({
              type: 'apply-theme',
              data: { theme: currentTheme }
            }, { targetOrigin: '*' });
            console.log('已响应主题请求，发送主题:', currentTheme);
          }
        } catch (error) {
          console.error('处理主题请求失败:', error);
        }
      }
    });
  }

  /**
   * 处理Blockly保存请求
   */
  async handleBlocklySaveRequest(iframe, workspaceData) {
    try {
      // 查找对应的编辑器实例
      const editorEntry = this.findBlocklyEditorByIframe(iframe);
      if (editorEntry) {
        const [editorKey, editor] = editorEntry;
        const file = editor.file;

        // 准备保存的数据
        let saveData;
        if (this.isBlyFile(file.name)) {
          // .bly文件格式
          saveData = JSON.stringify({
            type: 'blockly-workspace',
            version: '1.0.0',
            metadata: {
              name: file.name,
              description: '由Blockly IDE创建',
              created: new Date().toISOString(),
              modified: new Date().toISOString()
            },
            workspace: workspaceData
          }, null, 2);
        } else {
          // 普通JSON文件
          saveData = JSON.stringify(workspaceData, null, 2);
        }

        // 更新文件内容
        file.content = saveData;

        // 通知文件管理器更新
        const { fileActions } = await import('../stores/index.js');
        await fileActions.updateFileContent(file.id, saveData);

        console.log('Blockly工作区已保存:', file.name);
      }
    } catch (error) {
      console.error('保存Blockly工作区失败:', error);
      throw error;
    }
  }

  /**
   * 处理Blockly重新加载完成
   */
  async handleBlocklyReloadComplete(iframe) {
    try {
      // 查找对应的编辑器实例
      const editorEntry = this.findBlocklyEditorByIframe(iframe);
      if (editorEntry) {
        const [editorKey, editor] = editorEntry;
        const file = editor.file;

        // 延迟一点时间确保主题已完全应用
        setTimeout(async () => {
          try {
            // 重新加载文件内容到工作区
            await this.loadBlocklyContent(iframe, file);
            console.log('Blockly工作区重新加载完成:', file.name);
          } catch (error) {
            console.error('重新加载Blockly内容失败:', error);
          }
        }, 200);
      }
    } catch (error) {
      console.error('重新加载Blockly工作区失败:', error);
    }
  }

  /**
   * 根据iframe查找对应的Blockly编辑器
   */
  findBlocklyEditorByIframe(iframe) {
    for (const [key, editor] of this.editors.entries()) {
      if (editor.type === this.EDITOR_TYPES.BLOCKLY &&
        editor.instance === iframe) {
        return [key, editor];
      }
    }
    return null;
  }

  /**
   * 应用当前主题到新创建的Blockly工作区
   */
  async applyCurrentThemeToNewBlockly(iframe) {
    try {
      // 获取当前真实应用的主题
      const { getCurrentAppliedTheme, setBlocklyCurrentTheme } = await import('../../features/settings/themes/themes.js');
      const currentTheme = getCurrentAppliedTheme();

      // 发送主题应用消息到Blockly
      iframe.contentWindow.postMessage({
        type: 'apply-theme',
        data: { theme: currentTheme }
      }, '*');

      // 等待主题应用完成
      await new Promise((resolve) => {
        const handleMessage = (event) => {
          if (event.source === iframe.contentWindow &&
            event.data?.type === 'theme-applied') {
            window.removeEventListener('message', handleMessage);
            // 记录该Blockly工作区当前应用的主题
            setBlocklyCurrentTheme(iframe, currentTheme);
            resolve();
          }
        };
        window.addEventListener('message', handleMessage);

        // 设置超时，避免无限等待
        setTimeout(() => {
          window.removeEventListener('message', handleMessage);
          // 即使超时也假设主题应用成功，记录主题
          setBlocklyCurrentTheme(iframe, currentTheme);
          resolve();
        }, 2000);
      });

      console.log('已应用当前主题到新创建的Blockly工作区:', currentTheme);
    } catch (error) {
      console.warn('应用主题到新创建的Blockly工作区失败:', error);
    }
  }
}

// 创建全局编辑器管理器实例
export const editorManager = new EditorManager();
