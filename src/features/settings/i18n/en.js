// English language pack
export const en = {
  // Common
  common: {
    ok: 'OK',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    remove: 'Remove',
    close: 'Close',
    open: 'Open',
    create: 'Create',
    import: 'Import',
    export: 'Export',
    search: 'Search',
    reset: 'Reset',
    apply: 'Apply',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    loading: 'Loading...',
    success: 'Success',
    error: 'Error',
    warning: 'Warning',
    info: 'Info',
    confirm: 'Confirm',
    yes: 'Yes',
    no: 'No',
    category: 'Category',
  },

  // Menu and navigation
  menu: {
    file: 'File',
    edit: 'Edit',
    view: 'View',
    tools: 'Tools',
    help: 'Help',
    settings: 'Settings',
  },

  // File operations
  file: {
    newFile: 'New File',
    openFile: 'Open File',
    saveFile: 'Save File',
    saveAs: 'Save As',
    closeFile: 'Close File',
    recentFiles: 'Recent Files',
    noRecentFiles: 'No recent files',
    unsavedChanges: 'Unsaved changes',
    confirmClose: 'Are you sure you want to close?',
    saveSuccess: 'File saved successfully',
    saveError: 'Save failed',
    openError: 'Failed to open file',
    fileNotFound: 'File not found',
  },

  // Editor
  editor: {
    untitled: 'Untitled',
    lineNumber: 'Line',
    column: 'Column',
    insertMode: 'Insert Mode',
    overwriteMode: 'Overwrite Mode',
    readOnly: 'Read Only',
    modified: 'Modified',
    encoding: 'Encoding',
    language: 'Language',
    zoom: 'Zoom',
    wordWrap: 'Word Wrap',

    // Editor area features
    close: 'Close',
    loading: 'Loading...',
    loadingWorkspace: 'Loading workspace',
    editorReady: 'Editor ready',
    switchEditorFailed: 'Failed to switch editor',
    selectLanguage: 'Select programming language',

    // CodeEditor component related
    monacoInitFailed: 'Monaco Editor initialization failed',
    updateLanguageFailed: 'Failed to update editor language',
    savingFile: 'Saving file',
    fileSavedSuccess: 'File saved successfully',
    saveFailed: 'Save failed',
    saveToProjectPrompt: 'Save file to current project?\nClick "OK" to save to project, click "Cancel" to select another location.',
    saveFileTitle: 'Save File',
    saveToProject: 'Save to Project',
    selectLocation: 'Select Location',
    fileSavedToProject: 'File saved to project',
    fileSavedToMemory: 'File saved to memory',
    saveFileError: 'Error occurred while saving file',
  },

  // Settings panel
  settings: {
    title: 'Settings',
    search: 'Search settings...',
    noResults: 'No matching settings found',
    resetSettings: 'Reset Settings',
    exportSettings: 'Export Settings',
    importSettings: 'Import Settings',
    resetConfirm: 'Are you sure you want to reset all settings to default values?',
    exportSuccess: 'Settings exported successfully',
    importSuccess: 'Settings imported successfully!',
    importError: 'Import failed: Invalid file format',
    noSettingItems: 'No setting items',

    // Setting categories
    categories: {
      general: {
        name: 'General',
        description: 'Configure basic appearance and behavior settings for the IDE',
      },
      editor: {
        name: 'Editor',
        description: 'Configure code editor appearance and behavior',
      },
      terminal: {
        name: 'Terminal',
        description: 'Configure integrated terminal settings',
      },
      extensions: {
        name: 'Extensions',
        description: 'Manage IDE extensions and plugins',
      },
    },

    // Specific setting items
    items: {
      theme: {
        name: 'Theme',
        description: 'Choose the overall appearance theme for the IDE',
      },
      language: {
        name: 'Interface Language',
        description: 'Select the display language for the IDE interface',
      },
      autoSave: {
        name: 'Auto Save',
        description: 'Enable automatic saving of files',
      },
      autoSaveDelay: {
        name: 'Auto Save Delay',
        description: 'Delay time for auto save (milliseconds)',
      },
      confirmBeforeClose: {
        name: 'Confirm Before Close',
        description: 'Show confirmation dialog before closing unsaved files',
      },
      showStartupTips: {
        name: 'Show Startup Tips',
        description: 'Display daily tips when the IDE starts',
      },
      enableTelemetry: {
        name: 'Enable Telemetry',
        description: 'Allow collection of anonymous usage data to improve the product',
      },
      fontSize: {
        name: 'Font Size',
        description: 'Set the font size for the editor',
      },
      fontFamily: {
        name: 'Font Family',
        description: 'Set the font family used in the editor',
      },
      lineNumbers: {
        name: 'Line Numbers',
        description: 'Show line numbers in the editor',
      },
      wordWrap: {
        name: 'Word Wrap',
        description: 'Enable word wrapping in the editor',
      },
      tabSize: {
        name: 'Tab Size',
        description: 'Set the number of spaces for a tab',
      },
      insertSpaces: {
        name: 'Insert Spaces',
        description: 'Insert spaces when pressing Tab instead of tab characters',
      },
      minimap: {
        name: 'Minimap',
        description: 'Show code minimap on the right side of the editor',
      },
      renderWhitespace: {
        name: 'Render Whitespace',
        description: 'Show whitespace characters in the editor',
      },
      cursorBlinking: {
        name: 'Cursor Blinking',
        description: 'Set the cursor blinking style',
      },
      cursorSmoothCaretAnimation: {
        name: 'Smooth Cursor Animation',
        description: 'Enable smooth animation for cursor movement',
      },
      smoothScrolling: {
        name: 'Smooth Scrolling',
        description: 'Enable smooth scrolling in the editor',
      },
      mouseWheelZoom: {
        name: 'Mouse Wheel Zoom',
        description: 'Use Ctrl+Mouse wheel to zoom font',
      },
      scrollBeyondLastLine: {
        name: 'Scroll Beyond Last Line',
        description: 'Allow scrolling beyond the last line',
      },
      automaticLayout: {
        name: 'Automatic Layout',
        description: 'Automatically adjust editor layout',
      },
      bracketPairColorization: {
        name: 'Bracket Pair Colorization',
        description: 'Use different colors for matching brackets',
      },
      formatOnSave: {
        name: 'Format On Save',
        description: 'Automatically format code when saving files',
      },
      formatOnPaste: {
        name: 'Format On Paste',
        description: 'Automatically format code when pasting',
      },
      autoClosingBrackets: {
        name: 'Auto Closing Brackets',
        description: 'Automatically add closing bracket when typing opening bracket',
      },
      autoClosingQuotes: {
        name: 'Auto Closing Quotes',
        description: 'Automatically add closing quote when typing opening quote',
      },
      autoIndent: {
        name: 'Auto Indent',
        description: 'Automatically adjust indentation for new lines',
      },
      quickSuggestions: {
        name: 'Quick Suggestions',
        description: 'Show code suggestions while typing',
      },
      parameterHints: {
        name: 'Parameter Hints',
        description: 'Show hint information for function parameters',
      },
      folding: {
        name: 'Code Folding',
        description: 'Enable code block folding functionality',
      },
      foldingStrategy: {
        name: 'Folding Strategy',
        description: 'Choose the strategy for code folding',
      },
      showFoldingControls: {
        name: 'Show Folding Controls',
        description: 'Control when to show folding controls',
      },
      unfoldOnClickAfterEndOfLine: {
        name: 'Unfold On Click After End Of Line',
        description: 'Unfold code when clicking after the end of line',
      },
      links: {
        name: 'Link Detection',
        description: 'Detect and highlight URL links',
      },
      colorDecorators: {
        name: 'Color Decorators',
        description: 'Show visual decorators for color values',
      },
      codeLens: {
        name: 'Code Lens',
        description: 'Show code references and other information',
      },
      occurrencesHighlight: {
        name: 'Symbol Highlight',
        description: 'Highlight occurrences of the same symbol',
      },
      selectionHighlight: {
        name: 'Selection Highlight',
        description: 'Highlight selected text',
      },
      semanticHighlighting: {
        name: 'Semantic Highlighting',
        description: 'Semantic-based syntax highlighting',
      },
      hover: {
        name: 'Hover Hints',
        description: 'Show detailed information when hovering',
      },
      contextmenu: {
        name: 'Context Menu',
        description: 'Enable right-click context menu in editor',
      },
      mouseWheelScrollSensitivity: {
        name: 'Scroll Sensitivity',
        description: 'Mouse wheel scroll sensitivity',
      },
      fastScrollSensitivity: {
        name: 'Fast Scroll Sensitivity',
        description: 'Fast scroll sensitivity',
      },
    },

    // Setting option labels
    options: {
      // Line numbers options
      lineNumbers: {
        on: 'Show',
        off: 'Hide',
        relative: 'Relative',
        interval: 'Interval',
        onDescription: 'Show absolute line numbers',
        offDescription: 'Do not show line numbers',
        relativeDescription: 'Show line numbers relative to current line',
        intervalDescription: 'Show line numbers at fixed intervals',
      },
      // Word wrap options
      wordWrap: {
        off: 'Off',
        on: 'On',
        wordWrapColumn: 'At Column',
        bounded: 'At Viewport and Column',
        offDescription: 'No word wrap, show horizontal scrollbar',
        onDescription: 'Wrap at viewport boundary',
        wordWrapColumnDescription: 'Wrap at specified column number',
        boundedDescription: 'Wrap at minimum of viewport and column',
      },
      // Render whitespace options
      renderWhitespace: {
        none: 'None',
        boundary: 'Boundary',
        selection: 'Selection',
        trailing: 'Trailing',
        all: 'All',
        noneDescription: 'Do not show any whitespace characters',
        boundaryDescription: 'Show whitespace characters only at word boundaries',
        selectionDescription: 'Show whitespace characters only when text is selected',
        trailingDescription: 'Show only trailing whitespace characters',
        allDescription: 'Show all whitespace characters',
      },
      // Cursor blinking options
      cursorBlinking: {
        blink: 'Blink',
        smooth: 'Smooth',
        phase: 'Phase',
        expand: 'Expand',
        solid: 'Solid',
        blinkDescription: 'Cursor blinks rapidly',
        smoothDescription: 'Cursor fades in and out smoothly',
        phaseDescription: 'Cursor fades in and out gradually',
        expandDescription: 'Cursor expands and contracts',
        solidDescription: 'Cursor remains solid, no blinking',
      },
      // Auto closing brackets options
      autoClosingBrackets: {
        always: 'Always',
        languageDefined: 'Language Defined',
        beforeWhitespace: 'Before Whitespace',
        never: 'Never',
        alwaysDescription: 'Auto close brackets in all situations',
        languageDefinedDescription: 'Follow language-specific settings',
        beforeWhitespaceDescription: 'Auto close brackets only before whitespace',
        neverDescription: 'Never auto close brackets',
      },
      // Auto closing quotes options
      autoClosingQuotes: {
        always: 'Always',
        languageDefined: 'Language Defined',
        beforeWhitespace: 'Before Whitespace',
        never: 'Never',
      },
      // Auto indent options
      autoIndent: {
        none: 'None',
        keep: 'Keep',
        brackets: 'Brackets',
        advanced: 'Advanced',
        full: 'Full',
      },
      // Folding strategy options
      foldingStrategy: {
        auto: 'Auto',
        indentation: 'Indentation',
      },
      // Show folding controls options
      showFoldingControls: {
        always: 'Always',
        mouseover: 'On Mouseover',
        never: 'Never',
      },
    },
  },

  // Theme system
  themes: {
    light: {
      name: 'Light Theme',
      description: 'Light theme suitable for daytime use',
    },
    dark: {
      name: 'Dark Theme',
      description: 'Dark theme suitable for nighttime use',
    },
    auto: {
      name: 'Auto Theme',
      description: 'Follow system theme settings',
    },
    // Visual Programming Workspace reload prompt
    reloadRequired: 'Reload Required',
    reloadMessage: 'Theme has changed. Reload the Visual Programming workspace to apply the new theme?',
    reloadNow: 'Reload Now',
    reloadLater: 'Reload Later',
    // Reload modal
    themeChanged: 'Theme Changed',
    workspaceSaveWarning: 'Please ensure your work is saved, reloading will clear unsaved changes',
    directReload: 'Direct Reload',
    saveAndReload: 'Save and Reload',
    refresh: 'Refresh',
    saveAndRefresh: 'Save and Refresh',
    // Language change reload
    languageChanged: 'Language Changed',
    reloadNeeded: 'Editors need to be rebuilt to apply the new language',
    browserRefreshNotice: 'Some changes take effect after refreshing the browser',
    // Combined reload
    settingsChanged: 'Settings Changed',
  },

  // Project management
  project: {
    newProject: 'New Project',
    openProject: 'Open Project',
    closeProject: 'Close Project',
    projectSettings: 'Project Settings',
    projectExplorer: 'Project Explorer',
    noProjectOpen: 'No project open',
    projectName: 'Project Name',
    projectLocation: 'Project Location',
    createProject: 'Create Project',
    autoRestored: 'Project automatically restored',
    restored: 'Project restored',
    reopenFailed: 'Failed to reopen project',
    reopenError: 'Error occurred while reopening project',
    autoRestoreError: 'Error occurred during automatic project restore',
    securityRestriction: 'Due to security restrictions, you need to reselect the project directory.\nThe file selector will open after confirmation.',
    restoreProject: 'Restore Project',
    reselect: 'Reselect',

    // Project persistence related
    persistence: {
      saveProjectFailed: 'Failed to save project information',
      restoreProjectFailed: 'Failed to restore project information',
      permissionVerifyFailed: 'Project handle permission verification failed',
      handleInvalidFromIndexedDB: 'Handle recovered from IndexedDB is invalid, possibly due to serialization issues',
      clearInvalidHandle: 'Clearing invalid handle',
      restoreHandleFromIndexedDBFailed: 'Failed to restore project handle from IndexedDB',
      clearProjectFailed: 'Failed to clear project information',
    },

    // Project operations related
    operations: {
      enterProjectName: 'Enter project name:',
      defaultProjectName: 'my-project',
      projectNameTitle: 'Project Name',
      projectNameEmpty: 'Project name cannot be empty',
      projectNameInvalid: 'Project name can only contain letters, numbers, underscores, hyphens, and Chinese characters',
      projectCreatedSuccess: 'Project "{name}" has been successfully created and opened',
      createProjectFailed: 'Failed to create project',
      projectOpenedSuccess: 'Project "{name}" has been successfully opened',
      openProjectFailed: 'Failed to open project',
      projectClosed: 'Project closed',
      noLastProjectFound: 'No last opened project found',
      permissionDenied: 'User denied access permission',
      projectAutoRestored: 'Project "{name}" automatically restored',
      autoRestoreFailed: 'Automatic project restore failed, user needs to reselect',
      lastProjectDetected: 'Detected last opened project "{name}"',
      cannotRestoreProject: 'Cannot restore last opened project',
      restoreProjectFailed: 'Failed to restore project',
      projectRestoredBySelection: 'Project "{name}" has been successfully restored!',
      projectOpenedDifferent: 'Project "{name}" has been opened (Note: This may not be the previous project "{expectedName}")',
      restoreBySelectionFailed: 'Failed to restore project by selection',
      noProjectOpened: 'No project opened',
      loadDirectoryFailed: 'Failed to load directory',
      refreshProjectFailed: 'Failed to refresh project',
      parentDirectoryNotFound: 'Parent directory not found',
      createBlankFailed: 'Failed to create blank project',
    },

    // Folder operations
    folder: {
      createSuccess: 'Folder "{name}" created successfully',
      createFailed: 'Failed to create folder',
    },

    // File operations
    file: {
      createSuccess: 'File "{name}" created successfully',
      createSuccessRenamed: 'File created as "{newName}" (original name "{oldName}" already exists)',
      createFailed: 'Failed to create file',
    },

    // Rename operations
    rename: {
      success: '"{oldName}" has been renamed to "{newName}"',
      successRenamed: '"{oldName}" has been renamed to "{newName}" (original name "{originalName}" already exists)',
      failed: 'Failed to rename',
    },

    // Copy operations
    copy: {
      success: '"{oldName}" has been copied as "{newName}"',
      failed: 'Failed to copy',
    },

    // Delete operations
    delete: {
      success: '"{name}" has been deleted',
      failed: 'Failed to delete',
    },
  },

  // Search
  search: {
    searchFiles: 'Search Files',
    searchInProject: 'Search In Project',
    replaceInProject: 'Replace In Project',
    findAndReplace: 'Find and Replace',
    findNext: 'Find Next',
    findPrevious: 'Find Previous',
    replaceAll: 'Replace All',
    matchCase: 'Match Case',
    wholeWord: 'Whole Word',
    useRegex: 'Use Regular Expression',
    noResults: 'No results',
  },

  // Toolbar
  toolbar: {
    // Basic toolbar buttons
    newFile: 'New File',
    openFile: 'Open File',
    saveFile: 'Save',
    saveAll: 'Save All',
    undo: 'Undo',
    redo: 'Redo',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    find: 'Find',
    replace: 'Replace',
    run: 'Run',
    debug: 'Debug',
    stop: 'Stop',
    runPanel: 'Run Panel',

    about: 'PrintFlow3D v1.0\nA professional 3D printing process modeling tool',
    aboutTitle: 'PrintFlow3D - Click to view about information',
    newProject: 'New Project',
    openProject: 'Open Project',
    closeProject: 'Close Project',
    newFolder: 'New Folder',
    runCode: 'Run Code',
    runJavaScript: 'Currently only supports running JavaScript files',
    selectFile: 'Please select a file first',
    noFileToSave: 'No file to save',
    needProject: 'Please open a project first',
    enterFolderName: 'Enter folder name:',
    folderNameValidation: 'Folder name can only contain letters, numbers, underscores, hyphens, and Chinese characters',
    fileNameValidation: 'File name can only contain letters, numbers, underscores, hyphens, dots, and Chinese characters',
    createFolderError: 'Failed to create folder',
    createFolderSuccess: 'Folder created',
    createFolderGeneralError: 'Error occurred while creating folder',
    saveToProject: 'Save file to current project?\nClick "OK" to save to project, click "Cancel" to choose another location.',
    saveLocation: 'Choose Location',
    savedToProject: 'File saved to project',
    saveToProjectFailed: 'Failed to save to project',
    saveToProjectError: 'Error occurred while saving to project',
    selectSaveLocation: 'Select save location',
    cancelSave: 'Save operation cancelled',
    saveFeatureUnavailable: 'File save feature unavailable',
    saveFeatureRecommendation: 'Recommendations:\n1. Use modern browsers like Chrome\n2. Ensure running in HTTPS or localhost environment',
    saveGeneralError: 'Error occurred while saving file',
    saveToMemory: 'File saved to memory',
    fileSavedLocally: 'File saved locally!',
    codeExecutionError: 'Code execution error',
    noOpenProject: 'No project currently open',
    confirmCloseProject: 'Are you sure you want to close the current project?',
    closeProjectFailed: 'Failed to close project',
    closeProjectError: 'Error occurred while closing project',
    settingsNotSaved: 'Settings panel does not require save operation',
    unknownEditorType: 'Unknown editor type, using existing file content',
    saveError: 'Save failed',
    executionResult: 'Execution result',
    fileTypeError: 'File type error',
    crossFrameError: 'Cross-window call failed',
    blocklyNotReady: 'Visual programming workspace not ready',
    templateExportedSuccess: 'Workspace Json file exported successfully',
    exportError: 'Export failed',
    noFileSelected: 'No file selected',
    templateMergedSuccess: 'Json template imported successfully',
    invalidJsonFormat: 'Json format error',
    importError: 'Import failed',
    saveAsPython: 'Export Python code',
    saveAsJSON: 'Export workspace Json file',
    importTemplate: 'Import workspace Json file',
  },

  // Status bar
  statusBar: {
    ready: 'Ready',
    processing: 'Processing',
    line: 'Line',
    lines: '{count} lines',
    column: 'Column',
    selection: 'Selection',
    language: 'Language',
    encoding: 'Encoding',
    spaces: 'Spaces',
    tabs: 'Tabs',
    insertMode: 'Insert',
    overwriteMode: 'Overwrite',
  },

  // Errors and exceptions
  errors: {
    fileNotFound: 'File not found',
    accessDenied: 'Access denied',
    networkError: 'Network error',
    parseError: 'Parse error',
    saveError: 'Save failed',
    loadError: 'Load failed',
    unknownError: 'Unknown error',
    outOfMemory: 'Out of memory',
    timeout: 'Operation timeout',
  },

  // Toast messages
  toast: {
    success: 'Operation successful',
    error: 'Operation failed',
    warning: 'Warning',
    info: 'Info',
  },

  // Visual Programming Workspace
  blockly: {
    workspace: 'Visual Programming Workspace',
    toolbox: 'Toolbox',
    blocks: 'Blocks',
    generateCode: 'Generate Code',
    runCode: 'Run Code',
    clearWorkspace: 'Clear Workspace',
    saveWorkspace: 'Save Workspace',
    loadWorkspace: 'Load Workspace',
    exportImage: 'Export Image',
    exportXml: 'Export XML',
    importXml: 'Import XML',
    reloadRequired: 'Reload Required',
    reloadMessage: 'Theme has changed. Reload the Visual Programming workspace to apply the new theme?',
    reloadNow: 'Reload Now',
    reloadLater: 'Reload Later',
  },

  // Application messages
  app: {
    welcome: 'Welcome to PrintFlow3D',
    welcomeDescription: 'Welcome to PrintFlow3D, a lightweight code editor for 3D printing.',
    projectRestored: 'Project automatically restored',
    projectRestoredSuccess: 'Project restored',
    projectRestoreFailed: 'Failed to reopen project',
    projectRestoreError: 'Error occurred while reopening project',
    autoRestoreError: 'Error occurred during automatic project restore',
    projectNeedsReopen: 'Due to security restrictions, you need to reselect the project directory.\nThe file selector will open after confirmation.',
    reopenProject: 'Reselect',
    skip: 'Skip',
    restoreProject: 'Restore Project',
  },



  // Sidebar
  sidebar: {
    explorer: 'Explorer',
    search: 'Search',
    git: 'Git',
    debug: 'Run and Debug',
    extensions: 'Extensions',
    settings: 'Settings',
    closeSidebar: 'Close Sidebar',
    adjustWidth: 'Adjust sidebar width',
  },

  // File Explorer
  fileExplorer: {
    title: 'Explorer',
    noProject: 'No project open',
    noOpenProject: 'No project open',
    pleaseOpenProject: 'Please open or create a project',
    refreshProject: 'Refresh project',
    openFileFailed: 'Failed to open file',
    createFile: 'New File',
    createFolder: 'New Folder',
    copy: 'Copy',
    paste: 'Paste',
    rename: 'Rename',
    delete: 'Delete',
    revealInFileExplorer: 'Reveal In File Explorer',
    copyPath: 'Copy Path',
    copyRelativePath: 'Copy Relative Path',
    enterFileName: 'Enter file name:',
    fileName: 'File Name',
    enterFolderName: 'Enter folder name',
    folderName: 'Folder Name',
    enterNewName: 'Enter new {type} name:',
    itemName: '{type} Name',
    renameItem: 'Rename {type}',
    deleteItem: 'Delete {type}',
    nameValidation: '{type} name can only contain letters, numbers, underscores, hyphens{extraChars}, and Chinese characters',
    fileNameValidation: 'File name can only contain letters, numbers, underscores, hyphens, dots, and Chinese characters',
    folderNameValidation: 'Folder name can only contain letters, numbers, underscores, hyphens, and Chinese characters',
    extraFileChars: ', dots',
    fileItem: 'file',
    folderItem: 'folder',
    createFileFailed: 'Failed to create file',
    createFolderFailed: 'Failed to create folder',
    itemCopied: 'Copied {type}: "{name}"',
    clipboardEmpty: 'Clipboard is empty, nothing to paste',
    pasteSuccess: '{type} "{oldName}" pasted to {location}, new name: "{newName}"',
    pasteFailed: 'Paste failed',
    pasteError: 'Error occurred while pasting',
    renameFailed: 'Failed to rename {type}',
    renameError: 'Error occurred while renaming {type}',
    renameSuccess: '{type} "{oldName}" renamed to "{newName}"',
    confirmDelete: 'Are you sure you want to delete {type} "{name}"?',
    itemDeleted: '{type} "{name}" deleted',
    deleteItemFailed: 'Failed to delete {type}',
    deleteItemError: 'Error occurred while deleting {type}',
    createFileError: 'Error occurred while creating file',
    createFolderError: 'Error occurred while creating folder',
    inFolder: 'in "{name}" folder',
    inProjectRoot: 'in project root',
    locationText: '{location}Enter folder name:',
    fileCreated: 'File "{name}" created in {location}',
    folderCreated: 'Folder "{name}" created in {location}',
    lazyDirectory: 'lazy loading directory',
  },


  // terminal panel
  terminalPanel: {
    title: 'Terminal Panel',
  },


  // Language Selector
  languageSelector: {
    selectLanguage: 'Select programming language',
  },

  // Modal
  modal: {
    close: 'Close',
    confirm: 'OK',
    cancel: 'Cancel',
  },

  // Search Panel
  searchPanel: {
    searchContent: 'Search file content...',
    startSearch: 'Start search',
    clearSearch: 'Clear search',
    matchCase: 'Match Case',
    wholeWord: 'Whole Word',
    useRegex: 'Use Regular Expression',
    searching: 'Searching...',
    resultsFound: 'Found {count} results',
    noResults: 'No matching results found',
    lineNumber: 'Line {line}',
    exampleResult: 'Example search result',
    anotherResult: 'Another search result',
  },

  // Run Panel
  runPanel: {
    runAndDebug: 'Run and Debug',
    toStartDebugging: 'To start debugging, please open a folder containing a project.',
    createLaunchJson: 'Create launch.json file',
    configureDebugEnv: 'Configure debug environment',
    openLaunchJson: 'Open launch.json',
    launchChrome: 'Launch application in Chrome',
    nodeDebug: 'Debug Node.js application',
    svelteDevServer: 'Start Svelte development server',
    startDebugging: 'Start Debugging',
    stopDebugging: 'Stop Debugging',
    restartDebugging: 'Restart',
    debugSessionActive: 'Debug session active',
    breakpoints: 'Breakpoints',
    callStack: 'Call Stack',
    variables: 'Variables',
    debugConsole: 'Debug Console',
    clearConsole: 'Clear console',
    noBreakpoints: 'No breakpoints set',
    notDebugging: 'Not debugging',
    createdLaunchJson: 'Created launch.json configuration file',
    startDebuggingSession: 'Start debugging: {name}',
    startingDebugSession: 'Starting debug session...',
    debuggerConnected: 'Debugger connected',
    applicationRunning: 'Application running',
    debugSessionEnded: 'Debug session ended',
    openLaunchJsonFile: 'Open launch.json configuration file',
  },

  // Extensions and plugins
  extensions: {
    installed: 'Installed',
    available: 'Available',
    recommended: 'Recommended',
    install: 'Install',
    uninstall: 'Uninstall',
    enable: 'Enable',
    disable: 'Disable',
    update: 'Update',
    reload: 'Reload',
    configure: 'Configure',
    extensionDetails: 'Extension Details',
    noExtensions: 'No extensions installed',
  },

  // Help and about
  help: {
    gettingStarted: 'Getting Started',
    documentation: 'Documentation',
    keyboardShortcuts: 'Keyboard Shortcuts',
    reportIssue: 'Report Issue',
    about: 'About',
    version: 'Version',
    license: 'License',
    changelog: 'Changelog',
    support: 'Support',
  },
};
