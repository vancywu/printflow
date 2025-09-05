<!-- 通用右键菜单组件 -->
<script>
  import { createEventDispatcher, onMount, onDestroy } from 'svelte';

  export let visible = false;
  export let x = 0;
  export let y = 0;
  export let items = [];

  const dispatch = createEventDispatcher();
  let menuElement;

  // 处理菜单项点击
  function handleItemClick(item) {
    if (item.disabled) return;

    dispatch('select', {
      action: item.action,
      data: item.data,
    });

    visible = false;
  }

  // 处理外部点击关闭菜单
  function handleClickOutside(event) {
    if (menuElement && !menuElement.contains(event.target)) {
      visible = false;
    }
  }

  // 处理按键
  function handleKeydown(event) {
    if (event.key === 'Escape') {
      visible = false;
    }
  }

  // 调整菜单位置，防止超出视口
  function adjustPosition() {
    if (!menuElement) return;

    const rect = menuElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let adjustedX = x;
    let adjustedY = y;

    // 防止菜单超出右边界
    if (x + rect.width > viewportWidth) {
      adjustedX = viewportWidth - rect.width - 10;
    }

    // 防止菜单超出下边界
    if (y + rect.height > viewportHeight) {
      adjustedY = viewportHeight - rect.height - 10;
    }

    // 防止菜单超出左边界和上边界
    adjustedX = Math.max(10, adjustedX);
    adjustedY = Math.max(10, adjustedY);

    menuElement.style.left = adjustedX + 'px';
    menuElement.style.top = adjustedY + 'px';
  }

  $: if (visible && menuElement) {
    adjustPosition();
  }

  onMount(() => {
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeydown);
  });

  onDestroy(() => {
    document.removeEventListener('click', handleClickOutside);
    document.removeEventListener('keydown', handleKeydown);
  });
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
{#if visible}
  <div
    bind:this={menuElement}
    class="context-menu"
    style="left: {x}px; top: {y}px;"
    on:click|stopPropagation
  >
    {#each items as item}
      {#if item.separator}
        <div class="menu-separator"></div>
      {:else}
        <!-- svelte-ignore a11y-click-events-have-key-events -->
        <!-- svelte-ignore a11y-no-static-element-interactions -->
        <div
          class="menu-item"
          class:disabled={item.disabled}
          on:click={() => handleItemClick(item)}
        >
          {#if item.icon}
            <svelte:component this={item.icon} size={14} />
          {/if}
          <span class="menu-label">{item.label}</span>
          {#if item.shortcut}
            <span class="menu-shortcut">{item.shortcut}</span>
          {/if}
        </div>
      {/if}
    {/each}
  </div>
{/if}

<style>
  .context-menu {
    position: fixed;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    border-radius: 6px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    min-width: 160px;
    padding: 4px 0;
    z-index: 9999;
    font-size: 13px;
    -webkit-user-select: none;
    user-select: none;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    color: var(--theme-text);
  }

  .menu-item:hover:not(.disabled) {
    background-color: var(--theme-hover);
  }

  .menu-item.disabled {
    color: var(--theme-secondaryText);
    cursor: not-allowed;
    opacity: 0.5;
  }

  .menu-label {
    flex: 1;
  }

  .menu-shortcut {
    font-size: 11px;
    color: var(--theme-secondaryText);
    font-family: monospace;
  }

  .menu-separator {
    height: 1px;
    background: var(--theme-border);
    margin: 4px 0;
  }
</style>
