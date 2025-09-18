/**
 * Python 面向对象积木
 */
function wrapWithComments(code, blockType) {
  return `#BLOCKLY START:${blockType}#${code}#BLOCKLY END:${blockType}#`;
}

// ------------------------
// 工具函数
// ------------------------

// 规范化代码行
function normalizeLines(code) {
  if (!code) return [];
  return code
    .split('\n')
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

// 去除行首缩进
function stripLeadingIndent(text) {
  if (!text) return '';
  return text.replace(/^[\t ]+/gm, '');
}

// 取得语言级缩进
function getIndent() {
  return (typeof Blockly !== 'undefined' && Blockly.Python && Blockly.Python.INDENT) ? Blockly.Python.INDENT : '    ';
}

// 从链式输入构建参数列表
function buildParamsFromChain(block, inputName, implicitKind) {
  const params = [];
  let item = block.getInputTargetBlock(inputName);
  while (item) {
    const kind = item.getFieldValue('KIND') || 'positional';
    const name = (item.getFieldValue('NAME') || '').trim();
    const type = (item.getFieldValue('TYPE') || '').trim();
    const dflt = (item.getFieldValue('DEFAULT') || '').trim();

    if (kind === 'vararg') {
      if (name) params.push(`*${name}`);
    } else if (kind === 'kwarg') {
      if (name) params.push(`**${name}`);
    } else {
      let s = name || 'arg';
      if (type) s += `: ${type}`;
      if (dflt) s += ` = ${dflt}`;
      params.push(s);
    }

    item = item.nextConnection && item.nextConnection.targetBlock();
  }

  if (implicitKind === 'self') {
    params.unshift('self');
  } else if (implicitKind === 'cls') {
    params.unshift('cls');
  }

  return params.join(', ');
}

// ------------------------
// 基础片段块
// ------------------------

// 装饰器（类/方法均可用）
Blockly.Blocks['py_decorator'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("装饰器 @")
      .appendField(new Blockly.FieldTextInput("dataclass"), "DEC_EXPR");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("添加一个装饰器（不包含@）");
  }
};

Blockly.Python.forBlock['py_decorator'] = function (block) {
  const expr = block.getFieldValue('DEC_EXPR') || '';
  if (!expr) return '';
  let code = `@${expr}\n`;
  return wrapWithComments(code,'py_decorator');
};

// 基类/混入条目
Blockly.Blocks['py_base_item'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("基类/混入")
      .appendField(new Blockly.FieldTextInput("Base"), "BASE_EXPR");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("添加一个基类或混入（逗号由系统拼接）");
  }
};

Blockly.Python.forBlock['py_base_item'] = function (block) {
  const expr = block.getFieldValue('BASE_EXPR') || '';
  let code = expr ? expr + '\n' : '';
  return wrapWithComments(code,'py_base_item');
};

// 参数项（用于 __init__ 与 方法定义）
Blockly.Blocks['py_param_item'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("参数")
      .appendField(new Blockly.FieldDropdown([
        ["位置", "positional"],
        ["*可变", "vararg"],
        ["**关键字", "kwarg"]
      ]), "KIND")
      .appendField("名称")
      .appendField(new Blockly.FieldTextInput("arg"), "NAME")
      .appendField("类型")
      .appendField(new Blockly.FieldTextInput(""), "TYPE")
      .appendField("默认值")
      .appendField(new Blockly.FieldTextInput(""), "DEFAULT");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义一个参数，可选类型和默认值。'*可变' 生成 *name，'**关键字' 生成 **name。");
  }
};

Blockly.Python.forBlock['py_param_item'] = function (_block) { return ''; };

// 类变量
Blockly.Blocks['py_class_var'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("类变量 名称")
      .appendField(new Blockly.FieldTextInput("class_var"), "NAME")
      .appendField("类型")
      .appendField(new Blockly.FieldTextInput(""), "TYPE");
    this.appendValueInput('VALUE')
      .setCheck(null)
      .appendField("=");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义类变量，可选类型注解");
  }
};

