/**
 * @license
 * Copyright 2016 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview FactoryUtils 是一个命名空间，包含 Block Factory、Workspace Factory 和 Exporter 应用共享的代码块起始代码生成函数。包含用于生成代码块定义、生成器存根以及创建和下载文件的函数。
 *
 * (Juan Carlos Orozco)
 */
'use strict';

/**
 * FactoryUtils 命名空间。
 */
var FactoryUtils = FactoryUtils || Object.create(null);

/**
 * 获取当前代码块的定义代码。
 * @param {string} blockType 代码块类型。
 * @param {!Blockly.Block} rootBlock 主工作区中的根块，用户使用 Block Factory Blocks 创建自定义块。
 * @param {string} format 'JSON' 或 'JavaScript'。
 * @param {!Blockly.Workspace} workspace 根块所在的工作区。
 * @return {string} 代码块定义。
 */
FactoryUtils.getBlockDefinition = function(blockType, rootBlock, format, workspace) {
  blockType = FactoryUtils.cleanBlockType(blockType);
  switch (format) {
    case 'JSON':
      var code = FactoryUtils.formatJson_(blockType, rootBlock);
      break;
    case 'JavaScript':
      var code = FactoryUtils.formatJavaScript_(blockType, rootBlock, workspace);
      break;
  }
  return code;
};

/**
 * 将非法代码块名称转换为合法名称。替换空白字符，并在以数字开头的名称前加 '_'
 * @param {string} blockType 代码块类型。
 * @return {string} 清理后的代码块类型。
 */
FactoryUtils.cleanBlockType = function(blockType) {
  if (!blockType) {
    return '';
  }
  return blockType.replace(/\W/g, '_').replace(/^(\d)/, '_$1');
};


/**
 * 通过名称获取指定代码块的生成器代码。
 * @param {string} blockType 在预览工作区渲染的代码块名称。
 * @param {string} generatorLanguage 'Python'。
 * @return {string} 代码块的生成器代码。
 */
FactoryUtils.getGeneratorStubByName = function(blockType, language) {
  if (blockType == 'block_type'){
    var code = [];
    code.push(`${language}.${language}Generator.forBlock['${blockType}'] = function(block, generator) {\n\tvar code = '#在这里输入想要生成的代码';\n\treturn code;\n};`)
    return code.join('\n');
  }
  // 尝试从本地存储加载生成器代码
  const generatorCode = loadStringFromLocalOrThrow(blockType);
  if (generatorCode !== null) {
    return generatorCode;
  }else{
    var code = [];
    code.push(`${language}.${language}Generator.forBlock['${blockType}'] = function(block, generator) {\n\tvar code = '#在这里输入想要生成的代码';\n\treturn code;\n};`)
    return code.join('\n');
  }
}


/**
 * 获取指定代码块的生成器代码。
 * @param {!Blockly.Block} block 在预览工作区渲染的代码块。
 * @param {string} generatorLanguage 'Python'。
 * @return {string} 多个代码块的生成器代码。
 */
FactoryUtils.getGeneratorStub = function(block, generatorLanguage) {
  // 尝试从本地存储加载生成器代码
  const generatorCode = loadStringFromLocalOrThrow(block.type);
  if (generatorCode !== null) {
    return generatorCode;
  }else{
    // 从代码块构建工厂块
    if (BlockFactory.updateBlocksFlag) {  // TODO: 移到 updatePreview()
      BlockFactory.mainWorkspace.clear();
      var xml = BlockDefinitionExtractor.buildBlockFactoryWorkspace(block);
      Blockly.Xml.domToWorkspace(xml, BlockFactory.mainWorkspace);
      // 计算定时器以避免无限循环更新
      // TODO(#1267): 移除全局变量和任何无限循环。
      BlockFactory.updateBlocksFlag = false;
      setTimeout(
          function() {BlockFactory.updateBlocksFlagDelayed = false;}, 3000);
    }
    BlockFactory.lastUpdatedBlock = block; // 用于共享块值的变量。

    function makeVar(root, name) {
      name = name.toLowerCase().replace(/\W/g, '_');
      return '  var ' + root + '_' + name;
    }
    // makevar 函数在原始 update generator 中。
    var language = generatorLanguage.toLowerCase();
    var code = [];
    code.push(`${language}.${language}Generator.forBlock['${block.type}'] = ` +
              'function(block, generator) {');

    // 为所有字段或输入生成 getter。
    for (var i = 0, input; input = block.inputList[i]; i++) {
      for (var j = 0, field; field = input.fieldRow[j]; j++) {
        var name = field.name;
        if (!name) {
          continue;
        }
        if (field instanceof Blockly.FieldVariable) {
          // FieldVariable 是 FieldDropdown 的子类，需优先判断。
          code.push(`${makeVar('variable', name)} = ` +
                    `generator.nameDB_.getName(block.getFieldValue('${name}'), ` +
                    `Blockly.Variables.NAME_TYPE);`);
        } else if (field instanceof Blockly.FieldCheckbox) {
          code.push(`${makeVar('checkbox', name)} = ` +
                    `block.getFieldValue('${name}') === 'TRUE';`);
        } else {
          let prefix =
              // Angle 是 FieldTextInput 的子类，需优先判断。
              field instanceof Blockly.FieldAngle ? 'angle' :
              field instanceof Blockly.FieldColour ? 'colour' :
              field instanceof Blockly.FieldDropdown ? 'dropdown' :
              field instanceof Blockly.FieldNumber ? 'number' :
              field instanceof Blockly.FieldTextInput ? 'text' :
              'field';  // 未找到子类时默认
          code.push(`${makeVar(prefix, name)} = block.getFieldValue('${name}');`);
        }
      }
      var name = input.name;
      if (name) {
        if (input.type === Blockly.INPUT_VALUE) {
          code.push(`${makeVar('value', name)} = ` +
                    `generator.valueToCode(block, '${name}', ` +
                    `${language}.Order.ATOMIC);`);
        } else if (input.type === Blockly.NEXT_STATEMENT) {
          code.push(`${makeVar('statements', name)} = ` +
                    `generator.statementToCode(block, '${name}');`);
        }
      }
    }
    // 大多数语言以分号结尾，Python 和 Lua 不需要。
    var lineEnd = {
      'JavaScript': ';',
      'Python': '',
      'PHP': ';',
      'Lua': '',
      'Dart': ';'
    };
    if (block.outputConnection) {
      code.push("  var code = '...';");
      code.push("  // TODO: 将 ORDER_NONE 改为正确的优先级。");
      code.push("  return [code, Blockly." + language + ".ORDER_NONE];");
    } else {
      code.push("  var code = '..." + (lineEnd[language] || '') + "\\n';");
      code.push("  return code;");
    }
    code.push("};");

    return code.join('\n');
  }
};

