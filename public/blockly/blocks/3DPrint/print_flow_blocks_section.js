/**
 * 实现打印流
 * 打印流是一个控制打印操作的类，包含了打印开始、停止、层扫描开始和层扫描结束等方法。
 */

Blockly.Python.provideFunction_ = function (name, code) {
  //在每一行元素后添加回车
  if (Blockly.Python.definitions_[name] === undefined) {
    Blockly.Python.definitions_[name] = code.join('\n');
  }
  return name;
};
function print_flow_definition() {
  const classcode = `
try:
    import P3dDevRTDS
except ImportError:
    raise ImportError(-1)
 
log = P3dDevRTDS.Log('python', 'myLog')
try:
    from P3dDevRTDS import buildPlat
except ImportError:
    log.error("buildplatform isn't defined")
    raise ImportError(-1)
if buildPlat.m_axis is None:
    log.error("buildPlat.m_axis isn't defined")
    raise ImportError(-1)
try:
    from P3dDevRTDS import recoater
except ImportError:
    log.error("recoater isn't defined")
    raise ImportError(-1)
if (recoater.m_axis is None):
    log.error("buildPlat.m_axis isn't defined")
    raise ImportError(-1)
try:
    from P3dDevRTDS import powderBed
except ImportError:
    log.error("powderBed isn't defined")
    raise ImportError(-1)
if (powderBed.m_axis is None):
    log.error("powderBed.m_axis isn't defined")
    raise ImportError(-1)

class PrintFlow:
    def __init__(self):
        # 定义实例变量
        self.first_layer= True   #首层标志
        self.scanning_t = None   #扫描线程

    def onMarkStart(self):
        #打印启动
        log.info("onMarkStart enter------------")
        
        self.first_layer= True 
        self.scanning_t = None
        log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))
        
        #1)铺粉车回到原点
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveOrigin(recoater.m_speed1)
        log.info("[1] recoater moving enter: start=%f, final=Origin, speed1=%f" % (oldPos, recoater.m_speed1))
        while True:
            if recoater.m_axis.isIdle() :
                if recoater.m_axis.isOrigin() :
                    # recoater.setZeroPostion() #强制回零
                    log.info("[1] recoater reached origin")
                    break
                else:
                    return False

            time.sleep(0.1)
        
        log.info("[1] recoater moving leave")
        log.info("-"*40)
        
        #2)粉料缸上粉,按上粉距离向上运动
        oldPos = powderBed.m_axis.getPosition() #起始位置
        powderBed.m_axis.moveUp(powderBed.m_speed, powderBed.m_powderDistance)
        log.info("[2] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + powderBed.m_powderDistance, powderBed.m_powderDistance))
        while True:
            #异常:粉料缸到达远限位
            if powderBed.m_axis.isFar() :
                log.info("[2] powderbed reached [far limit]")
                return False

            newPos = powderBed.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if powderBed.m_axis.isIdle() :
                #轴动上粉距离,已到位
                if self.isReachedPosition(distance, powderBed.m_powderDistance) :
                    log.info("[2] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False
            
            time.sleep(0.1)

        log.info("[2] powderbed moving leave")
        log.info("-"*40)
        
        #3)铺粉车铺粉1:从原点向远端运动,根据行程1移动到指定位置,即中间位置。
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveFar(recoater.m_speed1, recoater.m_travel1)
        log.info("[3] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + recoater.m_travel1, recoater.m_travel1))
        while True:
            #异常:铺粉车到达远限位
            if recoater.m_axis.isFar() :
                log.info("[3] recoater reached [far limit]")
                return False

            newPos = recoater.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if recoater.m_axis.isIdle() :
                #轴动行程1距离,已到位
                if self.isReachedPosition(distance, recoater.m_travel1) :
                    log.info("[3] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)
            
        log.info("[3] recoater moving leave")

        log.info("onMarkStart leave------------")
        return True

    def onMarkStop(self):
        #打印停止
        log.info("onMarkStop enter------------")
        
        log.info("onMarkStop leave------------")
        return True
        
    def onLayerStart(self):
        #层扫描开始
        log.info("onLayerStart enter------------")
        
        log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))
        
        #1)成型缸下降,向下移动指定[层厚距离],首次不下降。
        if not self.first_layer :
            self.first_layer = False    #是否首次
            log.info("[1] self.first_layer: %s" % (self.first_layer))
            
            oldPos = buildPlat.m_axis.getPosition() #起始位置
            buildPlat.m_axis.moveDown(buildPlat.m_speed, buildPlat.m_layerMoveDistance)
            log.info("[1] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + buildPlat.m_layerMoveDistance, buildPlat.m_layerMoveDistance))
            while True:
                #异常:成型缸到达远限位
                if buildPlat.m_axis.isFar() :
                    log.info("[1] buildPlat reached [far limit]")
                    return False

                newPos = buildPlat.m_axis.getPosition() #当前位置
                distance = math.fabs(newPos - oldPos)
                if buildPlat.m_axis.isIdle() :
                    #轴动下移距离,已到位
                    if self.isReachedPosition(distance, buildPlat.m_layerMoveDistance) :
                        log.info("[1] buildPlat reached target position=%f, distance=%f (mm)" % (newPos, distance))
                        break
                    else:
                        return False
                
                time.sleep(0.1)

            log.info("[1] buildPlat moving leave")
 
        log.info("-" * 40)
        
        #2)铺粉车铺粉2,从中间位置移动到远端。
        travel2 = recoater.m_travel - recoater.m_travel1 #[总行程 - 前半程]
        if travel2 > 0 :
            oldPos = recoater.m_axis.getPosition() #起始位置
            recoater.m_axis.moveFar(recoater.m_speed2, travel2)
            log.info("[2] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + travel2, travel2))
            while True:
                #异常:铺粉车到达远限位
                if recoater.m_axis.isFar() :
                    log.info("[2] recoater reached [far limit]")
                    break

                newPos = recoater.m_axis.getPosition() #当前位置
                distance = math.fabs(newPos - oldPos)
                if recoater.m_axis.isIdle() :
                    #轴动行程2距离,已到位
                    if self.isReachedPosition(distance, travel2) :
                        log.info("[2] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                        break
                    else:
                        return False

                time.sleep(0.1)

        log.info("[2] recoater moving leave")
        log.info("-" * 40)

        #3)成型缸下降避让铺粉车,下降一个固定距离,设为10mm
        #是否避让可配置,如果不避让则不下降。
        avoidance = 10 #成型缸避让距离
        oldPos = buildPlat.m_axis.getPosition() #起始位置
        buildPlat.m_axis.moveDown(buildPlat.m_speed, avoidance)
        log.info("[3] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos - avoidance, avoidance))
        while True:
            #异常:成型缸到达0限位
            if buildPlat.m_axis.isFar() :
                log.info("[3] buildPlat reached [far limit]")
                return False

            newPos = buildPlat.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if buildPlat.m_axis.isIdle() :
                #轴动避让距离,已到位
                if self.isReachedPosition(distance, avoidance) :
                    log.info("[3] buildPlat reached target position=%f, distance: %f (mm)" % (newPos, distance))
                    break
                else:
                    return False
            
            time.sleep(0.1)

        log.info("[3] buildPlat moving leave")
        log.info("-" * 40)
        
        #4)铺粉车回程2,从远端移动到中间
        if travel2 > 0 :
            oldPos = recoater.m_axis.getPosition() #起始位置
            recoater.m_axis.moveOrigin(recoater.m_speed2, travel2)
            log.info("[4] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos - travel2, travel2))
            while True:
                #异常:铺粉车到达0限位
                if recoater.m_axis.isOrigin() :
                    log.info("[4] recoater reached [origin limit]")
                    break

                newPos = recoater.m_axis.getPosition() #当前位置
                distance = math.fabs(newPos - oldPos)
                if recoater.m_axis.isIdle() :
                    #轴动行程2距离,已到位
                    if self.isReachedPosition(distance, travel2) : 
                        log.info("[4] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                        break
                    else:
                        return False

                time.sleep(0.1)

            log.info("[4] recoater moving leave")
     
        log.info("-" * 40)
        
        #5)成型缸归位,上升到避让前位置
        oldPos = buildPlat.m_axis.getPosition() #起始位置
        buildPlat.m_axis.moveUp(buildPlat.m_speed, avoidance)
        log.info("[5] buildPlat moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + avoidance, avoidance))
        while True:
            #异常:成型缸到达远限位
            if buildPlat.m_axis.isOrigin() :
                log.info("[5] buildPlat reached [origin limit]")
                return False
        
            newPos = buildPlat.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if buildPlat.m_axis.isIdle() :
                #轴动避让距离,已到位
                if self.isReachedPosition(distance, avoidance) :
                    log.info("[5] buildPlat reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False
            
            time.sleep(0.1)
        
        log.info("[5] buildPlat moving leave")
        log.info("-" * 40)
        
        #6)启动运行扫描期间的动作
        #并发调用,join到主线程
        log.info("[6] run scanning thread enter")
        
        self.scanning_t = threading.Thread(target=PrintFlow.onLayerScanning, args=(self,))
        self.scanning_t.start()

        log.info("[6] run scanning thread leave")

        log.info("onLayerStart leave------------")
        return True
    
    def onLayerScanning(self):
        #层扫描期动作
        log.info("onLayerScanning enter------------")

        #1)粉料缸下降避让铺粉车,粉料缸下降一个固定距离
        avoidance = 5 #粉料缸避让距离
        oldPos = powderBed.m_axis.getPosition() #起始位置
        powderBed.m_axis.moveDown(powderBed.m_speed, avoidance)
        log.info("[1] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + avoidance, avoidance))
        while True:
            #异常:粉料缸到达0限位
            if powderBed.m_axis.isOrigin() :
                log.info("[1] powderbed reached [origin limit]")
                return False

            newPos = powderBed.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if powderBed.m_axis.isIdle() :
                #轴动避让距离,已到位
                if self.isReachedPosition(distance, avoidance) :
                    log.info("[1] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False
            
            time.sleep(0.1)
        
        log.info("[1] powderbed moving leave")
        
        log.info("-" * 40)
        
        #2)铺粉车回程1,从中间移动到原点
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveOrigin(recoater.m_speed1)
        log.info("[2] recoater moving enter: start=%f, final=Origin" % (oldPos))
        while True:
            newPos = recoater.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if recoater.m_axis.isIdle() :
                if recoater.m_axis.isOrigin() :
                    # recoater.setZeroPostion() #强制回零
                    log.info("[2] recoater reached origin=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)
        
        log.info("[2] recoater moving leave")

        log.info("-" * 40)

        #3)粉料缸上粉,按上粉距离向上运动(前面多下降了避让距离,复进是否要加上?)
        restored = powderBed.m_powderDistance + avoidance; #复进距离要加上
        oldPos = powderBed.m_axis.getPosition() #起始位置
        powderBed.m_axis.moveUp(powderBed.m_speed, restored)
        log.info("[3] powderbed moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + restored, restored))
        while True:
            #异常:粉料缸到达远限位
            if powderBed.m_axis.isFar() :
                log.info("[3] powderbed reached [far limit]")
                return False

            newPos = powderBed.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if powderBed.m_axis.isIdle() :
                #轴动上粉复进距离,已到位
                if self.isReachedPosition(distance, restored) :
                    log.info("[3] powderbed reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False
            
            time.sleep(0.1)
        
        log.info("[3] powderbed moving leave")
        
        log.info("-" * 40)
        
        #4)铺粉车铺粉1,从原点向远端运动,根据行程1移动到指定位置,即中间位置。
        oldPos = recoater.m_axis.getPosition() #起始位置
        recoater.m_axis.moveFar(recoater.m_speed1, recoater.m_travel1)
        log.info("[4] recoater moving enter: start=%f, final=%f, travel=%f" % (oldPos, oldPos + recoater.m_travel1, recoater.m_travel1))
        while True:
            #异常:铺粉车到达远限位
            if recoater.m_axis.isFar() :
                log.info("[4] recoater reached [far limit]")
                return False

            newPos = recoater.m_axis.getPosition() #当前位置
            distance = math.fabs(newPos - oldPos)
            if recoater.m_axis.isIdle() :
                #铺粉1行程已到位
                if self.isReachedPosition(distance, recoater.m_travel1) :
                    log.info("[4] recoater reached target position=%f, distance=%f (mm)" % (newPos, distance))
                    break
                else:
                    return False

            time.sleep(0.1)
        log.info("[4] recoater moving leave")

        log.info("onLayerScanning leave------------")
        return True
        
    def onLayerFinish(self):
        #层扫描结束
        log.info("onLayerFinish enter------------")

        log.info("[0] self.scanning_t: %s" % (self.scanning_t))

        #1)等待Layer Scanning线程完成
        if self.scanning_t :
            self.scanning_t.join(timeout = 15) # 设置15秒超时
            log.info("[1] scanning thread timeout.")

        log.info("onLayerFinish leave------------")
        return True
    
    def isReachedPosition(self, distance, travel): 
        # 判断轴动计划和行程是否已到位
        # distance: 轴动距离
        # travel:   计划行程
        EPSILON = 5 #轴位置精度容差,单位(mm)
        #轴动距离-计划行程<=位置容差,已到位
        isReached = (math.fabs(distance - travel) <= EPSILON)
        log.info("    is reached position: %s = |%f - %f| <= %f" % (isReached, distance, travel, EPSILON))
        return isReached
`.split('\n');//以这种形式进行源代码注入可以方便后续维护（只需要复制粘贴），而且缩进和生成的python代码缩进保持一致

  const classPrintFlow = Blockly.Python.provideFunction_(
      'PrintFlow',
      classcode
  );
}