Blockly.Python.forBlock['py_class_var'] = function (block) {
  const name = block.getFieldValue('NAME') || 'class_var';
  const type = (block.getFieldValue('TYPE') || '').trim();
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || 'None';
  const annotated = type ? `${name}: ${type}` : name;
  let code = `${annotated} = ${value}\n`;
  return wrapWithComments(code,'py_class_var');
};

// __init__
Blockly.Blocks['py_init_def'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("构造函数 __init__");
    this.appendStatementInput('PARAMS')
      .appendField("参数");
    this.appendStatementInput('BODY')
      .appendField("函数体");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义 __init__ 方法，自动包含 self");
  }
};

Blockly.Python.forBlock['py_init_def'] = function (block) {
  const params = buildParamsFromChain(block, 'PARAMS', 'self');
  let body = Blockly.Python.statementToCode(block, 'BODY') || '';
  if (!body.trim()) body = getIndent() + 'pass\n';
  let code = `\ndef __init__(${params}):\n${body}`;
  return wrapWithComments(code,'py_init_def');
};

// 方法定义
Blockly.Blocks['py_method_def'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("方法名")
      .appendField(new Blockly.FieldTextInput("method"), "METHOD_NAME")
      .appendField("类型")
      .appendField(new Blockly.FieldDropdown([
        ["实例方法", "instance"],
        ["类方法", "class"],
        ["静态方法", "static"]
      ]), "METHOD_KIND")
      .appendField("返回类型")
      .appendField(new Blockly.FieldTextInput(""), "RET_TYPE");
    this.appendStatementInput('DECORATORS')
      .appendField("附加装饰器");
    this.appendStatementInput('PARAMS')
      .appendField("参数");
    this.appendStatementInput('BODY')
      .appendField("函数体");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义方法，支持实例/类/静态方法与装饰器");
  }
};

Blockly.Python.forBlock['py_method_def'] = function (block) {
  const name = block.getFieldValue('METHOD_NAME') || 'method';
  const kind = block.getFieldValue('METHOD_KIND') || 'instance';
  const ret = (block.getFieldValue('RET_TYPE') || '').trim();

  let decos = '';
  if (kind === 'class') decos += '@classmethod\n';
  if (kind === 'static') decos += '@staticmethod\n';
  decos += stripLeadingIndent(Blockly.Python.statementToCode(block, 'DECORATORS') || '');

  const implicit = kind === 'class' ? 'cls' : (kind === 'instance' ? 'self' : undefined);
  const params = buildParamsFromChain(block, 'PARAMS', implicit);

  let body = Blockly.Python.statementToCode(block, 'BODY') || '';
  if (!body.trim()) body = getIndent() + 'pass\n';

  const retAnn = ret ? ` -> ${ret}` : '';
  let code = `\n${decos}def ${name}(${params})${retAnn}:\n${body}`;
  return wrapWithComments(code,'py_method_def');
};

// @property getter
Blockly.Blocks['py_property_getter'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("属性 getter 名称")
      .appendField(new Blockly.FieldTextInput("name"), "PROP_NAME")
      .appendField("返回类型")
      .appendField(new Blockly.FieldTextInput(""), "RET_TYPE");
    this.appendStatementInput('BODY')
      .appendField("函数体");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("创建只读属性，自动添加 @property 装饰器");
  }
};

Blockly.Python.forBlock['py_property_getter'] = function (block) {
  const name = block.getFieldValue('PROP_NAME') || 'name';
  const ret = (block.getFieldValue('RET_TYPE') || '').trim();
  let body = Blockly.Python.statementToCode(block, 'BODY') || '';
  if (!body.trim()) body = getIndent() + 'pass\n';
  const retAnn = ret ? ` -> ${ret}` : '';
  let code = `\n@property\ndef ${name}(self)${retAnn}:\n${body}`;
  return wrapWithComments(code,'py_property_getter');
};

// @<name>.setter
Blockly.Blocks['py_property_setter'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("属性 setter 名称")
      .appendField(new Blockly.FieldTextInput("name"), "PROP_NAME")
      .appendField("值参数名")
      .appendField(new Blockly.FieldTextInput("value"), "VAL_NAME")
      .appendField("值类型")
      .appendField(new Blockly.FieldTextInput(""), "VAL_TYPE");
    this.appendStatementInput('BODY')
      .appendField("函数体");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("创建可写属性的 setter 方法");
  }
};