/**
 * 以 JSON 格式更新语言代码。
 * @param {string} blockType 代码块名称。
 * @param {!Blockly.Block} rootBlock factory_base 块。
 * @return {string} 生成的语言代码。
 * @private
 */
FactoryUtils.formatJson_ = function(blockType, rootBlock) {

  // 创建输出对象 JS，用于最终 JSON.stringify
  var JS = {};
  // type 字段在 Blockly 中可能不直接使用，但对外部加载器或仓库有用
  JS.type = blockType;

  // 用于构建 message0 字段（人可读的显示文本）和 args0（参数数组）
  var message = [];
  var args = [];

  // 获取工厂 UI 中代表输入链的块（INPUTS 的第一个连接块）
  var contentsBlock = rootBlock.getInputTargetBlock('INPUTS');
  var lastInput = null;

  // 遍历所有输入块，构建 message 与 args
  while (contentsBlock) {
    // 只处理启用且非继承性禁用的输入块
    if (contentsBlock.isEnabled() && !contentsBlock.getInheritedDisabled()) {
      // 获取该输入块下的字段定义（FIELDS 子块），返回 JSON 格式的字段数组
      var fields = FactoryUtils.getFieldsJson_(
          contentsBlock.getInputTargetBlock('FIELDS'));

      // 将字段添加到 message / args 中：纯文本直接加入 message，字段对象加入 args 并在 message 中用占位符表示
      for (var i = 0; i < fields.length; i++) {
        if (typeof fields[i] === 'string') {
          // 文本字段需要对 % 转义为 %%（JSON 表示时避免被视作占位符）
          message.push(fields[i].replace(/%/g, '%%'));
        } else {
          // 字段对象加入 args，并在 message 中加入对应占位符 %n
          args.push(fields[i]);
          message.push('%' + args.length);
        }
      }

      // 构建该输入项的描述对象（会成为 args 中的一个元素）
      var input = {type: contentsBlock.type};
      // Dummy 输入没有 name，其他输入有 name（从 UI 输入框 INPUTNAME 获取）
      if (contentsBlock.type !== 'input_dummy' &&
          contentsBlock.type !== 'input_end_row') {
        input.name = contentsBlock.getFieldValue('INPUTNAME');
      }

      // 获取可选的类型检查（TYPE 子块），如果存在则解析为 JSON 并赋给 check
      var check = JSON.parse(
          FactoryUtils.getOptTypesFrom(contentsBlock, 'TYPE') || 'null');
      if (check) {
        input.check = check;
      }

      // 对齐方式默认 LEFT，只有非 LEFT 时才写入 align 字段以减少冗余
      var align = contentsBlock.getFieldValue('ALIGN');
      if (align !== 'LEFT') {
        input.align = align;
      }

      // 将 input 对象加入 args，并在 message 中加入占位符
      args.push(input);
      message.push('%' + args.length);

      // 记录最后处理的输入块，用于后续特殊处理（如最后一项为 dummy 的情况）
      lastInput = contentsBlock;
    }

    // 移动到链上的下一个连接块
    contentsBlock = contentsBlock.nextConnection &&
        contentsBlock.nextConnection.targetBlock();
  }

  // 处理结尾：如果最后一个输入是 input_dummy 且其 fields 非空，则将其从 args/message 中移除并记录隐式对齐
  if (lastInput && lastInput.type === 'input_dummy') {
    var fields = lastInput.getInputTargetBlock('FIELDS');
    if (fields && FactoryUtils.getFieldsJson_(fields).join('').trim() !== '') {
      var align = lastInput.getFieldValue('ALIGN');
      if (align !== 'LEFT') {
        // 记录 implicitAlign0，保留对齐信息（用于恢复 UI 中的显示效果）
        JS.implicitAlign0 = align;
      }
      // 移除最后一个 args 与 message 对应项（dummy 不应作为独立输入）
      args.pop();
      message.pop();
    }
  }

  // 将构建好的 message 与 args 写入 JS 对象
  JS.message0 = message.join(' ');
  if (args.length) {
    JS.args0 = args;
  }

  // 处理 inputsInline（内联输入）设置：UI 中的选择值映射到 Boolean 或保留默认
  if (rootBlock.getFieldValue('INLINE') === 'EXT') {
    JS.inputsInline = false;
  } else if (rootBlock.getFieldValue('INLINE') === 'INT') {
    JS.inputsInline = true;
  }

  // 处理连接类型（输出 / 上下文连接），根据 UI 中 CONNECTIONS 字段决定输出 previous/next/ output
  switch (rootBlock.getFieldValue('CONNECTIONS')) {
    case 'LEFT':
      // 输出类型从 OUTPUTTYPE 子块读取，FactoryUtils.getOptTypesFrom 返回字符串或 undefined
      JS.output =
          JSON.parse(
              FactoryUtils.getOptTypesFrom(rootBlock, 'OUTPUTTYPE') || 'null');
      break;
    case 'BOTH':
      JS.previousStatement =
          JSON.parse(
              FactoryUtils.getOptTypesFrom(rootBlock, 'TOPTYPE') || 'null');
      JS.nextStatement =
          JSON.parse(
              FactoryUtils.getOptTypesFrom(rootBlock, 'BOTTOMTYPE') || 'null');
      break;
    case 'TOP':
      JS.previousStatement =
          JSON.parse(
              FactoryUtils.getOptTypesFrom(rootBlock, 'TOPTYPE') || 'null');
      break;
    case 'BOTTOM':
      JS.nextStatement =
          JSON.parse(
              FactoryUtils.getOptTypesFrom(rootBlock, 'BOTTOMTYPE') || 'null');
      break;
  }

  // 读取颜色块（COLOUR 子块），如果存在则将 hue 写入 colour 字段（数值）
  var colourBlock = rootBlock.getInputTargetBlock('COLOUR');
  if (colourBlock && colourBlock.isEnabled()) {
    var hue = parseInt(colourBlock.getFieldValue('HUE'), 10);
    JS.colour = hue;
  }

  // 提示和帮助链接从根块的对应子块获取，若不存在则返回空字符串
  JS.tooltip = FactoryUtils.getTooltipFromRootBlock_(rootBlock);
  JS.helpUrl = FactoryUtils.getHelpUrlFromRootBlock_(rootBlock);

  // 最终将 JS 对象格式化为带缩进的 JSON 字符串返回
  return JSON.stringify(JS, null, '  ');
};

