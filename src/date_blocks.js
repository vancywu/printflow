/**
 * 日期与时间类的块定义
 */

// 获取当前日期时间块
Blockly.Blocks['date_current'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("当前日期和时间");
        this.setOutput(true, "Date");
        this.setColour(290);
        this.setTooltip("获取当前的日期和时间");
        this.setHelpUrl("");
    }
};

Blockly.Python.forBlock['date_current'] = function (block) {
    return ['datetime.datetime.now()', Blockly.Python.ORDER_FUNCTION_CALL];
};

// 获取日期组件块
Blockly.Blocks['date_get_components'] = {
    init: function () {
        this.appendValueInput("DATE")
            .setCheck("Date")
            .appendField("从日期");
        this.appendDummyInput()
            .appendField("获取")
            .appendField(new Blockly.FieldDropdown([
                ["年", "YEAR"],
                ["月", "MONTH"],
                ["日", "DAY"],
                ["小时", "HOUR"],
                ["分钟", "MINUTE"],
                ["秒", "SECOND"]
            ]), "COMPONENT");
        this.setOutput(true, "Number");
        this.setColour(290);
        this.setTooltip("从日期对象中获取特定的时间组件");
        this.setHelpUrl("");
    }
};

Blockly.Python.forBlock['date_get_components'] = function (block) {
    const date = Blockly.Python.valueToCode(block, 'DATE', Blockly.Python.ORDER_MEMBER) || 'datetime.datetime.now()';
    const component = block.getFieldValue('COMPONENT');
    let code = '';

    switch (component) {
        case 'YEAR':
            code = `${date}.year`;
            break;
        case 'MONTH':
            code = `${date}.month`;
            break;
        case 'DAY':
            code = `${date}.day`;
            break;
        case 'HOUR':
            code = `${date}.hour`;
            break;
        case 'MINUTE':
            code = `${date}.minute`;
            break;
        case 'SECOND':
            code = `${date}.second`;
            break;
    }

    return [code, Blockly.Python.ORDER_MEMBER];
};

// 格式化日期块
Blockly.Blocks['date_format'] = {
    init: function () {
        this.appendValueInput("DATE")
            .setCheck("Date")
            .appendField("格式化日期");
        this.appendDummyInput()
            .appendField("为")
            .appendField(new Blockly.FieldDropdown([
                ["YYYY-MM-DD", "YMD"],
                ["MM/DD/YYYY", "MDY"],
                ["DD/MM/YYYY", "DMY"],
                ["YYYY-MM-DD HH:MM:SS", "FULL"]
            ]), "FORMAT");
        this.setOutput(true, "String");
        this.setColour(290);
        this.setTooltip("将日期格式化为指定的字符串格式");
        this.setHelpUrl("");
    }
};

Blockly.Python.forBlock['date_format'] = function (block) {
    const date = Blockly.Python.valueToCode(block, 'DATE', Blockly.Python.ORDER_MEMBER) || 'datetime.datetime.now()';
    const format = block.getFieldValue('FORMAT');
    let formatString = '';

    switch (format) {
        case 'YMD':
            formatString = '%Y-%m-%d';
            break;
        case 'MDY':
            formatString = '%m/%d/%Y';
            break;
        case 'DMY':
            formatString = '%d/%m/%Y';
            break;
        case 'FULL':
            formatString = '%Y-%m-%d %H:%M:%S';
            break;
        default:
            formatString = '%Y-%m-%d';
    }

    return [`${date}.strftime('${formatString}')`, Blockly.Python.ORDER_FUNCTION_CALL];
};

// 设置日期块
Blockly.Blocks['date_set'] = {
    init: function () {
        this.appendDummyInput()
            .appendField("创建日期");
        this.appendValueInput("YEAR")
            .setCheck("Number")
            .appendField("年");
        this.appendValueInput("MONTH")
            .setCheck("Number")
            .appendField("月");
        this.appendValueInput("DAY")
            .setCheck("Number")
            .appendField("日");
        this.appendValueInput("HOUR")
            .setCheck("Number")
            .appendField("时");
        this.appendValueInput("MINUTE")
            .setCheck("Number")
            .appendField("分");
        this.appendValueInput("SECOND")
            .setCheck("Number")
            .appendField("秒");
        this.setOutput(true, "Date");
        this.setColour(290);
        this.setTooltip("创建一个新的日期对象，使用指定的年、月、日、时、分、秒");
        this.setHelpUrl("");
        this.setInputsInline(false);
    }
};

Blockly.Python.forBlock['date_set'] = function (block) {
    const year = Blockly.Python.valueToCode(block, 'YEAR', Blockly.Python.ORDER_ATOMIC) || '2023';
    const month = Blockly.Python.valueToCode(block, 'MONTH', Blockly.Python.ORDER_ATOMIC) || '1';
    const day = Blockly.Python.valueToCode(block, 'DAY', Blockly.Python.ORDER_ATOMIC) || '1';
    const hour = Blockly.Python.valueToCode(block, 'HOUR', Blockly.Python.ORDER_ATOMIC) || '0';
    const minute = Blockly.Python.valueToCode(block, 'MINUTE', Blockly.Python.ORDER_ATOMIC) || '0';
    const second = Blockly.Python.valueToCode(block, 'SECOND', Blockly.Python.ORDER_ATOMIC) || '0';

    return [`datetime.datetime(${year}, ${month}, ${day}, ${hour}, ${minute}, ${second})`, Blockly.Python.ORDER_FUNCTION_CALL];
};

// 计算日期差值块
Blockly.Blocks['date_diff'] = {
    init: function () {
        this.appendValueInput("DATE1")
            .setCheck("Date")
            .appendField("计算从");
        this.appendValueInput("DATE2")
            .setCheck("Date")
            .appendField("到");
        this.appendDummyInput()
            .appendField("的差值，以")
            .appendField(new Blockly.FieldDropdown([
                ["毫秒", "MILLISECONDS"],
                ["秒", "SECONDS"],
                ["分钟", "MINUTES"],
                ["小时", "HOURS"],
                ["天", "DAYS"]
            ]), "UNIT")
            .appendField("为单位");
        this.setOutput(true, "Number");
        this.setColour(290);
        this.setTooltip("计算两个日期之间的差值，以指定的时间单位表示");
        this.setHelpUrl("");
    }
};

Blockly.Python.forBlock['date_diff'] = function (block) {
    const date1 = Blockly.Python.valueToCode(block, 'DATE1', Blockly.Python.ORDER_MEMBER) || 'datetime.datetime.now()';
    const date2 = Blockly.Python.valueToCode(block, 'DATE2', Blockly.Python.ORDER_MEMBER) || 'datetime.datetime.now()';
    const unit = block.getFieldValue('UNIT');

    let code = '';
    switch (unit) {
        case 'MILLISECONDS':
            code = `int(abs((${date2} - ${date1}).total_seconds() * 1000))`;
            break;
        case 'SECONDS':
            code = `int(abs((${date2} - ${date1}).total_seconds()))`;
            break;
        case 'MINUTES':
            code = `int(abs((${date2} - ${date1}).total_seconds() / 60))`;
            break;
        case 'HOURS':
            code = `int(abs((${date2} - ${date1}).total_seconds() / 3600))`;
            break;
        case 'DAYS':
            code = `abs((${date2} - ${date1}).days)`;
            break;
        default:
            code = `int(abs((${date2} - ${date1}).total_seconds()))`;
    }

    return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};
