<!-- 代码编辑器组件 -->
<script>
  import { onMount, onDestroy } from 'svelte';
  import loader from '@monaco-editor/loader';
  import {
    settings,
    settingsActions,
  } from '../../features/settings/settingsStore.js';
  import { getEditorThemeForTheme } from '../../features/settings/themes/themes.js';
  import { dialog } from '../../core/stores/index.js';

  export let file;

  let editorContainer;
  let editor;
  let monaco;
  let currentSettings = {};
  let updateTimeout;

  // 订阅设置变化
  settings.subscribe(value => {
    currentSettings = value;
    // 如果编辑器已初始化，应用新设置
    if (editor && monaco) {
      applyEditorSettings();
    }
  });

  onMount(async () => {
    // 加载设置
    settingsActions.loadSettings();

    // 配置 Monaco Editor
    loader.config({
      paths: {
        vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs',
      },
    });

    try {
      monaco = await loader.init();

      // 获取编辑器配置
      const editorConfig = getEditorConfig();

      // 创建编辑器实例
      editor = monaco.editor.create(editorContainer, {
        value: file.content || '',
        language: getLanguageFromFileName(file.name),
        ...editorConfig,
      });

      // 监听内容变化
      editor.onDidChangeModelContent(() => {
        const value = editor.getValue();
        // 更新文件内容并标记为已修改
        if (file.content !== value) {
          file.content = value;
          // 使用防抖来避免频繁更新
          clearTimeout(updateTimeout);
          updateTimeout = setTimeout(async () => {
            const { fileActions } = await import('../../core/stores/index.js');
            fileActions.updateFileContent(file.id, value);
          }, 300);
        }
      });

      // 添加快捷键
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
        saveFile();
      });
    } catch (error) {
      console.error('Monaco Editor 初始化失败:', error);
    }
  });

  // 获取编辑器配置
  function getEditorConfig() {
    const editorSettings = currentSettings.editor || {};
    const generalSettings = currentSettings.general || {};

    // 根据常见设置中的主题获取对应的编辑器主题
    const editorTheme = generalSettings.theme
      ? getEditorThemeForTheme(generalSettings.theme)
      : 'vs-dark';

    return {
      theme: editorTheme,
      fontSize: editorSettings.fontSize || 14,
      fontFamily:
        editorSettings.fontFamily ||
        'Consolas, Monaco, "Courier New", monospace',
      lineNumbers: editorSettings.lineNumbers || 'on',
      wordWrap: editorSettings.wordWrap || 'on',
      tabSize: editorSettings.tabSize || 2,
      insertSpaces:
        editorSettings.insertSpaces !== undefined
          ? editorSettings.insertSpaces
          : true,
      minimap: {
        enabled:
          editorSettings.minimap !== undefined ? editorSettings.minimap : true,
      },
      renderWhitespace: editorSettings.renderWhitespace || 'selection',
      cursorBlinking: editorSettings.cursorBlinking || 'smooth',
      cursorSmoothCaretAnimation:
        editorSettings.cursorSmoothCaretAnimation !== undefined
          ? editorSettings.cursorSmoothCaretAnimation
          : true,
      smoothScrolling:
        editorSettings.smoothScrolling !== undefined
          ? editorSettings.smoothScrolling
          : true,
      mouseWheelZoom:
        editorSettings.mouseWheelZoom !== undefined
          ? editorSettings.mouseWheelZoom
          : true,
      scrollBeyondLastLine:
        editorSettings.scrollBeyondLastLine !== undefined
          ? editorSettings.scrollBeyondLastLine
          : false,
      automaticLayout:
        editorSettings.automaticLayout !== undefined
          ? editorSettings.automaticLayout
          : true,
      'bracketPairColorization.enabled':
        editorSettings.bracketPairColorization !== undefined
          ? editorSettings.bracketPairColorization
          : true,
      formatOnSave:
        editorSettings.formatOnSave !== undefined
          ? editorSettings.formatOnSave
          : false,
      formatOnPaste:
        editorSettings.formatOnPaste !== undefined
          ? editorSettings.formatOnPaste
          : false,
      autoClosingBrackets:
        editorSettings.autoClosingBrackets || 'languageDefined',
      autoClosingQuotes: editorSettings.autoClosingQuotes || 'languageDefined',
      autoIndent: editorSettings.autoIndent || 'advanced',
      quickSuggestions:
        editorSettings.quickSuggestions !== undefined
          ? editorSettings.quickSuggestions
          : true,
      parameterHints: {
        enabled:
          editorSettings.parameterHints !== undefined
            ? editorSettings.parameterHints
            : true,
      },
      folding:
        editorSettings.folding !== undefined ? editorSettings.folding : true,
      foldingStrategy: editorSettings.foldingStrategy || 'auto',
      showFoldingControls: editorSettings.showFoldingControls || 'mouseover',
      unfoldOnClickAfterEndOfLine:
        editorSettings.unfoldOnClickAfterEndOfLine !== undefined
          ? editorSettings.unfoldOnClickAfterEndOfLine
          : true,
      links: editorSettings.links !== undefined ? editorSettings.links : true,
      colorDecorators:
        editorSettings.colorDecorators !== undefined
          ? editorSettings.colorDecorators
          : true,
      codeLens:
        editorSettings.codeLens !== undefined ? editorSettings.codeLens : true,
      occurrencesHighlight:
        editorSettings.occurrencesHighlight !== undefined
          ? editorSettings.occurrencesHighlight
          : true,
      selectionHighlight:
        editorSettings.selectionHighlight !== undefined
          ? editorSettings.selectionHighlight
          : true,
      'semanticHighlighting.enabled':
        editorSettings.semanticHighlighting !== undefined
          ? editorSettings.semanticHighlighting
          : true,
      hover: {
        enabled:
          editorSettings.hover !== undefined ? editorSettings.hover : true,
      },
      contextmenu:
        editorSettings.contextmenu !== undefined
          ? editorSettings.contextmenu
          : true,
      mouseWheelScrollSensitivity:
        editorSettings.mouseWheelScrollSensitivity || 1,
      fastScrollSensitivity: editorSettings.fastScrollSensitivity || 5,
    };
  }

  // 应用编辑器设置
  function applyEditorSettings() {
    if (!editor || !monaco) return;

    const config = getEditorConfig();

    // 更新编辑器选项
    editor.updateOptions(config);
  }

  onDestroy(() => {
    if (editor) {
      editor.dispose();
    }
  });

  // 当文件变化时更新编辑器内容
  $: if (editor && file) {
    const currentValue = editor.getValue();
    if (currentValue !== file.content) {
      editor.setValue(file.content || '');
      editor.setModel(
        monaco.editor.createModel(
          file.content || '',
          getLanguageFromFileName(file.name),
        ),
      );
    }
  }

  function getLanguageFromFileName(fileName) {
    const ext = fileName.split('.').pop().toLowerCase();
    const languageMap = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      html: 'html',
      htm: 'html',
      css: 'css',
      scss: 'scss',
      sass: 'scss',
      less: 'less',
      json: 'json',
      xml: 'xml',
      md: 'markdown',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'c',
      cs: 'csharp',
      php: 'php',
      rb: 'ruby',
      go: 'go',
      rs: 'rust',
      sql: 'sql',
      sh: 'shell',
      yml: 'yaml',
      yaml: 'yaml',
    };

    return languageMap[ext] || 'plaintext';
  }

  async function saveFile() {
    console.log('保存文件:', file.name);

    try {
      // 动态导入相关stores
      const { fileActions, hasProject } = await import(
        '../../core/stores/index.js'
      );

      // 如果是项目文件，直接保存到本地
      if (file.handle) {
        const result = await fileActions.saveFileToLocal(file);
        if (result.success) {
          console.log('文件保存成功:', result.message);
        } else {
          await dialog.error('保存失败: ' + result.message);
        }
      }
      // 如果是新文件，根据是否有项目决定保存方式
      else if (file.isNew) {
        // 检查是否有项目
        let isProjectOpen = false;
        hasProject.subscribe(value => {
          isProjectOpen = value;
        })();

        if (isProjectOpen) {
          try {
            const saveToProject = await dialog.confirm(
              '是否将文件保存到当前项目中？\n点击"确定"保存到项目，点击"取消"选择其他位置。',
              '保存文件',
              '保存到项目',
              '选择位置',
            );

            if (saveToProject) {
              fileActions.saveFileToTree(file);
              console.log('文件已保存到项目');
            } else {
              const result = await fileActions.saveNewFile(file);
              if (result.success) {
                console.log('文件保存成功:', result.message);
                // 更新当前文件引用
                Object.assign(file, result.file);
              } else {
                await dialog.error('保存失败: ' + result.message);
              }
            }
          } catch {
            // 用户取消了操作
          }
        } else {
          const result = await fileActions.saveNewFile(file);
          if (result.success) {
            console.log('文件保存成功:', result.message);
            // 更新当前文件引用
            Object.assign(file, result.file);
          } else {
            await dialog.error('保存失败: ' + result.message);
          }
        }
      }
      // 其他情况保存到内存
      else {
        fileActions.saveFileToTree(file);
        console.log('文件已保存到内存');
      }
    } catch (error) {
      console.error('保存文件时发生错误:', error);
      await dialog.error('保存文件时发生错误: ' + error.message);
    }
  }
</script>

<div bind:this={editorContainer} style="width: 100%; height: 100%;"></div>
