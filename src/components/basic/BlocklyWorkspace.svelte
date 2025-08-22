<script>
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  export let src = '/blockly/index.html';

  const dispatch = createEventDispatcher();
  let iframeEl;
  let handleLoad;

  onMount(() => {
    handleLoad = () => {
      dispatch('ready');
    };
    if (iframeEl) {
      iframeEl.addEventListener('load', handleLoad);
      // 若已加载完成也触发一次
      if (iframeEl.contentDocument?.readyState === 'complete') {
        dispatch('ready');
      }
    }
  });

  onDestroy(() => {
    if (iframeEl && handleLoad) {
      iframeEl.removeEventListener('load', handleLoad);
    }
  });

  export function sendMessage(message) {
    if (iframeEl?.contentWindow) {
      iframeEl.contentWindow.postMessage(message, '*');
    }
  }

  export function getContentWindow() {
    return iframeEl?.contentWindow || null;
  }
</script>

<div class="blockly-frame">
  <iframe
    bind:this={iframeEl}
    {src}
    title="Blockly"
    style="width:100%; height:100%; border:0"
    referrerpolicy="no-referrer"
  ></iframe>
</div>

<style>
  .blockly-frame {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 480px;
  }
</style>
