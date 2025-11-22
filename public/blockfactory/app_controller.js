/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview AppController 类将 Block Factory、Block Library 和 Block Exporter 功能整合为一个网页应用。
 */

/**
 * Blockly Factory 的控制器
 * @constructor
 */
AppController = function() {
  // 初始化代码块库
  this.blockLibraryName = 'blockLibrary';
  this.blockLibraryController =
      new BlockLibraryController(this.blockLibraryName);
  this.blockLibraryController.populateBlockLibrary();

  // 构建工作区工厂控制器。
  this.workspaceFactoryController = new WorkspaceFactoryController
      ('workspacefactory_toolbox', 'toolbox_blocks', 'preview_blocks');

  // 初始化代码块导出器
  this.exporter =
      new BlockExporterController(this.blockLibraryController.storage);

  // tab 类型到 tab 的 div 元素的映射。
  this.tabMap = Object.create(null);
  this.tabMap[AppController.BLOCK_FACTORY] =
      document.getElementById('blockFactory_tab');
  this.tabMap[AppController.WORKSPACE_FACTORY] =
      document.getElementById('workspaceFactory_tab');
  this.tabMap[AppController.EXPORTER] =
      document.getElementById('blocklibraryExporter_tab');

  // 上一次选中的 tab。
  this.lastSelectedTab = null;
  // 当前选中的 tab。
  this.selectedTab = AppController.BLOCK_FACTORY;
};

// 控制器中的四个 tab 的常量值。
AppController.BLOCK_FACTORY = 'BLOCK_FACTORY';
AppController.WORKSPACE_FACTORY = 'WORKSPACE_FACTORY';
AppController.EXPORTER = 'EXPORTER';

/**
 * 绑定到“导入代码块库”按钮。将代码块库从文件导入到 Block Factory。
 * 期望用户上传一个 JSON 文件，映射每个代码块类型到其 XML 文本表示。
 */
AppController.prototype.importBlockLibraryFromFile = function() {
  var self = this;
  var files = document.getElementById('files');
  // 如果文件列表为空，用户可能在对话框中取消了操作。
  if (files.files.length > 0) {
    BlocklyDevTools.Analytics.onImport(
        BlocklyDevTools.Analytics.BLOCK_FACTORY_LIBRARY,
        { format: BlocklyDevTools.Analytics.FORMAT_XML });

    // 输入标签没有 "multiple" 属性
    // 所以用户一次只能选择 1 个文件。
    var file = files.files[0];
    var fileReader = new FileReader();

    // 当文件被读取时，从文件中创建一个块类型到 XML 文本的映射。
    fileReader.addEventListener('load', function(event) {
      var fileContents = event.target.result;
      // 创建一个空对象来保存读取的块库信息。
      var blockXmlTextMap = Object.create(null);
      try {
        // 解析文件以获取块类型到 XML 文本的映射。
        blockXmlTextMap = self.formatBlockLibraryForImport_(fileContents);
      } catch (e) {
        var message = '无法加载您的块库文件。\n'
        window.alert(message + '\n文件名: ' + file.name);
        return;
      }

      // 使用输入的块库创建一个新的块库存储对象。
      var blockLibStorage = new BlockLibraryStorage(
          self.blockLibraryName, blockXmlTextMap);

      // 使用新的块库存储更新块库控制器。
      self.blockLibraryController.setBlockLibraryStorage(blockLibStorage);
      // 更新块库下拉菜单。
      self.blockLibraryController.populateBlockLibrary();
      // 更新导出器的块库存储。
      self.exporter.setBlockLibraryStorage(blockLibStorage);
    });
    // 读取文件。
    fileReader.readAsText(file);
  }
};

/**
 * 绑定到“导出代码块库”按钮。将代码块库导出到文件，
 * 文件内容为 JSON，映射每个代码块类型到其 XML 文本表示。
 */
AppController.prototype.exportBlockLibraryToFile = function() {
  // 获取块类型到 XML 的映射。
  var blockLib = this.blockLibraryController.getBlockLibrary();
  // 连接 XML，每个 XML 之间用空行分隔。
  var blockLibText = this.formatBlockLibraryForExport_(blockLib);
  // 获取文件名。
  var filename = prompt('输入保存代码块库的文件名：' +
      '库.', 'library.xml');
  // 如果提供了所有必要的参数，则下载文件。
  if (filename) {
    FactoryUtils.createAndDownloadFile(blockLibText, filename, 'xml');
    BlocklyDevTools.Analytics.onExport(
        BlocklyDevTools.Analytics.BLOCK_FACTORY_LIBRARY,
        { format: BlocklyDevTools.Analytics.FORMAT_XML });
  } else {
    var msg = '没有文件名无法导出块库，' +
        '以保存库。';
    BlocklyDevTools.Analytics.onWarning(msg);
    alert(msg);
  }
};