/**
 * 以 JavaScript 格式更新语言代码。
 * @param {string} blockType 代码块名称。
 * @param {!Blockly.Block} rootBlock factory_base 块。
 * @param {!Blockly.Workspace} workspace 根块所在的工作区。
 * @return {string} 生成的语言代码。
 * @private
 */
FactoryUtils.formatJavaScript_ = function(blockType, rootBlock, workspace) {
  var code = [];
  code.push("Blockly.Blocks['" + blockType + "'] = {");
  code.push("  init: function() {");
  // 生成输入。
  var TYPES = {'input_value': 'appendValueInput',
               'input_statement': 'appendStatementInput',
               'input_dummy': 'appendDummyInput',
               'input_end_row': 'appendEndRowInput'};
  var contentsBlock = rootBlock.getInputTargetBlock('INPUTS');
  while (contentsBlock) {
    if (contentsBlock.isEnabled() && !contentsBlock.getInheritedDisabled()) {
      var name = '';
      // Dummy 输入没有名称，其他输入有。
      if (contentsBlock.type !== 'input_dummy' &&
          contentsBlock.type !== 'input_end_row') {
        name =
            JSON.stringify(contentsBlock.getFieldValue('INPUTNAME'));
      }
      code.push('    this.' + TYPES[contentsBlock.type] + '(' + name + ')');
      var check = FactoryUtils.getOptTypesFrom(contentsBlock, 'TYPE');
      if (check) {
        code.push('        .setCheck(' + check + ')');
      }
      var align = contentsBlock.getFieldValue('ALIGN');
      if (align !== 'LEFT') {
        code.push('        .setAlign(Blockly.ALIGN_' + align + ')');
      }
      var fields = FactoryUtils.getFieldsJs_(
          contentsBlock.getInputTargetBlock('FIELDS'));
      for (var i = 0; i < fields.length; i++) {
        code.push('        .appendField(' + fields[i] + ')');
      }
      // 最后一行加分号结束语句。
      code[code.length - 1] += ';';
    }
    contentsBlock = contentsBlock.nextConnection &&
        contentsBlock.nextConnection.targetBlock();
  }
  // 生成内联/外部切换。
  if (rootBlock.getFieldValue('INLINE') === 'EXT') {
    code.push('    this.setInputsInline(false);');
  } else if (rootBlock.getFieldValue('INLINE') === 'INT') {
    code.push('    this.setInputsInline(true);');
  }
  // 生成输出或上下连接。
  switch (rootBlock.getFieldValue('CONNECTIONS')) {
    case 'LEFT':
      code.push(FactoryUtils.connectionLineJs_('setOutput', 'OUTPUTTYPE', workspace));
      break;
    case 'BOTH':
      code.push(
          FactoryUtils.connectionLineJs_('setPreviousStatement', 'TOPTYPE', workspace));
      code.push(
          FactoryUtils.connectionLineJs_('setNextStatement', 'BOTTOMTYPE', workspace));
      break;
    case 'TOP':
      code.push(
          FactoryUtils.connectionLineJs_('setPreviousStatement', 'TOPTYPE', workspace));
      break;
    case 'BOTTOM':
      code.push(
          FactoryUtils.connectionLineJs_('setNextStatement', 'BOTTOMTYPE', workspace));
      break;
  }
  // 生成颜色。
  var colourBlock = rootBlock.getInputTargetBlock('COLOUR');
  if (colourBlock && colourBlock.isEnabled()) {
    var hue = parseInt(colourBlock.getFieldValue('HUE'), 10);
    if (!isNaN(hue)) {
      code.push('    this.setColour(' + hue + ');');
    }
  }

  var tooltip = FactoryUtils.getTooltipFromRootBlock_(rootBlock);
  var helpUrl = FactoryUtils.getHelpUrlFromRootBlock_(rootBlock);
  code.push(' this.setTooltip(' + JSON.stringify(tooltip) + ');');
  code.push(' this.setHelpUrl(' + JSON.stringify(helpUrl) + ');');
  code.push('  }');
  code.push('};');
  return code.join('\n');
};

