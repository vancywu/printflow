/**
 * try_except_blocks.js
 * 实现Python的Try...Except语句的积木块
 */

// 常见的Python异常类型列表
const EXCEPTION_TYPES = [
  ['异常', 'Exception'],
  ['值错误', 'ValueError'],
  ['类型错误', 'TypeError'],
  ['索引错误', 'IndexError'],
  ['键错误', 'KeyError'],
  ['名称错误', 'NameError'],
  ['除零错误', 'ZeroDivisionError'],
  ['文件未找到', 'FileNotFoundError'],
  ['输入输出错误', 'IOError'],
  ['导入错误', 'ImportError'],
  ['自定义...', 'CUSTOM']
];

// 定义主要的try-except块
Blockly.Blocks['try_except_block'] = {
  init: function () {
    this.setColour(210);
    this.appendDummyInput()
      .appendField("尝试");
    this.appendStatementInput("TRY_STATEMENT")
      .setCheck(null);

    // 初始化记录异常处理器和finally块的计数器
    this.exceptCount_ = 0;
    this.finallyCount_ = 0;

    // 添加变形器
    this.setMutator(new Blockly.icons.MutatorIcon(
      ['try_except_item', 'try_finally_item'], this));

    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip("捕获并处理可能发生的异常。");
    this.setHelpUrl("https://docs.python.org/zh-cn/3/tutorial/errors.html");

    // 保存自定义异常类型的值
    this.customExceptions_ = {};
  },

  /**
   * 创建变形器对话框中的块
   */
  decompose: function (workspace) {
    // 创建容器块
    var containerBlock = workspace.newBlock('try_except_container');
    containerBlock.initSvg();

    // 连接点，用于连接异常项和finally项
    var connection = containerBlock.getInput('STACK').connection;

    // 添加现有的except块
    for (var i = 0; i < this.exceptCount_; i++) {
      var exceptBlock = workspace.newBlock('try_except_item');
      exceptBlock.initSvg();
      connection.connect(exceptBlock.previousConnection);
      connection = exceptBlock.nextConnection;
    }

    // 添加finally块（如果存在）
    if (this.finallyCount_ > 0) {
      var finallyBlock = workspace.newBlock('try_finally_item');
      finallyBlock.initSvg();
      connection.connect(finallyBlock.previousConnection);
    }

    return containerBlock;
  },

  /**
   * 根据变形器对话框中的块重建try-except块
   */
  compose: function (containerBlock) {
    // 移除所有现有的except块和finally块
    for (var i = 0; this.getInput('EXCEPT' + i); i++) {
      this.removeInput('EXCEPT_TYPE' + i);
      this.removeInput('EXCEPT' + i);
    }

    if (this.getInput('FINALLY')) {
      this.removeInput('FINALLY_LABEL');
      this.removeInput('FINALLY');
    }

    // 重置计数器
    this.exceptCount_ = 0;
    this.finallyCount_ = 0;

    // 重建块结构
    var clauseBlock = containerBlock.getInputTargetBlock('STACK');
    var connectionIndex = 0;

    // 遍历子块并添加相应的输入
    while (clauseBlock) {
      if (clauseBlock.type === 'try_except_item') {
        // 添加except块
        var exceptTypeInput = this.appendDummyInput('EXCEPT_TYPE' + connectionIndex);
        exceptTypeInput.appendField("异常捕获");

        // 添加异常类型下拉菜单
        exceptTypeInput.appendField(
          new Blockly.FieldDropdown(
            EXCEPTION_TYPES,
            this.onExceptionTypeChange.bind(this, connectionIndex)
          ),
          "EXCEPTION_TYPE_SELECT" + connectionIndex
        );

        // 如果有自定义异常类型，添加文本输入框
        if (this.customExceptions_[connectionIndex] !== undefined) {
          exceptTypeInput.appendField(
            new Blockly.FieldTextInput(this.customExceptions_[connectionIndex] || "自定义异常"),
            "EXCEPTION_TYPE_CUSTOM" + connectionIndex
          );
        }

        // 添加as和变量名
        exceptTypeInput.appendField("赋值为")
          .appendField(new Blockly.FieldTextInput("e"), "EXCEPTION_VAR" + connectionIndex);

        // 添加代码块输入
        this.appendStatementInput('EXCEPT' + connectionIndex)
          .setCheck(null);

        this.exceptCount_++;
        connectionIndex++;
      } else if (clauseBlock.type === 'try_finally_item') {
        // 添加finally块
        this.appendDummyInput('FINALLY_LABEL')
          .appendField("最终执行");
        this.appendStatementInput('FINALLY')
          .setCheck(null);
        this.finallyCount_ = 1;
      }

      clauseBlock = clauseBlock.nextConnection &&
        clauseBlock.nextConnection.targetBlock();
    }
  },

  /**
   * 当异常类型选择变化时触发
   */
  onExceptionTypeChange: function (index, newValue) {
    var input = this.getInput('EXCEPT_TYPE' + index);

    // 如果选择了自定义
    if (newValue === 'CUSTOM') {
      // 如果还没有自定义输入框，添加一个
      if (!input.fieldRow.find(field => field.name === "EXCEPTION_TYPE_CUSTOM" + index)) {
        var asFieldIndex = input.fieldRow.findIndex(field => field.name === "EXCEPTION_VAR" + index);
        var asField = input.fieldRow[asFieldIndex - 1]; // "as" 字段

        // 在 "as" 之前插入自定义文本输入框
        input.insertFieldAt(
          asFieldIndex - 1,
          new Blockly.FieldTextInput(this.customExceptions_[index] || "自定义异常"),
          "EXCEPTION_TYPE_CUSTOM" + index
        );
      }
      this.customExceptions_[index] = this.customExceptions_[index] || "自定义异常";
    } else {
      // 如果不是自定义，移除自定义输入框（如果存在）
      var customField = input.fieldRow.find(field => field.name === "EXCEPTION_TYPE_CUSTOM" + index);
      if (customField) {
        input.removeField("EXCEPTION_TYPE_CUSTOM" + index);
      }
      // 清除保存的自定义值
      delete this.customExceptions_[index];
    }

    return newValue;
  },

  /**
   * 保存变形器的状态
   */
  saveExtraState: function () {
    return {
      'exceptCount': this.exceptCount_,
      'finallyCount': this.finallyCount_,
      'customExceptions': this.customExceptions_
    };
  },

  /**
   * 加载变形器的状态
   */
  loadExtraState: function (state) {
    this.exceptCount_ = state['exceptCount'] || 0;
    this.finallyCount_ = state['finallyCount'] || 0;
    this.customExceptions_ = state['customExceptions'] || {};

    // 重建块
    // 首先移除除了try块之外的所有输入
    for (var i = 0; this.getInput('EXCEPT' + i); i++) {
      this.removeInput('EXCEPT_TYPE' + i);
      this.removeInput('EXCEPT' + i);
    }

    if (this.getInput('FINALLY')) {
      this.removeInput('FINALLY_LABEL');
      this.removeInput('FINALLY');
    }

    // 添加except块
    for (var i = 0; i < this.exceptCount_; i++) {
      var exceptTypeInput = this.appendDummyInput('EXCEPT_TYPE' + i);
      exceptTypeInput.appendField("异常捕获");

      // 获取保存的异常类型或默认值
      var exceptionTypeValue = 'Exception';
      if (this.customExceptions_[i]) {
        exceptionTypeValue = 'CUSTOM';
      }

      // 添加异常类型下拉菜单
      exceptTypeInput.appendField(
        new Blockly.FieldDropdown(
          EXCEPTION_TYPES,
          this.onExceptionTypeChange.bind(this, i)
        ),
        "EXCEPTION_TYPE_SELECT" + i
      ).setValue(exceptionTypeValue);

      // 如果是自定义类型，添加文本输入框
      if (this.customExceptions_[i]) {
        exceptTypeInput.appendField(
          new Blockly.FieldTextInput(this.customExceptions_[i]),
          "EXCEPTION_TYPE_CUSTOM" + i
        );
      }

      // 添加as和变量名
      exceptTypeInput.appendField("赋值为")
        .appendField(new Blockly.FieldTextInput("e"), "EXCEPTION_VAR" + i);

      // 添加代码块输入
      this.appendStatementInput('EXCEPT' + i)
        .setCheck(null);
    }

    // 添加finally块（如果存在）
    if (this.finallyCount_ > 0) {
      this.appendDummyInput('FINALLY_LABEL')
        .appendField("最终执行");
      this.appendStatementInput('FINALLY')
        .setCheck(null);
    }
  }
};

