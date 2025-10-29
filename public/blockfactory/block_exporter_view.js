/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview Block Exporter View 类的 Javascript 文件。用于读取和管理代码块选择器，用户可通过选择器选择要导出的代码块。
 */

'use strict';

/**
 * BlockExporter 视图类
 * @param {!Object} blockOptions 代码块类型到 BlockOption 对象的映射。
 * @constructor
 */
function BlockExporterView(blockOptions) {
  // 代码块类型到 BlockOption 对象的映射，供选择使用。
  this.blockOptions = blockOptions;
};

/**
 * 设置当前 BlockExporterView 实例选择器中的代码块选项。
 * @param {!Object} blockOptions 代码块类型到 BlockOption 对象的映射。
 */
BlockExporterView.prototype.setBlockOptions = function(blockOptions) {
  this.blockOptions = blockOptions;
};

/**
 * 更新辅助文本，显示当前选中的代码块列表。
 */
BlockExporterView.prototype.listSelectedBlocks = function() {

  var selectedBlocksText = this.getSelectedBlockTypes().join(",\n ");
  document.getElementById('selectedBlocksText').textContent = selectedBlocksText;
};

/**
 * 在选择器中选中指定类型的代码块。
 * @param {string} blockType 要选中的代码块类型。
 */
BlockExporterView.prototype.select = function(blockType) {
  this.blockOptions[blockType].setSelected(true);
};

/**
 * 在选择器中取消选中指定类型的代码块。
 * @param {!Blockly.Block} block 要在选择器工作区中取消选中的代码块类型。
 */
BlockExporterView.prototype.deselect = function(blockType) {
  this.blockOptions[blockType].setSelected(false);
};


/**
 * 取消选中所有代码块。
 */
BlockExporterView.prototype.deselectAllBlocks = function() {
  for (var blockType in this.blockOptions) {
    this.deselect(blockType);
  }
};

/**
 * 给定一个选中代码块的数组，在视图中选中这些代码块，并相应勾选复选框。
 * @param {Array<Blockly.Block>} blockTypes 要选中的代码块类型数组。
 */
BlockExporterView.prototype.setSelectedBlockTypes = function(blockTypes) {
  for (var i = 0, blockType; blockType = blockTypes[i]; i++) {
    this.select(blockType);
  }
};

/**
 * 返回选中的代码块类型数组。
 * @return {!Array<string>} 所有选中代码块类型的数组。
 */
BlockExporterView.prototype.getSelectedBlockTypes = function() {
  var selectedTypes = [];
  for (var blockType in this.blockOptions) {
    var blockOption = this.blockOptions[blockType];
    if (blockOption.isSelected()) {
      selectedTypes.push(blockType);
    }
  }
  return selectedTypes;
};

/**
 * 将导出器选择器中每个代码块选项的预览块居中显示。
 */
BlockExporterView.prototype.centerPreviewBlocks = function() {
  for (var blockType in this.blockOptions) {
    this.blockOptions[blockType].centerBlock();
  }
};
