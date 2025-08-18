<!-- 通用按钮组件 -->
<script lang="ts">
  export let variant = 'default'; // default, primary, secondary, danger
  export let size = 'medium'; // small, medium, large
  export let disabled = false;
  export let type: 'button' | 'submit' | 'reset' = 'button';
  export let onclick = null;

  $: variantClass = `btn-${variant}`;
  $: sizeClass = `btn-${size}`;
</script>

<button
  {type}
  {disabled}
  class="btn {variantClass} {sizeClass}"
  class:disabled
  on:click={onclick}
  on:click
>
  <slot />
</button>

<style>
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid var(--theme-border);
    border-radius: 4px;
    background: var(--theme-panelBackground);
    color: var(--theme-text);
    font-family: inherit;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s ease;
    text-decoration: none;
    outline: none;
  }

  .btn:hover:not(.disabled) {
    background: var(--theme-hover);
    border-color: var(--theme-accent);
  }

  .btn:focus {
    border-color: var(--theme-accent);
    box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.2);
  }

  .btn:active:not(.disabled) {
    background: var(--theme-active);
  }

  .btn.disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  /* Variants */
  .btn-primary {
    background: var(--theme-accent);
    color: white;
    border-color: var(--theme-accent);
  }

  .btn-primary:hover:not(.disabled) {
    background: #0066cc;
    border-color: #0066cc;
  }

  .btn-secondary {
    background: transparent;
    border-color: var(--theme-border);
  }

  .btn-danger {
    background: var(--theme-error);
    color: white;
    border-color: var(--theme-error);
  }

  .btn-danger:hover:not(.disabled) {
    background: #c82333;
    border-color: #c82333;
  }

  /* Sizes */
  .btn-small {
    padding: 4px 8px;
    font-size: 11px;
  }

  .btn-medium {
    padding: 6px 12px;
    font-size: 13px;
  }

  .btn-large {
    padding: 8px 16px;
    font-size: 14px;
  }
</style>