Blockly.Python.forBlock['py_property_setter'] = function (block) {
  const name = block.getFieldValue('PROP_NAME') || 'name';
  const valName = block.getFieldValue('VAL_NAME') || 'value';
  const valType = (block.getFieldValue('VAL_TYPE') || '').trim();
  let param = valName;
  if (valType) param += `: ${valType}`;
  let body = Blockly.Python.statementToCode(block, 'BODY') || '';
  if (!body.trim()) body = getIndent() + 'pass\n';
  let code = `\n@${name}.setter\ndef ${name}(self, ${param}):\n${body}`;
  return wrapWithComments(code,'py_property_setter');
};

// return 语句
Blockly.Blocks['py_return'] = {
  init: function () {
    this.appendValueInput('VALUE')
      .setCheck(null)
      .appendField("返回");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("返回一个值");
  }
};

Blockly.Python.forBlock['py_return'] = function (block) {
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || '';
  let code = value ? `return ${value}\n` : 'return\n';
  return wrapWithComments(code,'py_return');
};

// 类定义（聚合：装饰器 / 基类 / 成员）
Blockly.Blocks['py_class_def'] = {
  init: function () {
    this.appendDummyInput('HEADER')
      .appendField("定义类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME");
    this.appendStatementInput('DECORATORS')
      .appendField("类装饰器");
    this.appendStatementInput('BASES')
      .appendField("基类/混入");
    this.appendStatementInput('BODY')
      .appendField("类成员");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义一个 Python 类，支持装饰器、继承、类变量、方法、属性");
  }
};

Blockly.Python.forBlock['py_class_def'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME') || 'MyClass';
  const decos = stripLeadingIndent((Blockly.Python.statementToCode(block, 'DECORATORS') || '').trimEnd());
  const basesLines = normalizeLines(Blockly.Python.statementToCode(block, 'BASES'));
  const bases = basesLines.length > 0 ? `(${basesLines.join(', ')})` : '';

  let body = Blockly.Python.statementToCode(block, 'BODY') || '';
  if (!body.trim()) body = getIndent() + 'pass\n';
  const lines = [];
  if (decos) lines.push(decos);
  lines.push(`class ${className}${bases}:`);
  lines.push(body);
  let code = lines.join('\n');
  return wrapWithComments(code,'py_class_def');
};

// ------------------------
// 运行期/对象使用（新实现）
// ------------------------

// 自引用
Blockly.Blocks['py_self'] = {
  init: function () {
    this.appendDummyInput().appendField("self");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("当前实例 self");
  }
};

Blockly.Python.forBlock['py_self'] = function () { return ["self", Blockly.Python.ORDER_ATOMIC]; };

// 变形器：调用参数容器与条目
Blockly.Blocks['py_arg_container'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput().appendField("调用参数");
    this.appendStatementInput('ARGS');
    this.setTooltip("添加调用参数");
    this.contextMenu = false;
  }
};

Blockly.Blocks['py_call_arg_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput().appendField("参数");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("一个调用参数");
    this.contextMenu = false;
  }
};

// 输出模式设置
Blockly.Blocks['py_output_mode_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("保存返回值")
      .appendField(new Blockly.FieldCheckbox('TRUE'), 'HAS_OUTPUT');
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("设置是否以表达式输出");
    this.contextMenu = false;
  }
};

