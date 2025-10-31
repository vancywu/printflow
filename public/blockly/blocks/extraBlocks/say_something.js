// 定义一个自定义的"说些什么"块
Blockly.Blocks['say_something'] = {
  init: function () {
    this.appendValueInput("MESSAGE")
      .setCheck(null)
      .appendField("说些什么");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
    this.setTooltip("调用say函数，输出指定的内容");
    this.setHelpUrl("");
  }
};

// 定义Python代码生成器
Blockly.Python.forBlock['say_something'] = function (block) {
  var message = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_ATOMIC) || '""';
  var code = 'say(' + message + ')\n';
  return wrapWithComments(code, 'say_something');
};