// 创建标准打印流对象
Blockly.Blocks['create_print_flow'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("创建标准打印流对象")
        .appendField(new Blockly.FieldVariable("printFlow"), "VAR_NAME");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("创建一个标准打印流对象，控制打印操作");
    this.setHelpUrl("");
  }
};

// 创建自定义打印流对象
Blockly.Blocks['create_designed_print_flow'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("创建自定义打印流对象")
        .appendField(new Blockly.FieldVariable("printFlow"), "VAR_NAME");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("创建一个自定义打印流对象，控制打印操作");
    this.setHelpUrl("");
  }
};

// 标准打印流模块块
Blockly.Blocks['standard_print_flow_module'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("标准打印流模块")
        .appendField(new Blockly.FieldVariable("printFlow"), "VAR_NAME");

    // 添加所有需要的函数体区域
    this.appendStatementInput("ON_MARK_START_BODY")
        .setCheck(null)
        .appendField("打印启动处理");

    this.appendStatementInput("ON_MARK_STOP_BODY")
        .setCheck(null)
        .appendField("打印停止处理");

    this.appendStatementInput("ON_LAYER_START_BODY")
        .setCheck(null)
        .appendField("层扫描开始处理");

    this.appendStatementInput("ON_LAYER_SCANNING_BODY")
        .setCheck(null)
        .appendField("层扫描期间处理");

    this.appendStatementInput("ON_LAYER_FINISH_BODY")
        .setCheck(null)
        .appendField("层扫描结束处理");
    this.appendDummyInput("EPSILON")
        .appendField("位置精度容差")
        .appendField(new Blockly.FieldNumber(5, 0, 100), "EPSILON")
        .setAlign(Blockly.ALIGN_RIGHT);

    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("标准打印流模块，包含所有固定配置，只需添加自定义处理逻辑");
    this.setHelpUrl("");
  }
};