AppController.prototype.exportBlockLibraryAsJson = function() {
  const blockJson = this.blockLibraryController.getBlockLibraryAsJson();
  if (blockJson.length === 0) {
    alert('库中没有块可供导出');
    return;
  }
  const filename = 'legacy_block_factory_export.txt';
  FactoryUtils.createAndDownloadFile(JSON.stringify(blockJson), filename, 'plain');
};

/**
 * 将代码块类型到 XML 的对象转换为文本文件用于输出。
 * @param {!Object} blockXmlMap 代码块类型到 XML 的对象。
 * @return {string} 包含所有代码块 XML 的 XML 文本。
 * @private
 */
AppController.prototype.formatBlockLibraryForExport_ = function(blockXmlMap) {
  // 创建 XML 的 DOM。
  var xmlDom = Blockly.utils.xml.createElement('xml');

  // 将每个块节点附加到 XML DOM。
  for (var blockType in blockXmlMap) {
    var blockXmlDom = Blockly.utils.xml.textToDom(blockXmlMap[blockType]);
    var blockNode = blockXmlDom.firstElementChild;
    xmlDom.appendChild(blockNode);
  }

  // 返回 XML 文本。
  return Blockly.Xml.domToText(xmlDom);
};

/**
 * 将导入的代码块库转换为代码块类型到代码块 XML 的对象。
 * @param {string} xmlText 包含每个代码块作为子节点的 XML 字符串。
 * @return {!Object} 代码块类型到 XML 文本的对象。
 * @private
 */
AppController.prototype.formatBlockLibraryForImport_ = function(xmlText) {
  var inputXml = Blockly.utils.xml.textToDom(xmlText);
  // 将实时的 HTMLCollection 子元素转换为静态数组，
  // 因为下面添加到 editorWorkspaceXml 的内容会从 inputXml 中移除。
  var inputChildren = Array.from(inputXml.children);

  // 创建空映射。下面的行创建一个真正的空对象。它没有内置的属性/函数，比如 length 或 toString。
  var blockXmlTextMap = Object.create(null);

  // 填充映射。
  for (var i = 0, blockNode; blockNode = inputChildren[i]; i++) {
    // 为了在主工作区中正确注入，为块添加外部 XML 标签。
    // 创建 XML 的 DOM。
    var editorWorkspaceXml = Blockly.utils.xml.createElement('xml');
    editorWorkspaceXml.appendChild(blockNode);

    xmlText = Blockly.Xml.domToText(editorWorkspaceXml);
    // 所有块类型应该是小写的。
    var blockType = this.getBlockTypeFromXml_(xmlText).toLowerCase();
    // 有些名称是无效的，所以修复它们。
    blockType = FactoryUtils.cleanBlockType(blockType);

    blockXmlTextMap[blockType] = xmlText;
  }

  return blockXmlTextMap;
};

/**
 * 从 XML 文本中提取代码块类型，该 XML 文本是代码块库存储中保存的类型。
 * @param {string} xmlText 一个代码块的 XML 文本。
 * @return {string} 与提供的 XML 文本对应的代码块类型。
 * @private
 */
AppController.prototype.getBlockTypeFromXml_ = function(xmlText) {
  var xmlDom = Blockly.utils.xml.textToDom(xmlText);
  // 找到工厂基础块。
  var factoryBaseBlockXml = xmlDom.getElementsByTagName('block')[0];
  // 从工厂基础块获取字段元素。
  var fields = factoryBaseBlockXml.getElementsByTagName('field');
  for (var i = 0; i < fields.length; i++) {
    // 名为 'NAME' 的字段将块类型作为其值保存。
    if (fields[i].getAttribute('name') === 'NAME') {
      return fields[i].childNodes[0].nodeValue;
    }
  }
};

/**
 * 为每个 tab 添加点击处理器，以便在 Block Factory、Workspace Factory 和 Block Exporter tab 之间切换。
 * @param {!Object} tabMap tab 名称到 tab 的 div 元素的映射。
 */
