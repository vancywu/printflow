// 主题状态管理
import { writable } from 'svelte/store';
import { applyTheme, detectSystemTheme, watchSystemTheme } from './themes.js';

// 当前主题
export const currentTheme = writable('dark');
export const systemTheme = writable(detectSystemTheme());
export const autoTheme = writable(false); // 是否跟随系统主题

// 主题操作
export const themeActions = {
  // 设置主题
  setTheme: (themeId) => {
    currentTheme.set(themeId);
    applyTheme(themeId);

    // 保存到localStorage
    localStorage.setItem('printflow3d-theme', themeId);
  },

  // 切换自动主题模式
  setAutoTheme: (auto) => {
    autoTheme.set(auto);
    localStorage.setItem('printflow3d-auto-theme', auto.toString());

    if (auto) {
      // 跟随系统主题
      systemTheme.subscribe(theme => {
        themeActions.setTheme(theme);
      });
    }
  },

  // 初始化主题
  initTheme: () => {
    // 加载保存的设置
    const savedTheme = localStorage.getItem('printflow3d-theme');
    const savedAutoTheme = localStorage.getItem('printflow3d-auto-theme') === 'true';

    autoTheme.set(savedAutoTheme);

    if (savedAutoTheme) {
      // 监听系统主题变化
      const cleanup = watchSystemTheme((theme) => {
        systemTheme.set(theme);
        themeActions.setTheme(theme);
      });

      // 使用当前系统主题
      const currentSystemTheme = detectSystemTheme();
      systemTheme.set(currentSystemTheme);
      themeActions.setTheme(currentSystemTheme);

      return cleanup;
    } else if (savedTheme) {
      themeActions.setTheme(savedTheme);
    } else {
      themeActions.setTheme('dark');
    }
  }
};

