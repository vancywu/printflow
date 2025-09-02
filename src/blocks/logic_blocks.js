// 定义布尔转换块
Blockly.Blocks['logic_to_boolean'] = {
  init: function() {
    this.appendValueInput("VALUE")
        .setCheck(null)
        .appendField("布尔值");
    this.setOutput(true, "Boolean");
    this.setColour(210);
    this.setTooltip("将输入值转换为布尔值。如果输入为真返回true，否则返回false。");
    this.setHelpUrl("");
  }
};

// 添加Python代码生成器
Blockly.Python.forBlock['logic_to_boolean'] = function(block) {
  var value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_ATOMIC) || 'False';
  var code = '(' + value + ')';
  return [code, Blockly.Python.ORDER_ATOMIC];
};