// 获取打印流对象
Blockly.Blocks['print_flow_get_variable'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("打印流对象")
        .appendField(new Blockly.FieldVariable("printFlow"), "VAR_NAME");
    this.setOutput(true, 'PrintFlow');
    this.setColour(10);
    this.setTooltip("获取已创建的打印流对象");
    this.setHelpUrl("");
  }
};

// 定义打印启动块
Blockly.Blocks['print_flow_mark_start'] = {
  init: function () {
    this.appendValueInput("PRINT_FLOW")
        .setCheck("PrintFlow")
        .appendField("打印流对象");
    this.appendDummyInput()
        .appendField("启动打印");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("启动打印");
    this.setHelpUrl("");
  }
};
// 定义打印停止块
Blockly.Blocks['print_flow_mark_stop'] = {
  init: function () {
    this.appendValueInput("PRINT_FLOW")
        .setCheck("PrintFlow")
        .appendField("打印流对象");
    this.appendDummyInput()
        .appendField("停止打印");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("停止打印");
    this.setHelpUrl("");
  }
};

// 定义层扫描开始块
Blockly.Blocks['print_flow_layer_start'] = {
  init: function () {
    this.appendValueInput("PRINT_FLOW")
        .setCheck("PrintFlow")
        .appendField("打印流对象");
    this.appendDummyInput()
        .appendField("层扫描开始");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("开始新层扫描");
  }
};

