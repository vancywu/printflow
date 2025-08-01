/**
 * 运动轴模块的Blockly块定义
 */

// 定义创建轴对象块
Blockly.Blocks['printer_axis_creat'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("创建轴对象")
        .appendField(new Blockly.FieldVariable("printerAxis"), "VAR_NAME")
        .appendField("类型")
        .appendField(new Blockly.FieldDropdown([
          ["构建平台", "buildPlat"],
          ["铺粉器", "recoater"], 
          ["粉床", "powderBed"]
        ]), "AXIS_TYPE");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("创建指定类型的轴对象");
    this.setHelpUrl("");
  }
};

// 获取轴对象
Blockly.Blocks['printer_axis_get'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("获取轴对象")
        .appendField(new Blockly.FieldVariable("printerAxis"), "VAR_NAME");
    this.setOutput(true, "PrinterAxis");
    this.setColour(230);
    this.setTooltip("获取轴对象");
    this.setHelpUrl("");
  }
};


// 定义轴状态检查块 - 是否在原点
Blockly.Blocks['printer_axis_is_origin'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendDummyInput()
        .appendField("是否在原点");
    this.setOutput(true, "Boolean");
    this.setColour(230);
    this.setTooltip("检查轴是否在原点位置");
    this.setHelpUrl("");
  }
};

// 定义轴状态检查块 - 是否在远端
Blockly.Blocks['printer_axis_is_far'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendDummyInput()
        .appendField("是否在远端");
    this.setOutput(true, "Boolean");
    this.setColour(230);
    this.setTooltip("检查轴是否在远端位置");
    this.setHelpUrl("");
  }
};

// 定义轴状态检查块 - 是否空闲
Blockly.Blocks['printer_axis_is_idle'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendDummyInput()
        .appendField("是否空闲");
    this.setOutput(true, "Boolean");
    this.setColour(230);
    this.setTooltip("检查轴是否空闲");
    this.setHelpUrl("");
  }
};

// 定义获取当前位置块
Blockly.Blocks['printer_axis_get_position'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendDummyInput()
        .appendField("获取当前位置");
    this.setOutput(true, "Number");
    this.setColour(230);
    this.setTooltip("获取轴的当前位置");
    this.setHelpUrl("");
  }
};

// 定义向远端运动块(不带距离)
Blockly.Blocks['printer_axis_move_far'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向远端运动 速度");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向远端运动(不带距离)");
    this.setHelpUrl("");
  }
};

// 定义向远端运动块(带距离)
Blockly.Blocks['printer_axis_move_far_distance'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向远端运动 速度");
    this.appendValueInput("DISTANCE")
        .setCheck("Number")
        .appendField("距离");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向远端运动(带距离)");
    this.setHelpUrl("");
  }
};

// 定义向原点运动块(不带距离)
Blockly.Blocks['printer_axis_move_origin'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向原点运动 速度");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向原点运动(不带距离)");
    this.setHelpUrl("");
  }
};

// 定义向原点运动块(带距离)
Blockly.Blocks['printer_axis_move_origin_distance'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向原点运动 速度");
    this.appendValueInput("DISTANCE")
        .setCheck("Number")
        .appendField("距离");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向原点运动(带距离)");
    this.setHelpUrl("");
  }
};

// 定义向上运动块(不带距离)
Blockly.Blocks['printer_axis_move_up'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向上运动 速度");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向上运动(不带距离)");
    this.setHelpUrl("");
  }
};

// 定义向上运动块(带距离)
Blockly.Blocks['printer_axis_move_up_distance'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向上运动 速度");
    this.appendValueInput("DISTANCE")
        .setCheck("Number")
        .appendField("距离");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向上运动(带距离)");
    this.setHelpUrl("");
  }
};

// 定义向下运动块(不带距离)
Blockly.Blocks['printer_axis_move_down'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向下运动 速度");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向下方运动(不带距离)");
    this.setHelpUrl("");
  }
};

// 定义向下运动块(带距离)
Blockly.Blocks['printer_axis_move_down_distance'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendValueInput("SPEED")
        .setCheck("Number")
        .appendField("向下运动 速度");
    this.appendValueInput("DISTANCE")
        .setCheck("Number")
        .appendField("距离");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("控制轴向下方运动(带距离)");
    this.setHelpUrl("");
  }
};

// 定义停止运动块
Blockly.Blocks['printer_axis_stop'] = {
  init: function() {
    this.appendValueInput("AXIS")
        .setCheck("PrinterAxis")
        .appendField("轴对象");
    this.appendDummyInput()
        .appendField("停止运动");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("停止轴的运动");
    this.setHelpUrl("");
  }
};

/**
 * 生成Python代码
 */

// 创建轴对象
Blockly.Python.forBlock['printer_axis_creat'] = function(block) {
    var varName = Blockly.Python.nameDB_.getName(
        block.getFieldValue('VAR_NAME'),
        Blockly.VARIABLE_CATEGORY_NAME);
    var axisType = block.getFieldValue('AXIS_TYPE');
    var code = varName + ' = ' + axisType + '.m_axis\n';
    return code;
};
// 获取轴对象
Blockly.Python.forBlock['printer_axis_get'] = function(block) {
    var varName = Blockly.Python.nameDB_.getName(
        block.getFieldValue('VAR_NAME'),
        Blockly.VARIABLE_CATEGORY_NAME);
    return [varName, Blockly.Python.ORDER_ATOMIC];
};

// 轴状态检查 - 是否在原点
Blockly.Python.forBlock['printer_axis_is_origin'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    return [axis + '.isOrigin()', Blockly.Python.ORDER_FUNCTION_CALL];
    
};

// 轴状态检查 - 是否在远端
Blockly.Python.forBlock['printer_axis_is_far'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    return [axis + '.isFar()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// 轴状态检查 - 是否空闲
Blockly.Python.forBlock['printer_axis_is_idle'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    return [axis + '.isIdle()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// 获取当前位置
Blockly.Python.forBlock['printer_axis_get_position'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    return [axis + '.getPosition()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// 向远端运动(不带距离)
Blockly.Python.forBlock['printer_axis_move_far'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveFar(' + speed + ')\n';
    return code;
};

// 向远端运动(带距离)
Blockly.Python.forBlock['printer_axis_move_far_distance'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveFar(' + speed + ', ' + distance + ')\n';
    return code;
};

// 向原点运动(不带距离)
Blockly.Python.forBlock['printer_axis_move_origin'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveOrigin(' + speed + ')\n';
    return code;
};

// 向原点运动(带距离)
Blockly.Python.forBlock['printer_axis_move_origin_distance'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveOrigin(' + speed + ', ' + distance + ')\n';
    return code;
};

// 向上运动(不带距离)
Blockly.Python.forBlock['printer_axis_move_up'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveUp(' + speed + ')\n';
    return code;
};

// 向上运动(带距离)
Blockly.Python.forBlock['printer_axis_move_up_distance'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveUp(' + speed + ', ' + distance + ')\n';
    return code;
};

// 向下运动(不带距离)
Blockly.Python.forBlock['printer_axis_move_down'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveDown(' + speed + ')\n';
    return code;
};

// 向下运动(带距离)
Blockly.Python.forBlock['printer_axis_move_down_distance'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '0';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '0';
    var code = axis + '.moveDown(' + speed + ', ' + distance + ')\n';
    return code;
};

// 停止运动
Blockly.Python.forBlock['printer_axis_stop'] = function(block) {
    var axis = Blockly.Python.valueToCode(block, 'AXIS', Blockly.Python.ORDER_MEMBER) || 'printerAxis';
    var code = axis + '.stop()\n';
    return code;
};