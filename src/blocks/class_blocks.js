/**
 * 面向对象编程类块定义
 */

// 定义类块
Blockly.Blocks['class_definition'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("定义类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME");
    this.appendStatementInput("METHODS")
      .setCheck(null)
      .appendField("方法和属性");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义一个新的类");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_definition'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');
  const methods = Blockly.Python.statementToCode(block, 'METHODS') || '    pass\n';

  // 生成Python类定义
  let code = `class ${className}:\n`;
  code += methods;
  return code;
};

// 定义类方法块
Blockly.Blocks['class_method'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("方法")
      .appendField(new Blockly.FieldTextInput("my_method"), "METHOD_NAME");
    this.appendDummyInput()
      .appendField("参数")
      .appendField(new Blockly.FieldTextInput("self"), "PARAMS");
    this.appendStatementInput("METHOD_BODY")
      .setCheck(null);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("在类中定义一个方法");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_method'] = function (block) {
  const methodName = block.getFieldValue('METHOD_NAME');
  const params = block.getFieldValue('PARAMS');
  const body = Blockly.Python.statementToCode(block, 'METHOD_BODY') || '    pass\n';

  // 生成Python方法定义
  let code = `def ${methodName}(${params}):\n`;
  code += body;
  return code;
};

// 定义构造函数块
Blockly.Blocks['class_constructor'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("构造函数 __init__");
    this.appendDummyInput()
      .appendField("参数")
      .appendField(new Blockly.FieldTextInput("self"), "PARAMS");
    this.appendStatementInput("CONSTRUCTOR_BODY")
      .setCheck(null);
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("在类中定义构造函数");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_constructor'] = function (block) {
  const params = block.getFieldValue('PARAMS');
  const body = Blockly.Python.statementToCode(block, 'CONSTRUCTOR_BODY') || '    pass\n';

  // 生成Python构造函数
  let code = `def __init__(${params}):\n`;
  code += body;
  return code;
};

// 设置实例属性块
Blockly.Blocks['class_property_set'] = {
  init: function () {
    this.appendValueInput("VALUE")
      .setCheck(null)
      .appendField("设置属性")
      .appendField(new Blockly.FieldTextInput("my_property"), "PROPERTY_NAME")
      .appendField("=");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("设置类实例的属性值");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_property_set'] = function (block) {
  const propertyName = block.getFieldValue('PROPERTY_NAME');
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_ATOMIC) || 'None';

  // 生成Python属性设置代码
  return `self.${propertyName} = ${value}\n`;
};

// 创建类实例块
Blockly.Blocks['class_instantiate'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("创建")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("的实例");
    this.appendDummyInput()
      .appendField("参数")
      .appendField(new Blockly.FieldTextInput(""), "ARGS");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("创建类的新实例");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_instantiate'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');
  const args = block.getFieldValue('ARGS');

  // 生成Python实例创建代码
  return [`${className}(${args})`, Blockly.Python.ORDER_FUNCTION_CALL];
};

// 调用实例方法块
Blockly.Blocks['class_method_call'] = {
  init: function () {
    this.appendValueInput("INSTANCE")
      .setCheck(null)
      .appendField("调用");
    this.appendDummyInput()
      .appendField("的方法")
      .appendField(new Blockly.FieldTextInput("my_method"), "METHOD_NAME");
    this.appendDummyInput()
      .appendField("参数")
      .appendField(new Blockly.FieldTextInput(""), "ARGS");
    this.setOutput(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("调用类实例的方法");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_method_call'] = function (block) {
  const instance = Blockly.Python.valueToCode(block, 'INSTANCE', Blockly.Python.ORDER_MEMBER) || 'obj';
  const methodName = block.getFieldValue('METHOD_NAME');
  const args = block.getFieldValue('ARGS');

  // 生成Python方法调用代码
  return [`${instance}.${methodName}(${args})`, Blockly.Python.ORDER_FUNCTION_CALL];
};

// 获取实例属性块
Blockly.Blocks['class_property_get'] = {
  init: function () {
    this.appendValueInput("INSTANCE")
      .setCheck(null)
      .appendField("获取");
    this.appendDummyInput()
      .appendField("的属性")
      .appendField(new Blockly.FieldTextInput("my_property"), "PROPERTY_NAME");
    this.setOutput(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("获取类实例的属性值");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_property_get'] = function (block) {
  const instance = Blockly.Python.valueToCode(block, 'INSTANCE', Blockly.Python.ORDER_MEMBER) || 'obj';
  const propertyName = block.getFieldValue('PROPERTY_NAME');

  // 生成Python获取属性代码
  return [`${instance}.${propertyName}`, Blockly.Python.ORDER_MEMBER];
};

// 继承类定义块
Blockly.Blocks['class_inheritance'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("定义类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME");
    this.appendDummyInput()
      .appendField("继承自")
      .appendField(new Blockly.FieldTextInput("ParentClass"), "PARENT_CLASS");
    this.appendStatementInput("METHODS")
      .setCheck(null)
      .appendField("方法和属性");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义一个继承自父类的新类");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_inheritance'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');
  const parentClass = block.getFieldValue('PARENT_CLASS');
  const methods = Blockly.Python.statementToCode(block, 'METHODS') || '    pass\n';

  // 生成Python带继承的类定义
  let code = `class ${className}(${parentClass}):\n`;
  code += methods;
  return code;
}; 