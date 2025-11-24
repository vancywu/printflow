/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview Blockly 的 Block Factory 应用的 JavaScript 文件，
 * 用户可以通过可视化界面构建代码块，并动态生成预览块和代码块的起始代码（块定义和生成器存根）。
 * 使用 Block Factory 命名空间，依赖 FactoryUtils 进行代码生成。
 */
'use strict';

/**
 * Block Factory 命名空间。
 */
var BlockFactory = BlockFactory || Object.create(null);

/**
 * 用户用于构建代码块的工作区。
 * @type {Blockly.Workspace}
 */
BlockFactory.mainWorkspace = null;

/**
 * 用于预览代码块的工作区。
 * @type {Blockly.Workspace}
 */
BlockFactory.previewWorkspace = null;

/**
 * 如果代码块没有命名时的默认名称。
 * @type string
 */
BlockFactory.UNNAMED = 'unnamed';

/**
 * 预览的现有方向（'ltr' 或 'rtl'）。
 * @type string
 */
BlockFactory.oldDir = null;

/**
 * 标志，表示是否由手动更新 JSON 或 JavaScript 定义触发的更新。
 * @type boolean
 */
// TODO: 用参数替换全局状态。
BlockFactory.updateBlocksFlag = false;

/**
 * 延迟标志，用于避免手动更新 JSON 或 JavaScript 定义后无限循环更新。
 * @type boolean
 */
// TODO: 用参数替换全局状态。
BlockFactory.updateBlocksFlagDelayed = false;

/**
 * Block Factory 主工作区的起始 XML。包含不可移动、不可删除的 factory_base 块。
 */
BlockFactory.STARTER_BLOCK_XML_TEXT =
    '<xml xmlns="https://developers.google.com/blockly/xml">' +
      '<block type="factory_base" deletable="false" movable="false">' +
        '<value name="TOOLTIP">' +
          '<block type="text" deletable="false" movable="false">' +
            '<field name="TEXT"></field>' +
          '</block>' +
        '</value>' +
        '<value name="HELPURL">' +
          '<block type="text" deletable="false" movable="false">' +
            '<field name="TEXT"></field>' +
          '</block>' +
        '</value>' +
        '<value name="COLOUR">' +
          '<block type="colour_hue">' +
            '<mutation colour="#5b67a5"></mutation>' +
            '<field name="HUE">230</field>' +
          '</block>' +
        '</value>' +
      '</block>' +
    '</xml>';

/**
 * 切换语言代码格式。
 */
BlockFactory.formatChange = function() {
  var mask = document.getElementById('blocklyMask');
  var languagePre = document.getElementById('languagePre');
  var languageTA = document.getElementById('languageTA');
  if (document.getElementById('format').value === 'Manual-JSON' ||
      document.getElementById('format').value === 'Manual-JS') {
    Blockly.common.getMainWorkspace().hideChaff();
    mask.style.display = 'block';
    languagePre.style.display = 'none';
    languageTA.style.display = 'block';
    var code = languagePre.textContent.trim();
    languageTA.value = code;
    languageTA.focus();
    BlockFactory.updatePreview();
  } else {
    mask.style.display = 'none';
    languageTA.style.display = 'none';
    languagePre.style.display = 'block';
    var code = languagePre.textContent.trim();
    languageTA.value = code;

    BlockFactory.updateLanguage();
  }
  BlockFactory.disableEnableLink();
};

/**
 * 根据 Blockly 中的构建内容更新语言代码。
 */
BlockFactory.updateLanguage = function() {
  var rootBlock = FactoryUtils.getRootBlock(BlockFactory.mainWorkspace);
  if (!rootBlock) {
    return;
  }
  var blockType = rootBlock.getFieldValue('NAME').trim().toLowerCase();
  if (!blockType) {
    blockType = BlockFactory.UNNAMED;
  }

  if (!BlockFactory.updateBlocksFlag) {
    //根据手动编辑的内容更新代码块定义
    var format = document.getElementById('format').value;
    if (format === 'Manual-JSON' && BlockFactory.updateBlocksFlagDelayed) {
      var json_code = document.getElementById('languageTA').value;
    }

    if (format === 'Manual-JSON') {
      format = 'JSON';
    } else if (format === 'Manual-JS') {
      format = 'JavaScript';
    }

    var code = FactoryUtils.getBlockDefinition(blockType, rootBlock, format,
        BlockFactory.mainWorkspace);
    FactoryUtils.injectCode(code, 'languagePre');
    if (!BlockFactory.updateBlocksFlagDelayed) {
      var languagePre = document.getElementById('languagePre');
      var languageTA = document.getElementById('languageTA');
      code = languagePre.innerText.trim();
      languageTA.value = code;
    }
  }

  BlockFactory.updatePreview();
};


