<script>
  import { createEventDispatcher } from 'svelte';
  import { X, AlertTriangle, CheckCircle, Info } from 'lucide-svelte';
  import { t } from '../../features/settings/i18n/index.js';

  const dispatch = createEventDispatcher();

  export let isOpen = false;
  export let title = '';
  export let message = '';
  export let type = 'info'; // 'info', 'success', 'warning', 'error', 'confirm'
  export let showCancel = false;
  export let showSecondary = false;
  export let confirmText = '';
  export let secondaryText = '';
  export let cancelText = '';

  // 响应式默认值
  $: defaultConfirmText = confirmText || $t('common.ok');
  $: defaultSecondaryText = secondaryText || $t('common.cancel');
  $: defaultCancelText = cancelText || $t('common.cancel');
  export let input = null; // 用于 prompt 类型的输入框
  export let inputPlaceholder = '';
  export let inputValue = '';

  let modalElement;
  let inputElement;

  // 获取对应类型的图标
  function getIcon(type) {
    switch (type) {
      case 'success':
        return CheckCircle;
      case 'warning':
      case 'confirm':
        return AlertTriangle;
      case 'error':
        return AlertTriangle;
      default:
        return Info;
    }
  }

  // 获取对应类型的颜色类
  function getTypeClass(type) {
    switch (type) {
      case 'success':
        return 'modal-success';
      case 'warning':
        return 'modal-warning';
      case 'error':
        return 'modal-error';
      case 'confirm':
        return 'modal-confirm';
      default:
        return 'modal-info';
    }
  }

  function handleConfirm() {
    const result = input ? inputValue : true;
    dispatch('confirm', result);
    close();
  }

  function handleCancel() {
    dispatch('cancel');
    close();
  }

  function handleSecondary() {
    dispatch('secondary', true);
    close();
  }

  function close() {
    isOpen = false;
    dispatch('close');
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      if (showCancel) {
        handleCancel();
      } else {
        close();
      }
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleConfirm();
    }
  }

  function handleBackdropClick(event) {
    if (event.target === modalElement) {
      if (showCancel) {
        handleCancel();
      } else {
        close();
      }
    }
  }

  // 当模态框打开时，聚焦到输入框或确认按钮
  $: if (isOpen) {
    setTimeout(() => {
      if (input && inputElement) {
        inputElement.focus();
        inputElement.select();
      }
    }, 100);
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
{#if isOpen}
  <div
    class="modal-backdrop"
    bind:this={modalElement}
    on:click={handleBackdropClick}
    on:keydown={handleKeydown}
    tabindex="-1"
  >
    <div class="modal-container {getTypeClass(type)}">
      <div class="modal-header">
        <div class="modal-icon">
          <svelte:component this={getIcon(type)} size={24} />
        </div>
        {#if title}
          <h3 class="modal-title">{title}</h3>
        {/if}
        <button class="modal-close" on:click={close} title="关闭">
          <X size={16} />
        </button>
      </div>

      <div class="modal-body">
        {#if message}
          <p class="modal-message">{message}</p>
        {/if}

        {#if input}
          <div class="modal-input-group">
            <input
              bind:this={inputElement}
              bind:value={inputValue}
              type="text"
              class="modal-input"
              placeholder={inputPlaceholder}
              on:keydown={handleKeydown}
            />
          </div>
        {/if}
      </div>

      <div class="modal-footer">
        {#if showCancel}
          <button
            class="modal-button modal-button-cancel"
            on:click={handleCancel}
          >
            {defaultCancelText}
          </button>
        {/if}
        {#if showSecondary}
          <button
            class="modal-button modal-button-cancel"
            on:click={handleSecondary}
          >
            {defaultSecondaryText}
          </button>
        {/if}
        <button
          class="modal-button modal-button-confirm"
          on:click={handleConfirm}
        >
          {defaultConfirmText}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: backdropFadeIn 0.2s ease-out;
  }

  @keyframes backdropFadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  .modal-container {
    background: var(--theme-panelBackground);
    border-radius: 6px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    border: 1px solid var(--theme-border);
    min-width: 420px;
    max-width: 560px;
    max-height: 80vh;
    overflow: hidden;
    animation: modalAppear 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    /* 移除绝对定位，使用 flexbox 居中（由 modal-backdrop 提供） */
  }

  @keyframes modalAppear {
    from {
      opacity: 0;
      transform: scale(0.95) translateY(-10px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  .modal-header {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid var(--theme-border);
    gap: 8px;
    background: var(--theme-secondaryBackground);
  }

  .modal-icon {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 4px;
  }

  .modal-title {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    color: var(--theme-text);
    flex: 1;
    line-height: 1.4;
  }

  .modal-close {
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;
    border-radius: 3px;
    color: var(--theme-secondaryText);
    transition: all 0.1s ease;
    flex-shrink: 0;
    opacity: 0.8;
  }

  .modal-close:hover {
    background: var(--theme-hover);
    color: var(--theme-text);
    opacity: 1;
  }

  .modal-body {
    padding: 16px;
  }

  .modal-message {
    margin: 0;
    color: var(--theme-text);
    line-height: 1.6;
    white-space: pre-wrap;
    font-size: 13px;
  }

  .modal-input-group {
    margin-top: 12px;
  }

  .modal-input {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid var(--theme-border);
    border-radius: 3px;
    font-size: 13px;
    color: var(--theme-text);
    background: var(--theme-secondaryBackground);
    transition: border-color 0.1s ease;
    font-family: inherit;
  }

  .modal-input:focus {
    outline: none;
    border-color: #007acc;
    box-shadow: 0 0 0 1px #007acc;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 16px;
    background: var(--theme-secondaryBackground);
    border-top: 1px solid var(--theme-border);
  }

  .modal-button {
    padding: 5px 12px;
    border-radius: 3px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    border: 1px solid transparent;
    min-width: 70px;
    height: 26px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: inherit;
  }

  .modal-button-cancel {
    background: var(--theme-secondaryBackground);
    color: var(--theme-text);
    border-color: var(--theme-border);
  }

  .modal-button-cancel:hover {
    background: var(--theme-hover);
  }

  .modal-button-confirm {
    background: #0078d4;
    color: #ffffff;
    border-color: #0078d4;
  }

  .modal-button-confirm:hover {
    background: #106ebe;
    border-color: #106ebe;
  }

  .modal-button-confirm:active {
    background: #005a9e;
    border-color: #005a9e;
  }

  /* 类型特定的样式 */
  .modal-info .modal-icon {
    color: #007acc;
  }

  .modal-success .modal-icon {
    color: #89d185;
  }

  .modal-success .modal-button-confirm {
    background: #89d185;
    border-color: #89d185;
    color: #000000;
  }

  .modal-success .modal-button-confirm:hover {
    background: #75c971;
    border-color: #75c971;
  }

  .modal-warning .modal-icon {
    color: #ffcc02;
  }

  .modal-warning .modal-button-confirm {
    background: #ffcc02;
    border-color: #ffcc02;
    color: #000000;
  }

  .modal-warning .modal-button-confirm:hover {
    background: #f0c000;
    border-color: #f0c000;
  }

  .modal-error .modal-icon {
    color: #f14c4c;
  }

  .modal-error .modal-button-confirm {
    background: #f14c4c;
    border-color: #f14c4c;
    color: #ffffff;
  }

  .modal-error .modal-button-confirm:hover {
    background: #e73c3c;
    border-color: #e73c3c;
  }

  .modal-confirm .modal-icon {
    color: #ffcc02;
  }

  .modal-confirm .modal-button-confirm {
    background: #0e639c;
    border-color: #0e639c;
    color: #ffffff;
  }

  .modal-confirm .modal-button-confirm:hover {
    background: #1177bb;
    border-color: #1177bb;
  }

  /* 响应式设计 */
  @media (max-width: 480px) {
    .modal-container {
      min-width: 320px;
      max-width: 90vw;
      margin: 20px;
    }

    .modal-header {
      padding: 14px 16px;
    }

    .modal-body {
      padding: 14px 16px 16px;
    }

    .modal-footer {
      padding: 12px 16px 14px;
      flex-direction: column-reverse;
    }

    .modal-button {
      width: 100%;
      margin: 2px 0;
    }
  }
</style>
