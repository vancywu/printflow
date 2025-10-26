import { writable, get } from 'svelte/store';
import { activeFile } from './files.js';

// 编程语言状态管理
export const currentLanguage = writable('javascript');

// 支持的编程语言列表
export const supportedLanguages = [
  { id: 'blockly', name: 'Visual Programming Workspace', extensions: ['bly'] },
  { id: 'javascript', name: 'JavaScript', extensions: ['js', 'jsx'] },
  { id: 'typescript', name: 'TypeScript', extensions: ['ts', 'tsx'] },
  { id: 'html', name: 'HTML', extensions: ['html', 'htm'] },
  { id: 'css', name: 'CSS', extensions: ['css'] },
  { id: 'scss', name: 'SCSS', extensions: ['scss', 'sass'] },
  { id: 'less', name: 'Less', extensions: ['less'] },
  { id: 'json', name: 'JSON', extensions: ['json'] },
  { id: 'xml', name: 'XML', extensions: ['xml'] },
  { id: 'markdown', name: 'Markdown', extensions: ['md'] },
  { id: 'python', name: 'Python', extensions: ['py'] },
  { id: 'java', name: 'Java', extensions: ['java'] },
  { id: 'cpp', name: 'C++', extensions: ['cpp', 'cc', 'cxx'] },
  { id: 'c', name: 'C', extensions: ['c'] },
  { id: 'csharp', name: 'C#', extensions: ['cs'] },
  { id: 'php', name: 'PHP', extensions: ['php'] },
  { id: 'ruby', name: 'Ruby', extensions: ['rb'] },
  { id: 'go', name: 'Go', extensions: ['go'] },
  { id: 'rust', name: 'Rust', extensions: ['rs'] },
  { id: 'sql', name: 'SQL', extensions: ['sql'] },
  { id: 'shell', name: 'Shell', extensions: ['sh', 'bash'] },
  { id: 'yaml', name: 'YAML', extensions: ['yml', 'yaml'] },
  { id: 'plaintext', name: '纯文本', extensions: ['txt'] }
];

// 从文件名获取语言
export function getLanguageFromFileName(fileName) {
  if (!fileName) return 'plaintext';

  const ext = fileName.split('.').pop()?.toLowerCase();
  if (!ext) return 'plaintext';

  const language = supportedLanguages.find(lang =>
    lang.extensions.includes(ext)
  );

  return language ? language.id : 'plaintext';
}

// 根据语言ID获取语言信息
export function getLanguageInfo(languageId) {
  return supportedLanguages.find(lang => lang.id === languageId) ||
    supportedLanguages.find(lang => lang.id === 'plaintext');
}

// 语言操作actions
export const languageActions = {
  // 设置当前语言
  setLanguage: (languageId) => {
    currentLanguage.set(languageId);
  },

  // 根据当前活动文件自动设置语言
  autoSetLanguage: () => {
    const file = get(activeFile);
    if (file) {
      const language = getLanguageFromFileName(file.name);
      currentLanguage.set(language);
    }
  },

  // 获取当前语言显示名称
  getCurrentLanguageName: () => {
    const langId = get(currentLanguage);
    const langInfo = getLanguageInfo(langId);
    return langInfo.name;
  }
};

// 监听活动文件变化，自动设置语言
activeFile.subscribe(file => {
  if (file) {
    // 检查是否有编辑器偏好
    import('../services/editorManager.js').then(({ editorManager }) => {
      const preference = editorManager.getFileEditorPreference(file.id);

      if (preference) {
        // 如果有偏好，根据偏好设置语言
        if (preference === editorManager.EDITOR_TYPES.BLOCKLY) {
          currentLanguage.set('blockly');
        } else if (preference === editorManager.EDITOR_TYPES.CODE) {
          // 若为代码编辑器，优先使用记录的代码语言；无记录则回退到 python
          const remembered = editorManager.getFileCodeLanguage(file.id);
          currentLanguage.set(remembered || 'python');
        }
      } else {
        // 如果没有偏好，使用默认的自动语言设置
        const language = getLanguageFromFileName(file.name);
        currentLanguage.set(language);
      }
    });
  }
});