// 定义层扫描结束块
Blockly.Blocks['print_flow_layer_finish'] = {
  init: function () {
    this.appendValueInput("PRINT_FLOW")
        .setCheck("PrintFlow")
        .appendField("打印流对象");
    this.appendDummyInput()
        .appendField("层扫描结束");
    this.setInputsInline(true);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(10);
    this.setTooltip("完成当前层扫描");
  }
};

/**
 * 生成Python代码
 */

// 创建标准打印流对象
Blockly.Python.forBlock['create_print_flow'] = function (block) {
  print_flow_definition();//在所有需要使用打印类的块的代码生成函数开头调用这个函数，就可以生成唯一一份打印流定义代码
  var varName = Blockly.Python.nameDB_.getName(
      block.getFieldValue('VAR_NAME'),
      Blockly.VARIABLE_CATEGORY_NAME);
  var code = varName + ` = PrintFlow()
`;
  return wrapWithComments(code,'create_print_flow');
};

// 创建自定义打印流对象
Blockly.Python.forBlock['create_designed_print_flow'] = function (block) {
  var varName = Blockly.Python.nameDB_.getName(
      block.getFieldValue('VAR_NAME'),
      Blockly.VARIABLE_CATEGORY_NAME);
  var code = varName + ` = PrintFlow()
`;
  return wrapWithComments(code,'create_designed_print_flow');
};

