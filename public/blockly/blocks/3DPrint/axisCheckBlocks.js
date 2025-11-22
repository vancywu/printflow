Blockly.Blocks['printer_axis_check_isOrigin'] = {
  init: function () {
    this.appendDummyInput().appendField("检测轴是否在原点");
    this.appendStatementInput("successLog")
      .appendField("成功日志");
    this.appendStatementInput("failLog")
      .appendField("失败日志");
    this.setColour(220);
    this.setHelpUrl("");
    this.setOutput(true,"moveCheck")
  }
};

Blockly.Python.forBlock['printer_axis_check_isOrigin'] = function (block) {
  var successLogCode = Blockly.Python.statementToCode(block, 'successLog')||'';
  var failLogCode = Blockly.Python.statementToCode(block, 'failLog')||'';
  if (successLogCode) {
    successLogCode = Blockly.Python.prefixLines(successLogCode, '        '); // 8个空格
  }
  if (failLogCode) {
    failLogCode = Blockly.Python.prefixLines(failLogCode, '        '); // 8个空格
  }
  var code = `
while True:
    if {BLOCK_INSTANCE}.isIdle():
        if {BLOCK_INSTANCE}.isOrigin():
            {SUCCESS_LOG}
            break
        else:
            {FAIL_LOG}
            return False
    time.sleep(0.1)`
  code = code.replace(/{SUCCESS_LOG}/g,successLogCode);
  code = code.replace(/{FAIL_LOG}/g,failLogCode);
  return [code,Blockly.Python.ORDER_NONE];
};

Blockly.Blocks['printer_axis_check_isFar'] = {
  init: function () {
    this.appendDummyInput().appendField("检测轴是否在远端");
    this.appendStatementInput("successLog")
      .appendField("成功日志");
    this.appendStatementInput("failLog")
      .appendField("失败日志");
    this.setColour(220);
    this.setHelpUrl("");
    this.setOutput(true,"moveCheck")
  }
};

Blockly.Python.forBlock['printer_axis_check_isFar'] = function (block) {
  var successLogCode = Blockly.Python.statementToCode(block, 'successLog')||'';
  var failLogCode = Blockly.Python.statementToCode(block, 'failLog')||'';
  if (successLogCode) {
    successLogCode = Blockly.Python.prefixLines(successLogCode, '        '); // 8个空格
  }
  if (failLogCode) {
    failLogCode = Blockly.Python.prefixLines(failLogCode, '        '); // 8个空格
  }
  var code = `
while True:
    if {BLOCK_INSTANCE}.isIdle():
        if {BLOCK_INSTANCE}.isFar():
            {SUCCESS_LOG}
            break
        else:
            {FAIL_LOG}
            return False
    time.sleep(0.1)`
  code = code.replace(/{SUCCESS_LOG}/g,successLogCode);
  code = code.replace(/{FAIL_LOG}/g,failLogCode);
  return [code,Blockly.Python.ORDER_NONE];
};

Blockly.Blocks['printer_axis_check_isIdle'] = {
  init: function () {
    this.appendDummyInput().appendField("检测轴是否空闲");
    this.appendStatementInput("successLog")
      .appendField("成功日志");
    this.appendStatementInput("failLog")
      .appendField("失败日志");
    this.setColour(220);
    this.setHelpUrl("");
    this.setOutput(true,"moveCheck")
  }
};

Blockly.Python.forBlock['printer_axis_check_isIdle'] = function (block) {
  var successLogCode = Blockly.Python.statementToCode(block, 'successLog')||'';
  var failLogCode = Blockly.Python.statementToCode(block, 'failLog')||'';
  if (successLogCode) {
    successLogCode = Blockly.Python.prefixLines(successLogCode, '        '); // 8个空格
  }
  if (failLogCode) {
    failLogCode = Blockly.Python.prefixLines(failLogCode, '        '); // 8个空格
  }
  var code = `
while True:
    if {BLOCK_INSTANCE}.isIdle():
        {SUCCESS_LOG}
        break
    time.sleep(0.1)`
  code = code.replace(/{SUCCESS_LOG}/g,successLogCode);
  code = code.replace(/{FAIL_LOG}/g,failLogCode);
  return [code,Blockly.Python.ORDER_NONE];
};

