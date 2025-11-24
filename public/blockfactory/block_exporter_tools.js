/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview BlockExporter Tools 类的 Javascript 文件，
 * 用于为指定的代码块类型生成代码块定义和生成器存根。
 * 还可为导出器的工作区生成工具箱 XML。
 * 依赖 FactoryUtils 的代码生成函数。
 */
'use strict';

/**
 * Block Exporter 工具类
 * @constructor
 */
function BlockExporterTools() {
  // 创建隐藏工作区的容器。
  this.container = document.createElement('div');
  this.container.id = 'blockExporterTools_hiddenWorkspace';
  this.container.style.display = 'none';  // 隐藏工作区。
  document.body.appendChild(this.container);
  /**
   * Block Exporter 的隐藏工作区，用于存放组成代码块的各部分
   * @type {Blockly.Workspace}
   */
  this.hiddenWorkspace = Blockly.inject(this.container.id,
      {collapse: false,
       media: '../blockly/media/'});
};

/**
 * 从编码设计代码块的 XML 获取 Blockly Block 对象。
 * @param {!Element} xml 编码设计代码块的 XML 元素。例如，代码块库中保存的 block XML。
 * @return {!Blockly.Block} 根代码块（factory_base block），包含生成代码块定义所需的全部信息，或 null。
 * @private
 */
BlockExporterTools.prototype.getRootBlockFromXml_ = function(xml) {
  // 在隐藏工作区渲染 XML。
  this.hiddenWorkspace.clear();
  Blockly.Xml.domToWorkspace(xml, this.hiddenWorkspace);
  // 获取根代码块。
  var rootBlock = this.hiddenWorkspace.getTopBlocks()[0] || null;
  return rootBlock;
};

/**
 * 返回每个代码块类型的指定语言代码。
 * @param {!Object} blockXmlMap 代码块类型到 XML 的映射。
 * @param {string} definitionFormat 'JSON' 或 'JavaScript'
 * @return {string} 每个代码块的语言代码拼接成的字符串，格式为指定格式。
 */
BlockExporterTools.prototype.getBlockDefinitions =
    function(blockXmlMap, definitionFormat) {
  var blockCode = [];
  for (var blockType in blockXmlMap) {
    var xml = blockXmlMap[blockType];
    if (xml) {
      // 在隐藏工作区渲染并获取代码块。
      var rootBlock = this.getRootBlockFromXml_(xml);
      if (rootBlock) {
        // 生成代码块定义。
        var code = FactoryUtils.getBlockDefinition(blockType, rootBlock,
            definitionFormat, this.hiddenWorkspace);
        // 添加代码块定义到返回结果。
      } else {
        // 添加警告注释并输出到控制台。
        var code = '// 未为 ' + blockType +
          ' 生成代码块定义。未能在该代码块的 XML 中找到根代码块。';
        console.log('未为 ' + blockType +
          ' 生成代码块定义。未能在该代码块的 XML 中找到根代码块。');
      }
    } else {
      // 添加警告注释并输出到控制台。
      var code = '// 未为 ' + blockType +
        ' 生成代码块定义。代码块未在代码块库存储中找到。';
      console.log('未为 ' + blockType +
        ' 生成代码块定义。代码块未在代码块库存储中找到。');
    }
    blockCode.push(code);
  }

  // 如果是 JSON 格式则用 [] 包裹并用逗号分隔。
  if (definitionFormat === "JSON") {
    return "[" + blockCode.join(",\n") + "]";
  }
  return blockCode.join("\n\n");
};

/**
 * 返回每个代码块类型在指定语言下的生成器代码。
 * @param {!Object} blockXmlMap 代码块类型到 XML 的映射。
 * @param {string} generatorLanguage 如 'JavaScript'、'Python'、'PHP'、'Lua'、'Dart'
 * @param {boolean} ifExport 指示此调用是否用于导出（true）还是仅用于预览（false）。
 * @return {string} 每个代码块的生成器代码拼接成的字符串，格式为指定格式。
 */
