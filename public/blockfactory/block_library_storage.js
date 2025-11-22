/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview 代码块库存储类的 Javascript 文件。
 * 依赖 Block Library 作为其命名空间。
 */

'use strict';

/**
 * 表示一个代码块库的存储。
 * @param {string} blockLibraryName 期望的代码块库名称，也用于在本地存储中创建存储键。
 * @param {!Object=} opt_blocks 可选参数，代码块类型到 XML 的映射对象。
 * @constructor
 */
function BlockLibraryStorage(blockLibraryName, opt_blocks) {
  // 给 this.name 添加前缀以避免本地存储中的命名冲突。
  this.name = 'BlockLibraryStorage.' + blockLibraryName;
  if (!opt_blocks) {
    // 通过从本地存储加载来初始化 this.blocks。
    this.loadFromLocalStorage();
    if (this.blocks === null) {
      this.blocks = Object.create(null);
      // 上面这行等价于 {}，但这个对象是真正的空对象。
      // 它没有内置属性/函数，如 length 或 toString。
      this.saveToLocalStorage();
    }
  } else {
    this.blocks = opt_blocks;
    this.saveToLocalStorage();
  }
};

/**
 * 从本地存储读取指定名称的代码块库，并保存到 this.blocks。
 */
BlockLibraryStorage.prototype.loadFromLocalStorage = function() {
  var object = localStorage[this.name];
  this.blocks = object ? JSON.parse(object) : null;
};

/**
 * 将当前代码块库（this.blocks）写入本地存储。
 */
BlockLibraryStorage.prototype.saveToLocalStorage = function() {
  localStorage[this.name] = JSON.stringify(this.blocks);
};

/**
 * 清空当前代码块库。
 */
BlockLibraryStorage.prototype.clear = function() {
  this.blocks = Object.create(null);
  // 上面这行等价于 {}，但这个对象是真正的空对象。
  // 它没有内置属性/函数，如 length 或 toString。
};

/**
 * 将代码块保存到代码块库。
 * @param {string} blockType 代码块类型。
 * @param {Element} blockXML 从工作区获取的代码块 XML。
 */
BlockLibraryStorage.prototype.addBlock = function(blockType, blockXML) {
  var prettyXml = Blockly.Xml.domToPrettyText(blockXML);
  this.blocks[blockType] = prettyXml;
};

/**
 * 从当前代码块库（this.blocks）移除代码块。
 * @param {string} blockType 代码块类型。
 */
BlockLibraryStorage.prototype.removeBlock = function(blockType) {
  delete this.blocks[blockType];
};

/**
 * 返回当前代码块库中指定类型的代码块 XML。
 * @param {string} blockType 代码块类型。
 * @return {Element} 表示该代码块类型的 XML 或 null。
 */
BlockLibraryStorage.prototype.getBlockXml = function(blockType) {
  var xml = this.blocks[blockType] || null;
  // console.log('获取代码块库中代码块，类型:', blockType, 'xml:', xml);
  if (xml) {
    var xml = Blockly.utils.xml.textToDom(xml);
  }
  return xml;
};


/**
 * 返回当前代码块库（this.blocks）中每个代码块类型对应的 XML 映射。
 * @param {!Array<string>} blockTypes 代码块类型数组。
 * @return {!Object} 代码块类型到对应 XML 的映射对象。
 */
BlockLibraryStorage.prototype.getBlockXmlMap = function(blockTypes) {
  var blockXmlMap = Object.create(null);
  for (var i = 0; i < blockTypes.length; i++) {
    var blockType = blockTypes[i];
    var xml = this.getBlockXml(blockType);
    blockXmlMap[blockType] = xml;
  }
  return blockXmlMap;
};

/**
 * 返回当前代码块库中存储的所有代码块类型数组。
 * @return {!Array<string>} 库中存储的所有代码块类型数组。
 */
BlockLibraryStorage.prototype.getBlockTypes = function() {
  return Object.keys(this.blocks);
};

/**
 * 检查代码块库是否为空。
 * @return {boolean} 如果为空返回 true，否则返回 false。
 */
BlockLibraryStorage.prototype.isEmpty = function() {
  for (var blockType in this.blocks) {
    return false;
  }
  return true;
};

/**
 * 返回当前代码块库中存储的所有代码块类型数组。
 * @return {!Array<string>} 代码块类型到对应 XML 文本的映射对象。
 */
BlockLibraryStorage.prototype.getBlockXmlTextMap = function() {
  return this.blocks;
};

/**
 * 返回指定 blockType 是否已存储在代码块库中。
 * @param {string} blockType 代码块类型。
 * @return {boolean} 指定类型是否已存储在代码块库中。
 */
BlockLibraryStorage.prototype.has = function(blockType) {
  return !!this.blocks[blockType];
};