/**
 * 创建用于创建顶部、底部或值连接的 JS 代码行。
 * @param {string} functionName JavaScript 函数名。
 * @param {string} typeName 类型输入名称。
 * @param {!Blockly.Workspace} workspace 根块所在的工作区。
 * @return {string} 创建连接的 JavaScript 代码行。
 * @private
 */
FactoryUtils.connectionLineJs_ = function(functionName, typeName, workspace) {
  var type = FactoryUtils.getOptTypesFrom(
      FactoryUtils.getRootBlock(workspace), typeName);
  if (type) {
    type = ', ' + type;
  } else {
    type = '';
  }
  return '    this.' + functionName + '(true' + type + ');';
};

/**
 * 返回字段字符串及其配置。
 * @param {!Blockly.Block} block 输入块。
 * @return {!Array<string>} 字段字符串数组。
 * @private
 */
FactoryUtils.getFieldsJs_ = function(block) {
  var fields = [];
  while (block) {
    if (block.isEnabled() && !block.getInheritedDisabled()) {
      switch (block.type) {
        case 'field_static':
          // 结果: 'hello'
          fields.push(JSON.stringify(block.getFieldValue('TEXT')));
          break;
        case 'field_label_serializable':
          // 结果: new Blockly.FieldLabelSerializable('Hello'), 'GREET'
          fields.push('new Blockly.FieldLabelSerializable(' +
              JSON.stringify(block.getFieldValue('TEXT')) + '), ' +
              JSON.stringify(block.getFieldValue('FIELDNAME')));
          break;
        case 'field_input':
          // 结果: new Blockly.FieldTextInput('Hello'), 'GREET'
          fields.push('new Blockly.FieldTextInput(' +
              JSON.stringify(block.getFieldValue('TEXT')) + '), ' +
              JSON.stringify(block.getFieldValue('FIELDNAME')));
          break;
        case 'field_number':
          // 结果: new Blockly.FieldNumber(10, 0, 100, 1), 'NUMBER'
          var args = [
            Number(block.getFieldValue('VALUE')),
            Number(block.getFieldValue('MIN')),
            Number(block.getFieldValue('MAX')),
            Number(block.getFieldValue('PRECISION'))
          ];
          // 移除不需要的尾部参数。
          if (args[3] === 0) {
            args.pop();
            if (args[2] === Infinity) {
              args.pop();
              if (args[1] === -Infinity) {
                args.pop();
              }
            }
          }
          fields.push('new Blockly.FieldNumber(' + args.join(', ') + '), ' +
              JSON.stringify(block.getFieldValue('FIELDNAME')));
          break;
        case 'field_angle':
          // 结果: new Blockly.FieldAngle(90), 'ANGLE'
          fields.push('new Blockly.FieldAngle(' +
              Number(block.getFieldValue('ANGLE')) + '), ' +
              JSON.stringify(block.getFieldValue('FIELDNAME')));
          break;
        case 'field_checkbox':
          // 结果: new Blockly.FieldCheckbox('TRUE'), 'CHECK'
          fields.push('new Blockly.FieldCheckbox(' +
              JSON.stringify(block.getFieldValue('CHECKED')) +
               '), ' +
              JSON.stringify(block.getFieldValue('FIELDNAME')));
          break;
        case 'field_colour':
          // 结果: new Blockly.FieldColour('#ff0000'), 'COLOUR'
          fields.push('new Blockly.FieldColour(' +
              JSON.stringify(block.getFieldValue('COLOUR')) +
              '), ' +
              JSON.stringify(block.getFieldValue('FIELDNAME')));
          break;
        case 'field_variable':
          // 结果: new Blockly.FieldVariable('item'), 'VAR'
          var varname
              = JSON.stringify(block.getFieldValue('TEXT') || null);
          fields.push('new Blockly.FieldVariable(' + varname + '), ' +
              JSON.stringify(block.getFieldValue('FIELDNAME')));
          break;
        case 'field_dropdown':
          // 结果:
          // new Blockly.FieldDropdown([['yes', '1'], ['no', '0']]), 'TOGGLE'
          var options = [];
          for (var i = 0; i < block.optionList_.length; i++) {
            options[i] = JSON.stringify([block.getUserData(i),
                                         block.getFieldValue('CPU' + i)]);
          }
          if (options.length) {
            fields.push('new Blockly.FieldDropdown([' +
                options.join(', ') + ']), ' +
                JSON.stringify(block.getFieldValue('FIELDNAME')));
          }
          break;
        case 'field_image':
          // 结果: new Blockly.FieldImage('http://...', 80, 60, '*')
          var src = JSON.stringify(block.getFieldValue('SRC'));
          var width = Number(block.getFieldValue('WIDTH'));
          var height = Number(block.getFieldValue('HEIGHT'));
          var alt = JSON.stringify(block.getFieldValue('ALT'));
          var flipRtl = JSON.stringify(block.getFieldValue('FLIP_RTL'));
          fields.push('new Blockly.FieldImage(' +
              src + ', ' + width + ', ' + height +
              ', { alt: ' + alt + ', flipRtl: ' + flipRtl + ' })');
          break;
      }
    }
    block = block.nextConnection && block.nextConnection.targetBlock();
  }
  return fields;
};