BlockExporterTools.prototype.getGeneratorCode =
    function(blockXmlMap, generatorLanguage, ifExport) {
  var multiblockCode = [];
  // 定义自定义代码块，以便能在导出器工作区创建实例。
  this.addBlockDefinitions(blockXmlMap);

  for (var blockType in blockXmlMap) {
    var xml = blockXmlMap[blockType];
    if (xml) {
      // 在隐藏工作区渲染预览代码块。
      var tempBlock =
          FactoryUtils.getDefinedBlock(blockType, this.hiddenWorkspace);
      // 获取指定代码块的生成器存根并添加到生成器代码中。
      var blockGenCode =
          FactoryUtils.getGeneratorStub(tempBlock, generatorLanguage);
      // 预填充生成的存根以供用户编辑
      var generatorTA = document.getElementById('genStubs_textArea');
      if (!ifExport) {
        generatorTA.value = blockGenCode;
        generatorTA.focus();
      }
    } else {
      // 添加警告注释并输出到控制台。
      var blockGenCode = '// 未为 ' + blockType +
        ' 生成生成器存根。代码块未在代码块库存储中找到。';
      console.log('未为 ' + blockType +
        ' 生成生成器存根。代码块未在代码块库存储中找到。');
    }
    multiblockCode.push(generatorTA.value);
  }
  return multiblockCode.join("\n\n");
};

/**
 * 执行给定对象（代码块类型到 XML 的映射）中每个代码块的定义代码。
 * 调用此方法以便能在导出器工作区创建代码块实例。
 * @param {!Object} blockXmlMap 代码块类型到 XML 的映射。
 */
BlockExporterTools.prototype.addBlockDefinitions = function(blockXmlMap) {
  var blockDefs = this.getBlockDefinitions(blockXmlMap, 'JavaScript');
  eval(blockDefs);
};

/**
 * 从导入的代码块定义生成工作区工厂类别的 XML。
 * @param {!BlockLibraryStorage} blockLibStorage 代码块库存储对象。
 * @return {!Element} 类别的 XML 表示。
 */
BlockExporterTools.prototype.generateCategoryFromBlockLib =
    function(blockLibStorage) {
  var allBlockTypes = blockLibStorage.getBlockTypes();
  // 代码块类型到 XML 的映射对象。
  var blockXmlMap = blockLibStorage.getBlockXmlMap(allBlockTypes);

  // 定义自定义代码块，以便能在导出器工作区创建实例。
  this.addBlockDefinitions(blockXmlMap);

  // 获取已定义代码块的数组。
  var blocks = [];
  for (var blockType in blockXmlMap) {
    var block = FactoryUtils.getDefinedBlock(blockType, this.hiddenWorkspace);
    blocks.push(block);
  }

  return FactoryUtils.generateCategoryXml(blocks,'Block Library');
};

/**
 * 从代码块库存储生成选择器 DOM。库中的每个代码块都有一个选项，
 * 包括复选框、标签和固定大小的预览工作区。
 * @param {!BlockLibraryStorage} blockLibStorage 代码块库存储对象。
 * @param {string} blockSelectorId 用于包含代码块选项的 div 元素的 ID。
 * @return {!Object} 代码块类型到 Block Option 对象的映射。
 */
BlockExporterTools.prototype.createBlockSelectorFromLib =
    function(blockLibStorage, blockSelectorId) {
  // 每个已存储代码块类型到 XML 的映射对象。
  var allBlockTypes = blockLibStorage.getBlockTypes();
  var blockXmlMap = blockLibStorage.getBlockXmlMap(allBlockTypes);

  // 定义自定义代码块，以便能在导出器工作区创建实例。
  this.addBlockDefinitions(blockXmlMap);

  var blockSelector = document.getElementById(blockSelectorId);
  // 清空代码块选择器。
  var child;
  while ((child = blockSelector.firstChild)) {
    blockSelector.removeChild(child);
  }

  // 将每个代码块选项的 dom 添加到选择器中。
  var blockOptions = Object.create(null);
  for (var blockType in blockXmlMap) {
    // 获取预览代码块的 XML。
    var block = FactoryUtils.getDefinedBlock(blockType, this.hiddenWorkspace);
    var previewBlockXml = Blockly.Xml.workspaceToDom(this.hiddenWorkspace);

    // 创建代码块选项，将代码块注入预览工作区，并将选项添加到选择器。
    var blockOpt = new BlockOption(blockSelector, blockType, previewBlockXml);
    blockOpt.createDom();
    blockSelector.appendChild(blockOpt.dom);
    blockOpt.showPreviewBlock();
    blockOptions[blockType] = blockOpt;
  }
  return blockOptions;
};
