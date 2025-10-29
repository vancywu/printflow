/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview BlockOption 类的 Javascript 文件，用于表示可在代码块选择器中选择的各种代码块。
 * 每个代码块选项都有一个复选框、一个标签和一个用于预览代码块的工作区。
 */
'use strict';

/**
 * BlockOption 类
 * 一个代码块选项包括复选框、标签和用于显示代码块预览的 div 元素。
 * @param {!Element} blockSelector 可滚动的 div，用于容纳选择器中的代码块选项。
 * @param {string} blockType 要创建选项的代码块类型。
 * @param {!Element} previewBlockXml 包含预览代码块的 XML 元素。
 * @constructor
 */
var BlockOption = function(blockSelector, blockType, previewBlockXml) {
  // 用于容纳代码块选项的 div。
  this.blockSelector = blockSelector;
  // 该选项所代表的代码块类型。
  this.blockType = blockType;
  // 选项的复选框。在 createDom 中设置。
  this.checkbox = null;
  // 选项的 dom。在 createDom 中设置。
  this.dom = null;
  // 包含预览代码块的 Xml 元素。
  this.previewBlockXml = previewBlockXml;
  // 包含代码块预览的工作区。在 showPreviewBlock 注入工作区时设置。
  this.previewWorkspace = null;
  // 选项是否被选中。
  this.selected = false;
  // 使用 this.selected 而不是 this.checkbox.checked，可以正确处理代码块选项的点击事件；否则直接点击复选框不会切换选中状态。
};

/**
 * 创建单个代码块选项的 DOM。包括复选框、标签和用于注入预览代码块的 div。
 * @return {!Element} 选择器 DOM 的根节点，由每个代码块的复选框、标签和固定大小的预览工作区组成。
 */
BlockOption.prototype.createDom = function() {
  // 创建代码块选项的 div。
  var blockOptContainer = document.createElement('div');
  blockOptContainer.id = this.blockType;
  blockOptContainer.classList.add('blockOption');

  // 创建并添加用于注入预览工作区的 div。
  var blockOptionPreview = document.createElement('div');
  blockOptionPreview.id = this.blockType + '_workspace';
  blockOptionPreview.classList.add('blockOption_preview');
  blockOptContainer.appendChild(blockOptionPreview);

  // 创建并添加用于容纳复选框和标签的容器。
  var checkLabelContainer = document.createElement('div');
  checkLabelContainer.classList.add('blockOption_checkLabel');
  blockOptContainer.appendChild(checkLabelContainer);

  // 创建并添加复选框容器。
  var checkContainer = document.createElement('div');
  checkContainer.classList.add('blockOption_check');
  checkLabelContainer.appendChild(checkContainer);

  // 创建并添加复选框。
  this.checkbox = document.createElement('input');
  this.checkbox.id = this.blockType + '_check';
  this.checkbox.setAttribute('type', 'checkbox');
  checkContainer.appendChild(this.checkbox);

  // 创建并添加代码块标签容器。
  var labelContainer = document.createElement('div');
  labelContainer.classList.add('blockOption_label');
  checkLabelContainer.appendChild(labelContainer);

  // 创建并添加标签的文本节点。
  var labelText = document.createElement('p');
  labelText.id = this.blockType + '_text';
  labelText.textContent = this.blockType;
  labelContainer.appendChild(labelText);

  this.dom = blockOptContainer;
  return this.dom;
};

/**
 * 在代码块选项的预览 div 中注入包含代码块的工作区。
 */
BlockOption.prototype.showPreviewBlock = function() {
  // 获取预览工作区的 ID。
  var blockOptPreviewID = this.dom.id + '_workspace';

  // 注入预览代码块。
  var demoWorkspace = Blockly.inject(blockOptPreviewID, {readOnly:true});
  Blockly.Xml.domToWorkspace(this.previewBlockXml, demoWorkspace);
  this.previewWorkspace = demoWorkspace;

  // 将预览代码块居中显示在工作区。
  this.centerBlock();
};

/**
 * 将预览代码块居中显示在工作区。
 */
BlockOption.prototype.centerBlock = function() {
  // 获取度量信息。
  var block = this.previewWorkspace.getTopBlocks()[0];
  var blockMetrics = block.getHeightWidth();
  var blockCoordinates = block.getRelativeToSurfaceXY();
  var workspaceMetrics = this.previewWorkspace.getMetrics();

  // 计算新的坐标。
  var x = workspaceMetrics.viewWidth/2 - blockMetrics['width']/2 -
      blockCoordinates.x;
  var y = workspaceMetrics.viewHeight/2 - blockMetrics['height']/2 -
      blockCoordinates.y;

  // 移动代码块。
  block.moveBy(x, y);
};

/**
 * 选中或取消选中代码块选项。
 * @param {!boolean} selected 如果选中则为 true，取消选中则为 false。
 */
BlockOption.prototype.setSelected = function(selected) {
  this.selected = selected;
  if (this.checkbox) {
    this.checkbox.checked = selected;
  }
};

/**
 * 返回代码块是否被选中。
 * @return {!boolean} 如果选中则为 true，未选中则为 false。
 */
BlockOption.prototype.isSelected = function() {
  return this.selected;
};
