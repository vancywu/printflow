/**
 * 日志模块的Blockly块定义
 * 包含创建Log对象和各级别日志输出方法
 */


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
// 格式化参数块
Blockly.Blocks['log_info_format'] = {
  init: function () {
    // 核心输入：日志实例 + 格式化信息（保留原有功能）
    this.appendValueInput("LOG_INSTANCE")
      .setCheck(null)
      .appendField("日志");
    this.appendValueInput("FORMAT")
      .setCheck("String")
      .appendField("格式化信息");

    // 记录参数数量（与项目示例命名一致：paramCount_）
    this.paramCount_ = 1;

    // 沿用项目兼容的 MutatorIcon
    this.setMutator(new Blockly.icons.MutatorIcon(['log_info_format_arg'], this));

    // 保持原有布局和连接配置
    this.setInputsInline(false);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(160);
    this.setTooltip("使用格式化参数输出信息级别的日志。支持 %s, %d, %f 等格式说明符\n可通过右侧齿轮添加/删除参数");
    this.setHelpUrl("");

    // 初始化参数输入
    this.updateParams_();
  },

  /**
   * 统一更新参数输入
   */
  updateParams_: function () {
    // 移除所有旧参数输入（只保留前2个核心输入：LOG_INSTANCE、FORMAT）
    for (let i = 0; i < this.inputList.length; i++) {
      const input = this.inputList[i];
      if (input.name && input.name.startsWith('ARG')) {
        this.removeInput(input.name);
        i--;
      }
    }

    // 添加新参数输入
    for (let i = 0; i < this.paramCount_; i++) {
      const input = this.appendValueInput(`ARG${i}`)
        .setCheck(null)
        .setAlign(Blockly.ALIGN_RIGHT);

      if (i === 0) {
        input.appendField("参数：");
      } else {
        input.appendField(",");
      }
    }
  },

  /**
   * 分解块
   */
  decompose: function (workspace) {
    const containerBlock = workspace.newBlock('log_info_format_arg_container');
    containerBlock.initSvg();

    // 连接参数子块到容器块的 StatementInput（替代 RepeaterInput）
    let conn = containerBlock.getInput('ARGS').connection;
    for (let i = 0; i < this.paramCount_; i++) {
      const argBlock = workspace.newBlock('log_info_format_arg');
      argBlock.initSvg();
      conn.connect(argBlock.previousConnection);
      conn = argBlock.nextConnection;
    }

    return containerBlock;
  },

  /**
   * 组合块
   */
  compose: function (containerBlock) {
    let paramCount = 0;
    // 遍历 StatementInput 中的参数子块（与项目示例逻辑一致）
    let currentBlock = containerBlock.getInputTargetBlock('ARGS');
    while (currentBlock) {
      paramCount++;
      currentBlock = currentBlock.nextConnection?.targetBlock();
    }

    // 限制参数数量：1-10个
    this.paramCount_ = Math.max(1, Math.min(10, paramCount));
    this.updateParams_();
  },

  // 保存/加载状态（完全参考项目示例）
  saveExtraState: function () {
    return { paramCount: this.paramCount_ };
  },
  loadExtraState: function (state) {
    this.paramCount_ = state.paramCount ? Math.max(1, Math.min(10, state.paramCount)) : 1;
    this.updateParams_();
  }
};

// Mutator 容器块
Blockly.Blocks['log_info_format_arg_container'] = {
  init: function () {
    this.setColour(160);
    this.appendDummyInput()
      .appendField("日志格式化参数列表");

    this.appendStatementInput("ARGS")
      .setCheck("log_info_format_arg")
      .appendField("参数项"); // 与项目示例容器块结构一致

    this.setTooltip("添加/删除日志格式化参数");
    this.contextMenu = false;
  }
};

// Mutator 参数子块
Blockly.Blocks['log_info_format_arg'] = {
  init: function () {
    this.setColour(160);
    this.appendDummyInput()
      .appendField("参数项");
    // 支持前后连接（用于 StatementInput 中的重复排列）
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("日志格式化参数项");
    this.contextMenu = false;
  }
};

// Python 代码生成器
Blockly.Python.forBlock['log_info_format'] = function (block) {
  const logInstance = Blockly.Python.valueToCode(block, 'LOG_INSTANCE', Blockly.Python.ORDER_MEMBER) || 'log';
  const format = Blockly.Python.valueToCode(block, 'FORMAT', Blockly.Python.ORDER_ATOMIC) || '""';

  // 动态收集参数（与 paramCount_ 同步）
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) {
    const argCode = Blockly.Python.valueToCode(block, `ARG${i}`, Blockly.Python.ORDER_ATOMIC) || 'None';
    args.push(argCode);
  }

  // 生成兼容的格式化代码
  let code = '';
  if (args.length === 1) {
    code = `${logInstance}.info(${format} % ${args[0]})\n`;
  } else {
    code = `${logInstance}.info(${format} % (${args.join(', ')}))\n`;
  }

  return wrapWithComments(code, 'log_info_format');
};

