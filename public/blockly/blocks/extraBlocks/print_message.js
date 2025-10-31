Blockly.Blocks['print_message'] = {
  init: function() {
    this.appendValueInput("MESSAGE")
        .setCheck(null)
        .appendField("输出一些东西");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
 this.setTooltip("");
 this.setHelpUrl("");
  }
};

python.pythonGenerator.forBlock['print_message'] = function(block, generator) {
  var value_message = generator.valueToCode(block, 'MESSAGE', python.Order.ATOMIC);
  // TODO: Assemble python into code variable.
  var code = 'print_message(' + value_message + ')\n';
  return wrapWithComments(code,'print_message')
};

Blockly.Blocks['import'] = {
  init: function() {
    this.appendValueInput("MODULE")
        .setCheck(null)
        .appendField("导入");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(120);
 this.setTooltip("");
 this.setHelpUrl("");
  }
};

python.pythonGenerator.forBlock['import'] = function(block, generator) {
  var value_name = generator.valueToCode(block, 'MODULE', python.Order.ATOMIC);
  // TODO: Assemble python into code variable.
  var code = 'import ' + value_name + '\n';
  return wrapWithComments(code,'import')
};