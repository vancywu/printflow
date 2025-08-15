<script>
  import { onMount, onDestroy } from 'svelte';
  import loader from '@monaco-editor/loader';

  export let file;

  let editorContainer;
  let editor;
  let monaco;

  onMount(async () => {
    // 配置 Monaco Editor
    loader.config({
      paths: {
        vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs',
      },
    });

    try {
      monaco = await loader.init();

      // 创建编辑器实例
      editor = monaco.editor.create(editorContainer, {
        value: file.content || '',
        language: getLanguageFromFileName(file.name),
        theme: 'vs-dark',
        fontSize: 14,
        lineNumbers: 'on',
        wordWrap: 'on',
        automaticLayout: true,
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        renderWhitespace: 'selection',
        tabSize: 2,
        insertSpaces: true,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        smoothScrolling: true,
        mouseWheelZoom: true,
      });

      // 监听内容变化
      editor.onDidChangeModelContent(() => {
        const value = editor.getValue();
        // 更新文件内容（TODO: 添加防抖逻辑）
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
