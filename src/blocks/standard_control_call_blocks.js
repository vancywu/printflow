//运动逻辑控制块 - onMarkStart
Blockly.Blocks['onMarkStart0_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("运动提示.输出[启动前进入]调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};


Blockly.Blocks['onMarkStart1_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.回到原点调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onMarkStart2_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("粉料缸.上粉运动调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onMarkStart3_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.铺粉动作调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onMarkStart4_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("运动提示.输出[启动前退出]调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

//运动逻辑控制块 - onLayerStart
Blockly.Blocks['onLayerStart0_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("运动提示.输出[层扫前进入]调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart1_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("成型缸.层移下降调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart2_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.铺粉运动调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart3_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("成型缸.下降避让调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart4_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("铺粉车.回程运动调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart5_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("成型缸.避让归位调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};

Blockly.Blocks['onLayerStart6_call'] = {
    init: function () {
        this.setInputsInline(true);
        this.appendDummyInput()
            .appendField("运行提示.输出[层扫前退出]调用块");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(200);
    }
};



//python代码生成逻辑
//运动逻辑控制块 - onMarkStart
Blockly.Python.forBlock['onMarkStart0_call'] = function (block) {
    var code=`onMarkStart0(self)`
    return code;
};


Blockly.Python.forBlock['onMarkStart1_call'] = function (block) {
    var code=`
if onMarkStart1(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onMarkStart2_call'] = function (block) {
    var code=`
if onMarkStart2(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onMarkStart3_call'] = function (block) {
    var code=`
if onMarkStart3(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onMarkStart4_call'] = function (block) {
    var code=`
if onMarkStart4(self) is True:
    return True
`
    return code;
};

//python代码生成逻辑
//运动逻辑控制块 - onLayerStart
Blockly.Python.forBlock['onLayerStart0_call'] = function (block) {
    var code=`onLayerStart0(self)`
    return code;
};

Blockly.Python.forBlock['onLayerStart1_call'] = function (block) {
    var code=`
if onLayerStart1(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onLayerStart2_call'] = function (block) {
    var code=`
if onLayerStart2(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onLayerStart3_call'] = function (block) {
    var code=`
if onLayerStart3(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onLayerStart4_call'] = function (block) {
    var code=`
if onLayerStart4(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onLayerStart5_call'] = function (block) {
    var code=`
if onLayerStart5(self) is False:
    return False
`
    return code;
};

Blockly.Python.forBlock['onLayerStart6_call'] = function (block) {
    var code=`
if onLayerStart6(self) is True:
    return True
`
    return code;
};