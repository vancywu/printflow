// 统一的重载蒙版组件
// 供主题切换和语言切换共同使用

import { i18nActions } from '../i18n/index.js';

let stylesAdded = false;

/**
 * 添加重载蒙版样式
 */
function addReloadStyles() {
  if (stylesAdded || document.getElementById('reload-overlay-styles')) return;

  const style = document.createElement('style');
  style.id = 'reload-overlay-styles';
  style.textContent = `
    .reload-overlay { 
      position: absolute; 
      inset: 0; 
      background: rgba(0,0,0,.8); 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      z-index: 1000; 
      -webkit-backdrop-filter: blur(4px); 
      backdrop-filter: blur(4px); 
    }
    .reload-modal { 
      background: var(--theme-background); 
      border: 1px solid var(--theme-border); 
      border-radius: 8px; 
      padding: 24px; 
      max-width: 420px; 
      width: 90%; 
      box-shadow: 0 8px 32px rgba(0,0,0,.3); 
    }
    .reload-header h3 { 
      margin: 0 0 8px 0; 
      color: var(--theme-text); 
      font-size: 18px; 
      font-weight: 600; 
    }
    .reload-header p { 
      margin: 0 0 16px 0; 
      color: var(--theme-secondaryText); 
      font-size: 14px; 
      line-height: 1.4; 
    }
    .reload-content p { 
      margin: 0 0 20px 0; 
      color: var(--theme-warning); 
      font-size: 13px; 
      line-height: 1.4; 
      padding: 12px; 
      background: rgba(255,193,7,.1); 
      border: 1px solid rgba(255,193,7,.3); 
      border-radius: 4px; 
    }
    .reload-actions { 
      display: flex; 
      gap: 12px; 
      justify-content: flex-end; 
    }
    .reload-btn { 
      padding: 8px 16px; 
      border: none; 
      border-radius: 4px; 
      cursor: pointer; 
      font-size: 13px; 
      font-weight: 500; 
      transition: all .2s ease; 
      min-width: 100px; 
    }
    .reload-btn-primary { 
      background: var(--theme-accent); 
      color: #fff; 
    }
    .reload-btn-primary:hover { 
      background: color-mix(in srgb, var(--theme-accent) 85%, black); 
    }
    .reload-btn-secondary { 
      background: var(--theme-panelBackground); 
      color: var(--theme-text); 
      border: 1px solid var(--theme-border); 
    }
    .reload-btn-secondary:hover { 
      background: var(--theme-hover); 
    }
    .reload-btn:active { 
      transform: translateY(1px); 
    }
  `;
  document.head.appendChild(style);
  stylesAdded = true;
}

/**
 * 创建重载蒙版
 * @param {HTMLElement} container - 容器元素
 * @param {Object} config - 配置对象
 * @param {string} config.overlayClass - 蒙版的CSS类名
 * @param {string} config.titleKey - 标题的翻译键
 * @param {string} config.messageKey - 消息的翻译键
 * @param {string} config.warningKey - 警告的翻译键
 * @param {string} config.directReloadKey - 直接重载按钮的翻译键
 * @param {string} config.saveReloadKey - 保存后重载按钮的翻译键
 * @param {Function} config.onDirectReload - 直接重载回调函数
 * @param {Function} config.onSaveReload - 保存后重载回调函数
 * @param {any} config.reloadData - 重载时传递的数据
 */
export function createReloadOverlay(container, config) {
  // 确保样式已添加
  addReloadStyles();

  // 移除已存在的重载提示蒙版（如果有的话）
  const existingOverlay = container.querySelector(`.${config.overlayClass}`);
  if (existingOverlay) {
    existingOverlay.remove();
  }

  const overlay = document.createElement('div');
  overlay.className = `reload-overlay ${config.overlayClass}`;
  overlay.innerHTML = `
    <div class="reload-modal">
      <div class="reload-header">
        <h3>${i18nActions.getTranslation(config.titleKey)}</h3>
        <p>${i18nActions.getTranslation(config.messageKey)}</p>
      </div>
      <div class="reload-content">
        <p>${i18nActions.getTranslation(config.warningKey)}</p>
      </div>
      <div class="reload-actions">
        <button class="reload-btn reload-btn-secondary" data-action="direct-reload">
          ${i18nActions.getTranslation(config.directReloadKey)}
        </button>
        <button class="reload-btn reload-btn-primary" data-action="save-reload">
          ${i18nActions.getTranslation(config.saveReloadKey)}
        </button>
      </div>
    </div>
  `;

  overlay.addEventListener('click', async (e) => {
    const target = /** @type {HTMLElement} */(e.target);
    const action = target.getAttribute('data-action');
    if (!action) return;

    try {
      if (action === 'save-reload' && config.onSaveReload) {
        await config.onSaveReload(container, config.reloadData);
      }

      if (config.onDirectReload) {
        await config.onDirectReload(container, config.reloadData);
      }

      // 移除蒙版
      overlay.remove();
    } catch (err) {
      console.error('Failed to reload:', err);
      overlay.remove();
    }
  });

  container.appendChild(overlay);
  return overlay;
}

/**
 * 移除指定容器的重载蒙版
 * @param {HTMLElement} container - 容器元素
 * @param {string} overlayClass - 蒙版的CSS类名
 */
export function removeReloadOverlay(container, overlayClass) {
  const overlay = container.querySelector(`.${overlayClass}`);
  if (overlay) {
    overlay.remove();
  }
}

/**
 * 移除所有重载蒙版
 * @param {string} overlayClass - 蒙版的CSS类名
 */
export function removeAllReloadOverlays(overlayClass) {
  document.querySelectorAll(`.${overlayClass}`).forEach(overlay => {
    overlay.remove();
  });
}
