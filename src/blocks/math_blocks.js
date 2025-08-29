// 定义绝对值块
Blockly.Blocks['math_absolute'] = {
  init: function() {
    this.appendValueInput("NUMBER")
        .setCheck(null)  // 允许任何类型的输入
        .appendField("绝对值");
    this.setOutput(true, "Number");
    this.setColour(230);
    this.setTooltip("计算一个表达式的绝对值");
    this.setHelpUrl("");
  }
};

// 添加Python代码生成器
Blockly.Python.forBlock['math_absolute'] = function(block) {
  // 确保导入math模块
  Blockly.Python.definitions_['import_math'] = 'import math';
  
  var number = Blockly.Python.valueToCode(block, 'NUMBER', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = 'math.fabs(' + number + ')';
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

// 定义比较块
Blockly.Blocks['math_compare_custom'] = {
  init: function() {
    this.appendValueInput("A")
        .setCheck(null);
    this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
            ["=", "=="],
            ["≠", "!="],
            ["<", "<"],
            ["≤", "<="],
            [">", ">"],
            ["≥", ">="]
        ]), "OP");
    this.appendValueInput("B")
        .setCheck(null);
    this.setInputsInline(true);
    this.setOutput(true, "Boolean");
    this.setColour(230);
    this.setTooltip("比较两个值");
    this.setHelpUrl("");
  }
};

// 添加Python代码生成器
Blockly.Python.forBlock['math_compare_custom'] = function(block) {
  var operator = block.getFieldValue('OP');
  var valueA = Blockly.Python.valueToCode(block, 'A', Blockly.Python.ORDER_RELATIONAL) || '0';
  var valueB = Blockly.Python.valueToCode(block, 'B', Blockly.Python.ORDER_RELATIONAL) || '0';
  
  var code = valueA + ' ' + operator + ' ' + valueB;
  return [code, Blockly.Python.ORDER_RELATIONAL];
};
