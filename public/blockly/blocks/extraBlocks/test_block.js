Blockly.Blocks['test_block'] = {
  init: function() {
    this.appendValueInput("NAME")
        .setCheck(null)
        .appendField("测试");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
 this.setTooltip("");
 this.setHelpUrl("");
  }
};

python.pythonGenerator.forBlock['test_block'] = function(block, generator) {
  var value_name = generator.valueToCode(block, 'NAME', python.Order.ATOMIC);
  // TODO: 将 python 组装到 code 变量中。
  var code = 'test';
  return wrapWithComments(code, 'test_block');
};