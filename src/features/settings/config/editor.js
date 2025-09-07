// 编辑器设置分类配置
import { i18nActions } from '../i18n/index.js';

// 获取翻译函数
const getTranslation = (key, params = {}) => i18nActions.getTranslation(key, params);

export const editorCategory = {
  id: 'editor',
  get name() { return getTranslation('settings.categories.editor.name'); },
  get description() { return getTranslation('settings.categories.editor.description'); },
  icon: 'edit',
  settings: [
    {
      key: 'fontSize',
      get name() { return getTranslation('settings.items.fontSize.name'); },
      get description() { return getTranslation('settings.items.fontSize.description'); },
      type: 'number',
      default: 14,
      min: 8,
      max: 48,
      step: 1
    },
    {
      key: 'fontFamily',
      get name() { return getTranslation('settings.items.fontFamily.name'); },
      get description() { return getTranslation('settings.items.fontFamily.description'); },
      type: 'text',
      default: 'Consolas, Monaco, "Courier New", monospace',
      placeholder: 'e.g., "SF Mono", Monaco, Consolas'
    },
    {
      key: 'lineNumbers',
      get name() { return getTranslation('settings.items.lineNumbers.name'); },
      get description() { return getTranslation('settings.items.lineNumbers.description'); },
      type: 'select',
      default: 'on',
      get options() {
        return [
          {
            value: 'on',
            get label() { return getTranslation('settings.options.lineNumbers.on'); },
            get description() { return getTranslation('settings.options.lineNumbers.onDescription'); }
          },
          {
            value: 'off',
            get label() { return getTranslation('settings.options.lineNumbers.off'); },
            get description() { return getTranslation('settings.options.lineNumbers.offDescription'); }
          },
          {
            value: 'relative',
            get label() { return getTranslation('settings.options.lineNumbers.relative'); },
            get description() { return getTranslation('settings.options.lineNumbers.relativeDescription'); }
          },
          {
            value: 'interval',
            get label() { return getTranslation('settings.options.lineNumbers.interval'); },
            get description() { return getTranslation('settings.options.lineNumbers.intervalDescription'); }
          }
        ];
      }
    },
    {
      key: 'wordWrap',
      get name() { return getTranslation('settings.items.wordWrap.name'); },
      get description() { return getTranslation('settings.items.wordWrap.description'); },
      type: 'select',
      default: 'on',
      get options() {
        return [
          {
            value: 'off',
            get label() { return getTranslation('settings.options.wordWrap.off'); },
            get description() { return getTranslation('settings.options.wordWrap.offDescription'); }
          },
          {
            value: 'on',
            get label() { return getTranslation('settings.options.wordWrap.on'); },
            get description() { return getTranslation('settings.options.wordWrap.onDescription'); }
          },
          {
            value: 'wordWrapColumn',
            get label() { return getTranslation('settings.options.wordWrap.wordWrapColumn'); },
            get description() { return getTranslation('settings.options.wordWrap.wordWrapColumnDescription'); }
          },
          {
            value: 'bounded',
            get label() { return getTranslation('settings.options.wordWrap.bounded'); },
            get description() { return getTranslation('settings.options.wordWrap.boundedDescription'); }
          }
        ];
      }
    },
    {
      key: 'tabSize',
      get name() { return getTranslation('settings.items.tabSize.name'); },
      get description() { return getTranslation('settings.items.tabSize.description'); },
      type: 'number',
      default: 2,
      min: 1,
      max: 8,
      step: 1
    },
    {
      key: 'insertSpaces',
      get name() { return getTranslation('settings.items.insertSpaces.name'); },
      get description() { return getTranslation('settings.items.insertSpaces.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'minimap',
      get name() { return getTranslation('settings.items.minimap.name'); },
      get description() { return getTranslation('settings.items.minimap.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'renderWhitespace',
      get name() { return getTranslation('settings.items.renderWhitespace.name'); },
      get description() { return getTranslation('settings.items.renderWhitespace.description'); },
      type: 'select',
      default: 'selection',
      get options() {
        return [
          {
            value: 'none',
            get label() { return getTranslation('settings.options.renderWhitespace.none'); },
            get description() { return getTranslation('settings.options.renderWhitespace.noneDescription'); }
          },
          {
            value: 'boundary',
            get label() { return getTranslation('settings.options.renderWhitespace.boundary'); },
            get description() { return getTranslation('settings.options.renderWhitespace.boundaryDescription'); }
          },
          {
            value: 'selection',
            get label() { return getTranslation('settings.options.renderWhitespace.selection'); },
            get description() { return getTranslation('settings.options.renderWhitespace.selectionDescription'); }
          },
          {
            value: 'trailing',
            get label() { return getTranslation('settings.options.renderWhitespace.trailing'); },
            get description() { return getTranslation('settings.options.renderWhitespace.trailingDescription'); }
          },
          {
            value: 'all',
            get label() { return getTranslation('settings.options.renderWhitespace.all'); },
            get description() { return getTranslation('settings.options.renderWhitespace.allDescription'); }
          }
        ];
      }
    },
    {
      key: 'cursorBlinking',
      get name() { return getTranslation('settings.items.cursorBlinking.name'); },
      get description() { return getTranslation('settings.items.cursorBlinking.description'); },
      type: 'select',
      default: 'smooth',
      get options() {
        return [
          {
            value: 'blink',
            get label() { return getTranslation('settings.options.cursorBlinking.blink'); },
            get description() { return getTranslation('settings.options.cursorBlinking.blinkDescription'); }
          },
          {
            value: 'smooth',
            get label() { return getTranslation('settings.options.cursorBlinking.smooth'); },
            get description() { return getTranslation('settings.options.cursorBlinking.smoothDescription'); }
          },
          {
            value: 'phase',
            get label() { return getTranslation('settings.options.cursorBlinking.phase'); },
            get description() { return getTranslation('settings.options.cursorBlinking.phaseDescription'); }
          },
          {
            value: 'expand',
            get label() { return getTranslation('settings.options.cursorBlinking.expand'); },
            get description() { return getTranslation('settings.options.cursorBlinking.expandDescription'); }
          },
          {
            value: 'solid',
            get label() { return getTranslation('settings.options.cursorBlinking.solid'); },
            get description() { return getTranslation('settings.options.cursorBlinking.solidDescription'); }
          }
        ];
      }
    },
    {
      key: 'cursorSmoothCaretAnimation',
      get name() { return getTranslation('settings.items.cursorSmoothCaretAnimation.name'); },
      get description() { return getTranslation('settings.items.cursorSmoothCaretAnimation.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'smoothScrolling',
      get name() { return getTranslation('settings.items.smoothScrolling.name'); },
      get description() { return getTranslation('settings.items.smoothScrolling.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'mouseWheelZoom',
      get name() { return getTranslation('settings.items.mouseWheelZoom.name'); },
      get description() { return getTranslation('settings.items.mouseWheelZoom.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'scrollBeyondLastLine',
      get name() { return getTranslation('settings.items.scrollBeyondLastLine.name'); },
      get description() { return getTranslation('settings.items.scrollBeyondLastLine.description'); },
      type: 'checkbox',
      default: false
    },
    {
      key: 'automaticLayout',
      get name() { return getTranslation('settings.items.automaticLayout.name'); },
      get description() { return getTranslation('settings.items.automaticLayout.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'bracketPairColorization',
      get name() { return getTranslation('settings.items.bracketPairColorization.name'); },
      get description() { return getTranslation('settings.items.bracketPairColorization.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'formatOnSave',
      get name() { return getTranslation('settings.items.formatOnSave.name'); },
      get description() { return getTranslation('settings.items.formatOnSave.description'); },
      type: 'checkbox',
      default: false
    },
    {
      key: 'formatOnPaste',
      get name() { return getTranslation('settings.items.formatOnPaste.name'); },
      get description() { return getTranslation('settings.items.formatOnPaste.description'); },
      type: 'checkbox',
      default: false
    },
    {
      key: 'autoClosingBrackets',
      get name() { return getTranslation('settings.items.autoClosingBrackets.name'); },
      get description() { return getTranslation('settings.items.autoClosingBrackets.description'); },
      type: 'select',
      default: 'languageDefined',
      get options() {
        return [
          {
            value: 'always',
            get label() { return getTranslation('settings.options.autoClosingBrackets.always'); },
            get description() { return getTranslation('settings.options.autoClosingBrackets.alwaysDescription'); }
          },
          {
            value: 'languageDefined',
            get label() { return getTranslation('settings.options.autoClosingBrackets.languageDefined'); },
            get description() { return getTranslation('settings.options.autoClosingBrackets.languageDefinedDescription'); }
          },
          {
            value: 'beforeWhitespace',
            get label() { return getTranslation('settings.options.autoClosingBrackets.beforeWhitespace'); },
            get description() { return getTranslation('settings.options.autoClosingBrackets.beforeWhitespaceDescription'); }
          },
          {
            value: 'never',
            get label() { return getTranslation('settings.options.autoClosingBrackets.never'); },
            get description() { return getTranslation('settings.options.autoClosingBrackets.neverDescription'); }
          }
        ];
      }
    },
    {
      key: 'autoClosingQuotes',
      get name() { return getTranslation('settings.items.autoClosingQuotes.name'); },
      get description() { return getTranslation('settings.items.autoClosingQuotes.description'); },
      type: 'select',
      default: 'languageDefined',
      get options() {
        return [
          {
            value: 'always',
            get label() { return getTranslation('settings.options.autoClosingQuotes.always'); }
          },
          {
            value: 'languageDefined',
            get label() { return getTranslation('settings.options.autoClosingQuotes.languageDefined'); }
          },
          {
            value: 'beforeWhitespace',
            get label() { return getTranslation('settings.options.autoClosingQuotes.beforeWhitespace'); }
          },
          {
            value: 'never',
            get label() { return getTranslation('settings.options.autoClosingQuotes.never'); }
          }
        ];
      }
    },
    {
      key: 'autoIndent',
      get name() { return getTranslation('settings.items.autoIndent.name'); },
      get description() { return getTranslation('settings.items.autoIndent.description'); },
      type: 'select',
      default: 'advanced',
      get options() {
        return [
          {
            value: 'none',
            get label() { return getTranslation('settings.options.autoIndent.none'); }
          },
          {
            value: 'keep',
            get label() { return getTranslation('settings.options.autoIndent.keep'); }
          },
          {
            value: 'brackets',
            get label() { return getTranslation('settings.options.autoIndent.brackets'); }
          },
          {
            value: 'advanced',
            get label() { return getTranslation('settings.options.autoIndent.advanced'); }
          },
          {
            value: 'full',
            get label() { return getTranslation('settings.options.autoIndent.full'); }
          }
        ];
      }
    },
    {
      key: 'quickSuggestions',
      get name() { return getTranslation('settings.items.quickSuggestions.name'); },
      get description() { return getTranslation('settings.items.quickSuggestions.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'parameterHints',
      get name() { return getTranslation('settings.items.parameterHints.name'); },
      get description() { return getTranslation('settings.items.parameterHints.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'folding',
      get name() { return getTranslation('settings.items.folding.name'); },
      get description() { return getTranslation('settings.items.folding.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'foldingStrategy',
      get name() { return getTranslation('settings.items.foldingStrategy.name'); },
      get description() { return getTranslation('settings.items.foldingStrategy.description'); },
      type: 'select',
      default: 'auto',
      get options() {
        return [
          {
            value: 'auto',
            get label() { return getTranslation('settings.options.foldingStrategy.auto'); }
          },
          {
            value: 'indentation',
            get label() { return getTranslation('settings.options.foldingStrategy.indentation'); }
          }
        ];
      }
    },
    {
      key: 'showFoldingControls',
      get name() { return getTranslation('settings.items.showFoldingControls.name'); },
      get description() { return getTranslation('settings.items.showFoldingControls.description'); },
      type: 'select',
      default: 'mouseover',
      get options() {
        return [
          {
            value: 'always',
            get label() { return getTranslation('settings.options.showFoldingControls.always'); }
          },
          {
            value: 'mouseover',
            get label() { return getTranslation('settings.options.showFoldingControls.mouseover'); }
          },
          {
            value: 'never',
            get label() { return getTranslation('settings.options.showFoldingControls.never'); }
          }
        ];
      }
    },
    {
      key: 'unfoldOnClickAfterEndOfLine',
      get name() { return getTranslation('settings.items.unfoldOnClickAfterEndOfLine.name'); },
      get description() { return getTranslation('settings.items.unfoldOnClickAfterEndOfLine.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'links',
      get name() { return getTranslation('settings.items.links.name'); },
      get description() { return getTranslation('settings.items.links.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'colorDecorators',
      get name() { return getTranslation('settings.items.colorDecorators.name'); },
      get description() { return getTranslation('settings.items.colorDecorators.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'codeLens',
      get name() { return getTranslation('settings.items.codeLens.name'); },
      get description() { return getTranslation('settings.items.codeLens.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'occurrencesHighlight',
      get name() { return getTranslation('settings.items.occurrencesHighlight.name'); },
      get description() { return getTranslation('settings.items.occurrencesHighlight.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'selectionHighlight',
      get name() { return getTranslation('settings.items.selectionHighlight.name'); },
      get description() { return getTranslation('settings.items.selectionHighlight.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'semanticHighlighting',
      get name() { return getTranslation('settings.items.semanticHighlighting.name'); },
      get description() { return getTranslation('settings.items.semanticHighlighting.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'hover',
      get name() { return getTranslation('settings.items.hover.name'); },
      get description() { return getTranslation('settings.items.hover.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'contextmenu',
      get name() { return getTranslation('settings.items.contextmenu.name'); },
      get description() { return getTranslation('settings.items.contextmenu.description'); },
      type: 'checkbox',
      default: true
    },
    {
      key: 'mouseWheelScrollSensitivity',
      get name() { return getTranslation('settings.items.mouseWheelScrollSensitivity.name'); },
      get description() { return getTranslation('settings.items.mouseWheelScrollSensitivity.description'); },
      type: 'number',
      default: 1,
      min: 0.1,
      max: 10,
      step: 0.1
    },
    {
      key: 'fastScrollSensitivity',
      get name() { return getTranslation('settings.items.fastScrollSensitivity.name'); },
      get description() { return getTranslation('settings.items.fastScrollSensitivity.description'); },
      type: 'number',
      default: 5,
      min: 1,
      max: 20,
      step: 1
    }
  ]
};