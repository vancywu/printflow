/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview Block Exporter Controller 类的 Javascript 文件。
 * 允许用户通过可视化界面轻松导出已保存的代码块定义和生成器存根。
 * 依赖 Block Exporter View 和 Block Exporter Tools 类。
 * 与 index.html 中的导出设置交互。
 */

'use strict';

/**
 * BlockExporter 控制器类
 * @param {!BlockLibrary.Storage} blockLibStorage 代码块库存储对象。
 * @constructor
 */
function BlockExporterController(blockLibStorage) {
  // 包含用户已保存代码块的 BlockLibrary.Storage 对象。
  this.blockLibStorage = blockLibStorage;
  // 用于生成导出代码的工具类。
  this.tools = new BlockExporterTools();
  // 代码块选择器的 ID，一个将被填充代码块选项的 div 元素。
  this.selectorID = 'blockSelector';
  // 存储在代码块库中的代码块类型与其对应 Block Option 对象的映射。
  this.blockOptions = this.tools.createBlockSelectorFromLib(
      this.blockLibStorage, this.selectorID);
  // 视图提供代码块选择器和导出设置的 UI。
  this.view = new BlockExporterView(this.blockOptions);
};

/**
 * 设置导出器用于导出的代码块库存储对象。
 * @param {!BlockLibraryStorage} blockLibStorage 存储代码块的代码块库存储对象。
 */
BlockExporterController.prototype.setBlockLibraryStorage =
    function(blockLibStorage) {
  this.blockLibStorage = blockLibStorage;
};

/**
 * 获取导出器用于导出的代码块库存储对象。
 * @return {!BlockLibraryStorage} blockLibStorage 存储代码块的代码块库存储对象。
 */
BlockExporterController.prototype.getBlockLibraryStorage =
    function(blockLibStorage) {
  return this.blockLibStorage;
};

/**
 * 从代码块选择器获取选中的代码块，
 * 从 Block Exporter 的导出设置表单获取信息，并相应下载代码。
 */
BlockExporterController.prototype.export = function() {
  // 获取选中代码块的信息。
  var blockTypes = this.view.getSelectedBlockTypes();
  var blockXmlMap = this.blockLibStorage.getBlockXmlMap(blockTypes);

  // 从导出设置表单获取代码块定义设置。
  var wantBlockDef = document.getElementById('blockDefCheck').checked;
  var definitionFormat = document.getElementById('exportFormat').value;
  var blockDef_filename = document.getElementById('blockDef_filename').value;

  // 从导出设置表单获取代码块生成器存根设置。
  var wantGenStub = document.getElementById('genStubCheck').checked;
  var language = document.getElementById('exportLanguage').value;
  var generatorStub_filename = document.getElementById(
      'generatorStub_filename').value;

  if (wantBlockDef) {
    // 用户希望导出选中代码块的定义。
    if (!blockDef_filename) {
      // 用户需要输入文件名。
      var msg = '请为代码块定义下载输入文件名。';
      BlocklyDevTools.Analytics.onWarning(msg);
      alert(msg);
    } else {
      // 获取选中代码块的定义代码（指定格式）。
      var blockDefs = this.tools.getBlockDefinitions(blockXmlMap,
          definitionFormat);
            // 获取选中代码块的生成器存根代码（指定语言）。
      var genStubs = this.tools.getGeneratorCode(blockXmlMap,
          language);
      blockDefs += '\n\n' + genStubs;
      // 下载文件，JSON 或 Javascript 用 .js 作为文件后缀。
      FactoryUtils.createAndDownloadFile(
          blockDefs, blockDef_filename, 'javascript');
      BlocklyDevTools.Analytics.onExport(
          BlocklyDevTools.Analytics.BLOCK_DEFINITIONS,
          {
            format: (definitionFormat === 'JSON' ?
                BlocklyDevTools.Analytics.FORMAT_JSON :
                BlocklyDevTools.Analytics.FORMAT_JS)
          });
    }
  }

  // if (wantGenStub) {
  //   // 用户希望导出选中代码块的生成器存根。
  //   if (!generatorStub_filename) {
  //     // 用户需要输入文件名。
  //     var msg = '请为生成器存根下载输入文件名。';
  //     BlocklyDevTools.Analytics.onWarning(msg);
  //     alert(msg);
  //   } else {

  //     // 获取选中代码块的生成器存根代码（指定语言）。
  //     var genStubs = this.tools.getGeneratorCode(blockXmlMap,
  //         language);
  //     console.log('导出生成器存根:\n', genStubs);//---------------------------------
  //     // 下载文件。
  //     FactoryUtils.createAndDownloadFile(
  //         genStubs, generatorStub_filename, 'javascript');
  //     BlocklyDevTools.Analytics.onExport(
  //         BlocklyDevTools.Analytics.GENERATOR, { format: BlocklyDevTools.Analytics.FORMAT_JS });
  //   }
  // }

};

