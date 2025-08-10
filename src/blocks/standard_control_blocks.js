//运动逻辑控制块 - onMarkStart
Blockly.Blocks['onMarkStart0'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("运动提示.输出[启动前进入]");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onMarkStart1'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.回到原点");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onMarkStart2'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("粉料缸.上粉运动");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onMarkStart3'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.铺粉动作1");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onMarkStart4'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("运动提示.输出[启动前退出]");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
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
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart1'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("成型缸.层移下降");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart2'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.铺粉运动");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart3'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("成型缸.下降避让");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart4'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.回程运动");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart5'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("成型缸.避让归位");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart6'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("并发调用");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart7'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("运行提示.输出[层扫前退出]");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

//python代码生成逻辑
//运动逻辑控制块 - onMarkStart
Blockly.Python.forBlock['onMarkStart0'] = function (block) {
    var code=`
#打印启动
self.log.info("onMarkStart enter------------")

self.first_layer= True 
self.scanning_t = None
self.log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))
`
    return code;
};

Blockly.Python.forBlock['onMarkStart1'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onMarkStart2'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onMarkStart3'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onMarkStart4'] = function (block) {
    var code=`
self.log.info("onMarkStart leave------------")
return True
`
    return code;
};

//python代码生成逻辑
//运动逻辑控制块 - onLayerStart
Blockly.Python.forBlock['onLayerStart0'] = function (block) {
    var code=`
#层扫描开始
self.log.info("onLayerStart enter------------")

self.log.info("[0] self.first_layer: %s, scanning_t: %s" % (self.first_layer, self.scanning_t))
`
    return code;
};

Blockly.Python.forBlock['onLayerStart1'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onLayerStart2'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onLayerStart3'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onLayerStart4'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onLayerStart5'] = function (block) {
    var code=`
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
    return code;
};

Blockly.Python.forBlock['onLayerStart6'] = function (block) {
    var code=`
#6)启动运行扫描期间的动作
#并发调用,join到主线程
self.log.info("[6] run scanning thread enter")

self.scanning_t = threading.Thread(target=PrintFlow.onLayerScanning, args=(self,))
self.scanning_t.start()

self.log.info("[6] run scanning thread leave")

self.log.info("onLayerStart leave------------")
return True
`
    return code;
};

Blockly.Python.forBlock['onLayerStart7'] = function (block) {
    var code=`
self.log.info("onLayerStart leave------------")
return True
`
    return code;
};