// 实例化并赋值
Blockly.Blocks['py_new_instance_assign'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("创建")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("实例 ->")
      .appendField(new Blockly.FieldVariable("my_instance"), "VAR_NAME");
    this.paramCount_ = 0;
    this.setMutator(new Blockly.icons.MutatorIcon(['py_call_arg_item'], this));
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("创建类实例并赋值给变量");
    this.updateParams_();
  },
  updateParams_: function () {
    // 移除旧参数
    for (let i = 0; i < this.inputList.length; i++) {
      const input = this.inputList[i];
      if (input.name && input.name.startsWith('ARG')) { this.removeInput(input.name); i--; }
    }
    // 添加参数输入
    for (let i = 0; i < this.paramCount_; i++) {
      this.appendValueInput('ARG' + i)
        .setCheck(null)
        .setAlign(Blockly.ALIGN_RIGHT)
        .appendField(i === 0 ? "参数：" : ",");
    }
  },
  decompose: function (workspace) {
    const container = workspace.newBlock('py_arg_container');
    container.initSvg();
    let conn = container.getInput('ARGS').connection;
    for (let i = 0; i < this.paramCount_; i++) {
      const item = workspace.newBlock('py_call_arg_item');
      item.initSvg();
      conn.connect(item.previousConnection);
      conn = item.nextConnection;
    }
    return container;
  },
  compose: function (container) {
    let count = 0;
    let item = container.getInputTargetBlock('ARGS');
    while (item) { count++; item = item.nextConnection && item.nextConnection.targetBlock(); }
    this.paramCount_ = count;
    this.updateParams_();
  },
  saveExtraState: function () { return { paramCount: this.paramCount_ }; },
  loadExtraState: function (state) { this.paramCount_ = state.paramCount || 0; this.updateParams_(); }
};

Blockly.Python.forBlock['py_new_instance_assign'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');
  const varName = Blockly.Python.nameDB_.getName(block.getFieldValue('VAR_NAME'), Blockly.VARIABLE_CATEGORY_NAME);
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) {
    args.push(Blockly.Python.valueToCode(block, 'ARG' + i, Blockly.Python.ORDER_FUNCTION_CALL) || 'None');
  }
  let code = `${varName} = ${className}(${args.join(', ')})\n`;
  return wrapWithComments(code,'py_new_instance_assign');
};

// 方法调用（表达式/语句）
Blockly.Blocks['py_call_method'] = {
  init: function () {
    this.appendValueInput('INSTANCE').setCheck(null).appendField("调用实例");
    this.appendDummyInput().appendField("的方法").appendField(new Blockly.FieldTextInput("method"), "METHOD_NAME");
    this.paramCount_ = 0;
    this.outputMode_ = true;
    this.setMutator(new Blockly.icons.MutatorIcon(['py_output_mode_item', 'py_call_arg_item'], this));
    this.setOutput(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("调用实例方法，可选择是否以表达式输出");
    this.updateParams_();
  },
  updateParams_: function () {
    for (let i = 0; i < this.inputList.length; i++) {
      const input = this.inputList[i];
      if (input.name && input.name.startsWith('ARG')) { this.removeInput(input.name); i--; }
    }
    for (let i = 0; i < this.paramCount_; i++) {
      this.appendValueInput('ARG' + i).setCheck(null).setAlign(Blockly.ALIGN_RIGHT).appendField(i === 0 ? "参数：" : ",");
    }
    if (this.outputMode_) {
      this.setOutput(true, null); this.setPreviousStatement(false); this.setNextStatement(false);
    } else {
      this.setOutput(false); this.setPreviousStatement(true, null); this.setNextStatement(true, null);
    }
  },
  decompose: function (workspace) {
    const container = workspace.newBlock('py_arg_container'); container.initSvg();
    const mode = workspace.newBlock('py_output_mode_item'); mode.initSvg();
    mode.setFieldValue(this.outputMode_ ? 'TRUE' : 'FALSE', 'HAS_OUTPUT');
    container.getInput('ARGS').connection.connect(mode.previousConnection);
    let conn = mode.nextConnection;
    for (let i = 0; i < this.paramCount_; i++) {
      const item = workspace.newBlock('py_call_arg_item'); item.initSvg();
      conn.connect(item.previousConnection); conn = item.nextConnection;
    }
    return container;
  },
  compose: function (container) {
    let count = 0; let item = container.getInputTargetBlock('ARGS');
    while (item) {
      if (item.type === 'py_output_mode_item') { this.outputMode_ = item.getFieldValue('HAS_OUTPUT') === 'TRUE'; }
      else if (item.type === 'py_call_arg_item') { count++; }
      item = item.nextConnection && item.nextConnection.targetBlock();
    }
    this.paramCount_ = count; this.updateParams_();
  },
  saveExtraState: function () { return { paramCount: this.paramCount_, outputMode: this.outputMode_ }; },
  loadExtraState: function (s) { this.paramCount_ = s.paramCount || 0; this.outputMode_ = s.outputMode !== undefined ? s.outputMode : true; this.updateParams_(); }
};

Blockly.Python.forBlock['py_call_method'] = function (block) {
  const instance = Blockly.Python.valueToCode(block, 'INSTANCE', Blockly.Python.ORDER_MEMBER) || 'obj';
  const method = block.getFieldValue('METHOD_NAME') || 'method';
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) args.push(Blockly.Python.valueToCode(block, 'ARG' + i, Blockly.Python.ORDER_COMMA) || 'None');
  const code = `${instance}.${method}(${args.join(', ')})`;
  return block.outputMode_ ? [code, Blockly.Python.ORDER_FUNCTION_CALL] : code + '\n';
};

