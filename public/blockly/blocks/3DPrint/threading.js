Blockly.Blocks['threading_create'] = {
  init: function () {
    this.appendValueInput("method")
        .appendField("创建多线程 线程方法");
    this.setOutput(true,null)
    this.setColour(270);
    this.setTooltip("创建多线程");
  }
};

Blockly.Python.forBlock['threading_create'] = function (block) {
  var method = Blockly.Python.valueToCode(block, 'method', Blockly.Python.ORDER_ATOMIC);
  if (!method) {
    return '';
  }
  method = method.replaceAll("'", "");
  var code = 'threading.Thread(target=' + method + ', args=(self,))\n';
  return [code , Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Blocks['threading_start'] = {
  init: function () {
    this.appendValueInput("thread")
        .appendField("多线程启动");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(270);
    this.setTooltip("多线程启动");
  }
};

Blockly.Python.forBlock['threading_start'] = function (block) {
  var thread = Blockly.Python.valueToCode(block, 'thread', Blockly.Python.ORDER_ATOMIC);
  if (!thread) {
    return '';
  }
  thread = thread.replaceAll("(", "");
  thread = thread.replaceAll(")", "");
  var code = thread+'.start()\n';
  return wrapWithComments(code, 'threading_start')
};

Blockly.Blocks['threading_timeout'] = {
  init: function () {
    this.appendValueInput("thread")
        .appendField("线程对象");
    this.appendValueInput("time")
        .appendField("多线程设置超时时间");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(270);
    this.setTooltip("多线程启动");
  }
};

Blockly.Python.forBlock['threading_timeout'] = function (block) {
  var thread = Blockly.Python.valueToCode(block, 'thread', Blockly.Python.ORDER_ATOMIC);
  var time = Blockly.Python.valueToCode(block, 'time', Blockly.Python.ORDER_ATOMIC);
  if (!thread) {
    return '';
  }
  thread = thread.replaceAll("(", "");
  thread = thread.replaceAll(")", "");
  var code = thread+'.join(timeout = '+time+')'+'\n';
  return wrapWithComments(code, 'threading_timeout')
};