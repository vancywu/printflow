<!-- 从原文件移动过来 -->
<script>
  import { onMount, onDestroy } from 'svelte';
  import loader from '@monaco-editor/loader';
  import {
    settings,
    settingsActions,
  } from '../../features/settings/settingsStore.js';
  import { getEditorThemeForTheme } from '../../features/settings/themes/themes.js';

  export let file;

  let editorContainer;
  let editor;
  let monaco;
  let currentSettings = {};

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
        // TODO: 更新文件内容 添加防抖逻辑
        file.content = value;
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

  function saveFile() {
    console.log('保存文件:', file.name);
    // TODO: 添加实际的保存逻辑
  }
</script>

<div bind:this={editorContainer} style="width: 100%; height: 100%;"></div>
