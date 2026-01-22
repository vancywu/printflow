// 简体中文语言包
export const zhCN = {
  // 通用
  common: {
    ok: '确定',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    edit: '编辑',
    add: '添加',
    remove: '移除',
    close: '关闭',
    open: '打开',
    create: '创建',
    import: '导入',
    export: '导出',
    search: '搜索',
    reset: '重置',
    apply: '应用',
    back: '返回',
    next: '下一步',
    previous: '上一步',
    loading: '加载中...',
    success: '成功',
    error: '错误',
    warning: '警告',
    info: '信息',
    confirm: '确认',
    yes: '是',
    no: '否',
    category: '分类',
  },

  // 菜单和导航
  menu: {
    file: '文件',
    edit: '编辑',
    view: '视图',
    tools: '工具',
    help: '帮助',
    settings: '设置',
    blockEditor: '块编辑器',
  },

  // 文件操作
  file: {
    newFile: '新建文件',
    openFile: '打开文件',
    saveFile: '保存文件',
    saveAs: '另存为',
    closeFile: '关闭文件',
    recentFiles: '最近文件',
    noRecentFiles: '暂无最近文件',
    unsavedChanges: '有未保存的更改',
    confirmClose: '确定要关闭吗？',
    saveSuccess: '文件保存成功',
    saveError: '保存失败',
    openError: '打开文件失败',
    fileNotFound: '文件未找到',
  },

  // 编辑器
  editor: {
    untitled: '未命名',
    lineNumber: '行号',
    column: '列',
    insertMode: '插入模式',
    overwriteMode: '覆盖模式',
    readOnly: '只读',
    modified: '已修改',
    encoding: '编码',
    language: '语言',
    zoom: '缩放',
    wordWrap: '自动换行',

    // 编辑器区域新增功能
    close: '关闭',
    loading: '加载中...',
    loadingWorkspace: '正在加载工作区',
    editorReady: '编辑器准备完成',
    switchEditorFailed: '切换编辑器失败',
    selectLanguage: '选择编程语言',

    // CodeEditor 组件相关
    monacoInitFailed: 'Monaco Editor 初始化失败',
    updateLanguageFailed: '更新编辑器语言失败',
    savingFile: '保存文件',
    fileSavedSuccess: '文件保存成功',
    saveFailed: '保存失败',
    saveToProjectPrompt: '是否将文件保存到当前项目中？\n点击"确定"保存到项目，点击"取消"选择其他位置。',
    saveFileTitle: '保存文件',
    saveToProject: '保存到项目',
    selectLocation: '选择位置',
    fileSavedToProject: '文件已保存到项目',
    fileSavedToMemory: '文件已保存到内存',
    saveFileError: '保存文件时发生错误',
  },

  // 设置面板
  settings: {
    title: '设置',
    search: '搜索设置...',
    noResults: '未找到匹配的设置项',
    resetSettings: '重置设置',
    exportSettings: '导出设置',
    importSettings: '导入设置',
    resetConfirm: '确定要重置所有设置到默认值吗？',
    exportSuccess: '设置导出成功',
    importSuccess: '设置导入成功！',
    importError: '导入失败：文件格式错误',
    noSettingItems: '暂无设置项',

    // 设置分类
    categories: {
      general: {
        name: '常见设置',
        description: '配置IDE的基本外观和行为设置',
      },
      editor: {
        name: '编辑器',
        description: '配置代码编辑器的外观和行为',
      },
      terminal: {
        name: '终端',
        description: '配置集成终端的设置',
      },
      extensions: {
        name: '扩展',
        description: '管理IDE扩展和插件',
      },
    },

    // 具体设置项
    items: {
      theme: {
        name: '主题',
        description: '选择IDE的整体外观主题',
      },
      language: {
        name: '界面语言',
        description: '选择IDE界面显示语言',
      },
      autoSave: {
        name: '自动保存',
        description: '启用文件的自动保存功能',
      },
      autoSaveDelay: {
        name: '自动保存延迟',
        description: '自动保存的延迟时间（毫秒）',
      },
      confirmBeforeClose: {
        name: '关闭前确认',
        description: '关闭未保存的文件前显示确认对话框',
      },
      showStartupTips: {
        name: '显示启动提示',
        description: '在IDE启动时显示每日提示',
      },
      enableTelemetry: {
        name: '启用遥测',
        description: '允许收集匿名使用数据以改进产品',
      },
      fontSize: {
        name: '字体大小',
        description: '设置编辑器的字体大小',
      },
      fontFamily: {
        name: '字体',
        description: '设置编辑器使用的字体',
      },
      lineNumbers: {
        name: '行号',
        description: '在编辑器中显示行号',
      },
      wordWrap: {
        name: '自动换行',
        description: '在编辑器中启用自动换行',
      },
      tabSize: {
        name: 'Tab大小',
        description: '设置Tab键的空格数',
      },
      insertSpaces: {
        name: '使用空格',
        description: '按Tab键时插入空格而不是制表符',
      },
      minimap: {
        name: '小地图',
        description: '在编辑器右侧显示代码小地图',
      },
      renderWhitespace: {
        name: '显示空白字符',
        description: '在编辑器中显示空白字符',
      },
      cursorBlinking: {
        name: '光标闪烁',
        description: '设置光标的闪烁样式',
      },
      cursorSmoothCaretAnimation: {
        name: '光标平滑动画',
        description: '启用光标移动的平滑动画',
      },
      smoothScrolling: {
        name: '平滑滚动',
        description: '启用编辑器的平滑滚动',
      },
      mouseWheelZoom: {
        name: '鼠标滚轮缩放',
        description: '使用Ctrl+鼠标滚轮缩放字体',
      },
      scrollBeyondLastLine: {
        name: '超出末行滚动',
        description: '允许滚动到最后一行之后',
      },
      automaticLayout: {
        name: '自动布局',
        description: '自动调整编辑器布局',
      },
      bracketPairColorization: {
        name: '括号配对着色',
        description: '为匹配的括号使用不同颜色',
      },
      formatOnSave: {
        name: '保存时格式化',
        description: '保存文件时自动格式化代码',
      },
      formatOnPaste: {
        name: '粘贴时格式化',
        description: '粘贴代码时自动格式化',
      },
      autoClosingBrackets: {
        name: '自动闭合括号',
        description: '输入左括号时自动添加右括号',
      },
      autoClosingQuotes: {
        name: '自动闭合引号',
        description: '输入左引号时自动添加右引号',
      },
      autoIndent: {
        name: '自动缩进',
        description: '自动调整新行的缩进',
      },
      quickSuggestions: {
        name: '快速建议',
        description: '在输入时显示代码建议',
      },
      parameterHints: {
        name: '参数提示',
        description: '显示函数参数的提示信息',
      },
      folding: {
        name: '代码折叠',
        description: '启用代码块的折叠功能',
      },
      foldingStrategy: {
        name: '折叠策略',
        description: '选择代码折叠的策略',
      },
      showFoldingControls: {
        name: '显示折叠控件',
        description: '控制何时显示折叠控件',
      },
      unfoldOnClickAfterEndOfLine: {
        name: '行尾点击展开',
        description: '点击行尾时展开折叠的代码',
      },
      links: {
        name: '链接检测',
        description: '检测并高亮显示URL链接',
      },
      colorDecorators: {
        name: '颜色装饰器',
        description: '显示颜色值的可视化装饰器',
      },
      codeLens: {
        name: '代码镜头',
        description: '显示代码引用和其他信息',
      },
      occurrencesHighlight: {
        name: '符号高亮',
        description: '高亮显示相同的符号',
      },
      selectionHighlight: {
        name: '选择高亮',
        description: '高亮显示选中的文本',
      },
      semanticHighlighting: {
        name: '语义高亮',
        description: '基于语义的语法高亮',
      },
      hover: {
        name: '悬停提示',
        description: '鼠标悬停时显示详细信息',
      },
      contextmenu: {
        name: '右键菜单',
        description: '启用编辑器的右键上下文菜单',
      },
      mouseWheelScrollSensitivity: {
        name: '滚动灵敏度',
        description: '鼠标滚轮的滚动灵敏度',
      },
      fastScrollSensitivity: {
        name: '快速滚动灵敏度',
        description: '快速滚动的灵敏度',
      },
    },

    // 设置选项标签
    options: {
      // 行号选项
      lineNumbers: {
        on: '显示',
        off: '隐藏',
        relative: '相对行号',
        interval: '间隔显示',
        onDescription: '显示绝对行号',
        offDescription: '不显示行号',
        relativeDescription: '显示相对于当前行的行号',
        intervalDescription: '每隔固定行数显示行号',
      },
      // 换行选项
      wordWrap: {
        off: '关闭',
        on: '开启',
        wordWrapColumn: '在列处换行',
        bounded: '在视口和列处换行',
        offDescription: '不自动换行，显示水平滚动条',
        onDescription: '在视口边界自动换行',
        wordWrapColumnDescription: '在指定列数处换行',
        boundedDescription: '在视口和列数的最小值处换行',
      },
      // 空白字符显示选项
      renderWhitespace: {
        none: '不显示',
        boundary: '边界',
        selection: '选择时显示',
        trailing: '尾随空格',
        all: '全部显示',
        noneDescription: '不显示任何空白字符',
        boundaryDescription: '仅在单词边界显示空白字符',
        selectionDescription: '仅在选择文本时显示空白字符',
        trailingDescription: '仅显示行尾的空白字符',
        allDescription: '显示所有空白字符',
      },
      // 光标闪烁选项
      cursorBlinking: {
        blink: '闪烁',
        smooth: '平滑',
        phase: '渐变',
        expand: '展开',
        solid: '实体',
        blinkDescription: '光标快速闪烁',
        smoothDescription: '光标平滑渐变',
        phaseDescription: '光标渐进式淡入淡出',
        expandDescription: '光标扩展动画',
        solidDescription: '光标保持实体，不闪烁',
      },
      // 自动闭合括号选项
      autoClosingBrackets: {
        always: '总是',
        languageDefined: '根据语言',
        beforeWhitespace: '空白字符前',
        never: '从不',
        alwaysDescription: '在任何情况下都自动闭合括号',
        languageDefinedDescription: '根据编程语言的设置决定',
        beforeWhitespaceDescription: '仅在空白字符前自动闭合',
        neverDescription: '从不自动闭合括号',
      },
      // 自动闭合引号选项
      autoClosingQuotes: {
        always: '总是',
        languageDefined: '根据语言',
        beforeWhitespace: '空白字符前',
        never: '从不',
      },
      // 自动缩进选项
      autoIndent: {
        none: '无',
        keep: '保持',
        brackets: '括号',
        advanced: '高级',
        full: '完整',
      },
      // 折叠策略选项
      foldingStrategy: {
        auto: '自动',
        indentation: '缩进',
      },
      // 显示折叠控件选项
      showFoldingControls: {
        always: '总是显示',
        mouseover: '鼠标悬停',
        never: '从不显示',
      },
    },
  },

  // 主题系统
  themes: {
    light: {
      name: '浅色主题',
      description: '适合白天使用的浅色主题',
    },
    dark: {
      name: '深色主题',
      description: '适合夜间使用的深色主题',
    },
    auto: {
      name: '自动主题',
      description: '跟随系统主题设置',
    },
    // 可视化编程工作区重新加载提示
    reloadRequired: '需要重新加载',
    reloadMessage: '主题已更改。是否重新加载可视化编程工作区以应用新主题？',
    reloadNow: '立即重新加载',
    reloadLater: '稍后重新加载',
    // 重载模态框
    themeChanged: '主题已更改',
    workspaceSaveWarning: '请确保您的工作已保存，重新加载将清除未保存的更改',
    directReload: '直接重载',
    saveAndReload: '保存后重载',
    refresh: '刷新',
    saveAndRefresh: '保存后刷新',
    // 语言切换重载
    languageChanged: '语言已更改',
    reloadNeeded: '需要重建编辑器以应用新语言',
    browserRefreshNotice: '部分内容需刷新浏览器后生效',
    // 合并重载
    settingsChanged: '设置已更改',
  },

  // 项目管理
  project: {
    newProject: '新建项目',
    openProject: '打开项目',
    closeProject: '关闭项目',
    projectSettings: '项目设置',
    projectExplorer: '项目资源管理器',
    noProjectOpen: '未打开项目',
    projectName: '项目名称',
    projectLocation: '项目位置',
    createProject: '创建项目',
    autoRestored: '项目已自动恢复',
    restored: '项目已恢复',
    reopenFailed: '重新打开项目失败',
    reopenError: '重新打开项目时出错',
    autoRestoreError: '自动恢复项目时出错',
    securityRestriction: '由于安全限制，需要重新选择项目目录。\n确认后将打开文件选择器。',
    restoreProject: '恢复项目',
    reselect: '重新选择',

    // 项目持久化相关
    persistence: {
      saveProjectFailed: '保存项目信息失败',
      restoreProjectFailed: '恢复项目信息失败',
      permissionVerifyFailed: '项目句柄权限验证失败',
      handleInvalidFromIndexedDB: '从 IndexedDB 恢复的句柄无效，可能是序列化问题',
      clearInvalidHandle: '清除无效的句柄',
      restoreHandleFromIndexedDBFailed: '从 IndexedDB 恢复项目句柄失败',
      clearProjectFailed: '清除项目信息失败',
    },

    // 项目操作相关
    operations: {
      enterProjectName: '请输入项目名称:',
      defaultProjectName: 'my-project',
      projectNameTitle: '项目名称',
      projectNameEmpty: '项目名称不能为空',
      projectNameInvalid: '项目名称只能包含字母、数字、下划线、连字符和中文字符',
      projectCreatedSuccess: '项目 "{name}" 已成功创建并打开',
      createProjectFailed: '创建项目失败',
      projectOpenedSuccess: '项目 "{name}" 已成功打开',
      openProjectFailed: '打开项目失败',
      projectClosed: '项目已关闭',
      noLastProjectFound: '没有找到上次打开的项目',
      permissionDenied: '用户拒绝了访问权限',
      projectAutoRestored: '项目 "{name}" 已自动恢复',
      autoRestoreFailed: '自动恢复项目失败，需要用户重新选择',
      lastProjectDetected: '检测到上次打开的项目 "{name}"',
      cannotRestoreProject: '无法恢复上次打开的项目',
      restoreProjectFailed: '恢复项目失败',
      projectRestoredBySelection: '项目 "{name}" 已成功恢复！',
      projectOpenedDifferent: '项目 "{name}" 已打开（注意：这可能不是之前的项目 "{expectedName}"）',
      restoreBySelectionFailed: '通过选择恢复项目失败',
      noProjectOpened: '没有打开的项目',
      loadDirectoryFailed: '加载目录失败',
      refreshProjectFailed: '刷新项目失败',
      parentDirectoryNotFound: '找不到父目录',
      createBlankFailed: '创建空白工程失败',
    },

    // 文件夹操作
    folder: {
      createSuccess: '文件夹 "{name}" 创建成功',
      createFailed: '创建文件夹失败',
    },

    // 文件操作
    file: {
      createSuccess: '文件 "{name}" 创建成功',
      createSuccessRenamed: '文件已创建为 "{newName}"（原名称 "{oldName}" 已存在）',
      createFailed: '创建文件失败',
    },

    // 重命名操作
    rename: {
      success: '"{oldName}" 已重命名为 "{newName}"',
      successRenamed: '"{oldName}" 已重命名为 "{newName}"（原名称 "{originalName}" 已存在）',
      failed: '重命名失败',
    },

    // 复制操作
    copy: {
      success: '"{oldName}" 已复制为 "{newName}"',
      failed: '复制失败',
    },

    // 删除操作
    delete: {
      success: '"{name}" 已删除',
      failed: '删除失败',
    },
  },

  // 搜索
  search: {
    searchFiles: '搜索文件',
    searchInProject: '在项目中搜索',
    replaceInProject: '在项目中替换',
    findAndReplace: '查找和替换',
    findNext: '查找下一个',
    findPrevious: '查找上一个',
    replaceAll: '全部替换',
    matchCase: '区分大小写',
    wholeWord: '全字匹配',
    useRegex: '使用正则表达式',
    noResults: '没有结果',
  },

  // 工具栏
  toolbar: {
    // 基础工具栏按钮
    newFile: '新建文件',
    openFile: '打开文件',
    saveFile: '保存',
    saveAll: '保存全部',
    undo: '撤销',
    redo: '重做',
    cut: '剪切',
    copy: '复制',
    paste: '粘贴',
    find: '查找',
    replace: '替换',
    run: '运行',
    debug: '调试',
    stop: '停止',

    about: 'PrintFlow3D 流程建模软件 v1.0\n一个专业的3D打印流程可视化建模工具',
    aboutTitle: 'PrintFlow3D 流程建模软件 - 点击查看关于信息',
    newProject: '新建项目',
    openProject: '打开项目',
    closeProject: '关闭项目',
    newFolder: '新建文件夹',
    runCode: '运行代码',
    runJavaScript: '当前只支持运行 JavaScript 文件',
    selectFile: '请先选择一个文件',
    noFileToSave: '没有文件需要保存',
    needProject: '请先打开一个项目',
    enterFolderName: '请输入文件夹名称:',
    folderNameValidation: '文件夹名称只能包含字母、数字、下划线、连字符和中文字符',
    fileNameValidation: '文件名只能包含字母、数字、下划线、连字符、点号和中文字符',
    createFolderError: '创建文件夹失败',
    createFolderSuccess: '文件夹已创建',
    createFolderGeneralError: '创建文件夹时发生错误',
    saveToProject: '是否将文件保存到当前项目中？\n点击"确定"保存到项目，点击"取消"选择其他位置。',
    saveLocation: '选择位置',
    savedToProject: '文件已保存到项目',
    saveToProjectFailed: '保存到项目失败',
    saveToProjectError: '保存到项目时发生错误',
    selectSaveLocation: '选择保存位置',
    cancelSave: '已取消保存操作',
    saveFeatureUnavailable: '文件保存功能不可用',
    saveFeatureRecommendation: '建议：\n1. 使用Chrome等现代浏览器\n2. 确保在HTTPS或localhost环境下运行',
    saveGeneralError: '保存文件时发生错误',
    saveToMemory: '文件已保存到内存',
    fileSavedLocally: '文件已保存到本地!',
    codeExecutionError: '代码执行出错',
    noOpenProject: '当前没有打开的项目',
    confirmCloseProject: '确定要关闭当前项目吗？',
    closeProjectFailed: '关闭项目失败',
    closeProjectError: '关闭项目时发生错误',
    settingsNotSaved: '设置面板不需要保存操作',
    unknownEditorType: '未知的编辑器类型，使用现有文件内容',
    saveError: '保存失败',
    executionResult: '执行结果',
    fileTypeError: '文件类型错误',
    crossFrameError: '跨窗口调用失败',
    blocklyNotReady: '可视化编程工作区未准备就绪',
    templateExportedSuccess: '工作区Json文件导出成功',
    exportError: '导出失败',
    noFileSelected: '未选择文件',
    templateMergedSuccess: 'Json模板导入成功',
    invalidJsonFormat: 'Json格式错误',
    importError: '导入失败',
    saveAsPython: '导出Python代码',
    saveAsJSON: '导出工作区Json文件',
    saveAsPythonSuccess: 'Python代码导出成功',
    importTemplate: '导入工作区Json文件',
    modifyParams : '参数自定义',
    newBlock: '新建代码块',
    editBlock: '编辑代码块',
    deleteBlock: '删除代码块',
  },

  // 状态栏
  statusBar: {
    ready: '就绪',
    processing: '处理中',
    line: '行',
    lines: '{count} 行',
    column: '列',
    selection: '选择',
    language: '语言',
    encoding: '编码',
    spaces: '空格',
    tabs: '制表符',
    insertMode: '插入',
    overwriteMode: '覆盖',
  },

  // 错误和异常
  errors: {
    fileNotFound: '文件未找到',
    accessDenied: '访问被拒绝',
    networkError: '网络错误',
    parseError: '解析错误',
    saveError: '保存失败',
    loadError: '加载失败',
    unknownError: '未知错误',
    outOfMemory: '内存不足',
    timeout: '操作超时',
  },

  // Toast 消息
  toast: {
    success: '操作成功',
    error: '操作失败',
    warning: '警告',
    info: '提示',
  },

  // 可视化编程工作区
  blockly: {
    workspace: '可视化编程工作区',
    toolbox: '工具箱',
    blocks: '代码块',
    generateCode: '生成代码',
    runCode: '运行代码',
    clearWorkspace: '清空工作区',
    saveWorkspace: '保存工作区',
    loadWorkspace: '加载工作区',
    exportImage: '导出图片',
    exportXml: '导出XML',
    importXml: '导入XML',
    reloadRequired: '需要重新加载',
    reloadMessage: '主题已切换，是否重新加载可视化编程工作区以应用新主题？',
    reloadNow: '立即重新加载',
    reloadLater: '稍后重新加载',
  },

  // 应用消息
  app: {
    welcome: '欢迎使用 PrintFlow3D',
    welcomeDescription: '欢迎使用 PrintFlow3D，一款用于3D打印的轻量级代码编辑器。',
    projectRestored: '项目已自动恢复',
    projectRestoredSuccess: '项目已恢复',
    projectRestoreFailed: '重新打开项目失败',
    projectRestoreError: '重新打开项目时出错',
    autoRestoreError: '自动恢复项目时出错',
    projectNeedsReopen: '由于安全限制，需要重新选择项目目录。\n确认后将打开文件选择器。',
    reopenProject: '重新选择',
    skip: '跳过',
    restoreProject: '恢复项目',
  },



  // 侧边栏
  sidebar: {
    explorer: '资源管理器',
    search: '搜索',
    git: '版本控制',
    debug: '运行和调试',
    extensions: '扩展',
    settings: '设置',
    closeSidebar: '关闭侧边栏',
    adjustWidth: '调整侧边栏宽度',
  },

  // 文件资源管理器
  fileExplorer: {
    title: '资源管理器',
    noProject: '没有打开的项目',
    noOpenProject: '没有打开的项目',
    pleaseOpenProject: '请打开或新建项目',
    refreshProject: '刷新项目',
    openFileFailed: '打开文件失败',
    createFile: '新建文件',
    createFolder: '新建文件夹',
    copy: '复制',
    paste: '粘贴',
    rename: '重命名',
    delete: '删除',
    revealInFileExplorer: '在文件资源管理器中打开',
    copyPath: '复制路径',
    copyRelativePath: '复制相对路径',
    enterFileName: '请输入文件名称:',
    fileName: '文件名称',
    enterFolderName: '请输入文件夹名称',
    folderName: '文件夹名称',
    enterNewName: '请输入新的{type}名称:',
    itemName: '{type}名称',
    renameItem: '重命名{type}',
    deleteItem: '删除{type}',
    nameValidation: '{type}名称只能包含字母、数字、下划线、连字符{extraChars}和中文字符',
    fileNameValidation: '文件名称只能包含字母、数字、下划线、连字符、点号和中文字符',
    folderNameValidation: '文件夹名称只能包含字母、数字、下划线、连字符和中文字符',
    extraFileChars: '、点号',
    fileItem: '文件',
    folderItem: '文件夹',
    createFileFailed: '创建文件失败',
    createFolderFailed: '创建文件夹失败',
    itemCopied: '已复制 {type}: "{name}"',
    clipboardEmpty: '剪贴板为空，没有可粘贴的内容',
    pasteSuccess: '{type} "{oldName}" 已粘贴到{location}，新名称: "{newName}"',
    pasteFailed: '粘贴失败',
    pasteError: '粘贴时发生错误',
    renameFailed: '重命名{type}失败',
    renameError: '重命名{type}时发生错误',
    renameSuccess: '{type} "{oldName}" 已重命名为 "{newName}"',
    confirmDelete: '确定要删除{type} "{name}" 吗？',
    itemDeleted: '{type} "{name}" 已删除',
    deleteItemFailed: '删除{type}失败',
    deleteItemError: '删除{type}时发生错误',
    createFileError: '创建文件时发生错误',
    createFolderError: '创建文件夹时发生错误',
    inFolder: '在 "{name}" 文件夹中',
    inProjectRoot: '在项目根目录',
    locationText: '{location}请输入文件夹名称:',
    fileCreated: '文件 "{name}" 已在 {location} 创建',
    folderCreated: '文件夹 "{name}" 已在 {location} 创建',
    relativePathCopied: '相对路径已复制',
    PathCopied: '绝对路径已复制',
    lazyDirectory: '懒加载目录',
  },


  // 终端面板
  terminalPanel: {
    title: '运行面板',
  },


  // 语言选择器
  languageSelector: {
    selectLanguage: '选择编程语言',
  },

  // 模态框
  modal: {
    close: '关闭',
    confirm: '确定',
    cancel: '取消',
  },

  // 搜索面板
  searchPanel: {
    searchContent: '搜索文件内容...',
    startSearch: '开始搜索',
    clearSearch: '清除搜索',
    matchCase: '匹配大小写',
    wholeWord: '全字匹配',
    useRegex: '使用正则表达式',
    searching: '正在搜索...',
    resultsFound: '找到 {count} 个结果',
    noResults: '未找到匹配结果',
    lineNumber: '第 {line} 行',
    exampleResult: '示例搜索结果',
    anotherResult: '另一个搜索结果',
  },

  // 运行面板
  runPanel: {
    runAndDebug: '运行和调试',
    toStartDebugging: '要开始调试，请打开一个包含项目的文件夹。',
    createLaunchJson: '创建 launch.json 文件',
    configureDebugEnv: '配置调试环境',
    openLaunchJson: '打开 launch.json',
    launchChrome: '在 Chrome 中启动应用程序',
    nodeDebug: '调试 Node.js 应用程序',
    svelteDevServer: '启动 Svelte 开发服务器',
    startDebugging: '开始调试',
    stopDebugging: '停止调试',
    restartDebugging: '重新启动',
    debugSessionActive: '调试会话活跃',
    breakpoints: '断点',
    callStack: '调用堆栈',
    variables: '变量',
    debugConsole: '调试控制台',
    clearConsole: '清除控制台',
    noBreakpoints: '未设置断点',
    notDebugging: '未在调试',
    createdLaunchJson: '已创建 launch.json 配置文件',
    startDebuggingSession: '开始调试: {name}',
    startingDebugSession: '正在启动调试会话...',
    debuggerConnected: '调试器已连接',
    applicationRunning: '应用程序正在运行',
    debugSessionEnded: '调试会话已结束',
    openLaunchJsonFile: '打开 launch.json 配置文件',
  },

  // 扩展和插件
  extensions: {
    installed: '已安装',
    available: '可用',
    recommended: '推荐',
    install: '安装',
    uninstall: '卸载',
    enable: '启用',
    disable: '禁用',
    update: '更新',
    reload: '重新加载',
    configure: '配置',
    extensionDetails: '扩展详情',
    noExtensions: '未安装扩展',
  },

  // 帮助和关于
  help: {
    gettingStarted: '入门指南',
    documentation: '文档',
    keyboardShortcuts: '键盘快捷键',
    reportIssue: '报告问题',
    about: '关于',
    version: '版本',
    license: '许可证',
    changelog: '更新日志',
    support: '支持',
  },
};