/**
 * 更新生成器代码。每次刷新时调用。
 * @param {!Blockly.Block} block 在预览工作区渲染的代码块。
 */
BlockFactory.updateGenerator = function(block) {
  var languageSelect = document.getElementById('language');
  if (!languageSelect) {
    return;
  }
  var language = languageSelect.value;

  var mask = document.getElementById('blocklyMask');
  var generatorPre = document.getElementById('generatorPre');
  var generatorTA = document.getElementById('generatorTA');

  // 支持 Manual 模式（包括新增的 Manual-Python）
  if (language === 'Manual-Python') {
    // 手动编辑模式：显示可编辑文本框，隐藏预览
    Blockly.common.getMainWorkspace().hideChaff();
    if (mask) mask.style.display = 'none';
    if (generatorPre) generatorPre.style.display = 'none';
    if (generatorTA) {
      generatorTA.style.display = 'block';
      generatorTA.focus();
      FactoryUtils.injectCode(generatorTA.value, 'generatorPre');
    }
    return;
  } else {
    // 非 Manual 模式：显示预览，隐藏手动编辑区
    if (mask) mask.style.display = 'none';
    if (generatorTA) generatorTA.style.display = 'none';
    if (generatorPre) generatorPre.style.display = 'block';
  }
  //未获取到手动编辑区的值
  if(generatorTA.value==''){
    var generatorStub = FactoryUtils.getGeneratorStub(block, language);
    generatorTA.value = generatorStub;
  }
  // 继续原有逻辑：根据选择语言生成存根并注入到预览区域
  FactoryUtils.injectCode(generatorTA.value, 'generatorPre');
};




/**
 * 接收修改已有代码块的消息。
 * 获取该代码块的Blockly定义与生成器代码。
 * @param {!Blockly.Block} editBlockTarget 请求修改的代码块。
 */
const channel = new BroadcastChannel('BlockEditChannel_Factory');
channel.onmessage = (e) => {
  console.log('factory模块收到:', e);
  //从父页面全局变量获取tempEditBlock
  //blockly定义
  var editBlockTarget = window.parent.tempEditBlock;
  console.log('factory模块获取tempBlock:', editBlockTarget);
  //xml定义
  var xmlText = Blockly.Xml.blockToDom(editBlockTarget.block);
  //文本信息
  var textInfo = e.data.blockType.blockTextData;
  //代码块名称
  var blockType = e.data.blockType.blockType;

  console.log(editBlockTarget, '|||||', xmlText, '|||||', textInfo, '|||||', blockType);


  var xmlElement = Blockly.utils.xml.createElement('xml');
  var domTMP = Blockly.Xml.blockToDomWithXY(editBlockTarget.block);
  domTMP.textContent = textInfo;
  console.log('domTMP:', domTMP);

  var xml1111111 = convertSimpleToFactoryDOM(domTMP);
  console.log('xml1111111:', xml1111111);

  // xmlElement.appendChild(domTMP);
  // console.log('xmlElement:', xmlElement);
  // var xmlTextTMP = Blockly.Xml.domToText(xmlElement);
  // console.log('xmlTextTMP:', xmlTextTMP);

  // var xmlTextTmp = '<xml xmlns="https://developers.google.com/blockly/xml"><block type="factory_base" id="fnvGyK,q;8CuJ1q9,O{(" deletable="false" movable="false" x="10" y="10"><mutation connections="NONE"></mutation><field name="NAME">test</field><field name="INLINE">AUTO</field><field name="CONNECTIONS">NONE</field><statement name="INPUTS"><block type="input_dummy" id=")1dB.rUGO#_ozty7j=qz"><field name="ALIGN">LEFT</field><statement name="FIELDS"><block type="field_static" id="yJoHOIoMBN5h)CrHrI{Z"><field name="TEXT">测试信息</field></block></statement></block></statement><value name="TOOLTIP"><block type="text" id="j2qF;Q6L.+c9ddRMwD.9" deletable="false" movable="false"><field name="TEXT"></field></block></value><value name="HELPURL"><block type="text" id="6(JPE$6gZ+.OO,m$N`~Y" deletable="false" movable="false"><field name="TEXT"></field></block></value><value name="COLOUR"><block type="colour_hue" id="7nEzF$E)8s|4@XmY;}I3"><mutation colour="#5b67a5"></mutation><field name="HUE">230</field></block></value></block></xml>';
  // BlockFactory.mainWorkspace.clear();
  // xmlText = Blockly.utils.xml.textToDom(xmlTextTmp);

  var finalXml = Blockly.utils.xml.createElement('xml');
  finalXml.appendChild(xml1111111);

  BlockFactory.mainWorkspace.clear();
  Blockly.Xml.domToWorkspace(finalXml, BlockFactory.mainWorkspace);
  BlockFactory.updatePreview();
  // var xmlText_2 = Blockly.Xml.blockToDom(editBlockTarget.focusedNode);
  // console.log('|||||', xmlText_2);
};





