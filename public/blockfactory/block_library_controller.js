/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview 包含 Block Library Controller 的代码，
 * 依赖 Block Library Storage 和 Block Library UI。
 * 为用户提供以下接口：
 *  - 将代码块保存到浏览器
 *  - 重新打开并编辑已保存的代码块
 *  - 删除代码块
 *  - 清空代码块库
 * 依赖于 factory.js 中定义的 BlockFactory 函数。
 */
'use strict';

/**
 * Block Library Controller 类
 * @param {string} blockLibraryName 期望的代码块库名称，也用于在本地存储中创建存储键。
 * @param {!BlockLibraryStorage=} opt_blockLibraryStorage 可选的存储对象，允许用户导入代码块库。
 * @constructor
 */
function BlockLibraryController(blockLibraryName, opt_blockLibraryStorage) {
  this.name = blockLibraryName;
  // 创建一个新的空 Block Library Storage 对象，或加载已有对象。
  this.storage = opt_blockLibraryStorage || new BlockLibraryStorage(this.name);
  // BlockLibraryView 对象负责正确更新和格式化代码块库下拉菜单。
  this.view = new BlockLibraryView();
};

/**
 * 返回用户正在构建的代码块的类型。
 * @return {string} 当前代码块的类型。
 * @private
 */
BlockLibraryController.prototype.getCurrentBlockType = function() {
  var rootBlock = FactoryUtils.getRootBlock(BlockFactory.mainWorkspace);
  var blockType = rootBlock.getFieldValue('NAME').trim().toLowerCase();
  // 替换非法字符。
  return FactoryUtils.cleanBlockType(blockType);
};

/**
 * 从代码块库中移除当前代码块，并更新保存和删除按钮，
 * 使用户可以保存代码块到库，但不能删除。
 * @param {string} blockType 代码块类型。
 */
BlockLibraryController.prototype.removeFromBlockLibrary = function() {
  var blockType = this.getCurrentBlockType();
  this.storage.removeBlock(blockType);
  removeFromLocal(blockType);
  this.storage.saveToLocalStorage();
  this.populateBlockLibrary();
  this.view.updateButtons(blockType, false, false);
};

/**
 * 更新工作区以显示用户从库中选择的代码块。
 * @param {string} blockType 要在 Block Factory 编辑的代码块。
 */
BlockLibraryController.prototype.openBlock = function(blockType) {
  console.log('从代码块库打开代码块，类型:', blockType);
  if (blockType) {
    var xml = this.storage.getBlockXml(blockType);
    BlockFactory.mainWorkspace.clear();
    Blockly.Xml.domToWorkspace(xml, BlockFactory.mainWorkspace);
    BlockFactory.mainWorkspace.clearUndo();
  } else {
    BlockFactory.showStarterBlock();
    this.view.setSelectedBlockType(null);
  }
};

/**
 * 返回从库中选择的代码块类型。
 * @return {string} 选中的代码块类型。
 */
BlockLibraryController.prototype.getSelectedBlockType = function() {
  return this.view.getSelectedBlockType();
};

/**
 * 在清空本地存储中的代码块库前，向用户确认，
 * 并更新下拉菜单及显示起始块（factory_base）。
 */
BlockLibraryController.prototype.clearBlockLibrary = function() {
  var msg = '是否删除库中的所有代码块？';
  BlocklyDevTools.Analytics.onWarning(msg);
  if (confirm(msg)) {
    // 清空 Block Library Storage。
    this.storage.clear();
    this.storage.saveToLocalStorage();
    // 更新下拉菜单。
    this.view.clearOptions();
    // 显示默认代码块。
    BlockFactory.showStarterBlock();
    // 用户不能保存起始块，但点击红色保存按钮时会获得明确提示。
    this.view.updateButtons(null);
  }
};

/**
 * 将当前代码块保存到本地存储，并更新下拉菜单。
 */
