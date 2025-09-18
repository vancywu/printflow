/**
 * 实现规范控制块集部分
 */

function wrapWithComments(code, blockType) {
  return `#BLOCKLY START:${blockType}#${code}#BLOCKLY END:${blockType}#`;
}

//运动逻辑控制块 - onMarkStart
Blockly.Blocks['onMarkStart0'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("运动提示.输出[启动前进入]");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(70);
  }
};

Blockly.Blocks['onMarkStart1'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("铺粉车.回到原点");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(70);
  }
};

Blockly.Blocks['onMarkStart2'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("粉料缸.上粉运动");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(70);
  }
};

Blockly.Blocks['onMarkStart3'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("铺粉车.铺粉动作1");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(70);
  }
};

Blockly.Blocks['onMarkStart4'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("运动提示.输出[启动前退出]");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(70);
  }
};

//运动逻辑控制块 - onLayerStart
Blockly.Blocks['onLayerStart0'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("运动提示.输出[层扫前进入]");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

Blockly.Blocks['onLayerStart1'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("成型缸.层移下降");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

Blockly.Blocks['onLayerStart2'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("铺粉车.铺粉运动");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

Blockly.Blocks['onLayerStart3'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("成型缸.下降避让");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

Blockly.Blocks['onLayerStart4'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("铺粉车.回程运动");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

Blockly.Blocks['onLayerStart5'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("成型缸.避让归位");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

Blockly.Blocks['onLayerStart6'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("并发调用");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

Blockly.Blocks['onLayerStart7'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("运行提示.输出[层扫前退出]");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(170);
  }
};

// 定义onLayerScanning0块
Blockly.Blocks['onLayerScanning0_define'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("运动提示.输出[层扫中进入]");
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
  init: function () {
    this.appendDummyInput()
      .appendField("粉料缸.下降避让");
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
  init: function () {
    this.appendDummyInput()
      .appendField("铺粉车.回程运动1");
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
  init: function () {
    this.appendDummyInput()
      .appendField("粉料缸.复进上粉");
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
  init: function () {
    this.appendDummyInput()
      .appendField("铺粉车.铺粉运动1");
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
  init: function () {
    this.appendDummyInput()
      .appendField("运动提示.输出[层扫中退出]");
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
  init: function () {
    this.appendDummyInput()
      .appendField("运动提示.输出[层扫中进入]");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
    this.setTooltip("定义运动提示.输出[层扫中进入]");
    this.setHelpUrl("");
  }
};
// 定义onLayerFinish1块
Blockly.Blocks['onLayerFinish1_define'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("等待线程完成");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
    this.setTooltip("定义等待线程完成块");
    this.setHelpUrl("");
  }
};
// 定义 onLayerFinish2 
Blockly.Blocks['onLayerFinish2_define'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("运动提示.输出[层扫后退出]");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
    this.setTooltip("定义层扫描结束提示（退出）块");
    this.setHelpUrl("");
  }
};
// 定义onMarkStop0块
Blockly.Blocks['onMarkStop0_define'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("运动提示.输出[任务后进入]");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("定义打印停止提示块");
    this.setHelpUrl("");
  }
};
// 定义onMarkStop1块
Blockly.Blocks['onMarkStop1_define'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("运动提示.输出[任务后退出]");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("定义打印停止退出块");
    this.setHelpUrl("");
  }
};
// 定义isReachedPosition块
Blockly.Blocks['isReachedPosition_define'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("判断轴动计划和行程是否已到位");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(120);
    this.setTooltip("定义内部工具函数");
    this.setHelpUrl("");
  }
};
/** 
 * Python 代码生成器
 */
//运动逻辑控制块 - onMarkStart
Blockly.Python.forBlock['onMarkStart0'] = function (block) {
  var code = `
#打印启动
self.log.info("onMarkStart enter------------")

self.first_layer= True 
self.scanning_t = None
self.log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))
`
  return wrapWithComments(code, 'onMarkStart0');
};

Blockly.Python.forBlock['onMarkStart1'] = function (block) {
  var code = `
#1)铺粉车回到原点
oldPos = recoater.m_axis.getPosition() #起始位置
recoater.m_axis.moveOrigin(recoater.m_speed1)
self.log.info("[1] recoater moving enter: start=%f, final=Origin, speed1=%f" % (oldPos, recoater.m_speed1))
while True:
    if recoater.m_axis.isIdle() :
        if recoater.m_axis.isOrigin() :
            # recoater.setZeroPostion() #强制回零
            self.log.info("[1] recoater reached origin")
            break
        else:
            return False

    time.sleep(0.1)

self.log.info("[1] recoater moving leave")
self.log.info("-"*40)
`
  return wrapWithComments(code, 'onMarkStart1');
};

Blockly.Python.forBlock['onMarkStart2'] = function (block) {
  var code = `
#2)粉料缸上粉,按上粉距离向上运动
oldPos = powderBed.m_axis.getPosition() #起始位置
powderBed.m_axis.moveUp(powderBed.m_speed, powderBed.m_powderDistance)
self.log.info("[2] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + powderBed.m_powderDistance, powderBed.m_powderDistance))
while True:
    #异常:粉料缸到达远限位
    if powderBed.m_axis.isFar() :
        self.log.info("[2] powderbed reached [far limit]")
        return False

    newPos = powderBed.m_axis.getPosition() #当前位置
    distance = math.fabs(newPos - oldPos)
    if powderBed.m_axis.isIdle() :
        #轴动上粉距离,已到位
        if self.isReachedPosition(distance, powderBed.m_powderDistance) :
            self.log.info("[2] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))
            break
        else:
            return False
    
    time.sleep(0.1)

self.log.info("[2] powderbed moving leave")
self.log.info("-"*40)
`
  return wrapWithComments(code, 'onMarkStart2');
};

Blockly.Python.forBlock['onMarkStart3'] = function (block) {
  var code = `
#3)铺粉车铺粉1:从原点向远端运动,根据行程1移动到指定位置,即中间位置。
oldPos = recoater.m_axis.getPosition() #起始位置
recoater.m_axis.moveFar(recoater.m_speed1, recoater.m_travel1)
self.log.info("[3] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + recoater.m_travel1, recoater.m_travel1))
while True:
    #异常:铺粉车到达远限位
    if recoater.m_axis.isFar() :
        self.log.info("[3] recoater reached [far limit]")
        return False

    newPos = recoater.m_axis.getPosition() #当前位置
    distance = math.fabs(newPos - oldPos)
    if recoater.m_axis.isIdle() :
        #轴动行程1距离,已到位
        if self.isReachedPosition(distance, recoater.m_travel1) :
            self.log.info("[3] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
            break
        else:
            return False

    time.sleep(0.1)
    
self.log.info("[3] recoater moving leave")
`
  return wrapWithComments(code, 'onMarkStart3');
};

Blockly.Python.forBlock['onMarkStart4'] = function (block) {
  var code = `
self.log.info("onMarkStart leave------------")
return True
`
  return wrapWithComments(code, 'onMarkStart4');
};

//python代码生成逻辑
//运动逻辑控制块 - onLayerStart
Blockly.Python.forBlock['onLayerStart0'] = function (block) {
  var code = `
#层扫描开始
self.log.info("onLayerStart enter------------")

self.log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))
`
  return wrapWithComments(code, 'onLayerStart0');
};

Blockly.Python.forBlock['onLayerStart1'] = function (block) {
  var code = `
#1)成型缸下降,向下移动指定[层厚距离],首次不下降。
if not self.first_layer :
    self.first_layer = False    #是否首次
    self.log.info("[1] self.first_layer: %s" % (self.first_layer))
    
    oldPos = buildPlat.m_axis.getPosition() #起始位置
    buildPlat.m_axis.moveDown(buildPlat.m_speed, buildPlat.m_layerMoveDistance)
    self.log.info("[1] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + buildPlat.m_layerMoveDistance, buildPlat.m_layerMoveDistance))
    while True:
        #异常:成型缸到达远限位
        if buildPlat.m_axis.isFar() :
            self.log.info("[1] buildPlat reached [far limit]")
            return False

        newPos = buildPlat.m_axis.getPosition() #当前位置
        distance = math.fabs(newPos - oldPos)
        if buildPlat.m_axis.isIdle() :
            #轴动下移距离,已到位
            if self.isReachedPosition(distance, buildPlat.m_layerMoveDistance) :
                self.log.info("[1] buildPlat reached target position=%f, distance=%f (mm)" % (newPos, distance))
                break
            else:
                return False
        
        time.sleep(0.1)

    self.log.info("[1] buildPlat moving leave")

self.log.info("-" * 40)
`
  return wrapWithComments(code, 'onLayerStart1');
};

Blockly.Python.forBlock['onLayerStart2'] = function (block) {
  var code = `
#2)铺粉车铺粉2,从中间位置移动到远端。
travel2 = recoater.m_travel - recoater.m_travel1 #[总行程 - 前半程]
if travel2 > 0 :
    oldPos = recoater.m_axis.getPosition() #起始位置
    recoater.m_axis.moveFar(recoater.m_speed2, travel2)
    self.log.info("[2] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + travel2, travel2))
    while True:
        #异常:铺粉车到达远限位
        if recoater.m_axis.isFar() :
            self.log.info("[2] recoater reached [far limit]")
            break

        newPos = recoater.m_axis.getPosition() #当前位置
        distance = math.fabs(newPos - oldPos)
        if recoater.m_axis.isIdle() :
            #轴动行程2距离,已到位
            if self.isReachedPosition(distance, travel2) :
                self.log.info("[2] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                break
            else:
                return False

        time.sleep(0.1)

self.log.info("[2] recoater moving leave")
self.log.info("-" * 40)
`
  return wrapWithComments(code, 'onLayerStart2');
};

Blockly.Python.forBlock['onLayerStart3'] = function (block) {
  var code = `
#3)成型缸下降避让铺粉车,下降一个固定距离,设为10mm
#是否避让可配置,如果不避让则不下降。
avoidance = 10 #成型缸避让距离
oldPos = buildPlat.m_axis.getPosition() #起始位置
buildPlat.m_axis.moveDown(buildPlat.m_speed, avoidance)
self.log.info("[3] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos - avoidance, avoidance))
while True:
    #异常:成型缸到达0限位
    if buildPlat.m_axis.isFar() :
        self.log.info("[3] buildPlat reached [far limit]")
        return False

    newPos = buildPlat.m_axis.getPosition() #当前位置
    distance = math.fabs(newPos - oldPos)
    if buildPlat.m_axis.isIdle() :
        #轴动避让距离,已到位
        if self.isReachedPosition(distance, avoidance) :
            self.log.info("[3] buildPlat reached target position=%f, distance: %f (mm)" % (newPos, distance))
            break
        else:
            return False
    
    time.sleep(0.1)

self.log.info("[3] buildPlat moving leave")
self.log.info("-" * 40)
`
  return wrapWithComments(code, 'onLayerStart3');
};

Blockly.Python.forBlock['onLayerStart4'] = function (block) {
  var code = `
#4)铺粉车回程2,从远端移动到中间
if travel2 > 0 :
    oldPos = recoater.m_axis.getPosition() #起始位置
    recoater.m_axis.moveOrigin(recoater.m_speed2, travel2)
    self.log.info("[4] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos - travel2, travel2))
    while True:
        #异常:铺粉车到达0限位
        if recoater.m_axis.isOrigin() :
            self.log.info("[4] recoater reached [origin limit]")
            break

        newPos = recoater.m_axis.getPosition() #当前位置
        distance = math.fabs(newPos - oldPos)
        if recoater.m_axis.isIdle() :
            #轴动行程2距离,已到位
            if self.isReachedPosition(distance, travel2) : 
                self.log.info("[4] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                break
            else:
                return False

        time.sleep(0.1)

    self.log.info("[4] recoater moving leave")

self.log.info("-" * 40)
`
  return wrapWithComments(code, 'onLayerStart4');
};

Blockly.Python.forBlock['onLayerStart5'] = function (block) {
  var code = `
#5)成型缸归位,上升到避让前位置
oldPos = buildPlat.m_axis.getPosition() #起始位置
buildPlat.m_axis.moveUp(buildPlat.m_speed, avoidance)
self.log.info("[5] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + avoidance, avoidance))
while True:
    #异常:成型缸到达远限位
    if buildPlat.m_axis.isOrigin() :
        self.log.info("[5] buildPlat reached [origin limit]")
        return False

    newPos = buildPlat.m_axis.getPosition() #当前位置
    distance = math.fabs(newPos - oldPos)
    if buildPlat.m_axis.isIdle() :
        #轴动避让距离,已到位
        if self.isReachedPosition(distance, avoidance) :
            self.log.info("[5] buildPlat reached target position=%f, distance=%f (mm)" % (newPos, distance))
            break
        else:
            return False
    
    time.sleep(0.1)

self.log.info("[5] buildPlat moving leave")
self.log.info("-" * 40)
`
  return wrapWithComments(code, 'onLayerStart5');
};

Blockly.Python.forBlock['onLayerStart6'] = function (block) {
  var code = `
#6)启动运行扫描期间的动作
#并发调用,join到主线程
self.log.info("[6] run scanning thread enter")

self.scanning_t = threading.Thread(target=PrintFlow.onLayerScanning, args=(self,))
self.scanning_t.start()

self.log.info("[6] run scanning thread leave")

self.log.info("onLayerStart leave------------")
return True
`
  return wrapWithComments(code, 'onLayerStart6');
};

Blockly.Python.forBlock['onLayerStart7'] = function (block) {
  var code = `
self.log.info("onLayerStart leave------------")
return True
`
  return wrapWithComments(code, 'onLayerStart7');
};

Blockly.Python.forBlock['onLayerScanning0_define'] = function (block) {
  var code = 'self.log.info("onLayerScanning enter------------")\n';
  return wrapWithComments(code, 'onLayerScanning0_define');
};

Blockly.Python.forBlock['onLayerScanning1_define'] = function (block) {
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
  return wrapWithComments(code, 'onLayerScanning1_define');
};

Blockly.Python.forBlock['onLayerScanning2_define'] = function (block) {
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
  return wrapWithComments(code, 'onLayerScanning2_define');
};

Blockly.Python.forBlock['onLayerScanning3_define'] = function (block) {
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
  return wrapWithComments(code, 'onLayerScanning3_define');
};

Blockly.Python.forBlock['onLayerScanning4_define'] = function (block) {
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
  return wrapWithComments(code, 'onLayerScanning4_define');
};

Blockly.Python.forBlock['onLayerScanning5_define'] = function (block) {
  var code = 'self.log.info("onLayerScanning leave------------")\n' +
    'return True\n';
  return wrapWithComments(code, 'onLayerScanning5_define');
};

Blockly.Python.forBlock['onLayerFinish0_define'] = function (block) {
  var code = 'self.log.info("onLayerFinish enter------------")\n' +
    'self.log.info("[0] self.scanning_t: %s" % (self.scanning_t))\n';
  return wrapWithComments(code, 'onLayerFinish0_define');
};

Blockly.Python.forBlock['onLayerFinish1_define'] = function (block) {
  var code = 'if self.scanning_t:\n' +
    '    self.scanning_t.join(timeout = 15)\n' +
    '    self.log.info("[1] scanning thread timeout.")\n';
  return wrapWithComments(code, 'onLayerFinish1_define');
};

Blockly.Python.forBlock['onLayerFinish2_define'] = function (block) {
  var code = 'self.log.info("onLayerFinish leave------------")\n' +
    'return True\n';
  return wrapWithComments(code, 'onLayerFinish2_define');
};

Blockly.Python.forBlock['onMarkStop0_define'] = function (block) {
  var code = 'self.log.info("onMarkStop enter------------")\n';
  return wrapWithComments(code, 'onMarkStop0_define');
};

Blockly.Python.forBlock['onMarkStop1_define'] = function (block) {
  var code = 'self.log.info("onMarkStop leave------------")\n' +
    'return True\n';
  return wrapWithComments(code, 'onMarkStop1_define');
};

Blockly.Python.forBlock['isReachedPosition_define'] = function (block) {
  var code = `
def isReachedPosition(self, distance, travel):
    # 判断轴动计划和行程是否已到位
    # distance: 轴动距离
    # travel:   计划行程
    EPSILON = 5 #轴位置精度容差,单位(mm)
    #轴动距离-计划行程<=位置容差,已到位
    isReached = (math.fabs(distance - travel) <= EPSILON)
    self.log.info("    is reached position: %s = |%f - %f| <= %f" % (isReached, distance, travel, EPSILON))
    return isReached
`
  return wrapWithComments(code, 'isReachedPosition_define');
};