AppController.prototype.addTabHandlers = function(tabMap) {
  var self = this;
  for (var tabName in tabMap) {
    var tab = tabMap[tabName];
    // 使用额外的闭包来正确分配 tab 回调。
    tab.addEventListener('click', self.makeTabClickHandler_(tabName));
  }
};

/**
 * 设置选中的 tab。
 * @param {string} tabName AppController.BLOCK_FACTORY、AppController.WORKSPACE_FACTORY 或 AppController.EXPORTER
 * @private
 */
AppController.prototype.setSelected_ = function(tabName) {
  this.lastSelectedTab = this.selectedTab;
  this.selectedTab = tabName;
};

/**
 * 创建指定 tab 的点击处理器。
 * @param {string} tabName AppController.BLOCK_FACTORY、AppController.WORKSPACE_FACTORY 或 AppController.EXPORTER
 * @return {!Function} tab 的点击处理器。
 * @private
 */
AppController.prototype.makeTabClickHandler_ = function(tabName) {
  var self = this;
  return function() {
    self.setSelected_(tabName);
    self.onTab();
  };
};

/**
 * 每次点击 tab 时调用。根据选中的 tab（Block Factory、Workspace Factory 或 Exporter）隐藏和显示特定内容。
 */
AppController.prototype.onTab = function() {
  // 获取 tab div 元素。
  var blockFactoryTab = this.tabMap[AppController.BLOCK_FACTORY];
  var exporterTab = this.tabMap[AppController.EXPORTER];
  var workspaceFactoryTab = this.tabMap[AppController.WORKSPACE_FACTORY];
  var returnTab = this.tabMap[AppController.RETUNR];

  // 当离开 Block Factory 时，如果有未保存的更改，则警告用户。
  if (this.lastSelectedTab === AppController.BLOCK_FACTORY &&
      this.selectedTab !== AppController.BLOCK_FACTORY) {

    var hasUnsavedChanges =
        !FactoryUtils.savedBlockChanges(this.blockLibraryController);
    if (hasUnsavedChanges) {
      var msg = '您在块工厂中有未保存的更改。';
      var continueAnyway = confirm(msg);
      BlocklyDevTools.Analytics.onWarning(msg);
      if (!continueAnyway) {
        // 如果用户不想在有未保存更改的情况下切换标签，
        // 保持在块工厂标签上。
        this.setSelected_(AppController.BLOCK_FACTORY);
        this.lastSelectedTab = AppController.BLOCK_FACTORY;
        return;
      }
    }
  }

  // 仅在选择工作区工厂标签时启用工作区工厂中的按键事件。
  this.workspaceFactoryController.keyEventsEnabled =
      this.selectedTab === AppController.WORKSPACE_FACTORY;

  // 打开选定的标签，关闭其他标签。
  this.styleTabs_();

  if (this.selectedTab === AppController.EXPORTER) {
    BlocklyDevTools.Analytics.onNavigateTo('Exporter');

    // 隐藏其他标签。
    FactoryUtils.hide('workspaceFactoryContent');
    FactoryUtils.hide('blockFactoryContent');
    // 显示导出器标签。
    FactoryUtils.show('blockLibraryExporter');

    // 需要准确的状态，以便知道哪些块在工作区工厂中使用。
    this.workspaceFactoryController.saveStateFromWorkspace();

    // 更新导出器关于在工作区工厂中使用的块类型的列表。
    var usedBlockTypes = this.workspaceFactoryController.getAllUsedBlockTypes();
    this.exporter.setUsedBlockTypes(usedBlockTypes);

    // 更新导出器的块选择器，以反映当前的块库。
    this.exporter.updateSelector();

    // 更新导出器的预览，以反映对块所做的任何更改。
    this.exporter.updatePreview();

  } else if (this.selectedTab ===  AppController.BLOCK_FACTORY) {
    BlocklyDevTools.Analytics.onNavigateTo('BlockFactory');

    // 隐藏其他标签。
    FactoryUtils.hide('blockLibraryExporter');
    FactoryUtils.hide('workspaceFactoryContent');
    // 显示块工厂。
    FactoryUtils.show('blockFactoryContent');

  } else if (this.selectedTab === AppController.WORKSPACE_FACTORY) {
    // TODO: 根据其他标签的状态区分工作区和工具箱编辑器。
    BlocklyDevTools.Analytics.onNavigateTo('WorkspaceFactory');

    // 隐藏其他标签。
    FactoryUtils.hide('blockLibraryExporter');
    FactoryUtils.hide('blockFactoryContent');
    // 显示工作区工厂容器。
    FactoryUtils.show('workspaceFactoryContent');
    // 更新块库类别。
    var categoryXml = this.exporter.getBlockLibraryCategory();
    var blockTypes = this.blockLibraryController.getStoredBlockTypes();
    this.workspaceFactoryController.setBlockLibCategory(categoryXml,
        blockTypes);
  } else if (this.selectedTab === AppController.RETUNR) {
    console.log("点击了返回按钮");
    window.location.href = 'about:blank'; // 或者跳转到你想要的页面
  }

  // 调整大小以正确渲染所有标签的工作区工具箱。
  window.dispatchEvent(new Event('resize'));
};