/**
 * 返回字段字符串及其配置。
 * @param {!Blockly.Block} block 输入块。
 * @return {!Array<string|!Object>} 静态文本和字段配置数组。
 * @private
 */
FactoryUtils.getFieldsJson_ = function(block) {
  var fields = [];
  while (block) {
    if (block.isEnabled() && !block.getInheritedDisabled()) {
      switch (block.type) {
        case 'field_static':
          // 结果: 'hello'
          fields.push(block.getFieldValue('TEXT'));
          break;
        case 'field_label_serializable':
          fields.push({
            type: block.type,
            name: block.getFieldValue('FIELDNAME'),
            text: block.getFieldValue('TEXT')
          });
          break;
        case 'field_input':
          fields.push({
            type: block.type,
            name: block.getFieldValue('FIELDNAME'),
            text: block.getFieldValue('TEXT')
          });
          break;
        case 'field_number':
          var obj = {
            type: block.type,
            name: block.getFieldValue('FIELDNAME'),
            value: Number(block.getFieldValue('VALUE'))
          };
          var min = Number(block.getFieldValue('MIN'));
          if (min > -Infinity) {
            obj.min = min;
          }
          var max = Number(block.getFieldValue('MAX'));
          if (max < Infinity) {
            obj.max = max;
          }
          var precision = Number(block.getFieldValue('PRECISION'));
          if (precision) {
            obj.precision = precision;
          }
          fields.push(obj);
          break;
        case 'field_angle':
          fields.push({
            type: block.type,
            name: block.getFieldValue('FIELDNAME'),
            angle: Number(block.getFieldValue('ANGLE'))
          });
          break;
        case 'field_checkbox':
          fields.push({
            type: block.type,
            name: block.getFieldValue('FIELDNAME'),
            checked: block.getFieldValue('CHECKED') === 'TRUE'
          });
          break;
        case 'field_colour':
          fields.push({
            type: block.type,
            name: block.getFieldValue('FIELDNAME'),
            colour: block.getFieldValue('COLOUR')
          });
          break;
        case 'field_variable':
          fields.push({
            type: block.type,
            name: block.getFieldValue('FIELDNAME'),
            variable: block.getFieldValue('TEXT') || null
          });
          break;
        case 'field_dropdown':
          var options = [];
          for (var i = 0; i < block.optionList_.length; i++) {
            options[i] = [block.getUserData(i),
                block.getFieldValue('CPU' + i)];
          }
          if (options.length) {
            fields.push({
              type: block.type,
              name: block.getFieldValue('FIELDNAME'),
              options: options
            });
          }
          break;
        case 'field_image':
          fields.push({
            type: block.type,
            src: block.getFieldValue('SRC'),
            width: Number(block.getFieldValue('WIDTH')),
            height: Number(block.getFieldValue('HEIGHT')),
            alt: block.getFieldValue('ALT'),
            flipRtl: block.getFieldValue('FLIP_RTL') === 'TRUE'
          });
          break;
      }
    }
    block = block.nextConnection && block.nextConnection.targetBlock();
  }
  return fields;
};

/**
 * 获取给定输入定义的类型。
 * 格式化为字符串以便追加到生成代码中。
 * @param {!Blockly.Block} block 有输入的块。
 * @param {string} name 输入名称。
 * @return {?string} 定义类型的字符串。
 */
