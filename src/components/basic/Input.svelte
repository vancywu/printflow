<!-- 通用输入组件 -->
<script>
  export let type = 'text';
  export let value = '';
  export let placeholder = '';
  export let disabled = false;
  export let readonly = false;
  export let required = false;
  export let size = 'medium'; // small, medium, large
  export let variant = 'default'; // default, error

  $: sizeClass = `input-${size}`;
  $: variantClass = `input-${variant}`;
</script>

<input
  {type}
  {placeholder}
  {disabled}
  {readonly}
  {required}
  bind:value
  class="input {sizeClass} {variantClass}"
  class:disabled
  class:readonly
  on:input
  on:change
  on:focus
  on:blur
  on:keydown
  on:keyup
/>

<style>
  .input {
    width: 100%;
    padding: 8px 12px;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    color: var(--theme-text);
    border-radius: 4px;
    font-size: 13px;
    font-family: inherit;
    transition: all 0.2s ease;
    outline: none;
  }

  .input:focus {
    border-color: var(--theme-accent);
    background: var(--theme-secondaryBackground);
    box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.1);
  }

  .input::placeholder {
    color: var(--theme-secondaryText);
  }

  .input.disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  .input.readonly {
    background: var(--theme-secondaryBackground);
    cursor: default;
  }

  /* Sizes */
  .input-small {
    padding: 4px 8px;
    font-size: 11px;
  }

  .input-medium {
    padding: 6px 12px;
    font-size: 13px;
  }

  .input-large {
    padding: 8px 16px;
    font-size: 14px;
  }

  /* Variants */
  .input-error {
    border-color: var(--theme-error);
  }

  .input-error:focus {
    border-color: var(--theme-error);
    box-shadow: 0 0 0 2px rgba(220, 53, 69, 0.1);
  }
</style>