BlockLibraryController.prototype.saveToBlockLibrary = function() {
  var blockType = this.getCurrentBlockType();
  // 如果用户没有修改起始块的名称。
  if (reservedBlockFactoryBlocks.has(blockType) || blockType === 'block_type') {
    // 如果类型为默认 'block_type'，则不保存代码块。
    var msg = `不能以名称 "${blockType}" 保存代码块。请尝试` +
        '在保存前修改名称。然后点击“代码块库”按钮查看已保存的代码块。';
    alert(msg);
    BlocklyDevTools.Analytics.onWarning(msg);
    return;
  }

  // 创建代码块 XML。
  var xmlElement = Blockly.utils.xml.createElement('xml');
  var block = FactoryUtils.getRootBlock(BlockFactory.mainWorkspace);

  xmlElement.appendChild(Blockly.Xml.blockToDomWithXY(block));

  // 如果代码块类型已在库中，则不再添加选项。
  if (!this.has(blockType)) {
    this.view.addOption(blockType, true, true);
  }

  // 保存代码块。
  this.storage.addBlock(blockType, xmlElement);
  this.storage.saveToLocalStorage();

  // 显示已保存的代码块，避免 Block Factory 主工作区中有其他杂块。
  this.openBlock(blockType);

  // 为新选项添加选择处理器。
  this.addOptionSelectHandler(blockType);
  BlocklyDevTools.Analytics.onSave('Block');

  var generatorTA = document.getElementById('generatorTA');
  var generatorCode = generatorTA.value;
  //保存生成器代码到本地存储
  console.log('保存生成器代码到本地存储，blockType:', blockType);
  saveStringToLocal(blockType, generatorCode);
  // const txt = loadStringFromLocalOrThrow('myKey')
  // removeFromLocal('myKey')
};

/**
 * 检查给定 blockType 是否已在代码块库中。
 * @param {string} blockType 代码块类型。
 * @return {boolean} 指示代码块是否在库中的布尔值。
 */
BlockLibraryController.prototype.has = function(blockType) {
  var blockLibrary = this.storage.blocks;
  return (blockType in blockLibrary && blockLibrary[blockType] !== null);
};

/**
 * 填充下拉菜单。
 */
BlockLibraryController.prototype.populateBlockLibrary = function() {
  this.view.clearOptions();
  // 为每个已保存的代码块添加一个未选中的选项。
  var blockLibrary = this.storage.blocks;
  for (var blockType in blockLibrary) {
    this.view.addOption(blockType, false);
  }
  this.addOptionSelectHandlers();
};

/**
 * 返回代码块库中代码块类型到 XML 的映射。
 * @return {Object} 代码块类型到 XML 文本的对象映射。
 */
BlockLibraryController.prototype.getBlockLibrary = function() {
  return this.storage.getBlockXmlTextMap();
};

/**
 * @return {Object[]} JSON 数据数组，每项为一个代码块类型的数据。
 */
BlockLibraryController.prototype.getBlockLibraryAsJson = function() {
  const xmlBlocks = this.storage.getBlockXmlMap(this.storage.getBlockTypes());
  const jsonBlocks = [];
  const headlessWorkspace = new Blockly.Workspace();

  for (const blockName in xmlBlocks) {
    // 将代码块 XML 加载到工作区，以便保存为 JSON
    headlessWorkspace.clear();
    const blockXml = xmlBlocks[blockName];
    Blockly.Xml.domToWorkspace(blockXml, headlessWorkspace);
    const block = headlessWorkspace.getBlocksByType('factory_base', false)[0];

    if (!block) continue;

    const json = Blockly.serialization.blocks.save(block, {addCoordinates: false, saveIds: false});
    jsonBlocks.push(json);
  }
  return jsonBlocks;
}

/**
 * 返回指定代码块类型的已存储 XML。
 * @param {string} blockType 代码块类型。
 * @return {!Element} 指定代码块类型的 XML 元素或 null。
 */
BlockLibraryController.prototype.getBlockXml = function(blockType) {
  return this.storage.getBlockXml(blockType);
};

/**
 * 设置导出器用于导出的代码块库存储对象。
 * @param {!BlockLibraryStorage} blockLibStorage 代码块库存储对象。
 */