/**
 * Called on each tab click. Styles the tabs to reflect which tab is selected.
 * @private
 */
AppController.prototype.styleTabs_ = function() {
  for (var tabName in this.tabMap) {
    if (this.selectedTab === tabName) {
      this.tabMap[tabName].classList.replace('taboff', 'tabon');
    } else {
      this.tabMap[tabName].classList.replace('tabon', 'taboff');
    }
  }
};

/**
 * 为导出器分配按钮点击处理器。
 */
AppController.prototype.assignExporterClickHandlers = function() {
  var self = this;
  document.getElementById('button_setBlocks').addEventListener('click',
      function() {
        self.openModal('dropdownDiv_setBlocks');
      });

  document.getElementById('dropdown_addAllUsed').addEventListener('click',
      function() {
        self.exporter.selectUsedBlocks();
        self.exporter.updatePreview();
        self.closeModal();
      });

  document.getElementById('dropdown_addAllFromLib').addEventListener('click',
      function() {
        self.exporter.selectAllBlocks();
        self.exporter.updatePreview();
        self.closeModal();
      });

  document.getElementById('clearSelectedButton').addEventListener('click',
      function() {
        self.exporter.clearSelectedBlocks();
        self.exporter.updatePreview();
      });

  // 当用户提交导出设置时导出块。
  document.getElementById('exporterSubmitButton').addEventListener('click',
      function() {
        self.exporter.export();
      });
};

/**
 * 为导出器分配 change 监听器。用于动态更新导出器预览。
 */
AppController.prototype.assignExporterChangeListeners = function() {
  var self = this;

  var blockDefCheck = document.getElementById('blockDefCheck');
  var genStubCheck = document.getElementById('genStubCheck');

  // 默认选中块定义和生成器存根。
  blockDefCheck.checked = true;
  genStubCheck.checked = true;

  // 选中块定义复选框时显示导出代码的预览。
  document.getElementById('blockDefCheck').addEventListener('change',
      function(e) {
        self.ifCheckedEnable(blockDefCheck.checked,
            ['blockDefs', 'blockDefSettings']);
      });

  // 当用户选择不同的块定义格式时，预览会更新。
  document.getElementById('exportFormat').addEventListener('change',
      function(e) {
        self.exporter.updatePreview();
      });

  // 选中生成器存根复选框时显示导出代码的预览。
  document.getElementById('genStubCheck').addEventListener('change',
      function(e) {
        self.ifCheckedEnable(genStubCheck.checked,
            ['genStubs', 'genStubSettings']);
      });

  // 当用户选择不同的生成器存根语言时，预览会更新。
  document.getElementById('exportLanguage').addEventListener('change',
      function(e) {
        self.exporter.updatePreview();
      });
};

/**
 * 如果给定的复选框被选中，则启用指定元素，否则禁用。
 * @param {boolean} enabled 是否启用。
 * @param {!Array<string>} idArray 复选框选中时要启用的元素 ID 数组。
 */
AppController.prototype.ifCheckedEnable = function(enabled, idArray) {
  for (var i = 0, id; id = idArray[i]; i++) {
    var element = document.getElementById(id);
    if (enabled) {
      element.classList.remove('disabled');
    } else {
      element.classList.add('disabled');
    }
    var fields = element.querySelectorAll('input, textarea, select');
    for (var j = 0, field; field = fields[j]; j++) {
      field.disabled = !enabled;
    }
  }
};

/**
 * 为代码块库分配按钮点击处理器。
 */