/**
 * 初始化生成器代码区域。
 * 单次加载storage中的生成器代码到文本区域。
 * @param {string} blockType 代码块类型。
 */
BlockFactory.initGenerator = function(blockType) {
  var languageSelect = document.getElementById('language');
  if (!languageSelect) {
    return;
  }
  var language = languageSelect.value;
  var mask = document.getElementById('blocklyMask');
  var generatorPre = document.getElementById('generatorPre');
  var generatorTA = document.getElementById('generatorTA');
  // 支持 Manual 模式（包括新增的 Manual-Python）
  if (language === 'Manual-Python') {
    // 手动编辑模式：显示可编辑文本框，隐藏预览
    Blockly.common.getMainWorkspace().hideChaff();
    if (mask) mask.style.display = 'none';
    if (generatorPre) generatorPre.style.display = 'none';
    if (generatorTA) {
      generatorTA.style.display = 'block';
      // 预填充生成的存根以供用户编辑
      try {
        var baseLang = 'Python';
        var stub = FactoryUtils.getGeneratorStubByName(blockType, baseLang);
        generatorTA.value = stub;
      } catch (e) {
        generatorTA.value = '';
        console.error('生成器存根预填充失败', e);
      }
      generatorTA.focus();
    }
    return;
  } else {
    // 非 Manual 模式：显示预览，隐藏手动编辑区
    if (mask) mask.style.display = 'none';
    if (generatorTA) generatorTA.style.display = 'none';
    if (generatorPre) generatorPre.style.display = 'block';
  }

  // 继续原有逻辑：根据选择语言生成存根并注入到预览区域
  var generatorStub = FactoryUtils.getGeneratorStubByName(blockType, language);
  generatorTA.value = generatorStub;
  FactoryUtils.injectCode(generatorStub, 'generatorPre');
}


/**
 * 更新预览显示。
 */
BlockFactory.updatePreview = function() {
  // 如有需要，切换 LTR/RTL（也用于首次显示）。
  var newDir = document.getElementById('direction').value;
  if (BlockFactory.oldDir !== newDir) {
    if (BlockFactory.previewWorkspace) {
      BlockFactory.previewWorkspace.dispose();
    }
    var rtl = newDir === 'rtl';
    BlockFactory.previewWorkspace = Blockly.inject('preview',
        {rtl: rtl,
         media: '../blockly/media/',
         scrollbars: true});
    BlockFactory.oldDir = newDir;
  }
  BlockFactory.previewWorkspace.clear();

  var format = BlockFactory.getBlockDefinitionFormat();
  var code = document.getElementById('languageTA').value;
  if (!code.trim()) {
    // 没有内容可渲染。云存储加载时会出现这种情况。
    return;
  }

  // 不允许用户创建已存在的代码块类型，否则会出错。
  var warnExistingBlock = function(blockType) {
    if (reservedBlockFactoryBlocks.has(blockType)) {
      var text = `你不能在此工具中创建名为 ${blockType} 的代码块，因为该名称已被保留。`;
      FactoryUtils.getRootBlock(BlockFactory.mainWorkspace).setWarningText(text);
      console.error(text);
      return true;
    }
    return false;
  }

  var blockType = 'block_type';
  var blockCreated = false;
  try {
    if (format === 'JSON') {
      var json = JSON.parse(code);
      blockType = json.type || BlockFactory.UNNAMED;
      if (warnExistingBlock(blockType)) {
        return;
      }
      Blockly.Blocks[blockType] = {
        init: function() {
          this.jsonInit(json);
        }
      };
    } else if (format === 'JavaScript') {
      try {
        blockType = FactoryUtils.getBlockTypeFromJsDefinition(code);
        if (warnExistingBlock(blockType)) {
          return;
        }
        eval(code);
      } catch (e) {
        // TODO: 在界面上显示错误
        console.error("解析 JavaScript 格式块定义时出错", e);
        return;
      }
    }
    blockCreated = true;
    // console.log('更新预览，代码块类型:', blockType);

    // var curXml = Blockly.Xml.workspaceToDom(BlockFactory.mainWorkspace);
    // console.log('当前主工作区 XML:', curXml);
    // var xmlText = Blockly.Xml.domToText(curXml);
    // console.log('当前主工作区 XML 文本:', xmlText);

    // 创建预览代码块。
    var previewBlock = BlockFactory.previewWorkspace.newBlock(blockType);
    previewBlock.initSvg();
    previewBlock.render();
    previewBlock.setMovable(false);
    previewBlock.setDeletable(false);
    previewBlock.moveBy(15, 10);
    BlockFactory.previewWorkspace.clearUndo();
    BlockFactory.updateGenerator(previewBlock);

    // 仅当代码块类型已存在于 Blockly 标准库时才警告用户。
    var rootBlock = FactoryUtils.getRootBlock(BlockFactory.mainWorkspace);
    if (StandardCategories.coreBlockTypes.includes(blockType)) {
      rootBlock.setWarningText('Blockly 标准库中已存在同名核心代码块。');

    } else if (blockType === 'block_type') {
      // 提示用户不能用默认名称 'block_type' 保存代码块
      rootBlock.setWarningText('不能用默认名称 "block_type" 保存代码块');

    } else {
      rootBlock.setWarningText(null);
    }
  } catch(err) {
    // TODO: 在界面上显示错误
    console.log(err);
    BlockFactory.updateBlocksFlag = false
    BlockFactory.updateBlocksFlagDelayed = false
  } finally {
    // 移除新创建的代码块。
    // 必须检查是否真的创建了代码块，避免移除内置块，如 factory_base。
    if (blockCreated) {
      delete Blockly.Blocks[blockType];
    }
  }
};

