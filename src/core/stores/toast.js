import { writable } from 'svelte/store';

// Toast状态存储
const createToastStore = () => {
  const { subscribe, set, update } = writable([]);

  let nextId = 1;

  return {
    subscribe,

    // 添加Toast
    add: (toast) => {
      const id = nextId++;
      const newToast = {
        id,
        type: 'info',
        title: '',
        message: '',
        duration: 4000,
        position: 'bottom-right',
        closable: true,
        ...toast
      };

      update(toasts => {
        // 限制同时显示的Toast数量
        const filteredToasts = toasts.slice(-4); // 保持最多5个Toast
        return [...filteredToasts, newToast];
      });

      return id;
    },

    // 移除Toast
    remove: (id) => {
      update(toasts => toasts.filter(t => t.id !== id));
    },

    // 清除所有Toast
    clear: () => {
      set([]);
    },

    // 移除指定类型的Toast
    removeByType: (type) => {
      update(toasts => toasts.filter(t => t.type !== type));
    }
  };
};

export const toastStore = createToastStore();

// Toast操作函数
export const toast = {
  // 显示信息Toast
  info: (message, options = {}) => {
    return toastStore.add({
      type: 'info',
      message,
      ...options
    });
  },

  // 显示成功Toast
  success: (message, options = {}) => {
    return toastStore.add({
      type: 'success',
      message,
      duration: 3000, // 成功消息显示时间稍短
      ...options
    });
  },

  // 显示警告Toast
  warning: (message, options = {}) => {
    return toastStore.add({
      type: 'warning',
      message,
      duration: 5000, // 警告消息显示时间稍长
      ...options
    });
  },

  // 显示错误Toast
  error: (message, options = {}) => {
    return toastStore.add({
      type: 'error',
      message,
      duration: 6000, // 错误消息显示时间更长
      ...options
    });
  },

  // 关闭指定Toast
  close: (id) => {
    toastStore.remove(id);
  },

  // 关闭所有Toast
  closeAll: () => {
    toastStore.clear();
  }
};

// 全局Toast函数，便于在其他模块中使用
export const showToast = toast;
