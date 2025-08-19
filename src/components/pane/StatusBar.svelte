<!-- 状态栏组件 -->
<script>
  import { FileText } from 'lucide-svelte';
  import { activeFile } from '../../core/stores/index.js';

  $: currentFile = $activeFile;
  $: fileType = currentFile
    ? currentFile.name.split('.').pop().toUpperCase()
    : '';
  $: lineCount =
    currentFile && currentFile.content
      ? currentFile.content.split('\n').length
      : 0;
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
      <span>{fileType}</span>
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
