/**
 * Python主函数块定义
 */
function wrapWithComments(code, blockType) {
  return `#BLOCKLY START:${blockType}#${code}#BLOCKLY END:${blockType}#`;
}

// Python主函数入口点块
Blockly.Blocks['python_main'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("程序入口");
    this.appendStatementInput("MAIN_CODE")
      .setCheck(null)
      .appendField("执行代码");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(90);
    this.setTooltip("创建Python程序的主入口点，使脚本可以作为独立程序运行也可以作为模块导入");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['python_main'] = function (block) {
  const mainCode = Blockly.Python.statementToCode(block, 'MAIN_CODE') || '    pass\n';
  let code = "if __name__ == '__main__':\n" + mainCode;
  return wrapWithComments(code,'python_main');
}; 