<!--
  以下是由AI生成的作为参考的代码，后续根据实际需求进行修改
-->
<script>
  import { Search, X } from 'lucide-svelte';
  // 搜索面板相关状态
  let searchQuery = '';
  let matchCase = false;
  let wholeWord = false;
  let useRegex = false;
  let searchResults = [];
  let isSearching = false;

  // 搜索功能
  function performSearch() {
    if (!searchQuery.trim()) return;

    isSearching = true;
    // 这里可以实现实际的搜索逻辑
    setTimeout(() => {
      searchResults = [
        { file: 'example.js', line: 12, text: '示例搜索结果' },
        { file: 'test.svelte', line: 25, text: '另一个搜索结果' },
      ];
      isSearching = false;
    }, 500);
  }

  function clearSearch() {
    searchQuery = '';
    searchResults = [];
  }

  // 键盘事件处理
  function handleKeydown(event) {
    if (event.key === 'Enter') {
      performSearch();
    }
  }
</script>

<div class="search-panel">
  <div class="search-input-container">
    <input
      type="text"
      bind:value={searchQuery}
      placeholder="搜索文件内容..."
      class="search-input"
      on:keydown={handleKeydown}
    />
    <div class="search-actions">
      <button
        class="search-button"
        on:click={performSearch}
        disabled={!searchQuery.trim()}
        title="开始搜索"
      >
        <Search size={12} />
      </button>
      <button
        class="clear-button"
        on:click={clearSearch}
        disabled={!searchQuery}
        title="清除搜索"
      >
        <X size={12} />
      </button>
    </div>
  </div>

  <div class="search-options">
    <label class="option-label">
      <input type="checkbox" bind:checked={matchCase} />
      <span>匹配大小写</span>
    </label>
    <label class="option-label">
      <input type="checkbox" bind:checked={wholeWord} />
      <span>全字匹配</span>
    </label>
    <label class="option-label">
      <input type="checkbox" bind:checked={useRegex} />
      <span>使用正则表达式</span>
    </label>
  </div>

  <div class="search-results">
    {#if isSearching}
      <div class="loading">正在搜索...</div>
    {:else if searchResults.length > 0}
      <div class="results-header">
        找到 {searchResults.length} 个结果
      </div>
      {#each searchResults as result}
        <div class="result-item">
          <div class="result-file">{result.file}</div>
          <div class="result-line">第 {result.line} 行</div>
          <div class="result-text">{result.text}</div>
        </div>
      {/each}
    {:else if searchQuery}
      <div class="no-results">未找到匹配结果</div>
    {/if}
  </div>
</div>

<style>
  .search-panel {
    padding: 12px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .search-input-container {
    position: relative;
    margin-bottom: 12px;
  }

  .search-input {
    width: 100%;
    padding: 8px 60px 8px 8px;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    border-radius: 3px;
    font-size: 13px;
  }

  .search-input:focus {
    outline: none;
    border-color: var(--theme-accent);
  }

  .search-actions {
    position: absolute;
    right: 4px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    gap: 4px;
  }

  .search-button,
  .clear-button {
    background: none;
    border: none;
    color: var(--theme-text);
    cursor: pointer;
    padding: 4px;
    border-radius: 2px;
    font-size: 12px;
  }

  .search-button:hover,
  .clear-button:hover {
    background: var(--theme-hover);
  }

  .search-button:disabled,
  .clear-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .search-options {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 16px;
  }

  .option-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--theme-text);
    cursor: pointer;
  }

  .option-label input[type='checkbox'] {
    accent-color: var(--theme-accent);
  }

  .search-results {
    flex: 1;
    overflow-y: auto;
  }

  .results-header {
    font-size: 12px;
    color: var(--theme-secondaryText);
    margin-bottom: 8px;
    padding: 4px 0;
    border-bottom: 1px solid var(--theme-border);
  }

  .result-item {
    padding: 8px;
    border: 1px solid var(--theme-border);
    border-radius: 3px;
    margin-bottom: 4px;
    background: var(--theme-secondaryBackground);
    cursor: pointer;
  }

  .result-item:hover {
    background: var(--theme-hover);
  }

  .result-file {
    font-size: 12px;
    color: #4ec9b0;
    margin-bottom: 2px;
  }

  .result-line {
    font-size: 11px;
    color: var(--theme-secondaryText);
    margin-bottom: 4px;
  }

  .result-text {
    font-size: 13px;
    color: var(--theme-text);
    font-family: 'Consolas', 'Monaco', monospace;
  }

  .loading,
  .no-results {
    text-align: center;
    color: var(--theme-secondaryText);
    font-size: 13px;
    padding: 20px;
  }
</style>
