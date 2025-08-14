/**
 * 实现规范控制块集部分2
 * 检查无误后与部分1合并
 */

// 定义onLayerScanning0块
Blockly.Blocks['onLayerScanning0_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerScanning0(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("层扫描期动作提示");
    this.setHelpUrl("");
  }
};
// 定义onLayerScanning1块
Blockly.Blocks['onLayerScanning1_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerScanning1(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("粉料缸下降避让");
    this.setHelpUrl("");
  }
};
// 定义onLayerScanning2块
Blockly.Blocks['onLayerScanning2_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerScanning2(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义铺粉车回程运动块");
    this.setHelpUrl("");
  }
};
// 定义onLayerScanning3块
Blockly.Blocks['onLayerScanning3_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerScanning3(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义粉料缸复进上粉块");
    this.setHelpUrl("");
  }
};
// 定义onLayerScanning4块
Blockly.Blocks['onLayerScanning4_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerScanning4(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义粉料缸复进上粉块");
    this.setHelpUrl("");
  }
};
// 定义onLayerScanning5块
Blockly.Blocks['onLayerScanning5_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerScanning5(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义层扫描期动作提示（退出）");
    this.setHelpUrl("");
  }
};
// 定义onLayerFinish0块
Blockly.Blocks['onLayerFinish0_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerFinish0(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义运动提示.输出[层扫中进入]");
    this.setHelpUrl("");
  }
};
// 定义onLayerFinish1块
Blockly.Blocks['onLayerFinish1_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerFinish1(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义等待线程完成块");
    this.setHelpUrl("");
  }
};
// 定义 onLayerFinish2 
Blockly.Blocks['onLayerFinish2_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onLayerFinish2(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义层扫描结束提示（退出）块");
    this.setHelpUrl("");
  }
};
// 定义onMarkStop0块
Blockly.Blocks['onMarkStop0_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onMarkStop0(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义打印停止提示块");
    this.setHelpUrl("");
  }
};
// 定义onMarkStop1块
Blockly.Blocks['onMarkStop1_define'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("定义 onMarkStop1(self)");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("定义打印停止退出块");
    this.setHelpUrl("");
  }
};

/** 
 * Python 代码生成器
 */
Blockly.Python.forBlock['onLayerScanning0_define'] = function(block) {
    var code = 'self.log.info("onLayerScanning enter------------")\n';
    return code;
};

Blockly.Python.forBlock['onLayerScanning1_define'] = function(block) {
    var code = 'avoidance = 5 #粉料缸避让距离\n' +
        'oldPos = powderBed.m_axis.getPosition() #起始位置\n' +
        'powderBed.m_axis.moveDown(powderBed.m_speed, avoidance)\n' +
        'self.log.info("[1] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + avoidance, avoidance))\n' +
        'while True:\n' +
        '    if powderBed.m_axis.isOrigin():\n' +
        '        self.log.info("[1] powderbed reached [origin limit]")\n' +
        '        return False\n' +
        '    newPos = powderBed.m_axis.getPosition()\n' +
        '    distance = math.fabs(newPos - oldPos)\n' +
        '    if powderBed.m_axis.isIdle():\n' +
        '        if self.isReachedPosition(distance, avoidance):\n' +
        '            self.log.info("[1] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))\n' +
        '            break\n' +
        '        else:\n' +
        '            return False\n' +
        '    time.sleep(0.1)\n' +
        'self.log.info("[1] powderbed moving leave")\n' +
        'self.log.info("-" * 40)\n';
    return code;
};

