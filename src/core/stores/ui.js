import { writable } from 'svelte/store';

// UI 状态管理
export const sidebarVisible = writable(true);
export const activeSidebarPanel = writable('explorer');
export const sidebarWidth = writable(240);

export const directoryPickerWaiting = writable(false);
export const directoryPickerCountdown = writable(0);

let directoryPickerIntervalId = null;

// UI 操作相关的 actions
export const uiActions = {
  // 切换侧边栏显示/隐藏
  toggleSidebar: () => {
    sidebarVisible.update(visible => !visible);
  },

  // 设置侧边栏可见性
  setSidebarVisible: (visible) => {
    sidebarVisible.set(visible);
  },

  // 切换侧边栏面板
  switchSidebarPanel: (panelId) => {
    activeSidebarPanel.update(current => {
      // 如果点击的是当前面板，则隐藏侧边栏
      if (current === panelId) {
        sidebarVisible.update(visible => {
          if (visible) {
            return false;
          } else {
            return true;
          }
        });
        return current;
      } else {
        // 切换到新面板，确保侧边栏可见
        sidebarVisible.set(true);
        return panelId;
      }
    });
  },

  // 设置侧边栏宽度
  setSidebarWidth: (width) => {
    if (width >= 160 && width <= 500) {
      sidebarWidth.set(width);
    }
  },

  startDirectoryPickerWait: (timeoutSeconds = 60) => {
    directoryPickerWaiting.set(true);
    directoryPickerCountdown.set(timeoutSeconds);

    if (directoryPickerIntervalId) {
      clearInterval(directoryPickerIntervalId);
    }

    directoryPickerIntervalId = setInterval(() => {
      let current = 0;
      directoryPickerCountdown.subscribe(v => {
        current = v;
      })();

      const next = Math.max(0, current - 1);
      directoryPickerCountdown.set(next);
      if (next <= 0) {
        uiActions.stopDirectoryPickerWait();
      }
    }, 1000);
  },

  stopDirectoryPickerWait: () => {
    directoryPickerWaiting.set(false);
    directoryPickerCountdown.set(0);
    if (directoryPickerIntervalId) {
      clearInterval(directoryPickerIntervalId);
      directoryPickerIntervalId = null;
    }
  },

  cancelDirectoryPickerWait: () => {
    uiActions.stopDirectoryPickerWait();
  }
};

// 侧边栏面板配置
export const sidebarPanels = [
  {
    id: 'explorer',
    title: '资源管理器',
    icon: 'FolderOpen',
    shortcut: 'Ctrl+Shift+E',
  },
];

