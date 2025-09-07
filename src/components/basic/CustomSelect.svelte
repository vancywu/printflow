<!-- VSCode 风格的自定义下拉组件 -->
<script>
  import { createEventDispatcher, onMount } from 'svelte';
  import { ChevronDown } from 'lucide-svelte';

  export let value = '';
  export let options = [];
  export let placeholder = '请选择...';
  export let disabled = false;

  const dispatch = createEventDispatcher();

  let isOpen = false;
  let selectElement;
  let optionsElement;
  let focusedIndex = -1;

  // 获取当前选中选项的显示文本
  $: selectedOption = options.find(option => option.value === value);
  $: displayText = selectedOption ? selectedOption.label : placeholder;

  // 获取当前悬停/聚焦选项的描述
  $: focusedOption = focusedIndex >= 0 ? options[focusedIndex] : null;
  $: currentDescription = focusedOption?.description;

  // 打开下拉菜单
  function openDropdown() {
    if (disabled) return;
    isOpen = true;
    focusedIndex = options.findIndex(option => option.value === value);
    if (focusedIndex === -1) focusedIndex = 0;

    // 下一帧设置焦点和滚动位置
    requestAnimationFrame(() => {
      if (optionsElement && focusedIndex >= 0) {
        const focusedOption = optionsElement.children[focusedIndex];
        if (focusedOption) {
          focusedOption.scrollIntoView({ block: 'nearest' });
        }
      }
    });
  }

  // 关闭下拉菜单
  function closeDropdown() {
    isOpen = false;
    focusedIndex = -1;
  }

  // 选择选项
  function selectOption(option) {
    value = option.value;
    dispatch('change', { value: option.value, option });
    closeDropdown();
  }

  // 键盘导航
  function handleKeydown(event) {
    if (disabled) return;

    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!isOpen) {
          openDropdown();
        } else if (focusedIndex >= 0) {
          selectOption(options[focusedIndex]);
        }
        break;

      case 'Escape':
        event.preventDefault();
        closeDropdown();
        break;

      case 'ArrowDown':
        event.preventDefault();
        if (!isOpen) {
          openDropdown();
        } else {
          focusedIndex = Math.min(focusedIndex + 1, options.length - 1);
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (isOpen) {
          focusedIndex = Math.max(focusedIndex - 1, 0);
        }
        break;

      case 'Home':
        if (isOpen) {
          event.preventDefault();
          focusedIndex = 0;
        }
        break;

      case 'End':
        if (isOpen) {
          event.preventDefault();
          focusedIndex = options.length - 1;
        }
        break;
    }
  }

  // 点击外部关闭
  function handleClickOutside(event) {
    if (selectElement && !selectElement.contains(event.target)) {
      closeDropdown();
    }
  }

  // 鼠标悬停选项
  function handleOptionHover(index) {
    focusedIndex = index;
  }

  onMount(() => {
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  });
</script>

<div
  class="custom-select"
  class:disabled
  class:open={isOpen}
  bind:this={selectElement}
>
  <!-- 选择框 -->
  <button
    type="button"
    class="select-button"
    class:disabled
    aria-haspopup="listbox"
    aria-expanded={isOpen}
    on:click={openDropdown}
    on:keydown={handleKeydown}
  >
    <span class="select-text" class:placeholder={!selectedOption}>
      {displayText}
    </span>
    <ChevronDown size={14} class="select-chevron {isOpen ? 'rotated' : ''}" />
  </button>

  <!-- 下拉选项 -->
  {#if isOpen}
    <div class="select-dropdown">
      <ul class="options-list" role="listbox" bind:this={optionsElement}>
        {#each options as option, index}
          <li
            class="option-item"
            class:selected={option.value === value}
            class:focused={index === focusedIndex}
            role="option"
            aria-selected={option.value === value}
            on:click={() => selectOption(option)}
            on:keydown={e => e.key === 'Enter' && selectOption(option)}
            on:mouseenter={() => handleOptionHover(index)}
            tabindex="-1"
          >
            <span class="option-label">{option.label}</span>
          </li>
        {/each}

        <!-- 选项描述提示 -->
        {#if currentDescription}
          <li class="option-hint">
            <span class="hint-text">{currentDescription}</span>
          </li>
        {/if}
      </ul>
    </div>
  {/if}
</div>

<style>
  .custom-select {
    position: relative;
    display: inline-block;
    min-width: 140px;
    width: 100%;
  }

  .select-button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 8px;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    font-size: 13px;
    border-radius: 2px;
    cursor: pointer;
    transition: all 0.2s ease;
    height: 26px;
    box-sizing: border-box;
  }

  .select-button:hover:not(.disabled) {
    background: var(--theme-secondaryBackground);
    border-color: var(--theme-hover);
  }

  .select-button:focus {
    outline: none;
    border-color: var(--theme-accent);
    box-shadow: 0 0 0 1px var(--theme-accent);
  }

  .select-button.disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background: var(--theme-secondaryBackground);
  }

  .select-text {
    flex: 1;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .select-text.placeholder {
    color: var(--theme-secondaryText);
    font-style: italic;
  }

  :global(.select-chevron) {
    color: var(--theme-secondaryText);
    transition: transform 0.2s ease;
    flex-shrink: 0;
  }

  :global(.select-chevron.rotated) {
    transform: rotate(180deg);
  }

  .custom-select.open .select-button {
    border-color: var(--theme-accent);
    background: var(--theme-secondaryBackground);
  }

  .select-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 1000;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    border-radius: 2px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    margin-top: 2px;
    max-height: 240px;
    overflow: hidden;
  }

  .options-list {
    list-style: none;
    margin: 0;
    padding: 4px 0;
    max-height: 240px;
    overflow-y: auto;
  }

  .option-item {
    padding: 6px 12px;
    cursor: pointer;
    color: var(--theme-text);
    font-size: 13px;
    display: flex;
    align-items: center;
    transition: background-color 0.1s ease;
    border-left: 2px solid transparent;
  }

  .option-item:hover,
  .option-item.focused {
    background: var(--theme-hover);
  }

  .option-item.selected {
    background: var(--theme-active);
    border-left-color: var(--theme-accent);
    font-weight: 500;
  }

  .option-item.selected.focused {
    background: var(--theme-active);
  }

  .option-label {
    line-height: 1.4;
    flex: 1;
  }

  .option-hint {
    border-top: 1px solid var(--theme-border);
    padding: 8px 12px;
    margin-top: 4px;
    background: var(--theme-secondaryBackground);
  }

  .hint-text {
    font-size: 11px;
    color: var(--theme-secondaryText);
    font-style: italic;
    line-height: 1.3;
  }

  /* 滚动条样式 */
  .options-list::-webkit-scrollbar {
    width: 6px;
  }

  .options-list::-webkit-scrollbar-track {
    background: transparent;
  }

  .options-list::-webkit-scrollbar-thumb {
    background: var(--theme-border);
    border-radius: 3px;
  }

  .options-list::-webkit-scrollbar-thumb:hover {
    background: var(--theme-secondaryText);
  }
</style>