// 属性访问/设置
Blockly.Blocks['py_attr_get'] = {
  init: function () {
    this.appendValueInput('INSTANCE').setCheck(null).appendField("获取实例");
    this.appendDummyInput().appendField("的属性").appendField(new Blockly.FieldTextInput("prop"), "PROP_NAME");
    this.setOutput(true, null); this.setInputsInline(true); this.setColour(180);
    this.setTooltip("读取实例属性");
  }
};
Blockly.Python.forBlock['py_attr_get'] = function (block) {
  const instance = Blockly.Python.valueToCode(block, 'INSTANCE', Blockly.Python.ORDER_MEMBER) || 'obj';
  const prop = block.getFieldValue('PROP_NAME') || 'prop';
  return [`${instance}.${prop}`, Blockly.Python.ORDER_MEMBER];
};

Blockly.Blocks['py_attr_set'] = {
  init: function () {
    this.appendValueInput('INSTANCE').setCheck(null).appendField("设置实例");
    this.appendDummyInput().appendField("的属性").appendField(new Blockly.FieldTextInput("prop"), "PROP_NAME");
    this.appendValueInput('VALUE').setCheck(null).appendField("=");
    this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setInputsInline(true); this.setColour(180);
    this.setTooltip("设置实例属性");
  }
};
Blockly.Python.forBlock['py_attr_set'] = function (block) {
  const instance = Blockly.Python.valueToCode(block, 'INSTANCE', Blockly.Python.ORDER_MEMBER) || 'obj';
  const prop = block.getFieldValue('PROP_NAME') || 'prop';
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_ATOMIC) || 'None';
  let code = `${instance}.${prop} = ${value}\n`;
  return wrapWithComments(code,'py_attr_set');
};

// 类变量访问/设置
Blockly.Blocks['py_class_var_get2'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("获取类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("的类变量")
      .appendField(new Blockly.FieldTextInput("class_var"), "VAR_NAME");
    this.setOutput(true, null); this.setColour(180); this.setTooltip("获取类变量");
  }
};
Blockly.Python.forBlock['py_class_var_get2'] = function (block) {
  const cls = block.getFieldValue('CLASS_NAME') || 'MyClass';
  const varName = block.getFieldValue('VAR_NAME') || 'class_var';
  return [`${cls}.${varName}`, Blockly.Python.ORDER_MEMBER];
};

Blockly.Blocks['py_class_var_set2'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("设置类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("的类变量")
      .appendField(new Blockly.FieldTextInput("class_var"), "VAR_NAME");
    this.appendValueInput('VALUE').setCheck(null).appendField("=");
    this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setInputsInline(true); this.setColour(180);
    this.setTooltip("设置类变量");
  }
};
Blockly.Python.forBlock['py_class_var_set2'] = function (block) {
  const cls = block.getFieldValue('CLASS_NAME') || 'MyClass';
  const varName = block.getFieldValue('VAR_NAME') || 'class_var';
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_ATOMIC) || 'None';
  let code = `${cls}.${varName} = ${value}\n`;
  return wrapWithComments(code,'py_class_var_set2');
};