AppController.prototype.assignLibraryClickHandlers = function() {
  var self = this;

  // 保存块到库的按钮。
  document.getElementById('saveToBlockLibraryButton').addEventListener('click',
      function() {
        self.blockLibraryController.saveToBlockLibrary();
      });

  // 从库中移除选定块的按钮。
  document.getElementById('removeBlockFromLibraryButton').addEventListener(
    'click',
      function() {
        self.blockLibraryController.removeFromBlockLibrary();
      });

  // 清空块库的按钮。
  document.getElementById('clearBlockLibraryButton').addEventListener('click',
      function() {
        self.blockLibraryController.clearBlockLibrary();
      });

  // 隐藏和显示块库下拉菜单的按钮。
  document.getElementById('button_blockLib').addEventListener('click',
      function() {
        self.openModal('dropdownDiv_blockLib');
      });
};

/**
 * 为 Block Factory 分配按钮点击处理器。
 */
AppController.prototype.assignBlockFactoryClickHandlers = function() {
  var self = this;
  // 为块工厂分配按钮事件处理程序。
  document.getElementById('localSaveButton')
      .addEventListener('click', function() {
        self.exportBlockLibraryToFile();
      });

  document.getElementById('exportAsJson').addEventListener('click', function() {
    self.exportBlockLibraryAsJson();
  });

  // document.getElementById('helpButton').addEventListener('click',
  //     function() {
  //       open('https://developers.google.com/blockly/guides/create-custom-blocks/legacy-blockly-developer-tools',
  //            'BlockFactoryHelp');
  //     });

  document.getElementById('files').addEventListener('change',
      function() {
        // 警告用户。
        var replace = confirm('此导入的块库将 ' +
            '替换您当前的块库。');
        if (replace) {
          self.importBlockLibraryFromFile();
          // 清除此项，以便即使选择相同的文件，change 事件仍然会触发。
          // 如果用户重新导入一个文件，我们希望重新加载其内容到工作区。
          this.value = null;
        }
      });

  document.getElementById('createNewBlockButton')
    .addEventListener('click', function() {
      // 如果有未保存的更改，警告用户，检查他们是否希望继续未保存的更改，并采取相应的措施。
      var proceedWithUnsavedChanges =
          self.blockLibraryController.warnIfUnsavedChanges();
      if (!proceedWithUnsavedChanges) {
        return;
      }

      BlockFactory.showStarterBlock();
      self.blockLibraryController.setNoneSelected();

      // 关闭块库下拉菜单。
      self.closeModal();
    });
};

/**
 * 添加块工厂的事件监听器。
 */
AppController.prototype.addBlockFactoryEventListeners = function() {
  // 更新代码时更新块工厂主工作区的代码。
  BlockFactory.mainWorkspace.addChangeListener(BlockFactory.updateLanguage);

  // 禁用未连接到 factory_base 块的块。
  BlockFactory.mainWorkspace.addChangeListener(Blockly.Events.disableOrphans);

  // 根据更改是否已保存更新屏幕上的按钮。
  var self = this;
  BlockFactory.mainWorkspace.addChangeListener(function() {
    self.blockLibraryController.updateButtons(FactoryUtils.savedBlockChanges(
        self.blockLibraryController));
    });

  document.getElementById('direction')
      .addEventListener('change', BlockFactory.updatePreview);
  document.getElementById('languageTA')
      .addEventListener('change', BlockFactory.manualEdit);
  document.getElementById('languageTA')
      .addEventListener('keyup', BlockFactory.manualEdit);
  document.getElementById('format')
      .addEventListener('change', BlockFactory.formatChange);
  document.getElementById('language')
      .addEventListener('change', BlockFactory.updatePreview);
};

/**
 * Handle Blockly Storage with App Engine.
 */
AppController.prototype.initializeBlocklyStorage = function() {
  BlocklyStorage.HTTPREQUEST_ERROR =
      '请求时出现问题。\n';
  BlocklyStorage.LINK_ALERT =
      '通过此公共链接分享您的块。如果一年内未使用，我们将删除它们。它们与您的帐户无关，并根据 Google 的隐私政策处理。请确保不包含任何私人信息。:\n\n%1';
  BlocklyStorage.HASH_ERROR =
      '对不起，"%1" 与任何已保存的 Blockly 文件不对应。';
  BlocklyStorage.XML_ERROR = '无法加载您保存的文件。\n' +
      '可能是用不同版本的 Blockly 创建的？';
  var linkButton = document.getElementById('linkButton');
  linkButton.style.display = 'inline-block';
  linkButton.addEventListener('click',
      function() {
          BlocklyStorage.link(BlockFactory.mainWorkspace);});
  BlockFactory.disableEnableLink();
};

