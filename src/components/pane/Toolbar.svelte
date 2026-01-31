<!-- 工具栏组件 -->
<script>
  import {
    Save,
    Plus,
    Play,
    ChevronDown,
    Sidebar,
    Minus,
    Square,
    X,
    FolderPlus,
    FolderOpen,
    FolderX,
    FileCode,
    Braces,
    Upload,
    FileText,
  } from 'lucide-svelte';
  import { getContext, onMount, onDestroy } from 'svelte';
  import { toast } from '../../core/stores/toast.js';
  import { t } from '../../features/settings/i18n/index.js';
  import { settings } from '../../features/settings/settingsStore.js';
  import { get } from 'svelte/store';

  // 获取终端API
  const terminalAPI = getContext('terminalAPI');

  export let toggleSidebar;
  /** @type {((fn: () => void) => void) | null} */
  export let onMenuClose = null; // 导出关闭菜单的回调函数

  // 获取全局状态
  import {
    openFiles,
    activeFile,
    fileTree,
    fileActions,
    projectActions,
    hasProject,
    dialog,
    currentLanguage,
    blocklyActions,
  } from '../../core/stores/index.js';

  // 获取块编辑器的上下文
  const openBlockEditor = getContext('openBlockEditor');

  let fileCounter = 1;
  const logoSrc = `${import.meta.env.BASE_URL}icons/logo.png`;

  // 编辑器管理器
  import { editorManager } from '../../core/services/editorManager.js';

  import { beforeUnloadService } from '../../core/services/beforeUnloadService.js';

  // 检查是否是 .bly 文件
  function isBlyFile(fileName) {
    return fileName && fileName.toLowerCase().endsWith('.bly');
  }

  // 菜单状态管理
  let openMenus = {
    file: false,
    run: false,
  };

  const hasWindowControls = !!globalThis?.electronAPI?.windowControls;

  // 菜单配置
  $: menus = [
    {
      id: 'file',
      title: $t('menu.file'),
      items: [
        {
          label: $t('toolbar.newProject'),
          icon: FolderPlus,
          action: newProject,
          shortcut: 'Ctrl+Shift+P',
        },
        {
          label: $t('toolbar.openProject'),
          icon: FolderOpen,
          action: openProject,
          shortcut: 'Ctrl+Shift+O',
        },
        {
          label: $t('toolbar.closeProject'),
          icon: FolderX,
          action: closeProject,
          shortcut: 'Ctrl+Shift+W',
        },
        { label: '---', icon: null, action: null, shortcut: '' }, // 分隔线
        {
          label: $t('toolbar.newTextFile'),
          icon: FileText,
          action: newTextFile,
          shortcut: 'Ctrl+N',
        },
        {
          label: $t('toolbar.newWorkspaceFile'),
          icon: FileCode,
          action: newWorkspaceFile,
        },
        {
          label: $t('toolbar.newFolder'),
          icon: FolderPlus,
          action: newFolder,
          shortcut: 'Ctrl+Shift+N',
        },
        {
          label: $t('toolbar.saveFile'),
          icon: Save,
          action: saveFile,
          shortcut: 'Ctrl+S',
        },
      ],
    },
    {
      id: 'run',
      title: $t('menu.tools'),
      items: [
        {
          label: $t('toolbar.runCode'),
          icon: Play,
          action: runCode,
          shortcut: 'F5',
        },
        { label: '---', icon: null, action: null, shortcut: '' }, // 分隔线
        {
          label: $t('toolbar.saveAsPython'),
          icon: FileCode,
          action: saveAsPython,
          //快捷键设置待定#TODO
          //shortcut: 'Ctrl+Shift+S',
        },
        {
          label: $t('toolbar.saveAsJSON'),
          icon: Braces,
          action: saveAsJSON,
          //快捷键设置待定#TODO
          //shortcut: 'Ctrl+Shift+S',
        },
        {
          label: $t('toolbar.importTemplate'),
          icon: Upload,
          action: importTemplate,
          //快捷键设置待定#TODO
          //shortcut: 'Ctrl+Shift+S',
        },
      ],
    },
  ];

  function toggleMenu(menuId) {
    // 关闭其他菜单，打开当前菜单
    openMenus = {
      file: menuId === 'file' ? !openMenus.file : false,
      run: menuId === 'run' ? !openMenus.run : false,
    };
  }

  function closeAllMenus() {
    openMenus = {
      file: false,
      run: false,
    };
  }

  function handleMinimize() {
    globalThis?.electronAPI?.windowControls?.minimize?.();
  }

  function handleMaximize() {
    globalThis?.electronAPI?.windowControls?.toggleMaximize?.();
  }

  function handleClose() {
    if (beforeUnloadService?.handleWindowCloseRequest) {
      beforeUnloadService.handleWindowCloseRequest();
      return;
    }
    globalThis?.electronAPI?.windowControls?.close?.();
  }

  // 导出关闭菜单功能给父组件
  export function closeMenus() {
    closeAllMenus();
  }

  // 在组件挂载时通知父组件关闭菜单的函数，并注册全局快捷键监听
  onMount(() => {
    if (onMenuClose && typeof onMenuClose === 'function') {
      onMenuClose(closeMenus);
    }

    // 监听全局键盘事件，确保快捷键在未聚焦工具栏时也可用
    const keydownHandler = event => handleKeydown(event);
    window.addEventListener('keydown', keydownHandler, true); // 捕获阶段拦截默认行为

    return () => {
      window.removeEventListener('keydown', keydownHandler, true);
    };
  });

  function executeAction(action) {
    if (action) {
      action();
    }
    closeAllMenus();
  }

  /**
   * 获取当前活动Blockly iframe的window对象
   * @returns {(Window & typeof globalThis & { BlocklyCodeAPI?: any, Blockly?: any }) | null}
   */
  function getBlocklyFrameWindow() {
    // 获取所有Blockly iframe并按可见状态排序
    const frames = /** @type {HTMLIFrameElement[]} */ (
      Array.from(document.querySelectorAll('iframe[src*="/blockly/"]')).filter(
        frame =>
          frame instanceof HTMLIFrameElement && frame.offsetParent !== null,
      )
    );

    // 优先返回可见的iframe，否则返回第一个找到的
    if (frames.length > 0) {
      const activeFrame =
        frames.find(
          frame =>
            frame.style.display !== 'none' &&
            frame.getAttribute('src')?.includes('/blockly/'),
        ) || frames[0];

      return /** @type {Window & typeof globalThis & { BlocklyCodeAPI?: any, Blockly?: any }} */ (
        activeFrame.contentWindow
      );
    }
    return null;
  }

  async function newProject() {
    const result = await projectActions.newProject();
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  }

  async function openProject() {
    const result = await projectActions.openProject();
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  }

  function newFile() {
    const fileName = `untitled-${fileCounter}`;
    fileActions.createNewFile(fileName, '');
    fileCounter++;
  }

  function newTextFile() {
    const fileName = `untitled-${fileCounter}.txt`;
    fileActions.createNewFile(fileName, '');
    fileCounter++;
  }

  function newWorkspaceFile() {
    const fileName = `workspace-${fileCounter}.bly`;
    fileActions.createNewFile(fileName, '{}');
    fileCounter++;
  }

  async function newFolder() {
    if (!$hasProject) {
      toast.warning($t('toolbar.needProject'));
      return;
    }

    try {
      const folderName = await dialog.prompt(
        $t('toolbar.enterFolderName'),
        '',
        $t('toolbar.newFolder'),
        $t('fileExplorer.folderItem'),
      );
      if (!folderName || !folderName.trim()) {
        return;
      }

      // 验证文件夹名称
      const trimmedName = folderName.trim();
      if (!/^[a-zA-Z0-9_\-\u4e00-\u9fa5]+$/.test(trimmedName)) {
        toast.warning($t('toolbar.folderNameValidation'));
        return;
      }

      const result = await projectActions.createFolder('', trimmedName);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error($t('toolbar.createFolderError') + ': ' + result.message);
      }
    } catch (error) {
      console.error('创建文件夹时发生错误:', error);
      toast.error(
        $t('toolbar.createFolderGeneralError') + ': ' + error.message,
      );
    }
  }

  async function saveFile() {
    if (!$activeFile) {
      toast.warning($t('toolbar.noFileToSave'));
      return;
    }

    console.log('保存文件:', $activeFile.name);

    try {
      // 获取当前活动的编辑器实例
      const currentEditor = editorManager.getEditor(
        $activeFile,
        $currentLanguage,
      );

      // 根据编辑器类型获取最新内容
      let updatedContent = $activeFile.content;

      if (currentEditor) {
        switch (currentEditor.type) {
          case editorManager.EDITOR_TYPES.CODE:
            // 代码编辑器：直接获取内容
            updatedContent = currentEditor.getContent();
            break;

          case editorManager.EDITOR_TYPES.BLOCKLY:
            // Blockly编辑器：获取工作区数据并格式化
            const workspaceData = await currentEditor.getWorkspaceData();
            if (workspaceData) {
              updatedContent = await formatBlocklyContent(
                $activeFile.name,
                workspaceData,
                $activeFile.content,
              );
            }
            break;

          case editorManager.EDITOR_TYPES.SETTINGS:
            // 设置面板不需要保存
            console.log($t('toolbar.settingsNotSaved'));
            return;

          default:
            console.warn($t('toolbar.unknownEditorType'));
        }
      }

      // 更新文件内容到store
      if (updatedContent !== $activeFile.content) {
        fileActions.updateFileContent($activeFile.id, updatedContent);
      }

      // 执行实际的文件保存操作
      await performFileSave($activeFile);
    } catch (error) {
      console.error('保存文件时发生错误:', error);
      toast.error($t('toolbar.saveGeneralError') + ': ' + error.message);
    }
  }
  /**
   * 保存工作区为Python文件
   * */
  async function saveAsPython() {
    //验证当前是否打开文件
    if (!$activeFile || $activeFile.content.length === 0) {
      toast.warning($t('toolbar.noFileToSave'));
      return;
    }
    //验证文件类型
    if (
      !$activeFile.name.endsWith('.py') &&
      !$activeFile.name.endsWith('.bly')
    ) {
      toast.warning($t('toolbar.fileTypeError'));
      return;
    }
    let fileName;
    let content;
    //验证文件类型，如果是Python文件，直接提供下载当前文件内容,如果是bly文件，获取工作区的Python代码框内容，提供下载
    if ($activeFile.name.endsWith('.py')) {
      // 提供下载当前文件内容
      fileName = $activeFile.name;
      content = $activeFile.content;
    } else if ($activeFile.name.endsWith('.bly')) {
      try {
        // 添加iframe存在性检查
        const blocklyWin = getBlocklyFrameWindow();
        if (!blocklyWin || !blocklyWin.BlocklyCodeAPI) {
          toast.warning($t('toolbar.blocklyNotReady'));
          console.error('Blockly frame状态:', {
            frameExists: !!blocklyWin,
            APIExists: blocklyWin?.BlocklyCodeAPI,
          });
          return;
        }

        // 直接获取Blockly翻译后的Python代码
        const fileContent = await blocklyWin.BlocklyCodeAPI.getPythonCode();
        fileName = $activeFile.name.replace(/\.bly$/i, '.py');
        content = fileContent;
      } catch (error) {
        console.error('导出Python失败:', error);
        toast.error($t('toolbar.crossFrameError'));
        return;
      }
    }

    // 下载Python代码
    if (fileName && content !== undefined) {
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      toast.success($t('toolbar.saveAsPythonSuccess'));
    }
  }

  /**
   * 保存工作区所有块为JSON文件
   * 注意：顶级块中包含子块信息，所以只需要导入顶级块，不需要导入子块，否则会出现块重复
   * */
  async function saveAsJSON() {
    if (!$activeFile) {
      toast.warning($t('toolbar.noFileToSave'));
      return;
    }
    if (!$activeFile.name.endsWith('.bly')) {
      toast.warning($t('toolbar.fileTypeError'));
      return;
    }

    try {
      const blocklyWin = getBlocklyFrameWindow();
      if (!blocklyWin?.Blockly?.Workspace) {
        toast.warning($t('toolbar.blocklyNotReady'));
        return;
      }
      const Blockly = blocklyWin.Blockly;
      const workspace = Blockly.getMainWorkspace();

      // 获取当前工作区的所有块
      const blocks = workspace.getAllBlocks(false);
      const topLevelBlocks = blocks.filter(block => !block.getParent());
      const workspaceData = blocklyActions.switchBlocksToJson(topLevelBlocks);

      // 创建下载
      const jsonString = JSON.stringify(workspaceData, null, 2);
      await fileActions.saveFileToPath(
        $activeFile.name.replace('.bly', '.json'),
        jsonString,
      );

      toast.success($t('toolbar.templateExportedSuccess'));
    } catch (error) {
      console.error('导出JSON失败:', error);
      toast.error($t('toolbar.exportError') + ': ' + error.message);
    }
  }

  /**
   * 导入JSON文件模板
   * 只需要导入顶级块，子块会自动导入
   * */
  async function importTemplate() {
    if (!$activeFile || !$activeFile.name.endsWith('.bly')) {
      toast.warning($t('toolbar.fileTypeError'));
      return;
    }
    try {
      // 创建隐藏的input元素触发文件选择
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';

      // 等待用户选择文件
      const file = await new Promise(resolve => {
        input.onchange = e => {
          const target = /** @type {HTMLInputElement} */ (e.target);
          resolve(target?.files && target.files[0] ? target.files[0] : null);
        };
        input.click();
      });

      if (!file) {
        toast.warning($t('toolbar.noFileSelected'));
        return;
      }

      // 读取文件内容
      const contents = await file.text();

      // 导入到Blockly
      const blocklyWin = getBlocklyFrameWindow();
      if (blocklyWin?.Blockly?.Workspace) {
        const Blockly = blocklyWin.Blockly;
        const mainWorkspace = Blockly.getMainWorkspace();
        const topLevelBlocks = blocklyActions.switchJsonToBlocks(contents);
        let blockCount = 0;
        // 修复：只处理顶级块
        for (let i = 0; i < topLevelBlocks.length; i++) {
          const block = topLevelBlocks[i];
          try {
            const state = Blockly.serialization.blocks.save(block);
            Blockly.serialization.blocks.append(state, mainWorkspace);
            blockCount++;
          } catch (e) {
            console.error('处理块时发生错误:', e);
          }
        }
        // 强制重绘工作区
        mainWorkspace.render();

        // 添加计数到提示信息
        toast.success(
          $t('toolbar.templateMergedSuccess', { count: blockCount }),
        );
      }
    } catch (error) {
      console.error('导入JSON失败:', error);
      const errorMsg =
        error instanceof SyntaxError
          ? $t('toolbar.invalidJsonFormat')
          : error.message;
      toast.error($t('toolbar.importError') + ': ' + errorMsg);
    }
  }

  /**
   * 格式化Blockly内容为适当的文件格式
   */
  async function formatBlocklyContent(
    fileName,
    workspaceData,
    existingContent,
  ) {
    // 检查是否是.bly文件
    if (isBlyFile(fileName)) {
      // 构建.bly文件格式
      let existingMetadata = {};

      // 尝试从现有内容中提取元数据
      try {
        const existingContentParsed = JSON.parse(existingContent || '{}');
        if (existingContentParsed.metadata) {
          existingMetadata = existingContentParsed.metadata;
          // 更新修改时间
          existingMetadata.modifiedAt = new Date().toISOString();
        }
      } catch {
        // 如果解析失败，使用默认元数据
      }

      // 如果没有现有元数据，创建默认元数据
      if (!existingMetadata.name) {
        existingMetadata = {
          name: fileName.replace('.bly', '') || '未命名项目',
          description: '',
          createdAt: new Date().toISOString(),
          modifiedAt: new Date().toISOString(),
          author: '',
          tags: [],
          blocklyVersion: 'unknown',
        };
      }

      const blyData = {
        version: '1.0',
        type: 'blockly-workspace',
        metadata: existingMetadata,
        workspace: workspaceData,
      };

      return JSON.stringify(blyData, null, 2);
    } else {
      // 普通的Blockly JSON格式
      return JSON.stringify(workspaceData, null, 2);
    }
  }

  /**
   * 执行文件保存操作
   */
  async function performFileSave(file) {
    // 如果是项目文件，直接保存到本地
    if (file.handle) {
      const result = await fileActions.saveFileToLocal(file);
      if (result.success) {
        toast.success($t('toolbar.fileSavedLocally'));
      } else {
        toast.error($t('toolbar.saveError') + ': ' + result.message);
      }
    }
    // 如果是新文件且有打开的项目，提示是否保存到项目
    else if (file.isNew && $hasProject) {
      try {
        const saveToProject = await dialog.confirm(
          $t('toolbar.saveToProject'),
          $t('file.saveFile'),
          $t('toolbar.savedToProject'),
          $t('toolbar.saveLocation'),
        );

        if (saveToProject) {
          // 保存到项目文件系统
          try {
            const result = await projectActions.createFile(
              '',
              file.name,
              file.content,
            );
            if (result.success) {
              // 更新文件状态，移除新文件标记并关联项目文件
              const projectFile = {
                ...file,
                isNew: false,
                modified: false,
                path: result.finalName,
                handle: result.handle,
              };

              openFiles.update(files =>
                files.map(f => (f.id === file.id ? projectFile : f)),
              );

              activeFile.update(current =>
                current?.id === file.id ? projectFile : current,
              );

              toast.success(
                $t('toolbar.savedToProject') + `: ${result.finalName}`,
              );
            } else {
              toast.error(
                $t('toolbar.saveToProjectFailed') + ': ' + result.message,
              );
            }
          } catch (error) {
            console.error('保存到项目时发生错误:', error);
            toast.error(
              $t('toolbar.saveToProjectError') + ': ' + error.message,
            );
          }
        } else {
          // 选择保存位置
          try {
            const result = await fileActions.saveNewFile(file);
            if (result.success) {
              toast.success(result.message);
            } else {
              toast.error($t('toolbar.saveError') + ': ' + result.message);
            }
          } catch (error) {
            console.error('选择位置保存失败:', error);
            if (error.message.includes('用户取消')) {
              // 用户取消操作，不显示错误
              toast.info($t('toolbar.cancelSave'));
            } else if (
              error.message.includes('不支持') ||
              error.message.includes('安全上下文')
            ) {
              await dialog.error(
                $t('toolbar.saveFeatureUnavailable') +
                  ': ' +
                  error.message +
                  '\n\n' +
                  $t('toolbar.saveFeatureRecommendation'),
              );
            } else {
              toast.error(
                $t('toolbar.saveGeneralError') + ': ' + error.message,
              );
            }
          }
        }
      } catch {
        // 用户取消了操作
      }
    }
    // 如果是新文件且没有项目，选择保存位置
    else if (file.isNew) {
      try {
        const result = await fileActions.saveNewFile(file);
        if (result.success) {
          toast.success(result.message);
        } else {
          toast.error($t('toolbar.saveError') + ': ' + result.message);
        }
      } catch (error) {
        console.error('选择位置保存失败:', error);
        if (error.message.includes('用户取消')) {
          // 用户取消操作，不显示错误
          toast.info($t('toolbar.cancelSave'));
        } else if (
          error.message.includes('不支持') ||
          error.message.includes('安全上下文')
        ) {
          toast.error(
            $t('toolbar.saveFeatureUnavailable') +
              ': ' +
              error.message +
              '\n\n' +
              $t('toolbar.saveFeatureRecommendation'),
          );
        } else {
          toast.error($t('toolbar.saveGeneralError') + ': ' + error.message);
        }
      }
    }
    // 其他情况保存到内存
    else {
      fileActions.saveFileToTree(file);
      toast.success($t('toolbar.saveToMemory'));
    }
  }

  async function newBlock() {
    openBlockEditor();
  }
  async function editBlock() {}
  async function deleteBlock() {}

  function base64Utf8(input) {
    try {
      const bytes = new TextEncoder().encode(String(input ?? ''));
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    } catch {
      return btoa(unescape(encodeURIComponent(String(input ?? ''))));
    }
  }

  function quoteCmdArg(value) {
    const s = String(value ?? '');
    if (!s) return '""';
    return `"${s.replace(/"/g, '\\"')}"`;
  }

  function buildPythonInvokerFromSettings() {
    const cfg = /** @type {any} */ (get(settings)?.interpreter || {});
    const interpreterType = cfg.interpreterType || 'local';
    const pythonPath = cfg.pythonPath || '';
    const condaPath = cfg.condaPath || '';
    const condaEnv = cfg.condaEnv || 'base';

    if (interpreterType === 'conda') {
      const condaExe = condaPath || 'conda.exe';
      const condaQuoted = condaExe.includes(' ')
        ? quoteCmdArg(condaExe)
        : condaExe;
      const pythonExe = pythonPath
        ? pythonPath.includes(' ')
          ? quoteCmdArg(pythonPath)
          : pythonPath
        : 'python';
      return `${condaQuoted} run -n ${condaEnv} ${pythonExe}`;
    }

    if (pythonPath) {
      return pythonPath.includes(' ') ? quoteCmdArg(pythonPath) : pythonPath;
    }

    return 'python';
  }

  async function buildSimulatorEnvPrefix() {
    const cfg = /** @type {any} */ (get(settings)?.interpreter || {});
    if (!cfg?.enableSimulatorLib) return '';
    const api = globalThis?.electronAPI;
    const res = await api?.getPythonLibsPath?.();
    const pythonLibsPath = res?.pythonLibsPath;
    if (!pythonLibsPath) return '';

    const platform = res?.platform || 'win32';
    if (platform === 'win32') {
      // cmd.exe env: set "PYTHONPATH=...;%PYTHONPATH%" & <cmd>
      return `set "PYTHONPATH=${pythonLibsPath};%PYTHONPATH%" & `;
    }
    // bash env: PYTHONPATH="...:$PYTHONPATH" <cmd>
    return `PYTHONPATH=${quoteCmdArg(`${pythonLibsPath}:$PYTHONPATH`)} `;
  }

  async function runPythonCodeViaTempFile(code) {
    const api = globalThis?.electronAPI;
    if (!api?.writeTempFile) {
      throw new Error('临时文件服务不可用，请重启应用');
    }

    const res = await api.writeTempFile({
      content: String(code ?? ''),
      extension: 'py',
    });
    if (!res?.success || !res?.filePath) {
      throw new Error(res?.error || '创建临时脚本失败');
    }

    const python = buildPythonInvokerFromSettings();
    const envPrefix = await buildSimulatorEnvPrefix();
    const fp = String(res.filePath);

    // Ensure cleanup after python finishes.
    const platform = res?.platform || 'win32';
    const cleanup =
      platform === 'win32'
        ? ` & del /f /q ${quoteCmdArg(fp)}`
        : ` ; rm -f ${quoteCmdArg(fp)}`;

    await terminalAPI.sendCommand(
      `${envPrefix}${python} ${quoteCmdArg(fp)}${cleanup}`,
    );
  }

  async function runCode() {
    if ($activeFile) {
      console.log('运行代码:', $activeFile.name);

      const fileName = $activeFile.name.toLowerCase();
      if (fileName.endsWith('.bly')) {
        // 获取对应的编辑器实例
        const editor = editorManager.getEditor($activeFile, $currentLanguage);
        if (!editor || !editor.instance) {
          toast.error('找不到Blockly编辑器实例');
          return;
        }

        try {
          // 获取Python代码
          const pythonCode = await new Promise((resolve, reject) => {
            // 预检iframe状态
            if (!editor.instance?.contentWindow) {
              reject(new Error('Blockly编辑器未就绪'));
              return;
            }

            const handleMessage = event => {
              if (event.data?.type === 'python-code-data') {
                window.removeEventListener('message', handleMessage);
                clearTimeout(timeoutId);
                const { success, code, error } = event.data.data;
                if (success) {
                  resolve(code);
                } else {
                  reject(new Error(error));
                }
              }
            };

            window.addEventListener('message', handleMessage);

            // 发送获取代码请求
            editor.instance.contentWindow.postMessage(
              {
                type: 'get-python-code',
                timestamp: Date.now(), // 添加时间戳用于调试
              },
              '*',
            );

            // 设置超时
            const timeoutId = setTimeout(() => {
              window.removeEventListener('message', handleMessage);
              reject(new Error('获取Python代码超时2秒'));
            }, 2000);
          });

          // 更安全：先写临时文件，再运行并在结束后删除
          await runPythonCodeViaTempFile(pythonCode);
        } catch (error) {
          console.error('代码执行错误:', error);
          toast.error('执行失败: ' + error.message);
        }
      } else if (fileName.endsWith('.py')) {
        try {
          const python = buildPythonInvokerFromSettings();
          const envPrefix = await buildSimulatorEnvPrefix();
          const filePath = $activeFile.path;
          if (filePath) {
            await terminalAPI.sendCommand(
              `${envPrefix}${python} ${quoteCmdArg(filePath)}`,
            );
          } else {
            await runPythonCodeViaTempFile($activeFile.content);
          }
        } catch (error) {
          console.error('代码执行错误:', error);
          toast.error('执行失败: ' + error.message);
        }
      } else if (fileName.endsWith('.js')) {
        try {
          // JavaScript代码执行
          try {
            const executionResult = eval($activeFile.content);
            // 使用终端面板显示结果
            const filePath = $activeFile.path || $activeFile.name;
            terminalAPI.addResult(filePath, {
              success: true,
              output:
                typeof executionResult === 'undefined'
                  ? '代码执行成功，无输出'
                  : String(executionResult),
            });
          } catch (error) {
            const filePath = $activeFile.path || $activeFile.name;
            terminalAPI.addResult(filePath, {
              success: false,
              error: error.message,
            });
            throw error;
          }
        } catch (error) {
          console.error('代码执行错误:', error);
          toast.error($t('toolbar.codeExecutionError') + ': ' + error.message);
        }
      } else {
        toast.warning('不支持执行当前类型的文件');
      }
    } else {
      toast.warning($t('toolbar.selectFile'));
    }
  }

  async function closeProject() {
    if (!$hasProject) {
      toast.warning($t('toolbar.noOpenProject'));
      return;
    }

    try {
      const confirmClose = await dialog.confirm(
        $t('toolbar.confirmCloseProject'),
        $t('toolbar.closeProject'),
        $t('common.ok'),
        $t('common.cancel'),
      );

      if (confirmClose) {
        const result = await projectActions.closeProject();
        if (result.success) {
          toast.success(result.message);
        } else {
          toast.error($t('toolbar.closeProjectFailed') + ': ' + result.message);
        }
      }
    } catch (error) {
      console.error('关闭项目时发生错误:', error);
      toast.error(
        $t('toolbar.closeProjectError') +
          ': ' +
          (error?.message || '用户取消或未知错误'),
      );
    }
  }

  async function showAbout() {
    await dialog.alert($t('toolbar.about'), $t('help.about'));
  }

  function consume(event) {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation?.();
    // 兼容某些浏览器/环境
    event.returnValue = false;
  }

  // 键盘快捷键处理
  function handleKeydown(event) {
    if (event.ctrlKey) {
      switch (event.key) {
        case 'n':
          consume(event);
          if (event.shiftKey) {
            newFolder();
          } else {
            newFile();
          }
          break;
        case 'p':
          if (event.shiftKey) {
            consume(event);
            newProject();
          }
          break;
        case 'o':
          if (event.shiftKey) {
            consume(event);
            openProject();
          }
          break;
        case 'w':
          if (event.shiftKey) {
            if (event.ctrlKey) {
              switch (event.key) {
                case 'n':
                  consume(event);
                  if (event.shiftKey) {
                    newFolder();
                  } else {
                    newFile();
                  }
                  break;
                case 's':
                case 'S':
                  consume(event);
                  saveFile();
                  break;
                case 'b':
                  consume(event);
                  toggleSidebar();
                  break;
              }
            }
          }
          break;
        case 's':
        case 'S':
          consume(event);
          saveFile();
          break;
        case 'b':
          consume(event);
          toggleSidebar();
          break;
      }
    } else if (event.key === 'F5') {
      consume(event);
      runCode();
    }
  }

  // 唤醒自定义参数的1窗口
  async function modifyParams() {
    try {
      // 动态导入 paramsSetter 组件和 mount 函数
      const { default: ParamsSetter } = await import(
        '../../params/paramsSetter.svelte'
      );
      const { mount, unmount } = await import('svelte');

      // 等待参数解析完成
      const paramsAnalysis = (await import('../../params/paramsAnalysis.js'))
        .default;
      await paramsAnalysis.parseAllParams();

      // 创建模态框容器
      const modal = document.createElement('div');
      modal.style.position = 'fixed';
      modal.style.top = '50px';
      modal.style.left = '50px';
      modal.style.width = '80%';
      modal.style.height = '80%';
      modal.style.backgroundColor = 'white';
      modal.style.border = '2px solid #333';
      modal.style.zIndex = '9999';
      modal.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
      modal.style.overflow = 'hidden';

      // 添加关闭按钮
      const closeBtn = document.createElement('button');
      closeBtn.textContent = '×';
      closeBtn.style.position = 'absolute';
      closeBtn.style.top = '10px';
      closeBtn.style.right = '10px';
      closeBtn.style.zIndex = '10000';
      closeBtn.style.background = 'none';
      closeBtn.style.border = 'none';
      closeBtn.style.fontSize = '24px';
      closeBtn.style.cursor = 'pointer';
      closeBtn.style.padding = '0';
      closeBtn.style.width = '30px';
      closeBtn.style.height = '30px';
      closeBtn.style.display = 'flex';
      closeBtn.style.alignItems = 'center';
      closeBtn.style.justifyContent = 'center';
      closeBtn.style.borderRadius = '50%';

      // 使用 CSS 类来处理悬停效果，避免直接修改样式属性
      closeBtn.style.transition = 'background-color 0.2s ease';

      // 通过添加和移除 CSS 类来处理悬停效果
      closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.backgroundColor = '#f0f0f0';
      });

      closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.backgroundColor = 'transparent';
      });

      // 定义关闭窗口的处理函数
      let paramsInstance; // 保存组件实例引用
      const closeWindow = () => {
        try {
          if (paramsInstance) {
            // 使用 Svelte 5 的 unmount 方法
            unmount(paramsInstance);
          }
        } catch (err) {
          console.error('销毁组件时出错:', err);
        }
        if (document.body.contains(modal)) {
          document.body.removeChild(modal);
        }
      };

      closeBtn.onclick = closeWindow;

      modal.appendChild(closeBtn);
      document.body.appendChild(modal);

      // 在模态框中挂载参数设置组件，并传递关闭回调
      setTimeout(() => {
        paramsInstance = mount(ParamsSetter, {
          target: modal,
          props: {
            onClose: closeWindow, // 传递关闭回调函数
          },
        });
      }, 0);

      // 点击模态框外部关闭
      modal.addEventListener('click', e => {
        if (e.target === modal) {
          closeWindow();
        }
      });

      toast.success('参数窗口创建完成');
    } catch (error) {
      toast.error('打开参数设置窗口失败: ' + error.message);
    }
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="menubar" on:click={closeAllMenus} on:keydown={handleKeydown}>
  <!-- 网站图标 -->
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div
    class="site-logo"
    title={$t('toolbar.aboutTitle')}
    on:click|stopPropagation={showAbout}
  >
    <img src={logoSrc} alt="PrintFlow3D 流程建模软件" class="logo-icon" />
    <span class="logo-text">PrintFlow</span>
  </div>

  {#each menus as menu}
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="menu-item" on:click|stopPropagation={() => toggleMenu(menu.id)}>
      <span class="menu-title">
        {menu.title}
        <ChevronDown
          size={12}
          class="chevron {openMenus[menu.id] ? 'rotated' : ''}"
        />
      </span>

      {#if openMenus[menu.id]}
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <div class="dropdown-menu" on:click|stopPropagation>
          {#each menu.items as item}
            {#if item.label === '---'}
              <!-- 分隔线 -->
              <div class="menu-separator"></div>
            {:else}
              <!-- svelte-ignore a11y-click-events-have-key-events -->
              <!-- svelte-ignore a11y-no-static-element-interactions -->
              <div
                class="menu-option"
                on:click={() => executeAction(item.action)}
              >
                <div class="option-content">
                  <svelte:component this={item.icon} size={14} />
                  <span class="option-label">{item.label}</span>
                </div>
                {#if item.shortcut}
                  <span class="shortcut">{item.shortcut}</span>
                {/if}
              </div>
            {/if}
          {/each}
        </div>
      {/if}
    </div>
  {/each}

  {#if hasWindowControls}
    <div class="window-controls" on:click|stopPropagation>
      <button class="win-btn" aria-label="Minimize" on:click={handleMinimize}>
        <Minus size={12} />
      </button>
      <button class="win-btn" aria-label="Maximize" on:click={handleMaximize}>
        <Square size={12} />
      </button>
      <button class="win-btn close" aria-label="Close" on:click={handleClose}>
        <X size={12} />
      </button>
    </div>
  {/if}
</div>

<style>
  .menubar {
    display: flex;
    align-items: center;
    background: var(--theme-panelBackground);
    border-bottom: 1px solid var(--theme-border);
    padding: 0 4px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      sans-serif;
    font-size: 13px;
    -webkit-user-select: none;
    user-select: none;
    position: relative;
    z-index: 1000;
    -webkit-app-region: drag;
  }

  .site-logo {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    border-right: 1px solid var(--theme-border);
    margin-right: 4px;
    -webkit-app-region: no-drag;
    transform: translateY(2px);
  }

  .site-logo:hover {
    background-color: var(--theme-hover);
  }

  .logo-icon {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }

  .logo-text {
    color: var(--theme-text);
    font-weight: 600;
    font-size: 13px;
    white-space: nowrap;
  }

  .menu-item {
    position: relative;
    display: flex;
    align-items: center;
    -webkit-app-region: no-drag;
  }

  .menu-title {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 10px;
    color: var(--theme-text);
    cursor: pointer;
    transition: background-color 0.2s ease;
  }

  .menu-title:hover {
    background-color: var(--theme-hover);
  }

  .menu-item:focus-within .menu-title,
  .menu-item .menu-title:focus {
    background-color: var(--theme-accent);
    color: white;
  }

  :global(.chevron) {
    transition: transform 0.2s ease;
  }

  :global(.chevron.rotated) {
    transform: rotate(180deg);
  }

  .dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    background-color: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    min-width: 220px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
    border-radius: 10px;
    white-space: nowrap;
    padding: 6px;
    gap: 4px;
    z-index: 1001;
    display: flex;
    flex-direction: column;
  }

  .menu-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    color: var(--theme-text);
    cursor: pointer;
    transition: background-color 0.2s ease;
    gap: 18px;
    border-radius: 8px;
  }

  .menu-option:hover {
    background-color: var(--theme-hover);
  }

  .menu-separator {
    height: 1px;
    background-color: var(--theme-border);
    margin: 6px 4px;
  }

  .option-content {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 400;
  }

  .option-label {
    font-size: 13px;
  }

  .shortcut {
    font-size: 11px;
    color: var(--theme-secondaryText);
    min-width: 56px;
    text-align: right;
  }

  .window-controls {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    -webkit-app-region: no-drag;
  }

  .win-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 28px;
    border: none;
    background: transparent;
    color: var(--theme-text);
    border-radius: 6px;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  .win-btn:hover {
    background-color: var(--theme-hover);
  }

  .win-btn.close:hover {
    background-color: #e81123;
    color: white;
  }

  @media (max-width: 768px) {
    .menubar {
      padding: 0 8px;
    }

    .site-logo {
      padding: 6px 8px;
    }

    .menu-title {
      padding: 6px 8px;
    }

    .dropdown-menu {
      min-width: 200px;
    }

    .shortcut {
      display: none;
    }
  }
</style>
