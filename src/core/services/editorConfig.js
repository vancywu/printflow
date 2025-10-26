/**
 * 编辑器配置管理
 */

import { get } from 'svelte/store';
import { settings } from '../../features/settings/settingsStore.js';
import { getEditorThemeForTheme } from '../../features/settings/themes/themes.js';

/**
 * 获取编辑器配置
 */
export function getEditorConfig(customSettings = null) {
  const currentSettings = customSettings || get(settings);
  const editorSettings = currentSettings.editor || {};
  const generalSettings = currentSettings.general || {};

  // 根据常见设置中的主题获取对应的编辑器主题
  const editorTheme = generalSettings.theme
    ? getEditorThemeForTheme(generalSettings.theme)
    : 'vs-dark';

  return {
    theme: editorTheme,
    fontSize: editorSettings.fontSize || 14,
    fontFamily:
      editorSettings.fontFamily ||
      'Consolas, Monaco, "Courier New", monospace',
    lineNumbers: editorSettings.lineNumbers || 'on',
    wordWrap: editorSettings.wordWrap || 'on',
    tabSize: editorSettings.tabSize || 2,
    insertSpaces:
      editorSettings.insertSpaces !== undefined
        ? editorSettings.insertSpaces
        : true,
    minimap: {
      enabled:
        editorSettings.minimap !== undefined ? editorSettings.minimap : true,
    },
    renderWhitespace: editorSettings.renderWhitespace || 'selection',
    cursorBlinking: editorSettings.cursorBlinking || 'smooth',
    cursorSmoothCaretAnimation:
      editorSettings.cursorSmoothCaretAnimation !== undefined
        ? editorSettings.cursorSmoothCaretAnimation
        : true,
    smoothScrolling:
      editorSettings.smoothScrolling !== undefined
        ? editorSettings.smoothScrolling
        : true,
    mouseWheelZoom:
      editorSettings.mouseWheelZoom !== undefined
        ? editorSettings.mouseWheelZoom
        : true,
    scrollBeyondLastLine:
      editorSettings.scrollBeyondLastLine !== undefined
        ? editorSettings.scrollBeyondLastLine
        : false,
    automaticLayout:
      editorSettings.automaticLayout !== undefined
        ? editorSettings.automaticLayout
        : true,
    'bracketPairColorization.enabled':
      editorSettings.bracketPairColorization !== undefined
        ? editorSettings.bracketPairColorization
        : true,
    formatOnSave:
      editorSettings.formatOnSave !== undefined
        ? editorSettings.formatOnSave
        : false,
    formatOnPaste:
      editorSettings.formatOnPaste !== undefined
        ? editorSettings.formatOnPaste
        : false,
    autoClosingBrackets:
      editorSettings.autoClosingBrackets || 'languageDefined',
    autoClosingQuotes: editorSettings.autoClosingQuotes || 'languageDefined',
    autoIndent: editorSettings.autoIndent || 'advanced',
    quickSuggestions:
      editorSettings.quickSuggestions !== undefined
        ? editorSettings.quickSuggestions
        : true,
    parameterHints: {
      enabled:
        editorSettings.parameterHints !== undefined
          ? editorSettings.parameterHints
          : true,
    },
    folding:
      editorSettings.folding !== undefined ? editorSettings.folding : true,
    foldingStrategy: editorSettings.foldingStrategy || 'auto',
    showFoldingControls: editorSettings.showFoldingControls || 'mouseover',
    unfoldOnClickAfterEndOfLine:
      editorSettings.unfoldOnClickAfterEndOfLine !== undefined
        ? editorSettings.unfoldOnClickAfterEndOfLine
        : true,
    links: editorSettings.links !== undefined ? editorSettings.links : true,
    colorDecorators:
      editorSettings.colorDecorators !== undefined
        ? editorSettings.colorDecorators
        : true,
    codeLens:
      editorSettings.codeLens !== undefined ? editorSettings.codeLens : true,
    occurrencesHighlight:
      editorSettings.occurrencesHighlight !== undefined
        ? editorSettings.occurrencesHighlight
        : true,
    selectionHighlight:
      editorSettings.selectionHighlight !== undefined
        ? editorSettings.selectionHighlight
        : true,
    'semanticHighlighting.enabled':
      editorSettings.semanticHighlighting !== undefined
        ? editorSettings.semanticHighlighting
        : true,
    hover: {
      enabled:
        editorSettings.hover !== undefined ? editorSettings.hover : true,
    },
    contextmenu:
      editorSettings.contextmenu !== undefined
        ? editorSettings.contextmenu
        : true,
    mouseWheelScrollSensitivity:
      editorSettings.mouseWheelScrollSensitivity || 1,
    fastScrollSensitivity: editorSettings.fastScrollSensitivity || 5,
  };
}