/**
 * 用代码块库中存储的代码块生成的选项更新导出器的代码块选择器。
 */
BlockExporterController.prototype.updateSelector = function() {
  // 获取之前选中的代码块类型。
  var oldSelectedTypes = this.view.getSelectedBlockTypes();

  // 从代码块库生成选项并分配给视图。
  this.blockOptions = this.tools.createBlockSelectorFromLib(
      this.blockLibStorage, this.selectorID);
  this.addBlockOptionSelectHandlers();
  this.view.setBlockOptions(this.blockOptions);

  // 重新选中之前选中的所有代码块。
  for (var i = 0, blockType; blockType = oldSelectedTypes[i]; i++) {
    if (this.blockOptions[blockType]) {
      this.view.select(blockType);
    }
  }

  this.view.listSelectedBlocks();
};

/**
 * 绑定到 Block Exporter 中的“清除选中代码块”按钮。
 * 取消选择选择器中的所有代码块，并相应更新文本。
 */
BlockExporterController.prototype.clearSelectedBlocks = function() {
  this.view.deselectAllBlocks();
  this.view.listSelectedBlocks();
};

/**
 * 绑定到 Block Exporter “选择”下拉菜单中的“全部存储”按钮。
 * 选中代码块库中存储的所有代码块以进行导出。
 */
BlockExporterController.prototype.selectAllBlocks = function() {
  var allBlockTypes = this.blockLibStorage.getBlockTypes();
  for (var i = 0, blockType; blockType = allBlockTypes[i]; i++) {
    this.view.select(blockType);
  }
  this.view.listSelectedBlocks();
};

/**
 * 返回包含代码块库中所有代码块的类别 XML。
 * @return {Element} 用于工具箱的类别 XML。
 */
BlockExporterController.prototype.getBlockLibraryCategory = function() {
  return this.tools.generateCategoryFromBlockLib(this.blockLibStorage);
};

/**
 * 为每个代码块选项添加选择处理器，以更新视图和选中的代码块。
 */
BlockExporterController.prototype.addBlockOptionSelectHandlers = function() {
  var self = this;

  // 代码块选项的点击处理器。切换选中状态并更新辅助文本。
  var updateSelectedBlockTypes_ = function(blockOption) {
    // 切换选中状态。
    blockOption.setSelected(!blockOption.isSelected());

    // 在辅助文本中显示当前选中的代码块。
    self.view.listSelectedBlocks();
  };

  // 返回一个代码块选项选择处理器。
  var makeBlockOptionSelectHandler_ = function(blockOption) {
    return function() {
      updateSelectedBlockTypes_(blockOption);
      self.updatePreview();
    };
  };

  // 为每个代码块选项分配点击处理器。
  for (var blockType in this.blockOptions) {
    var blockOption = this.blockOptions[blockType];
    // 使用额外的闭包正确分配回调。
    blockOption.dom.addEventListener(
        'click', makeBlockOptionSelectHandler_(blockOption));
  }
};

