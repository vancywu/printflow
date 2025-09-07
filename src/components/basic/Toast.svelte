<script>
  import { createEventDispatcher, onMount } from 'svelte';
  import { CheckCircle, AlertTriangle, Info, X } from 'lucide-svelte';

  const dispatch = createEventDispatcher();

  export let id;
  export let type = 'info'; // 'info', 'success', 'warning', 'error'
  export let title = '';
  export let message = '';
  export let duration = 4000; // 显示时长，0表示不自动关闭
  export let position = 'bottom-right'; // 'bottom-left', 'bottom-right'
  export let closable = true; // 是否显示关闭按钮

  let visible = false;
  let closing = false;
  let progressWidth = 100;
  let progressInterval;

  // 获取对应类型的图标
  function getIcon(type) {
    switch (type) {
      case 'success':
        return CheckCircle;
      case 'warning':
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
        return 'toast-success';
      case 'warning':
        return 'toast-warning';
      case 'error':
        return 'toast-error';
      default:
        return 'toast-info';
    }
  }

  function close() {
    if (closing) return;
    closing = true;
    visible = false;

    if (progressInterval) {
      clearInterval(progressInterval);
    }

    setTimeout(() => {
      dispatch('close', { id });
    }, 300); // 等待动画完成
  }

  function handleClick() {
    // 点击Toast暂停自动关闭
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
  }

  onMount(() => {
    // 延迟显示以触发动画
    setTimeout(() => {
      visible = true;
    }, 50);

    // 自动关闭逻辑
    if (duration > 0) {
      let startTime = Date.now();
      let elapsed = 0;

      progressInterval = setInterval(() => {
        elapsed = Date.now() - startTime;
        progressWidth = Math.max(0, 100 - (elapsed / duration) * 100);

        if (elapsed >= duration) {
          close();
        }
      }, 50);
    }

    return () => {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    };
  });
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div
  class="toast {getTypeClass(type)} {position}"
  class:visible
  class:closing
  on:click={handleClick}
>
  <div class="toast-content">
    <div class="toast-icon">
      <svelte:component this={getIcon(type)} size={16} />
    </div>

    <div class="toast-body">
      {#if title}
        <div class="toast-title">{title}</div>
      {/if}
      <div class="toast-message">{message}</div>
    </div>

    {#if closable}
      <button class="toast-close" on:click|stopPropagation={close} title="关闭">
        <X size={14} />
      </button>
    {/if}
  </div>

  {#if duration > 0}
    <div class="toast-progress">
      <div class="toast-progress-bar" style="width: {progressWidth}%"></div>
    </div>
  {/if}
</div>

<style>
  .toast {
    position: relative;
    z-index: 9999;
    background: var(--theme-panelBackground);
    border: 1px solid var(--theme-border);
    border-radius: 4px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    min-width: 320px;
    max-width: 480px;
    opacity: 0;
    transform: translateX(100%);
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    cursor: pointer;
    overflow: hidden;
  }

  .toast.visible {
    opacity: 1;
    transform: translateX(0);
  }

  .toast.closing {
    opacity: 0;
    transform: scale(0.95) translateX(20px);
  }

  /* 位置样式 */
  .toast.bottom-right {
    transform: translateX(100%);
  }

  .toast.bottom-right.visible {
    transform: translateX(0);
  }

  .toast.bottom-left {
    transform: translateX(-100%);
  }

  .toast.bottom-left.visible {
    transform: translateX(0);
  }

  .toast.bottom-left.closing {
    transform: scale(0.95) translateX(-20px);
  }

  .toast-content {
    display: flex;
    align-items: flex-start;
    padding: 12px 14px;
    gap: 8px;
  }

  .toast-icon {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 1px;
  }

  .toast-body {
    flex: 1;
    min-width: 0;
  }

  .toast-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--theme-text);
    margin-bottom: 2px;
    line-height: 1.4;
  }

  .toast-message {
    font-size: 12px;
    color: var(--theme-secondaryText);
    line-height: 1.5;
    word-wrap: break-word;
  }

  .toast-close {
    flex-shrink: 0;
    background: none;
    border: none;
    cursor: pointer;
    padding: 2px;
    border-radius: 2px;
    color: var(--theme-secondaryText);
    opacity: 0.7;
    transition: all 0.1s ease;
  }

  .toast-close:hover {
    background: var(--theme-hover);
    opacity: 1;
  }

  .toast-progress {
    height: 2px;
    background: rgba(255, 255, 255, 0.1);
    overflow: hidden;
  }

  .toast-progress-bar {
    height: 100%;
    transition: width 0.05s linear;
  }

  /* 类型特定的样式 */
  .toast-info .toast-icon {
    color: #007acc;
  }

  .toast-info .toast-progress-bar {
    background: #007acc;
  }

  .toast-success .toast-icon {
    color: #89d185;
  }

  .toast-success .toast-progress-bar {
    background: #89d185;
  }

  .toast-warning .toast-icon {
    color: #ffcc02;
  }

  .toast-warning .toast-progress-bar {
    background: #ffcc02;
  }

  .toast-error .toast-icon {
    color: #f14c4c;
  }

  .toast-error .toast-progress-bar {
    background: #f14c4c;
  }

  /* 深色主题适配 */
  @media (prefers-color-scheme: dark) {
    .toast {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
    }
  }

  /* 响应式设计 */
  @media (max-width: 480px) {
    .toast {
      min-width: 280px;
      max-width: calc(100vw - 40px);
    }

    .toast.bottom-left,
    .toast.bottom-right {
      transform: translateY(100%);
    }

    .toast.bottom-left.visible,
    .toast.bottom-right.visible {
      transform: translateY(0);
    }

    .toast.bottom-left.closing,
    .toast.bottom-right.closing {
      transform: scale(0.95) translateY(20px);
    }
  }
</style>