BlockLibraryController.prototype.setBlockLibraryStorage
    = function(blockLibStorage) {
  this.storage = blockLibStorage;
};

/**
 * 获取导出器用于导出的代码块库存储对象。
 * @return {!BlockLibraryStorage} blockLibStorage 存储代码块的代码块库存储对象。
 */
BlockLibraryController.prototype.getBlockLibraryStorage = function() {
  return this.blockLibStorage;
};

/**
 * 获取导出器用于导出的代码块库存储对象。
 * @return {boolean} 如果代码块库为空则返回 true，否则返回 false。
 */
BlockLibraryController.prototype.hasEmptyBlockLibrary = function() {
  return this.storage.isEmpty();
};

/**
 * 获取代码块库中存储的所有代码块类型。
 * @return {!Array<string>} 代码块类型数组。
 */
BlockLibraryController.prototype.getStoredBlockTypes = function() {
  return this.storage.getBlockTypes();
};

/**
 * 设置当前选中的代码块选项为无。
 */
BlockLibraryController.prototype.setNoneSelected = function() {
  this.view.setSelectedBlockType(null);
};

/**
 * 如果 Block Factory 中打开的代码块有未保存的更改且不是起始块，
 * 检查用户是否希望继续操作（否则将丢失更改）。
 * @return {boolean} 是否继续操作。
 */
BlockLibraryController.prototype.warnIfUnsavedChanges = function() {
  if (!FactoryUtils.savedBlockChanges(this)) {
    return confirm('你有未保存的更改。如果不先保存代码块就继续操作，将丢失这些更改。');
  }
  return true;
};

/**
 * 为指定代码块类型的选项添加选择处理器。处理器会更新视图和选中的代码块。
 * @param {string} blockType 该选项代表的代码块类型。
 */
BlockLibraryController.prototype.addOptionSelectHandler = function(blockType) {
  var self = this;

  // 代码块选项的点击处理器。设置选项为选中，并在 Block Factory 中打开代码块进行编辑。
  var setSelectedAndOpen_ = function(blockOption) {
    var blockType = blockOption.textContent;
    self.view.setSelectedBlockType(blockType);
    self.openBlock(blockType);
    // 当用户从代码块库下拉菜单打开代码块时，代码块已保存到库且所有更改已保存。
    // 因此，按钮显示为禁用的更新按钮和启用的删除按钮。
    self.view.updateButtons(blockType, true, true);
    blocklyFactory.closeModal();
    // 初始化生成器代码
    BlockFactory.initGenerator(blockType);
  };

  // 返回一个代码块选项选择处理器。
  var makeOptionSelectHandler_ = function(blockOption) {
    return function() {
      // 如果有未保存的更改则警告用户，检查是否继续操作，并据此处理。
      var proceedWithUnsavedChanges = self.warnIfUnsavedChanges();
      if (!proceedWithUnsavedChanges) {
        return;
      }
      setSelectedAndOpen_(blockOption);
    };
  };

  // 为代码块选项分配点击处理器。
  var blockOption = this.view.optionMap[blockType];
  // 使用额外的闭包正确分配回调。
  blockOption.addEventListener(
      'click', makeOptionSelectHandler_(blockOption));
};

/**
 * 为每个选项添加选择处理器，以更新视图和选中的代码块。
 */
BlockLibraryController.prototype.addOptionSelectHandlers = function() {
  // 为每个代码块选项分配点击处理器。
  for (var blockType in this.view.optionMap) {
    this.addOptionSelectHandler(blockType);
  }
};

/**
 * 根据用户当前正在编辑的代码块类型，更新保存和删除按钮的状态。
 * @param {boolean} 是否已保存代码块的更改。
 */
BlockLibraryController.prototype.updateButtons = function(savedChanges) {
  var blockType = this.getCurrentBlockType();
  var isInLibrary = this.has(blockType);
  this.view.updateButtons(blockType, isInLibrary, savedChanges);
};
