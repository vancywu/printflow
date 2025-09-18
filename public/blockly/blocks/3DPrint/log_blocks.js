/**
 * 日志模块的Blockly块定义
 * 包含创建Log对象和各级别日志输出方法
 */
function wrapWithComments(code, blockType) {
  return `#BLOCKLY START:${blockType}#${code}#BLOCKLY END:${blockType}#`;
}

// 定义创建日志对象块
Blockly.Blocks['log_create'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("创建日志对象")
      .appendField(new Blockly.FieldVariable("log"), "VAR_NAME");
    this.appendValueInput("MODULE")
      .setCheck("String")
      .appendField("模块名");
    this.appendValueInput("TITLE")
      .setCheck("String")
      .appendField("标题");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("创建一个日志对象，用于记录不同级别的日志信息");
    this.setHelpUrl("");
  }
};

// 定义输出信息日志块
Blockly.Blocks['log_info'] = {
  init: function () {
    this.appendValueInput("LOG_INSTANCE")
      .setCheck(null)
      .appendField("日志");
    this.appendValueInput("MESSAGE")
      .setCheck("String")
      .appendField("输出信息");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("输出信息级别的日志");
    this.setHelpUrl("");
  }
};

// 定义输出调试日志块
Blockly.Blocks['log_debug'] = {
  init: function () {
    this.appendValueInput("LOG_INSTANCE")
      .setCheck(null)
      .appendField("日志");
    this.appendValueInput("MESSAGE")
      .setCheck("String")
      .appendField("输出调试");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("输出调试级别的日志");
    this.setHelpUrl("");
  }
};

// 定义输出警告日志块
Blockly.Blocks['log_warning'] = {
  init: function () {
    this.appendValueInput("LOG_INSTANCE")
      .setCheck(null)
      .appendField("日志");
    this.appendValueInput("MESSAGE")
      .setCheck("String")
      .appendField("输出警告");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("输出警告级别的日志");
    this.setHelpUrl("");
  }
};

// 定义输出错误日志块
Blockly.Blocks['log_error'] = {
  init: function () {
    this.appendValueInput("LOG_INSTANCE")
      .setCheck(null)
      .appendField("日志");
    this.appendValueInput("MESSAGE")
      .setCheck("String")
      .appendField("输出错误");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("输出错误级别的日志");
    this.setHelpUrl("");
  }
};

// 定义日志变量获取块
Blockly.Blocks['log_get_variable'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("日志对象")
      .appendField(new Blockly.FieldVariable("log"), "VAR_NAME");
    this.setOutput(true, 'log_get_variable');  // 确保设置匹配的输出类型
    this.setColour(160);
    this.setTooltip("获取已创建的日志对象");
    this.setHelpUrl("");
  }
};

// Python代码生成逻辑
Blockly.Python.forBlock['log_create'] = function (block) {
  var varName = Blockly.Python.nameDB_.getName(
    block.getFieldValue('VAR_NAME'),
    Blockly.VARIABLE_CATEGORY_NAME);
  var module = Blockly.Python.valueToCode(block, 'MODULE', Blockly.Python.ORDER_ATOMIC) || '"python"';
  var title = Blockly.Python.valueToCode(block, 'TITLE', Blockly.Python.ORDER_ATOMIC) || '"default"';

  // 使用P3dDevRTDS模块创建Log实例
  var code = varName + ' = P3dDevRTDS.Log(' + module + ', ' + title + ')\n';
  return wrapWithComments(code, 'log_create');
};

// Python代码生成器
Blockly.Python.forBlock['log_info'] = function (block) {
  var logInstance = Blockly.Python.valueToCode(block, 'LOG_INSTANCE', Blockly.Python.ORDER_MEMBER) || 'log';
  var message = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_ATOMIC) || '""';
  var useFormat = block.getFieldValue('USE_FORMAT');
  let code;
  if (useFormat === 'YES') {
    var args = Blockly.Python.valueToCode(block, 'ARGS', Blockly.Python.ORDER_ATOMIC) || '()';
    code = logInstance + '.info(' + message + ' % ' + args + ')\n';
  } else {
    code = logInstance + '.info(' + message + ')\n';
  }
  return wrapWithComments(code, 'log_info');
};

Blockly.Python.forBlock['log_debug'] = function (block) {
  var logInstance = Blockly.Python.valueToCode(block, 'LOG_INSTANCE', Blockly.Python.ORDER_MEMBER) || 'log';
  var message = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_ATOMIC) || '""';

  var code = logInstance + '.debug(' + message + ')\n';
  return wrapWithComments(code, 'log_debug');
};

Blockly.Python.forBlock['log_warning'] = function (block) {
  var logInstance = Blockly.Python.valueToCode(block, 'LOG_INSTANCE', Blockly.Python.ORDER_MEMBER) || 'log';
  var message = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_ATOMIC) || '""';

  var code = logInstance + '.warning(' + message + ')\n';
  return wrapWithComments(code, 'log_warning');
};

Blockly.Python.forBlock['log_error'] = function (block) {
  var logInstance = Blockly.Python.valueToCode(block, 'LOG_INSTANCE', Blockly.Python.ORDER_MEMBER) || 'log';
  var message = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_ATOMIC) || '""';

  var code = logInstance + '.error(' + message + ')\n';
  return wrapWithComments(code, 'log_error');
};

Blockly.Python.forBlock['log_get_variable'] = function (block) {
  // 使用Blockly内置的变量名处理系统
  var varName = Blockly.Python.nameDB_.getName(
    block.getFieldValue('VAR_NAME'),
    Blockly.VARIABLE_CATEGORY_NAME);
  return [varName, Blockly.Python.ORDER_ATOMIC];
};

// 定义格式化输出日志块
Blockly.Blocks['log_info_format'] = {
  init: function () {
    this.appendValueInput("LOG_INSTANCE")
      .setCheck(null)
      .appendField("日志");
    this.appendValueInput("FORMAT")
      .setCheck("String")
      .appendField("格式化信息");
    this.appendValueInput("ARG0")
      .setCheck(null)
      .appendField("参数1");
    this.appendValueInput("ARG1")
      .setCheck(null)
      .appendField("参数2");
    this.appendValueInput("ARG2")
      .setCheck(null)
      .appendField("参数3");
    this.appendValueInput("ARG3")
      .setCheck(null)
      .appendField("参数4");
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("使用格式化参数输出信息级别的日志。支持 %s, %d, %f 等格式说明符");
    this.setHelpUrl("");
  }
};

// Python代码生成器 - 格式化日志输出
Blockly.Python.forBlock['log_info_format'] = function (block) {
  var logInstance = Blockly.Python.valueToCode(block, 'LOG_INSTANCE', Blockly.Python.ORDER_MEMBER) || 'log';
  var format = Blockly.Python.valueToCode(block, 'FORMAT', Blockly.Python.ORDER_ATOMIC) || '""';
  var arg0 = Blockly.Python.valueToCode(block, 'ARG0', Blockly.Python.ORDER_ATOMIC) || 'None';
  var arg1 = Blockly.Python.valueToCode(block, 'ARG1', Blockly.Python.ORDER_ATOMIC) || 'None';
  var arg2 = Blockly.Python.valueToCode(block, 'ARG2', Blockly.Python.ORDER_ATOMIC) || 'None';
  var arg3 = Blockly.Python.valueToCode(block, 'ARG3', Blockly.Python.ORDER_ATOMIC) || 'None';
  let code = logInstance + '.info(' + format + ' % (' + [arg0, arg1, arg2, arg3].join(', ') + '))\n';
  return wrapWithComments(code, 'log_info_format');
};
