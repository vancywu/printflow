// 编辑器设置分类配置
export const editorCategory = {
  id: 'editor',
  name: '代码编辑器',
  description: '配置代码编辑器的外观和行为',
  icon: 'edit',
  settings: [
    {
      key: 'fontSize',
      name: '字体大小',
      description: '设置编辑器字体大小（像素）',
      type: 'number',
      default: 14,
      min: 8,
      max: 48,
      step: 1
    },
    {
      key: 'fontFamily',
      name: '字体系列',
      description: '设置编辑器字体',
      type: 'text',
      default: 'Consolas, Monaco, "Courier New", monospace',
      placeholder: '例如: "SF Mono", Monaco, Consolas'
    },
    {
      key: 'lineNumbers',
      name: '行号',
      description: '控制行号的显示方式',
      type: 'select',
      default: 'on',
      options: [
        { value: 'on', label: '显示', description: '显示绝对行号' },
        { value: 'off', label: '隐藏', description: '不显示行号' },
        { value: 'relative', label: '相对行号', description: '显示相对于当前行的行号' },
        { value: 'interval', label: '间隔显示', description: '每隔固定行数显示行号' }
      ]
    },
    {
      key: 'wordWrap',
      name: '自动换行',
      description: '控制长行文本的换行方式',
      type: 'select',
      default: 'on',
      options: [
        { value: 'off', label: '关闭', description: '不自动换行，显示水平滚动条' },
        { value: 'on', label: '开启', description: '在视口边界自动换行' },
        { value: 'wordWrapColumn', label: '在列处换行', description: '在指定列数处换行' },
        { value: 'bounded', label: '在视口和列处换行', description: '在视口和列数的最小值处换行' }
      ]
    },
    {
      key: 'tabSize',
      name: '制表符大小',
      description: '设置一个制表符等于的空格数',
      type: 'number',
      default: 2,
      min: 1,
      max: 8,
      step: 1
    },
    {
      key: 'insertSpaces',
      name: '插入空格',
      description: '按Tab键时插入空格而不是制表符',
      type: 'checkbox',
      default: true
    },
    {
      key: 'minimap',
      name: '小地图',
      description: '在编辑器右侧显示代码概览图',
      type: 'checkbox',
      default: true
    },
    {
      key: 'renderWhitespace',
      name: '显示空白字符',
      description: '控制如何渲染空白字符',
      type: 'select',
      default: 'selection',
      options: [
        { value: 'none', label: '不显示', description: '不显示任何空白字符' },
        { value: 'boundary', label: '边界', description: '仅在单词边界显示空白字符' },
        { value: 'selection', label: '选择时显示', description: '仅在选择文本时显示空白字符' },
        { value: 'trailing', label: '尾随空格', description: '仅显示行尾的空白字符' },
        { value: 'all', label: '全部显示', description: '显示所有空白字符' }
      ]
    },
    {
      key: 'cursorBlinking',
      name: '光标闪烁',
      description: '设置光标的闪烁动画',
      type: 'select',
      default: 'smooth',
      options: [
        { value: 'blink', label: '闪烁', description: '光标快速闪烁' },
        { value: 'smooth', label: '平滑', description: '光标平滑渐变' },
        { value: 'phase', label: '渐变', description: '光标渐进式淡入淡出' },
        { value: 'expand', label: '展开', description: '光标扩展动画' },
        { value: 'solid', label: '实体', description: '光标保持实体，不闪烁' }
      ]
    },
    {
      key: 'cursorSmoothCaretAnimation',
      name: '光标平滑动画',
      description: '启用光标移动的平滑动画',
      type: 'checkbox',
      default: true
    },
    {
      key: 'smoothScrolling',
      name: '平滑滚动',
      description: '启用编辑器的平滑滚动效果',
      type: 'checkbox',
      default: true
    },
    {
      key: 'mouseWheelZoom',
      name: '鼠标滚轮缩放',
      description: '按住Ctrl键时使用鼠标滚轮缩放字体',
      type: 'checkbox',
      default: true
    },
    {
      key: 'scrollBeyondLastLine',
      name: '超出最后一行滚动',
      description: '允许滚动超出文件的最后一行',
      type: 'checkbox',
      default: false
    },
    {
      key: 'automaticLayout',
      name: '自动布局',
      description: '自动调整编辑器大小以适应容器',
      type: 'checkbox',
      default: true
    },
    {
      key: 'bracketPairColorization',
      name: '括号配对着色',
      description: '为匹配的括号使用不同颜色',
      type: 'checkbox',
      default: true
    },
    {
      key: 'formatOnSave',
      name: '保存时格式化',
      description: '保存文件时自动格式化代码',
      type: 'checkbox',
      default: false
    },
    {
      key: 'formatOnPaste',
      name: '粘贴时格式化',
      description: '粘贴代码时自动格式化',
      type: 'checkbox',
      default: false
    },
    {
      key: 'autoClosingBrackets',
      name: '自动闭合括号',
      description: '输入开括号时自动添加闭括号',
      type: 'select',
      default: 'languageDefined',
      options: [
        { value: 'always', label: '总是', description: '在任何情况下都自动闭合括号' },
        { value: 'languageDefined', label: '根据语言', description: '根据编程语言的设置决定' },
        { value: 'beforeWhitespace', label: '空白字符前', description: '仅在空白字符前自动闭合' },
        { value: 'never', label: '从不', description: '从不自动闭合括号' }
      ]
    },
    {
      key: 'autoClosingQuotes',
      name: '自动闭合引号',
      description: '输入开引号时自动添加闭引号',
      type: 'select',
      default: 'languageDefined',
      options: [
        { value: 'always', label: '总是' },
        { value: 'languageDefined', label: '根据语言' },
        { value: 'beforeWhitespace', label: '空白字符前' },
        { value: 'never', label: '从不' }
      ]
    },
    {
      key: 'autoIndent',
      name: '自动缩进',
      description: '控制自动缩进的行为',
      type: 'select',
      default: 'advanced',
      options: [
        { value: 'none', label: '无' },
        { value: 'keep', label: '保持' },
        { value: 'brackets', label: '括号' },
        { value: 'advanced', label: '高级' },
        { value: 'full', label: '完整' }
      ]
    },
    {
      key: 'quickSuggestions',
      name: '快速建议',
      description: '在输入时显示代码建议',
      type: 'checkbox',
      default: true
    },
    {
      key: 'parameterHints',
      name: '参数提示',
      description: '显示函数参数提示',
      type: 'checkbox',
      default: true
    },
    {
      key: 'folding',
      name: '代码折叠',
      description: '启用代码块折叠功能',
      type: 'checkbox',
      default: true
    },
    {
      key: 'foldingStrategy',
      name: '折叠策略',
      description: '选择代码折叠的计算策略',
      type: 'select',
      default: 'auto',
      options: [
        { value: 'auto', label: '自动' },
        { value: 'indentation', label: '缩进' }
      ]
    },
    {
      key: 'showFoldingControls',
      name: '显示折叠控件',
      description: '控制何时显示折叠控件',
      type: 'select',
      default: 'mouseover',
      options: [
        { value: 'always', label: '总是显示' },
        { value: 'mouseover', label: '鼠标悬停' },
        { value: 'never', label: '从不显示' }
      ]
    },
    {
      key: 'unfoldOnClickAfterEndOfLine',
      name: '行尾点击展开',
      description: '点击折叠行的行尾时展开代码',
      type: 'checkbox',
      default: true
    },
    {
      key: 'links',
      name: '链接检测',
      description: '检测并高亮显示URL链接',
      type: 'checkbox',
      default: true
    },
    {
      key: 'colorDecorators',
      name: '颜色装饰器',
      description: '在颜色值旁显示颜色预览',
      type: 'checkbox',
      default: true
    },
    {
      key: 'codeLens',
      name: '代码镜头',
      description: '显示代码引用和实现信息',
      type: 'checkbox',
      default: true
    },
    {
      key: 'occurrencesHighlight',
      name: '符号高亮',
      description: '高亮显示相同的符号',
      type: 'checkbox',
      default: true
    },
    {
      key: 'selectionHighlight',
      name: '选择高亮',
      description: '高亮显示与选择内容相同的文本',
      type: 'checkbox',
      default: true
    },
    {
      key: 'semanticHighlighting',
      name: '语义高亮',
      description: '基于语义信息的语法高亮',
      type: 'checkbox',
      default: true
    },
    {
      key: 'hover',
      name: '悬停提示',
      description: '鼠标悬停时显示信息提示',
      type: 'checkbox',
      default: true
    },
    {
      key: 'contextmenu',
      name: '右键菜单',
      description: '启用编辑器右键上下文菜单',
      type: 'checkbox',
      default: true
    },
    {
      key: 'mouseWheelScrollSensitivity',
      name: '滚轮灵敏度',
      description: '鼠标滚轮滚动的灵敏度',
      type: 'number',
      default: 1,
      min: 0.1,
      max: 10,
      step: 0.1
    },
    {
      key: 'fastScrollSensitivity',
      name: '快速滚动灵敏度',
      description: '按住Alt键时的滚动灵敏度',
      type: 'number',
      default: 5,
      min: 1,
      max: 20,
      step: 1
    }
  ]
};