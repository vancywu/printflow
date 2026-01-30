<!-- 语言选择器组件 -->
<script>
  import { createEventDispatcher } from 'svelte';
  import { ChevronDown } from 'lucide-svelte';
  import {
    supportedLanguages,
    currentLanguage,
    getLanguageInfo,
  } from '../../core/stores/index.js';
  import { t } from '../../features/settings/i18n/index.js';

  const dispatch = createEventDispatcher();

  export let value = 'javascript';

  let isOpen = false;
  let dropdownElement;

  $: selectedLanguage = getLanguageInfo(value);

  function toggleDropdown() {
    isOpen = !isOpen;
  }

  function selectLanguage(languageId) {
    value = languageId;
    isOpen = false;
    dispatch('change', { language: languageId });
  }

  function handleClickOutside(event) {
    if (dropdownElement && !dropdownElement.contains(event.target)) {
      isOpen = false;
    }
  }

  function handleWindowBlur() {
    isOpen = false;
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      isOpen = false;
    }
  }
</script>

<svelte:window
  on:click={handleClickOutside}
  on:keydown={handleKeydown}
  on:blur={handleWindowBlur}
/>

<div class="language-selector" bind:this={dropdownElement}>
  <button
    class="selector-button"
    on:click={toggleDropdown}
    title={$t('editor.selectLanguage')}
  >
    <span class="language-text">{selectedLanguage.name}</span>
    <ChevronDown size={12} class="chevron {isOpen ? 'rotated' : ''}" />
  </button>

  {#if isOpen}
    <div class="dropdown-menu">
      <div class="dropdown-content">
        {#each supportedLanguages as language}
          <button
            class="dropdown-item {value === language.id ? 'selected' : ''}"
            on:click={() => selectLanguage(language.id)}
          >
            <span class="language-name">{language.name}</span>
            <span class="language-extensions">
              {language.extensions.map(ext => `.${ext}`).join(', ')}
            </span>
          </button>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .language-selector {
    position: relative;
    display: inline-block;
  }

  .language-selector:hover {
    background: rgba(255, 255, 255, 0.15);
  }

  .selector-button {
    display: flex;
    align-items: center;
    gap: 4px;
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 12px;
    padding: 2px 6px;
    border-radius: 3px;
    cursor: pointer;
    transition: all 0.2s ease;
    min-width: 60px;
    justify-content: space-between;
  }

  .selector-button:hover {
    background: var(--hover-background);
    color: var(--text-primary);
  }

  .language-text {
    white-space: nowrap;
  }

  :global(.chevron) {
    transition: transform 0.2s ease;
    flex-shrink: 0;
  }

  :global(.chevron.rotated) {
    transform: rotate(180deg);
  }

  .dropdown-menu {
    position: absolute;
    bottom: 100%;
    right: 0;
    margin-bottom: 4px;
    background: var(--theme-background);
    border: 1px solid var(--theme-border);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    z-index: 1000;
    min-width: 200px;
    max-width: 300px;
  }

  /* 浅色主题下的下拉菜单样式 */
  :global(.theme-light) .dropdown-menu {
    background: #ffffff;
    border: 1px solid #e1e1e1;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .dropdown-content {
    max-height: 300px;
    overflow-y: auto;
    padding: 4px;
  }

  .dropdown-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 6px 8px;
    background: transparent;
    border: none;
    color: var(--theme-text);
    font-size: 12px;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    text-align: left;
  }

  .dropdown-item:hover {
    background: var(--theme-hover);
  }

  .dropdown-item.selected {
    background: var(--theme-accent);
    color: white;
  }

  /* 浅色主题下的下拉选项样式 */
  :global(.theme-light) .dropdown-item {
    color: #333333;
  }

  :global(.theme-light) .dropdown-item.selected {
    color: white;
  }

  :global(.theme-light) .dropdown-item:hover {
    background: #f0f0f0;
  }

  :global(.theme-light) .dropdown-item.selected:hover {
    background: var(--theme-accent);
  }

  .language-name {
    font-weight: 500;
  }

  .language-extensions {
    color: var(--theme-secondaryText);
    font-size: 10px;
    opacity: 0.8;
  }

  .dropdown-item.selected .language-extensions {
    color: rgba(255, 255, 255, 0.8);
  }

  /* 浅色主题下的扩展名样式 */
  :global(.theme-light) .language-extensions {
    color: #666666;
    opacity: 0.7;
  }

  /* 滚动条样式 */
  .dropdown-content::-webkit-scrollbar {
    width: 6px;
  }

  .dropdown-content::-webkit-scrollbar-track {
    background: transparent;
  }

  .dropdown-content::-webkit-scrollbar-thumb {
    background: var(--theme-border);
    border-radius: 3px;
  }

  .dropdown-content::-webkit-scrollbar-thumb:hover {
    background: var(--theme-hover);
  }

  /* 浅色主题下的滚动条样式 */
  :global(.theme-light) .dropdown-content::-webkit-scrollbar-thumb {
    background: #e1e1e1;
  }

  :global(.theme-light) .dropdown-content::-webkit-scrollbar-thumb:hover {
    background: #d0d0d0;
  }
</style>
