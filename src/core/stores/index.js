// 状态管理入口文件
// 统一导出所有 stores 和 actions

// 文件相关
export {
  openFiles,
  activeFile,
  fileTree,
  fileActions
} from './files.js';

// UI 相关
export {
  sidebarVisible,
  activeSidebarPanel,
  sidebarWidth,
  directoryPickerWaiting,
  directoryPickerCountdown,
  uiActions,
  sidebarPanels
} from './ui.js';

// 项目相关
export {
  projectRoot,
  projectPath,
  projectTree,
  isProjectOpen,
  loadingDirectories,
  projectActions,
  hasProject,
  currentProjectName,
  getCurrentProjectRoot,
  getCurrentProjectTree
} from './project.js';

// 模态框相关
export {
  modalState,
  modalActions,
  dialog
} from './modal.js';

// 语言相关
export {
  currentLanguage,
  supportedLanguages,
  getLanguageFromFileName,
  getLanguageInfo,
  languageActions
} from './language.js';

//blockly相关
export {
  blocklyActions
} from './blockly.js';