Blockly.Python.forBlock['onLayerScanning2_define'] = function(block) {
  var code = 'oldPos = recoater.m_axis.getPosition() #起始位置\n' +
        'recoater.m_axis.moveOrigin(recoater.m_speed1)\n' +
        'self.log.info("[2] recoater moving enter: start=%f, final=Origin" % (oldPos))\n' +
        'while True:\n' +
        '    newPos = recoater.m_axis.getPosition() #当前位置\n' +
        '    distance = math.fabs(newPos - oldPos)\n' +
        '    if recoater.m_axis.isIdle():\n' +
        '        if recoater.m_axis.isOrigin():\n' +
        '            self.log.info("[2] recoater reached origin=%f, distance=%f (mm)" % (newPos, distance))\n' +
        '            break\n' +
        '        else:\n' +
        '            return False\n' +
        '    time.sleep(0.1)\n' +
        'self.log.info("[2] recoater moving leave")\n' +
        'self.log.info("-" * 40)\n';
  return code;
};

Blockly.Python.forBlock['onLayerScanning3_define'] = function(block) {
  var code = 'restored = powderBed.m_powderDistance + avoidance #复进距离要加上\n' +
        'oldPos = powderBed.m_axis.getPosition() #起始位置\n' +
        'powderBed.m_axis.moveUp(powderBed.m_speed, restored)\n' +
        'self.log.info("[3] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + restored, restored))\n' +
        'while True:\n' +
        '    if powderBed.m_axis.isFar():\n' +
        '        self.log.info("[3] powderbed reached [far limit]")\n' +
        '        return False\n' +
        '    newPos = powderBed.m_axis.getPosition() #当前位置\n' +
        '    distance = math.fabs(newPos - oldPos)\n' +
        '    if powderBed.m_axis.isIdle():\n' +
        '        if self.isReachedPosition(distance, restored):\n' +
        '            self.log.info("[3] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))\n' +
        '            break\n' +
        '        else:\n' +
        '            return False\n' +
        '    time.sleep(0.1)\n' +
        'self.log.info("[3] powderbed moving leave")\n' +
        'self.log.info("-" * 40)\n';
  return code;
};

Blockly.Python.forBlock['onLayerScanning4_define'] = function(block) {
  var code = 'oldPos = recoater.m_axis.getPosition() #起始位置\n' +
        'recoater.m_axis.moveFar(recoater.m_speed1, recoater.m_travel1)\n' +
        'self.log.info("[4] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + recoater.m_travel1, recoater.m_travel1))\n' +
        'while True:\n' +
        '    if recoater.m_axis.isFar():\n' +
        '        self.log.info("[4] recoater reached [far limit]")\n' +
        '        return False\n' +
        '    newPos = recoater.m_axis.getPosition() #当前位置\n' +
        '    distance = math.fabs(newPos - oldPos)\n' +
        '    if recoater.m_axis.isIdle():\n' +
        '        if self.isReachedPosition(distance, recoater.m_travel1):\n' +
        '            self.log.info("[4] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))\n' +
        '            break\n' +
        '        else:\n' +
        '            return False\n' +
        '    time.sleep(0.1)\n' +
        'self.log.info("[4] recoater moving leave")\n';
  return code;
};

Blockly.Python.forBlock['onLayerScanning5_define'] = function(block) {
  var code =  'self.log.info("onLayerScanning leave------------")\n' +
        'return True\n';
  return code;
};

Blockly.Python.forBlock['onLayerFinish0_define'] = function(block) {
  var code = 'self.log.info("onLayerFinish enter------------")\n' +
        'self.log.info("[0] self.scanning_t: %s" % (self.scanning_t))\n';
  return code;
};

Blockly.Python.forBlock['onLayerFinish1_define'] = function(block) {
  var code = 'if self.scanning_t:\n' +
        '    self.scanning_t.join(timeout = 15)\n' +
        '    self.log.info("[1] scanning thread timeout.")\n';
  return code;
};

Blockly.Python.forBlock['onLayerFinish2_define'] = function(block) {
  var code =   'self.log.info("onLayerFinish leave------------")\n' +
        'return True\n';
  return code;
};

Blockly.Python.forBlock['onMarkStop0_define'] = function(block) {
  var code = 'self.log.info("onMarkStop enter------------")\n';
  return code;
};

Blockly.Python.forBlock['onMarkStop1_define'] = function(block) {
  var code = 'self.log.info("onMarkStop leave------------")\n' +
        'return True\n';
  return code;
};