// super 调用（表达式/语句）
Blockly.Blocks['py_super_call'] = {
  init: function () {
    this.appendDummyInput().appendField("调用父类的方法").appendField(new Blockly.FieldTextInput("method"), "METHOD_NAME");
    this.paramCount_ = 0; this.outputMode_ = true;
    this.setMutator(new Blockly.icons.MutatorIcon(['py_output_mode_item', 'py_call_arg_item'], this));
    this.setOutput(true, null); this.setInputsInline(true); this.setColour(180);
    this.setTooltip("super().method(...) 调用，可设置输出模式");
    this.updateParams_();
  },
  updateParams_: function () {
    for (let i = 0; i < this.inputList.length; i++) { const input = this.inputList[i]; if (input.name && input.name.startsWith('ARG')) { this.removeInput(input.name); i--; } }
    for (let i = 0; i < this.paramCount_; i++) { this.appendValueInput('ARG' + i).setCheck(null).setAlign(Blockly.ALIGN_RIGHT).appendField(i === 0 ? "参数：" : ","); }
    if (this.outputMode_) { this.setOutput(true, null); this.setPreviousStatement(false); this.setNextStatement(false); }
    else { this.setOutput(false); this.setPreviousStatement(true, null); this.setNextStatement(true, null); }
  },
  decompose: function (workspace) {
    const container = workspace.newBlock('py_arg_container'); container.initSvg();
    const mode = workspace.newBlock('py_output_mode_item'); mode.initSvg();
    mode.setFieldValue(this.outputMode_ ? 'TRUE' : 'FALSE', 'HAS_OUTPUT');
    container.getInput('ARGS').connection.connect(mode.previousConnection);
    let conn = mode.nextConnection;
    for (let i = 0; i < this.paramCount_; i++) { const item = workspace.newBlock('py_call_arg_item'); item.initSvg(); conn.connect(item.previousConnection); conn = item.nextConnection; }
    return container;
  },
  compose: function (container) {
    let count = 0; let item = container.getInputTargetBlock('ARGS');
    while (item) { if (item.type === 'py_output_mode_item') this.outputMode_ = item.getFieldValue('HAS_OUTPUT') === 'TRUE'; else if (item.type === 'py_call_arg_item') count++; item = item.nextConnection && item.nextConnection.targetBlock(); }
    this.paramCount_ = count; this.updateParams_();
  },
  saveExtraState: function () { return { paramCount: this.paramCount_, outputMode: this.outputMode_ }; },
  loadExtraState: function (s) { this.paramCount_ = s.paramCount || 0; this.outputMode_ = s.outputMode !== undefined ? s.outputMode : true; this.updateParams_(); }
};
Blockly.Python.forBlock['py_super_call'] = function (block) {
  const method = block.getFieldValue('METHOD_NAME') || 'method';
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) args.push(Blockly.Python.valueToCode(block, 'ARG' + i, Blockly.Python.ORDER_COMMA) || 'None');
  const code = `super().${method}(${args.join(', ')})`;
  return block.outputMode_ ? [code, Blockly.Python.ORDER_FUNCTION_CALL] : code + '\n';
};

// 定义实例变量（通常用于 __init__ 或方法体中）：self.name[: type] = value
Blockly.Blocks['py_instance_var'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("实例变量 名称")
      .appendField(new Blockly.FieldTextInput("field"), "NAME")
      .appendField("类型")
      .appendField(new Blockly.FieldTextInput(""), "TYPE");
    this.appendValueInput('VALUE').setCheck(null).appendField("=");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义/赋值实例变量：生成 self.<name>[: type] = <value>");
  }
};
Blockly.Python.forBlock['py_instance_var'] = function (block) {
  const name = block.getFieldValue('NAME') || 'field';
  const type = (block.getFieldValue('TYPE') || '').trim();
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_NONE) || 'None';
  const left = type ? `self.${name}: ${type}` : `self.${name}`;
  let code = `${left} = ${value}\n`;
  return wrapWithComments(code,'py_instance_var');
};