/**
 * 处理元素的大小调整。
 */
AppController.prototype.onresize = function(event) {
  if (this.selectedTab === AppController.BLOCK_FACTORY) {
    // 处理块工厂元素的大小调整。
    var expandList = [
      document.getElementById('blocklyPreviewContainer'),
      document.getElementById('blockly'),
      document.getElementById('blocklyMask'),
      document.getElementById('preview'),
      document.getElementById('languagePre'),
      document.getElementById('languageTA'),
      document.getElementById('generatorPre'),
    ];
    for (var i = 0, expand; expand = expandList[i]; i++) {
      expand.style.width = (expand.parentNode.offsetWidth - 2) + 'px';
      expand.style.height = (expand.parentNode.offsetHeight - 2) + 'px';
    }
  } else if (this.selectedTab === AppController.EXPORTER) {
    // 处理导出器块选项的大小调整。
    this.exporter.view.centerPreviewBlocks();
  }
};

/**
 * Handler for the window's 'beforeunload' event. When a user has unsaved
 * changes and refreshes or leaves the page, confirm that they want to do so
 * before actually refreshing.
 * @param {!Event} e beforeunload 事件。
 */
AppController.prototype.confirmLeavePage = function(e) {
  BlocklyDevTools.Analytics.sendQueued();
  if ((!BlockFactory.isStarterBlock() &&
      !FactoryUtils.savedBlockChanges(blocklyFactory.blockLibraryController)) ||
      blocklyFactory.workspaceFactoryController.hasUnsavedChanges()) {

    var confirmationMessage = '您将失去所有未保存的更改。 ' +
        '您确定要离开此页面吗？';
    BlocklyDevTools.Analytics.onWarning(confirmationMessage);
    e.returnValue = confirmationMessage;
    return confirmationMessage;
  }
};

/**
 * 显示一个模态元素，通常是下拉列表。
 * @param {string} id 要显示的元素 ID。
 */
AppController.prototype.openModal = function(id) {
  Blockly.common.getMainWorkspace().hideChaff();
  this.modalName_ = id;
  document.getElementById(id).style.display = 'block';
  document.getElementById('modalShadow').style.display = 'block';
};

/**
 * 隐藏之前显示的模态元素。
 */
AppController.prototype.closeModal = function() {
  var id = this.modalName_;
  if (!id) {
    return;
  }
  document.getElementById(id).style.display = 'none';
  document.getElementById('modalShadow').style.display = 'none';
  this.modalName_ = null;
};

/**
 * 当前打开的模态名称。
 * @type {string?}
 * @private
 */
AppController.prototype.modalName_ = null;

/**
 * 初始化 Blockly 和布局。页面加载时调用。
 */
AppController.prototype.init = function() {
  var self = this;
  // 处理 Blockly 存储和 App Engine。
  if ('BlocklyStorage' in window) {
    this.initializeBlocklyStorage();
  }

  // 分配点击处理程序。
  this.assignExporterClickHandlers();
  this.assignLibraryClickHandlers();
  this.assignBlockFactoryClickHandlers();
  // 隐藏和显示块库下拉菜单。
  document.getElementById('modalShadow').addEventListener('click',
      function() {
        self.closeModal();
      });

  this.onresize();
  window.addEventListener('resize', function() {
    self.onresize();
  });

  // 注入块工厂主工作区。
  var toolbox = document.getElementById('blockfactory_toolbox');
  BlockFactory.mainWorkspace = Blockly.inject('blockly',
      {collapse: false,
       toolbox: toolbox,
       comments: false,
       disable: false,
       media: '../blockly/media/'});

  // 添加标签处理程序，以便在块工厂和块导出器之间切换。
  this.addTabHandlers(this.tabMap);

  // 分配导出器更改监听器。
  this.assignExporterChangeListeners();

  // 在块工厂主工作区创建根块。
  if ('BlocklyStorage' in window && window.location.hash.length > 1) {
    BlocklyStorage.retrieveXml(window.location.hash.substring(1),
                               BlockFactory.mainWorkspace);
  } else {
    BlockFactory.showStarterBlock();
  }
  BlockFactory.mainWorkspace.clearUndo();

  // 添加块工厂事件监听器。
  this.addBlockFactoryEventListeners();

  // 工作区工厂初始化。
  WorkspaceFactoryInit.initWorkspaceFactory(this.workspaceFactoryController);
};