/**
 * 获取块定义格式选择器/下拉菜单的格式。
 * @return 返回 'JavaScript' 或 'JSON'。
 * @throws 如果选择器值无法识别则抛出异常。
 */
BlockFactory.getBlockDefinitionFormat = function() {
  switch (document.getElementById('format').value) {
    case 'JSON':
    case 'Manual-JSON':
      return 'JSON';

    case 'JavaScript':
    case 'Manual-JS':
      return 'JavaScript';

    default:
      throw '未知格式: ' + format;
  }
}

/**
 * 如果格式为 'Manual'，则禁用链接和保存按钮，否则启用。
 */
BlockFactory.disableEnableLink = function() {
  var linkButton = document.getElementById('linkButton');
  var saveBlockButton = document.getElementById('localSaveButton');
  var saveToLibButton = document.getElementById('saveToBlockLibraryButton');
  var disabled = document.getElementById('format').value.substr(0, 6) === 'Manual';
  linkButton.disabled = disabled;
  saveBlockButton.disabled = disabled;
  saveToLibButton.disabled = disabled;
};

/**
 * 渲染起始块（factory_base）。
 */
BlockFactory.showStarterBlock = function() {
  BlockFactory.mainWorkspace.clear();
  var xml = Blockly.utils.xml.textToDom(BlockFactory.STARTER_BLOCK_XML_TEXT);
  console.log('渲染起始块，xml:', xml);
  Blockly.Xml.domToWorkspace(xml, BlockFactory.mainWorkspace);
  BlockFactory.initGenerator('block_type');
};

/**
 * 返回当前打开的代码块是否为起始块。
 */
BlockFactory.isStarterBlock = function() {
  var rootBlock = FactoryUtils.getRootBlock(BlockFactory.mainWorkspace);
  return rootBlock && !(
      // 起始块没有嵌套在 factory_base 块中的其他块。
      rootBlock.getChildren().length > 0 ||
      // 起始块名称为默认 'block_type'。
      rootBlock.getFieldValue('NAME').trim().toLowerCase() !== 'block_type' ||
      // 起始块没有连接方式。
      rootBlock.getFieldValue('CONNECTIONS') !== 'NONE' ||
      // 起始块为自动输入。
      rootBlock.getFieldValue('INLINE') !== 'AUTO'
      );
};

/**
 * 从手动编辑的 js 或 json 文本区域更新代码块。
 */
BlockFactory.manualEdit = function() {
  // TODO(#1267): 用参数替换这些全局状态标志，传递到正确的函数。
  BlockFactory.updateBlocksFlag = true;
  BlockFactory.updateBlocksFlagDelayed = true;
  BlockFactory.updateLanguage();
};