// 调用类方法（ClassName.method(...)）
Blockly.Blocks['py_call_class_method'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("调用类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("的方法")
      .appendField(new Blockly.FieldTextInput("method"), "METHOD_NAME");
    this.paramCount_ = 0; this.outputMode_ = true;
    this.setMutator(new Blockly.icons.MutatorIcon(['py_output_mode_item', 'py_call_arg_item'], this));
    this.setOutput(true, null); this.setInputsInline(true); this.setColour(180);
    this.setTooltip("按 ClassName.method(...) 形式调用（可选择是否以表达式输出）");
    this.updateParams_();
  },
  updateParams_: function () {
    for (let i = 0; i < this.inputList.length; i++) { const input = this.inputList[i]; if (input.name && input.name.startsWith('ARG')) { this.removeInput(input.name); i--; } }
    for (let i = 0; i < this.paramCount_; i++) { this.appendValueInput('ARG' + i).setCheck(null).setAlign(Blockly.ALIGN_RIGHT).appendField(i === 0 ? "参数：" : ","); }
    if (this.outputMode_) { this.setOutput(true, null); this.setPreviousStatement(false); this.setNextStatement(false); }
    else { this.setOutput(false); this.setPreviousStatement(true, null); this.setNextStatement(true, null); }
  },
  decompose: function (workspace) {
    const container = workspace.newBlock('py_arg_container'); container.initSvg();
    const mode = workspace.newBlock('py_output_mode_item'); mode.initSvg();
    mode.setFieldValue(this.outputMode_ ? 'TRUE' : 'FALSE', 'HAS_OUTPUT');
    container.getInput('ARGS').connection.connect(mode.previousConnection);
    let conn = mode.nextConnection;
    for (let i = 0; i < this.paramCount_; i++) { const item = workspace.newBlock('py_call_arg_item'); item.initSvg(); conn.connect(item.previousConnection); conn = item.nextConnection; }
    return container;
  },
  compose: function (container) {
    let count = 0; let item = container.getInputTargetBlock('ARGS');
    while (item) { if (item.type === 'py_output_mode_item') this.outputMode_ = item.getFieldValue('HAS_OUTPUT') === 'TRUE'; else if (item.type === 'py_call_arg_item') count++; item = item.nextConnection && item.nextConnection.targetBlock(); }
    this.paramCount_ = count; this.updateParams_();
  },
  saveExtraState: function () { return { paramCount: this.paramCount_, outputMode: this.outputMode_ }; },
  loadExtraState: function (s) { this.paramCount_ = s.paramCount || 0; this.outputMode_ = s.outputMode !== undefined ? s.outputMode : true; this.updateParams_(); }
};
Blockly.Python.forBlock['py_call_class_method'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME') || 'MyClass';
  const method = block.getFieldValue('METHOD_NAME') || 'method';
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) args.push(Blockly.Python.valueToCode(block, 'ARG' + i, Blockly.Python.ORDER_COMMA) || 'None');
  const code = `${className}.${method}(${args.join(', ')})`;
  return block.outputMode_ ? [code, Blockly.Python.ORDER_FUNCTION_CALL] : code + '\n';
};

// 参数访问/设置
Blockly.Blocks['py_class_param_get'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("获取参数")
      .appendField(new Blockly.FieldTextInput("param"), "VAR_NAME");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("获取参数");
  }
};
Blockly.Python.forBlock['py_class_param_get'] = function (block) {
  const varName = block.getFieldValue('VAR_NAME') || 'param';
  return [`${varName}`, Blockly.Python.ORDER_MEMBER];
};

Blockly.Blocks['py_class_param_set'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("设置参数")
      .appendField(new Blockly.FieldTextInput("param"), "VAR_NAME");
    this.appendValueInput('VALUE').setCheck(null).appendField("=");
    this.setPreviousStatement(true, null); this.setNextStatement(true, null); this.setInputsInline(true); this.setColour(180);
    this.setTooltip("设置参数");
  }
};
Blockly.Python.forBlock['py_class_param_set'] = function (block) {
  const varName = block.getFieldValue('VAR_NAME') || 'param';
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_ATOMIC) || 'None';
  let code = `${varName} = ${value}\n`;
  return wrapWithComments(code,'py_class_param_set');
};