// 标准打印流模块代码生成
Blockly.Python.forBlock['standard_print_flow_module'] = function (block) {
  // 导入必要的库
  // Blockly.Python.definitions_['import_math'] = 'import math';
  // Blockly.Python.definitions_['import_time'] = 'import time';
  // Blockly.Python.definitions_['import_random'] = 'import random';
  // Blockly.Python.definitions_['import_datetime'] = 'import datetime';
  // Blockly.Python.definitions_['import_threading'] = 'import threading';

  // 获取变量名
  var varName = Blockly.Python.nameDB_.getName(
      block.getFieldValue('VAR_NAME'),
      Blockly.VARIABLE_CATEGORY_NAME);

  // 基本代码结构
  var code = `log = None

`;

  // 导入P3dDevRTDS
  code += `try:
    import P3dDevRTDS
except ImportError:
    raise ImportError(-1)

`;

    // 初始化日志
  code += `log = P3dDevRTDS.Log('python', 'printFlow')
log.info('enter printFlow Test')
log.info('printFlow start')


`;

  // 导入buildPlat
  code += `try:
    from P3dDevRTDS import buildPlat
except ImportError:
    log.error("buildplatform isn't defined")
    raise ImportError(-1)
if buildPlat.m_axis is None:
    log.error("buildPlat.m_axis isn't defined")
    raise ImportError(-1)

`;

  // 导入recoater
  code += `try:
    from P3dDevRTDS import recoater
except ImportError:
    log.error("recoater isn't defined")
    raise ImportError(-1)
if (recoater.m_axis is None):
    log.error("recoater.m_axis isn't defined")
    raise ImportError(-1)

`;

  // 导入powderBed
  code += `try:
    from P3dDevRTDS import powderBed
except ImportError:
    log.error("powderBed isn't defined")
    raise ImportError(-1)
if (powderBed.m_axis is None):
    log.error("powderBed.m_axis isn't defined")
    raise ImportError(-1)


`;


  // 定义打印流类和创建实例
  code += `class PrintFlow:
`;
  code += `    def __init__(self):
`;
  code += `        self.first_layer = True
`;
  code += `        self.scanning_t = None
`;

  // onMarkStart 方法
  code += `    def onMarkStart(self):
`;

  // 获取用户自定义代码
  var onMarkStartBody = Blockly.Python.statementToCode(block, 'ON_MARK_START_BODY');
  if (onMarkStartBody) {
    code += onMarkStartBody.split('\n').map(line => '    ' + line).join('\n') + '\n\n';
  } else {
    code += `        pass

`;
  }

  // onMarkStop 方法
  code += `    def onMarkStop(self):
`;

  // 获取用户自定义代码
  var onMarkStopBody = Blockly.Python.statementToCode(block, 'ON_MARK_STOP_BODY');
  if (onMarkStopBody) {
    code += onMarkStopBody.split('\n').map(line => '    ' + line).join('\n') + '\n\n';
  } else {
    code += `        pass

`;
  }

  // onLayerStart 方法
  code += `    def onLayerStart(self):
`;

  // 获取用户自定义代码
  var onLayerStartBody = Blockly.Python.statementToCode(block, 'ON_LAYER_START_BODY');
  if (onLayerStartBody) {
    code += onLayerStartBody.split('\n').map(line => '    ' + line).join('\n') + '\n\n';
  } else {
    code += `        pass

`;
  }

  // onLayerScanning 方法
  code += `    def onLayerScanning(self):
`;

  // 获取用户自定义代码
  var onLayerScanningBody = Blockly.Python.statementToCode(block, 'ON_LAYER_SCANNING_BODY');
  if (onLayerScanningBody) {
    code += onLayerScanningBody.split('\n').map(line => '    ' + line).join('\n') + '\n\n';
  } else {
    code += `        pass

`;
  }

  // onLayerFinish 方法
  code += `    def onLayerFinish(self):
`;

  // 获取用户自定义代码
  var onLayerFinishBody = Blockly.Python.statementToCode(block, 'ON_LAYER_FINISH_BODY');
  if (onLayerFinishBody) {
    code += onLayerFinishBody.split('\n').map(line => '    ' + line).join('\n') + '\n\n';
  } else {
    code += `        pass

`;
  }

  var epsilonValue = block.getFieldValue('EPSILON') || '5';

  const template = `
    def isReachedPosition(self, distance, travel):
        # 判断轴动计划和行程是否已到位
        # distance: 轴动距离
        # travel:   计划行程
        EPSILON = {{EPSILON_VALUE}} #轴位置精度容差,单位(mm)
        #轴动距离-计划行程<=位置容差,已到位
        isReached = (math.fabs(distance - travel) <= EPSILON)
        log.info("    is reached position: %s = |%f - %f| <= %f" % (isReached, distance, travel, EPSILON))
        return isReached
`;

// 动态替换EPSILON值
  const isReachedPositionCode = template.replace('{{EPSILON_VALUE}}',epsilonValue );
  code += isReachedPositionCode;


  return wrapWithComments(code, 'standard_print_flow_module');
};

