//回原点
Blockly.Blocks['axis_action_v2_back_to_origin'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("回原点 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离(可选)")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制轴回原点");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};

Blockly.Python.forBlock['axis_action_v2_back_to_origin'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_back_to_origin,speed=${speed},distance=${distance}')`;
    var params = '{SPEED}'
    if(distance!=='')params+=', '+'{DISTANCE}';
    var actionCode = '{BLOCK_INSTANCE}.'+'moveOrigin('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};

//上粉运动
Blockly.Blocks['axis_action_v2_power_up'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("上粉运动 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制粉料缸上粉运动");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_power_up'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_power_up,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveUp('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};

//铺粉运动1
Blockly.Blocks['axis_action_v2_power_move_1'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("铺粉运动1 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制铺粉车铺粉运动1");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_power_move_1'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_power_move_1,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveFar('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};


//铺粉运动2
Blockly.Blocks['axis_action_v2_power_move_2'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("铺粉运动2 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制铺粉车铺粉运动2");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_power_move_2'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_power_move_2,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveFar('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};

//层移下降
Blockly.Blocks['axis_action_v2_layer_descend'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("层移下降 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制成型缸层级下降");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_layer_descend'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_layer_descend,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveDown('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};


//回程运动2
Blockly.Blocks['axis_action_v2_back_2'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("回程运动2 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制铺粉车回程运动2");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_back_2'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_descend_avoid,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveOrigin('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};


//避让归位
Blockly.Blocks['axis_action_v2_avoid_back'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("避让归位 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制成型缸避让归位");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_avoid_back'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_descend_avoid,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveUp('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};

//下降避让
Blockly.Blocks['axis_action_v2_descend_avoid'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("下降避让 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制成型缸下降避让");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_descend_avoid'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_descend_avoid,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveDown('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};

//回程运动1
Blockly.Blocks['axis_action_v2_back_1'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("回程运动1 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制铺粉车回程运动1");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_back_1'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_descend_avoid,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveOrigin('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};

//复进上粉
Blockly.Blocks['axis_action_v2_up_again_power'] = {
    init: function () {
        this.appendValueInput("SPEED")
            .appendField("复进上粉 速度")
            .setCheck("Number");
        this.appendValueInput("DISTANCE")
            .appendField("距离")
            .setCheck("Number");
        this.appendValueInput("CHECK")
            .setCheck("moveCheck")
            .appendField("检查块（可选）");
        this.setInputsInline(false);
        this.setColour(220);
        this.setTooltip("控制铺粉车复进上粉");
        this.setHelpUrl("");
        this.setOutput(true,"moveType");
    }
};


Blockly.Python.forBlock['axis_action_v2_up_again_power'] = function (block) {
    var checkCode = Blockly.Python.valueToCode(block, 'CHECK', Blockly.Python.ORDER_NONE) || '';
    var speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '';
    var distance = Blockly.Python.valueToCode(block, 'DISTANCE', Blockly.Python.ORDER_ATOMIC) || '';
    var oldPosCode = 'oldPos = {BLOCK_INSTANCE}.getPosition()';
    var logCode = `log.info('axis_action_v2_descend_avoid,speed=${speed},distance=${distance}')`;
    var params = '{SPEED},{DISTANCE}'
    var actionCode = '{BLOCK_INSTANCE}.'+'moveOrigin('+params+')';
    if (checkCode) {
        checkCode = checkCode.replace('{SPEED}', speed);
        checkCode = checkCode.replace('{DISTANCE}', distance);
    }
    var code = oldPosCode +'\n'+ logCode +'\n'+ actionCode +'\n'+ checkCode;
    code = code.replace('{SPEED}',speed)
    code = code.replace('{DISTANCE}',distance)
    return [code,Blockly.Python.ORDER_NONE];
};