Blockly.Blocks['printer_axis_check_target_position'] = {
  init: function () {
    this.appendDummyInput().appendField("检测轴是否运动到指定位置");
    this.appendValueInput("oldPosition")
      .appendField("原位置")
      .setCheck("Number");
    this.appendValueInput("targetDistance")
      .appendField("目标距离")
      .setCheck("Number");
    this.appendValueInput("exceptionCheck")
      .appendField("异常检查")
    this.appendStatementInput("exceptionLog")
      .appendField("异常日志");
    this.appendValueInput("exceptionReturn")
        .appendField("发生异常时返回值（可选）")
    this.appendStatementInput("successLog")
      .appendField("成功日志");
    this.appendStatementInput("failLog")
      .appendField("失败日志");
    this.setColour(220);
    this.setHelpUrl("");
    this.setOutput(true,"moveCheck")
  }
};

Blockly.Python.forBlock['printer_axis_check_target_position'] = function (block) {
  var oldPosition = Blockly.Python.valueToCode(block, 'oldPosition', Blockly.Python.ORDER_ATOMIC) || '0';
  var targetDistance = Blockly.Python.valueToCode(block, 'targetDistance', Blockly.Python.ORDER_ATOMIC) || '0';
  var connectedBlock = this.getInputTargetBlock('exceptionCheck');
  var connectedReturnBlock = this.getInputTargetBlock('exceptionReturn');
  var exceptionLogCode = Blockly.Python.statementToCode(block, 'exceptionLog')||'';
  var successLogCode = Blockly.Python.statementToCode(block, 'successLog')||'';
  var failLogCode = Blockly.Python.statementToCode(block, 'failLog')||'';
  var exceptionText = 'isFar()';
  var exceptionReturnText = 'break';
  if (successLogCode) {
    successLogCode = Blockly.Python.prefixLines(successLogCode, '        '); // 8个空格
  }
  if (failLogCode) {
    failLogCode = Blockly.Python.prefixLines(failLogCode, '        '); // 8个空格
  }
  if (exceptionLogCode) {
    exceptionLogCode = Blockly.Python.prefixLines(exceptionLogCode, '    '); // 4个空格
  }
  if(connectedReturnBlock != null && connectedReturnBlock.type === 'logic_boolean'){
    // Check the BOOL field value
    if(connectedReturnBlock.getFieldValue('BOOL') === 'TRUE'){
        exceptionReturnText = 'return True';
    }else{
        exceptionReturnText = 'return False';
    }
  }
  if(!connectedBlock){
    exceptionText = 'isFar()'
  }else if(connectedBlock.type === 'printer_axis_check_isFar'){
    exceptionText = 'isFar()'
  }else if(connectedBlock.type === 'printer_axis_check_isOrigin'){
    exceptionText = 'isOrigin()'
  }
  var code = `
while True:
    if {BLOCK_INSTANCE}.{EXCEPTION_METHOD}:
        {EXCEPTION_LOG}
        {EXCEPTION_RETURN}
    newPos = {BLOCK_INSTANCE}.getPosition()
    distance = math.fabs(newPos - {OLD_POS})
    if {BLOCK_INSTANCE}.isIdle():
        if self.isReachedPosition(distance,{TARGET_DISTANCE}) :
            {SUCCESS_LOG}
            break
        else:
            {FAIL_LOG}
            return False
    time.sleep(0.1)`
  code = code.replace(/{OLD_POS}/g,oldPosition);
  code = code.replace(/{TARGET_DISTANCE}/g,targetDistance);
  code = code.replace(/{EXCEPTION_METHOD}/g,exceptionText);
  code = code.replace(/{EXCEPTION_RETURN}/g,exceptionReturnText);
  code = code.replace(/{EXCEPTION_LOG}/g,exceptionLogCode);
  code = code.replace(/{SUCCESS_LOG}/g,successLogCode);
  code = code.replace(/{FAIL_LOG}/g,failLogCode);
  return [code,Blockly.Python.ORDER_NONE];
};