FactoryUtils.getOptTypesFrom = function(block, name) {
  var types = FactoryUtils.getTypesFrom_(block, name);
  if (types.length === 0) {
    return undefined;
  } else if (types.includes('null')) {
    return 'null';
  } else if (types.length === 1) {
    return types[0];
  } else {
    return '[' + types.join(', ') + ']';
  }
};


/**
 * 获取给定输入定义的类型。
 * @param {!Blockly.Block} block 有输入的块。
 * @param {string} name 输入名称。
 * @return {!Array<string>} 类型列表。
 * @private
 */
FactoryUtils.getTypesFrom_ = function(block, name) {
  var typeBlock = block.getInputTargetBlock(name);
  var types;
  if (!typeBlock || !typeBlock.isEnabled()) {
    types = [];
  } else if (typeBlock.type === 'type_other') {
    types = [JSON.stringify(typeBlock.getFieldValue('TYPE'))];
  } else if (typeBlock.type === 'type_group') {
    types = [];
    for (var n = 0; n < typeBlock.typeCount_; n++) {
      types = types.concat(FactoryUtils.getTypesFrom_(typeBlock, 'TYPE' + n));
    }
    // 移除重复项。
    var hash = Object.create(null);
    for (var n = types.length - 1; n >= 0; n--) {
      if (hash[types[n]]) {
        types.splice(n, 1);
      }
      hash[types[n]] = true;
    }
  } else {
    types = [JSON.stringify(typeBlock.valueType)];
  }
  return types;
};

/**
 * 返回指定工作区中所有内容连接的不可编辑容器块。
 * @param {!Blockly.Workspace} workspace 根块所在的工作区。
 * @return {Blockly.Block} 根块。
 */
FactoryUtils.getRootBlock = function(workspace) {
  var blocks = workspace.getTopBlocks(false);
  for (var i = 0, block; block = blocks[i]; i++) {
    if (block.type === 'factory_base') {
      return block;
    }
  }
  return null;
};

// TODO(quachtina96): 将 hide、show、makeInvisible 和 makeVisible 移到新的 AppView 命名空间。

/**
 * 隐藏元素，使其不可见且不占空间。
 * @param {string} elementID 要隐藏的元素 ID。
 */
FactoryUtils.hide = function(elementID) {
  document.getElementById(elementID).style.display = 'none';
};

/**
 * 显示元素。
 * @param {string} elementID 要显示的元素 ID。
 */
FactoryUtils.show = function(elementID) {
  document.getElementById(elementID).style.display = 'block';
};

/**
 * 隐藏元素，使其不可见但仍占空间。
 * @param {string} elementID 要隐藏的元素 ID。
 */
FactoryUtils.makeInvisible = function(elementID) {
  document.getElementById(elementID).visibility = 'hidden';
};

/**
 * 使元素可见。
 * @param {string} elementID 要显示的元素 ID。
 */
FactoryUtils.makeVisible = function(elementID) {
  document.getElementById(elementID).visibility = 'visible';
};

/**
 * 创建具有指定属性的文件并下载。
 * @param {string} contents 文件内容。
 * @param {string} filename 要保存的文件名。
 * @param {string} fileType 要保存的文件类型。
 */
FactoryUtils.createAndDownloadFile = function(contents, filename, fileType) {
  console.log(contents, '\n', filename, '\n', fileType,'------');
  var data = new Blob([contents], {type: 'text/' + fileType});
  var clickEvent = new MouseEvent("click", {
    "view": window,
    "bubbles": true,
    "cancelable": false
  });

  var a = document.createElement('a');
  a.href = window.URL.createObjectURL(data);
  a.download = filename;
  a.textContent = 'Download file!';
  a.dispatchEvent(clickEvent);
};

/**
 * 在工作区渲染预定义块并获取 Blockly Block。
 * @param {!Element} blockType 已定义的块类型。
 * @param {!Blockly.Workspace} workspace 渲染块的工作区。
 * @return {!Blockly.Block} 所需类型的 Blockly.Block。
 */
FactoryUtils.getDefinedBlock = function(blockType, workspace) {
  workspace.clear();
  return workspace.newBlock(blockType);
};

/**
 * 解析块定义，获取其定义的块类型。
 * @param {string} blockDef 单个块定义。
 * @return {string} 该定义所定义的块类型。
 */
FactoryUtils.getBlockTypeFromJsDefinition = function(blockDef) {
  var indexOfStartBracket = blockDef.indexOf('[\'');
  var indexOfEndBracket = blockDef.indexOf('\']');
  if (indexOfStartBracket !== -1 && indexOfEndBracket !== -1) {
    return blockDef.substring(indexOfStartBracket + 2, indexOfEndBracket);
  } else {
    throw Error('无法从 JavaScript 块定义中解析块类型。未找到用于包裹块类型的括号。');
  }
};

/**
 * 生成包含指定块类型的块的类别。
 * @param {!Array<!Blockly.Block>} blocks 要包含在类别中的块。
 * @param {string} categoryName 生成类别的名称。
 * @return {!Element} 包含给定块类型的类别 XML。
 */
