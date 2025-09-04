<!-- 状态栏组件 -->
<script>
  import { FileText, Terminal as TerminalIcon } from 'lucide-svelte';
  import { getContext } from 'svelte';
  import {
    activeFile,
    currentLanguage,
    languageActions,
  } from '../../core/stores/index.js';
  import LanguageSelector from '../basic/LanguageSelector.svelte';
  import { t } from '../../features/settings/i18n/index.js';

  $: currentFile = $activeFile;
  $: fileType = currentFile
    ? currentFile.name.split('.').pop().toUpperCase()
    : '';
  $: lineCount =
    currentFile && currentFile.content
      ? currentFile.content.split('\n').length
      : 0;

  // 处理语言切换
  function handleLanguageChange(event) {
    const { language } = event.detail;
    languageActions.setLanguage(language);
  }

  // 终端面板切换
  const terminalAPI = getContext('terminalAPI');
  function toggleTerminal() {
    if (terminalAPI && terminalAPI.toggleTerminal) {
      terminalAPI.toggleTerminal();
    }
  }
</script>

<div class="status-bar">
  <div class="status-left">
    <button
      class="terminal-toggle"
      on:click={toggleTerminal}
      title={$t('toolbar.runPanel') || '终端'}
    >
      <TerminalIcon size={14} />
    </button>
    {#if currentFile}
      <span>
        <FileText size={14} />
        {currentFile.name}
      </span>
    {:else}
      <span>{$t('statusBar.ready')}</span>
    {/if}
  </div>

  <div class="status-right">
    {#if currentFile}
      <span>{$t('statusBar.lines', { count: lineCount })}</span>
      <LanguageSelector
        value={$currentLanguage}
        on:change={handleLanguageChange}
      />
    {/if}
  </div>
</div>

<style>
  .status-left {
    display: flex;
    gap: 10px;
  }

  .status-right {
    display: flex;
    gap: 15px;
  }

  .status-bar span {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .terminal-toggle {
    background: transparent;
    border: none;
    color: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 3px;
    cursor: pointer;
    padding: 0;
  }

  .terminal-toggle:hover {
    background: rgba(255, 255, 255, 0.15);
  }
</style>
