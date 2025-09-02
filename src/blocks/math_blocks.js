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