// 变形器的容器块
Blockly.Blocks['try_except_container'] = {
  init: function () {
    this.setColour(210);
    this.appendDummyInput()
      .appendField("尝试块");
    this.appendStatementInput('STACK');
    this.setTooltip("添加异常捕获和最终执行块。");
    this.contextMenu = false;
  }
};

// except项块（用于变形器）
Blockly.Blocks['try_except_item'] = {
  init: function () {
    this.setColour(210);
    this.appendDummyInput()
      .appendField("异常捕获");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("添加一个异常处理块。");
    this.contextMenu = false;
  }
};

// finally项块（用于变形器）
Blockly.Blocks['try_finally_item'] = {
  init: function () {
    this.setColour(210);
    this.appendDummyInput()
      .appendField("最终执行");
    this.setPreviousStatement(true);
    this.setTooltip("添加一个无论是否发生异常都会执行的代码块。");
    this.contextMenu = false;
  }
};

// 添加Python代码生成器
Blockly.Python.forBlock['try_except_block'] = function (block) {
  var tryCode = Blockly.Python.statementToCode(block, 'TRY_STATEMENT') || Blockly.Python.PASS;
  var code = 'try:\n' + tryCode;

  // 生成except块代码
  for (var i = 0; i < block.exceptCount_; i++) {
    // 获取异常类型
    var exceptionTypeSelect = block.getFieldValue('EXCEPTION_TYPE_SELECT' + i);
    var exceptionType;

    if (exceptionTypeSelect === 'CUSTOM') {
      // 如果是自定义类型，获取自定义输入
      exceptionType = block.getFieldValue('EXCEPTION_TYPE_CUSTOM' + i) || 'Exception';
    } else {
      // 否则使用下拉选择的值
      exceptionType = exceptionTypeSelect;
    }

    var exceptionVar = block.getFieldValue('EXCEPTION_VAR' + i) || 'e';
    var exceptCode = Blockly.Python.statementToCode(block, 'EXCEPT' + i) || Blockly.Python.PASS;

    code += 'except ' + exceptionType + ' as ' + exceptionVar + ':\n' + exceptCode;
  }

  // 生成finally块代码（如果存在）
  if (block.finallyCount_ > 0) {
    var finallyCode = Blockly.Python.statementToCode(block, 'FINALLY') || Blockly.Python.PASS;
    code += 'finally:\n' + finallyCode;
  }

  // 包装代码块
  return wrapWithComments(code,'py_try_except');
}; 