FactoryUtils.generateCategoryXml = function(blocks, categoryName) {
  // 创建类别 DOM 元素。
  var categoryElement = Blockly.utils.xml.createElement('category');
  categoryElement.setAttribute('name', categoryName);

  // 为每个块添加块元素到类别中。
  for (var i = 0, block; block = blocks[i]; i++) {

    // 获取预览块 XML。
    var blockXml = Blockly.Xml.blockToDom(block);
    blockXml.removeAttribute('id');

    // 将块添加到类别并添加到 XML。
    categoryElement.appendChild(blockXml);
  }
  return categoryElement;
};

/**
 * 解析包含 JavaScript 块定义的字符串，创建每个元素为单个块定义的数组。
 * @param {string} blockDefsString JavaScript 块定义字符串。
 * @return {!Array<string>} 块定义数组。
 */
FactoryUtils.parseJsBlockDefinitions = function(blockDefsString) {
  var blockDefArray = [];
  var defStart = blockDefsString.indexOf('Blockly.Blocks');

  while (blockDefsString.includes('Blockly.Blocks', defStart)) {
    var nextStart = blockDefsString.indexOf('Blockly.Blocks', defStart + 1);
    if (nextStart === -1) {
      // 最后一个块定义。
      nextStart = blockDefsString.length;
    }
    var blockDef = blockDefsString.substring(defStart, nextStart);
    blockDefArray.push(blockDef);
    defStart = nextStart;
  }
  return blockDefArray;
};

/**
 * 解析包含 JSON 块定义的字符串，创建每个元素为单个块定义的数组。期望输入为一个或多个串联的 JSON 对象块定义。
 * @param {string} blockDefsString 包含 JSON 块定义的字符串。
 * @return {!Array<string>} 块定义数组。
 */
FactoryUtils.parseJsonBlockDefinitions = function(blockDefsString) {
  var blockDefArray = [];
  var unbalancedBracketCount = 0;
  var defStart = 0;
  // 遍历 blockDefs 字符串，跟踪括号是否平衡。
  for (var i = 0; i < blockDefsString.length; i++) {
    var currentChar = blockDefsString[i];
    if (currentChar === '{') {
      unbalancedBracketCount++;
    }
    else if (currentChar === '}') {
      unbalancedBracketCount--;
      if (unbalancedBracketCount === 0 && i > 0) {
        // 括号平衡，获得完整块定义。
        var blockDef = blockDefsString.substring(defStart, i + 1);
        blockDefArray.push(blockDef);
        defStart = i + 1;
      }
    }
  }
  return blockDefArray;
};

/**
 * 从导入的块定义中定义块。
 * @param {string} blockDefsString 块定义字符串。
 * @param {string} format 块定义格式（'JSON' 或 'JavaScript'）。
 * @return {!Array<!Element>} 已定义的块类型数组。
 */
FactoryUtils.defineAndGetBlockTypes = function(blockDefsString, format) {
  var blockTypes = [];

  // 定义块并获取块类型。
  if (format === 'JSON') {
    var blockDefArray = FactoryUtils.parseJsonBlockDefinitions(blockDefsString);

    // 填充块类型数组并定义每个块。
    for (var i = 0, blockDef; blockDef = blockDefArray[i]; i++) {
      var json = JSON.parse(blockDef);
      blockTypes.push(json.type);

      // 定义块。
      Blockly.Blocks[json.type] = {
        init: function() {
          this.jsonInit(json);
        }
      };
    }
  } else if (format === 'JavaScript') {
    var blockDefArray = FactoryUtils.parseJsBlockDefinitions(blockDefsString);

    // 填充块类型数组。
    for (var i = 0, blockDef; blockDef = blockDefArray[i]; i++) {
      var blockType = FactoryUtils.getBlockTypeFromJsDefinition(blockDef);
      blockTypes.push(blockType);
    }

    // 定义所有块。
    eval(blockDefsString);
  }

  return blockTypes;
};

/**
 * 将代码注入 pre 标签，并进行语法高亮。防止 HTML/script 注入。
 * @param {string} code 代码行。
 * @param {string} id 要注入的 <pre> 元素 ID。
 */
FactoryUtils.injectCode = function(code, id) {
  var pre = document.getElementById(id);
  pre.textContent = code;
  // 移除 'prettyprinted' 类，以便 Prettify 重新计算。
  pre.className = pre.className.replace('prettyprinted', '');
  PR.prettyPrint();
};

/**
 * 根据 XML 判断两个块是否相同。期望 XML 仅有一个子节点且为 factory_base 块，即 Block Factory 主工作区的 XML。
 * @param {!Element} blockXml1 包含单个 factory_base 块的 XML 元素。
 * @param {!Element} blockXml2 包含单个 factory_base 块的 XML 元素。
 * @return {boolean} 两个块是否相同。
 */
