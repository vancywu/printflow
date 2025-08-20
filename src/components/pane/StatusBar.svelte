<!-- 状态栏组件 -->
<script>
  import { FileText } from 'lucide-svelte';
  import {
    activeFile,
    currentLanguage,
    languageActions,
  } from '../../core/stores/index.js';
  import LanguageSelector from '../basic/LanguageSelector.svelte';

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
</script>

<div class="status-bar">
  <div class="status-left">
    {#if currentFile}
      <span>
        <FileText size={14} />
        {currentFile.name}
      </span>
    {:else}
      <span>就绪</span>
    {/if}
  </div>

  <div class="status-right">
    {#if currentFile}
      <span>{lineCount} 行</span>
      <span>UTF-8</span>
      <span>LF</span>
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
</style>
