// 获取轴对象
Blockly.Blocks['printer_axis_get'] = {
  init: function () {
    this.appendDummyInput("axisName")
      .appendField("获取轴对象")
      .appendField(new Blockly.FieldVariable("printerAxis"), "VAR_NAME");
    this.appendValueInput("moveType")
        .setCheck("moveType")
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(220);
    this.setTooltip("获取轴对象");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['printer_axis_get'] = function (block) {
  var axis = Blockly.Python.nameDB_.getName(
      block.getFieldValue('VAR_NAME'),
      Blockly.VARIABLE_CATEGORY_NAME);
  var code =Blockly.Python.valueToCode(block, 'moveType', Blockly.Python.ORDER_NONE)||'printerAxis';
  code = code.replace(/{BLOCK_INSTANCE}/g, axis);
  code+='\n'
  return wrapWithComments(code, 'printer_axis_get');
};



// 定义向远端运动块(不带距离)
Blockly.Blocks['printer_axis_move_far'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向远端运动 速度")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向远端运动(不带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType");
  }
};

Blockly.Python.forBlock['printer_axis_move_far'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveFar('+speed+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义向远端运动块(带距离)
Blockly.Blocks['printer_axis_move_far_distance'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向远端运动 速度")
      .setCheck("Number");
    this.appendValueInput("DISTANCE")
      .appendField("距离")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向远端运动(带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType")
  }
};

Blockly.Python.forBlock['printer_axis_move_far_distance'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveFar('+speed+','+distance+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义向原点运动块(不带距离)
Blockly.Blocks['printer_axis_move_origin'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向原点运动 速度")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向原点运动(不带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType");
  }
};

Blockly.Python.forBlock['printer_axis_move_origin'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveOrigin('+speed+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义向原点运动块(带距离)
Blockly.Blocks['printer_axis_move_origin_distance'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向原点运动 速度")
      .setCheck("Number");
    this.appendValueInput("DISTANCE")
      .appendField("距离")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向原点运动(带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType");
  }
};

Blockly.Python.forBlock['printer_axis_move_origin_distance'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveOrigin('+speed+','+distance+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义向上运动块(不带距离)
Blockly.Blocks['printer_axis_move_up'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向上运动 速度")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向上运动(不带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType");
  }
};

Blockly.Python.forBlock['printer_axis_move_up'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveUp('+speed+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义向上运动块(带距离)
Blockly.Blocks['printer_axis_move_up_distance'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向上运动 速度")
      .setCheck("Number");
    this.appendValueInput("DISTANCE")
      .appendField("距离")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向上运动(带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType");
  }
};

Blockly.Python.forBlock['printer_axis_move_up_distance'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveUp('+speed+','+distance+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义向下运动块(不带距离)
Blockly.Blocks['printer_axis_move_down'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向下运动 速度")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向下方运动(不带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType");
  }
};

Blockly.Python.forBlock['printer_axis_move_down'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveDown('+speed+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义向下运动块(带距离)
Blockly.Blocks['printer_axis_move_down_distance'] = {
  init: function () {
    this.appendValueInput("SPEED")
      .appendField("向下运动 速度")
      .setCheck("Number");
    this.appendValueInput("DISTANCE")
      .appendField("距离")
      .setCheck("Number");
    this.appendValueInput("CHECK")
        .setCheck("moveCheck")
        .appendField("检测块（可选）");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("控制轴向下方运动(带距离)");
    this.setHelpUrl("");
    this.setOutput(true,"moveType");
  }
};

Blockly.Python.forBlock['printer_axis_move_down_distance'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
  var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
  var code = '{BLOCK_INSTANCE}.'+'moveDown('+speed+','+distance+')'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

// 定义停止运动块
Blockly.Blocks['printer_axis_stop'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("停止运动");
    this.setInputsInline(false);
    this.setColour(220);
    this.setTooltip("停止轴的运动");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['printer_axis_stop'] = function (block) {
  var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
  var code = '{BLOCK_INSTANCE}.'+'stop()'+'\n'+checkCode;
  return [code,Blockly.Python.ORDER_NONE];
};

Blockly.Blocks['printer_axis_getPosition'] = {
  init: function (){
    this.appendDummyInput("axisName")
      .appendField("当前轴位置 传入变量")
      .appendField(new Blockly.FieldVariable("printerAxisPosition"), "VAR_NAME");
    this.setColour(220);
    this.setHelpUrl("");
    this.setOutput(true,"moveType")
  }
};

Blockly.Python.forBlock['printer_axis_getPosition'] = function (block) {
  var varName = Blockly.Python.nameDB_.getName(
      block.getFieldValue('VAR_NAME'),
      Blockly.VARIABLE_CATEGORY_NAME);
  if(varName.includes("{BLOCK_INSTANCE}")){
    varName = '';
  }
  var code =varName+' = '+'{BLOCK_INSTANCE}.getPosition()'
  return [code,Blockly.Python.ORDER_NONE];
};
