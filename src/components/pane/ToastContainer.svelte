<script>
  import { flip } from 'svelte/animate';
  import { quintOut } from 'svelte/easing';
  import { toastStore } from '../../core/stores/toast.js';
  import Toast from '../basic/Toast.svelte';

  // 从store获取toasts
  $: toasts = $toastStore;

  function handleToastClose(event) {
    const { id } = event.detail;
    toastStore.remove(id);
  }
</script>

<!-- Toast容器 - 左下角 -->
<div class="toast-container bottom-left">
  {#each toasts.filter(t => t.position === 'bottom-left') as toast (toast.id)}
    <div animate:flip={{ duration: 250, easing: quintOut }}>
      <Toast
        id={toast.id}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        position={toast.position}
        closable={toast.closable}
        on:close={handleToastClose}
      />
    </div>
  {/each}
</div>

<!-- Toast容器 - 右下角 -->
<div class="toast-container bottom-right">
  {#each toasts.filter(t => t.position === 'bottom-right') as toast (toast.id)}
    <div animate:flip={{ duration: 250, easing: quintOut }}>
      <Toast
        id={toast.id}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={toast.duration}
        position={toast.position}
        closable={toast.closable}
        on:close={handleToastClose}
      />
    </div>
  {/each}
</div>

<style>
  .toast-container {
    position: fixed;
    z-index: 9998;
    display: flex;
    flex-direction: column-reverse;
    gap: 8px;
    pointer-events: none;
    max-height: calc(100vh - 40px);
    overflow: visible;
  }

  .toast-container.bottom-left {
    bottom: 20px;
    left: 20px;
  }

  .toast-container.bottom-right {
    bottom: 20px;
    right: 20px;
  }

  .toast-container :global(.toast) {
    pointer-events: all;
  }

  /* 响应式设计 */
  @media (max-width: 480px) {
    .toast-container {
      left: 0 !important;
      right: 0 !important;
      bottom: 10px;
      align-items: center;
      max-height: calc(100vh - 20px);
    }
  }
</style>
