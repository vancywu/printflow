<script>
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  import { currentLocale } from '../../features/settings/i18n/index.js';
  export let src = '/blockly/index.html';

  const dispatch = createEventDispatcher();
  let iframeEl;
  let handleLoad;

  // 根据当前界面语言构造带 ?lang= 的 Blockly 地址
  function mapLocaleToBlocklyLang(locale) {
    switch (locale) {
      case 'en-US':
        return 'en';
      case 'zh-CN':
      default:
        return 'zh-hans';
    }
  }

  function buildSrcWithLang(base, locale) {
    const url = new URL(base, window.location.origin);
    url.searchParams.set('lang', mapLocaleToBlocklyLang(locale));
    return url.pathname + url.search;
  }

  $: iframeSrc = buildSrcWithLang(src, $currentLocale);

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
    src={iframeSrc}
    title="可视化编程工作区"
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