// 获取打印流对象
Blockly.Python.forBlock['print_flow_get_variable'] = function (block) {
  // 使用Blockly内置的变量名处理系统
  var varName = Blockly.Python.nameDB_.getName(
      block.getFieldValue('VAR_NAME'),
      Blockly.VARIABLE_CATEGORY_NAME);
  return [varName, Blockly.Python.ORDER_ATOMIC];
};

// 打印启动
Blockly.Python.forBlock['print_flow_mark_start'] = function (block) {
  var printFlow = Blockly.Python.valueToCode(block, 'PRINT_FLOW',
      Blockly.Python.ORDER_MEMBER) || 'printFlow';
  var code = printFlow + '.onMarkStart()\n';
  return wrapWithComments(code, 'print_flow_mark_start')
};

// 打印停止
Blockly.Python.forBlock['print_flow_mark_stop'] = function (block) {
  var printFlow = Blockly.Python.valueToCode(block, 'PRINT_FLOW',
      Blockly.Python.ORDER_MEMBER) || 'printFlow';
  var code = printFlow + '.onMarkStop()\n';
  return wrapWithComments(code, 'print_flow_mark_stop')
};

// 层扫描开始
Blockly.Python.forBlock['print_flow_layer_start'] = function (block) {
  var printFlow = Blockly.Python.valueToCode(block, 'PRINT_FLOW',
      Blockly.Python.ORDER_MEMBER) || 'printFlow';
  var code = printFlow + '.onLayerStart()\n';
  return wrapWithComments(code, 'print_flow_layer_start')
};

// 层扫描结束
Blockly.Python.forBlock['print_flow_layer_finish'] = function (block) {
  var printFlow = Blockly.Python.valueToCode(block, 'PRINT_FLOW',
      Blockly.Python.ORDER_MEMBER) || 'printFlow';
  var code = printFlow + '.onLayerFinish()\n';
  return wrapWithComments(code, 'print_flow_layer_finish')
};