/**
 * 绑定到 Block Exporter “选择”按钮中的“全部使用”按钮。
 * 选中代码块库中存储且在工作区工厂中使用的所有代码块。
 */
BlockExporterController.prototype.selectUsedBlocks = function() {
  // 取消选择所有代码块。
  this.view.deselectAllBlocks();

  // 获取代码块库中存储且在工作区工厂中使用的代码块类型列表。
  var storedBlockTypes = this.blockLibStorage.getBlockTypes();
  var sharedBlockTypes = [];
  // 保留未存储的自定义代码块类型列表。
  var unstoredCustomBlockTypes = [];

  for (var i = 0, blockType; blockType = this.usedBlockTypes[i]; i++) {
    if (storedBlockTypes.includes(blockType)) {
      sharedBlockTypes.push(blockType);
    } else if (!StandardCategories.coreBlockTypes.includes(blockType)) {
      unstoredCustomBlockTypes.push(blockType);
    }
  }

  // 选中每个共享代码块类型。
  for (var i = 0, blockType; blockType = sharedBlockTypes[i]; i++) {
    this.view.select(blockType);
  }
  this.view.listSelectedBlocks();

  if (unstoredCustomBlockTypes.length > 0) {
    // 警告用户导入未存储在代码块库或 Blockly 标准库中的代码块定义和生成器代码。
    var blockTypesText = unstoredCustomBlockTypes.join(', ');
    var customWarning = '工作区工厂中使用但未存储在代码块库中的自定义代码块：\n ' + blockTypesText +
        '\n\n请记得包含这些代码块的定义和生成器代码。';
    alert(customWarning);
  }
};

/**
 * 设置保存工作区工厂中使用的代码块类型的数组。
 * @param {!Array<string>} usedBlockTypes 工作区中使用的代码块类型
 */
BlockExporterController.prototype.setUsedBlockTypes =
    function(usedBlockTypes) {
  this.usedBlockTypes = usedBlockTypes;
};

/**
 * 更新导出器预览中的代码（代码块定义和生成器存根），以反映选中的代码块。
 */
BlockExporterController.prototype.updatePreview = function() {
  // 为选中的代码块生成预览代码。
  var blockDefs = this.getBlockDefinitionsOfSelected();
  var genStubs = this.getGeneratorStubsOfSelected();

  // 更新包含代码的文本区域。
  FactoryUtils.injectCode(blockDefs, 'blockDefs_textArea');
  FactoryUtils.injectCode(genStubs, 'genStubs_textArea');
};

/**
 * 返回每个选中代码块类型对应的 XML 映射。
 * @return {!Object} 每个选中代码块类型（字符串）到其对应 XML 元素的映射。
 */
BlockExporterController.prototype.getSelectedBlockXmlMap = function() {
  var blockTypes = this.view.getSelectedBlockTypes();
  return this.blockLibStorage.getBlockXmlMap(blockTypes);
};

/**
 * 获取选中代码块的定义代码（指定格式）。
 * @return {string} 每个选中代码块的语言代码拼接，格式由导出设置指定。
 */
BlockExporterController.prototype.getBlockDefinitionsOfSelected = function() {
  // 获取选中代码块的信息。
  var blockXmlMap = this.getSelectedBlockXmlMap();

  // 获取选中代码块的定义代码（指定格式）。
  var definitionFormat = document.getElementById('exportFormat').value;
  return this.tools.getBlockDefinitions(blockXmlMap, definitionFormat);
};

/**
 * 获取选中代码块的生成器存根（指定语言）。
 * @return {string} 每个选中代码块的生成器存根拼接，语言由导出设置指定。
 */
BlockExporterController.prototype.getGeneratorStubsOfSelected = function() {
  // 获取选中代码块的信息。
  var blockXmlMap = this.getSelectedBlockXmlMap();

  // 获取选中代码块的生成器存根代码（指定语言）。
  var language = document.getElementById('exportLanguage').value;
  return this.tools.getGeneratorCode(blockXmlMap, language);
};
