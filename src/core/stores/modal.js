import { writable } from 'svelte/store';
import { toast } from './toast.js';

// 对话框状态
export const modalState = writable({
  isOpen: false,
  title: '',
  message: '',
  type: 'info', // 'info', 'success', 'warning', 'error', 'confirm'
  showCancel: false,
  confirmText: '确定',
  cancelText: '取消',
  input: null,
  inputPlaceholder: '',
  inputValue: '',
  resolve: null,
  reject: null
});

// 对话框操作
export const modalActions = {
  // 显示信息对话框
  alert: (message, title = '提示', type = 'info') => {
    return new Promise((resolve) => {
      modalState.set({
        isOpen: true,
        title,
        message,
        type,
        showCancel: false,
        confirmText: '确定',
        cancelText: '取消',
        input: null,
        inputPlaceholder: '',
        inputValue: '',
        resolve,
        reject: null
      });
    });
  },

  // 显示确认对话框
  confirm: (message, title = '确认', confirmText = '确定', cancelText = '取消') => {
    return new Promise((resolve, reject) => {
      modalState.set({
        isOpen: true,
        title,
        message,
        type: 'confirm',
        showCancel: true,
        confirmText,
        cancelText,
        input: null,
        inputPlaceholder: '',
        inputValue: '',
        resolve,
        reject
      });
    });
  },

  // 显示输入对话框
  prompt: (message, defaultValue = '', title = '输入', placeholder = '') => {
    return new Promise((resolve, reject) => {
      modalState.set({
        isOpen: true,
        title,
        message,
        type: 'info',
        showCancel: true,
        confirmText: '确定',
        cancelText: '取消',
        input: true,
        inputPlaceholder: placeholder,
        inputValue: defaultValue,
        resolve,
        reject
      });
    });
  },

  // 显示成功消息
  success: (message, title = '成功') => {
    return Promise.resolve(toast.success(message, { title }));
  },

  // 显示警告消息
  warning: (message, title = '警告') => {
    return Promise.resolve(toast.warning(message, { title }));
  },

  // 显示错误消息
  error: (message, title = '错误') => {
    return Promise.resolve(toast.error(message, { title }));
  },

  // 关闭对话框
  close: () => {
    modalState.update(state => ({
      ...state,
      isOpen: false
    }));
  },

  // 处理确认
  handleConfirm: (result) => {
    modalState.update(state => {
      if (state.resolve) {
        state.resolve(result);
      }
      return {
        ...state,
        isOpen: false
      };
    });
  },

  // 处理取消
  handleCancel: () => {
    modalState.update(state => {
      if (state.reject) {
        state.reject(false);
      }
      return {
        ...state,
        isOpen: false
      };
    });
  }
};

// 便捷的全局对话框函数
export const dialog = {
  alert: modalActions.alert,
  confirm: modalActions.confirm,
  prompt: modalActions.prompt,
  success: modalActions.success,
  warning: modalActions.warning,
  error: modalActions.error
};