FactoryUtils.sameBlockXml = function(blockXml1, blockXml2) {
  // 每个 XML 元素应包含一个 'block' 标签的子元素
  if (blockXml1.tagName.toLowerCase() !== 'xml' ||
      blockXml2.tagName.toLowerCase() !== 'xml') {
    throw Error('期望两个 XML 元素，实际收到标签名为: ' + blockXml1.tagName + ' 和 ' + blockXml2.tagName + '。');
  }

  // 直接比较块元素。XML 标签可能包含其他元信息，需忽略。
  var blockElement1 = blockXml1.getElementsByTagName('block')[0];
  var blockElement2 = blockXml2.getElementsByTagName('block')[0];

  if (!(blockElement1 && blockElement2)) {
    throw Error('无法在 XML 中找到块元素。');
  }

  var cleanBlockXml1 = FactoryUtils.cleanXml(blockElement1);
  var cleanBlockXml2 = FactoryUtils.cleanXml(blockElement2);

  var blockXmlText1 = Blockly.Xml.domToText(cleanBlockXml1);
  var blockXmlText2 = Blockly.Xml.domToText(cleanBlockXml2);

  // 去除空白字符。
  blockXmlText1 = blockXmlText1.replace(/\s+/g, '');
  blockXmlText2 = blockXmlText2.replace(/\s+/g, '');

  // 返回更改是否已保存。
  return blockXmlText1 === blockXmlText2;
};

/**
 * 移除给定 xml 中所有非结构性属性（如块顺序、字段值等）。
 * @param {Node} xml 要清理的 xml。
 * @return {Node}
 */
FactoryUtils.cleanXml = function(xml) {
  var newXml = xml.cloneNode(true);
  var node = newXml;
  while (node) {
    // 标签内的文本也被视为节点，但没有属性（或 removeAttribute），可跳过。
    if (node.removeAttribute) {
      node.removeAttribute('xmlns');
      node.removeAttribute('x');
      node.removeAttribute('y');
      node.removeAttribute('id');
    }

    // 尝试向下遍历树
    var nextNode = node.firstChild || node.nextSibling;
    // 如果不能向下，则尝试向上遍历树。
    if (!nextNode) {
      nextNode = node.parentNode;
      while (nextNode) {
        // 有效，继续！
        if (nextNode.nextSibling) {
          nextNode = nextNode.nextSibling;
          break;
        }
        // 再次向上，如果 parentNode 为 null，说明到顶了，会跳出循环。
        nextNode = nextNode.parentNode;
      }
    }
    node = nextNode;
  }
  return newXml;
};

/**
 * 检查块是否有变量字段。有变量字段的块不能作为阴影块。
 * @param {Blockly.Block} block 要检查变量字段的块。
 * @return {boolean} 如果块有变量字段则返回 true，否则返回 false。
 */
FactoryUtils.hasVariableField = function(block) {
  if (!block) {
    return false;
  }
  return block.getVars().length > 0;
};

/**
 * 检查块是否为过程块。如果过程块名称有更新或扩展，此函数也需更新（目前仅通过名称判断）。
 * @param {Blockly.Block} block 要检查的块。
 * @return {boolean} 如果是过程块则返回 true，否则返回 false。
 */
FactoryUtils.isProcedureBlock = function(block) {
  return block &&
      (block.type === 'procedures_defnoreturn' ||
      block.type === 'procedures_defreturn' ||
      block.type === 'procedures_callnoreturn' ||
      block.type === 'procedures_callreturn' ||
      block.type === 'procedures_ifreturn');
};

/**
 * 返回修改后的块是否已保存到代码块库。
 * TODO(quachtina96): 移到 Block Factory Controller。
 * @param {!BlockLibraryController} blockLibraryController 存储自定义块的 Block Library Controller。
 * @return {boolean} 如果所有更改已保存到代码块库则返回 true，否则返回 false。
 */
FactoryUtils.savedBlockChanges = function(blockLibraryController) {
  if (BlockFactory.isStarterBlock()) {
    return true;
  }
  var blockType = blockLibraryController.getCurrentBlockType();
  var currentXml = Blockly.Xml.workspaceToDom(BlockFactory.mainWorkspace);

  if (blockLibraryController.has(blockType)) {
    // 块已保存到代码块库。
    var savedXml = blockLibraryController.getBlockXml(blockType);
    return FactoryUtils.sameBlockXml(savedXml, currentXml);
  }
  return false;
};

/**
 * 给定工厂的根块，返回用户指定的提示信息，如果没有则返回空字符串。
 * @param {!Blockly.Block} rootBlock factory_base 块。
 * @return {string} 生成块的提示信息或空字符串。
 */
FactoryUtils.getTooltipFromRootBlock_ = function(rootBlock) {
  var tooltipBlock = rootBlock.getInputTargetBlock('TOOLTIP');
  if (tooltipBlock && tooltipBlock.isEnabled()) {
    return tooltipBlock.getFieldValue('TEXT');
  }
  return '';
};

/**
 * 给定工厂的根块，返回用户指定的帮助链接，如果没有则返回空字符串。
 * @param {!Blockly.Block} rootBlock factory_base 块。
 * @return {string} 生成块的帮助链接或空字符串。
 */
FactoryUtils.getHelpUrlFromRootBlock_ = function(rootBlock) {
  var helpUrlBlock = rootBlock.getInputTargetBlock('HELPURL');
  if (helpUrlBlock && helpUrlBlock.isEnabled()) {
    return helpUrlBlock.getFieldValue('TEXT');
  }
  return '';
};
