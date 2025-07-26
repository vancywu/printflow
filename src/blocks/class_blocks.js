/**
 * 面向对象编程类块定义
 */

// 类块可配置的成员类型
const CLASS_MEMBER_TYPES = [
  ['方法', 'METHOD'],
  ['属性', 'PROPERTY'],
  ['类变量', 'CLASS_VAR']
];

// 定义类块
Blockly.Blocks['class_definition'] = {
  init: function () {
    this.appendDummyInput('CLASS_DEF')
      .appendField("定义类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME");

    // 初始化成员计数器和参数
    this.methodCount_ = 0;
    this.propertyCount_ = 0;
    this.classVarCount_ = 0;
    this.hasParent_ = false;
    this.parentClass_ = "";
    this.initParams_ = [{ name: 'self', type: '' }];
    this.methodParams_ = [];

    // 添加变形器
    this.setMutator(new Blockly.icons.MutatorIcon(
      ['class_method_item', 'class_property_item', 'class_class_var_item',
        'class_inheritance_item', 'class_param_item'], this));

    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(180);
    this.setTooltip("定义一个新的类，可以添加方法、属性和类变量");
    this.setHelpUrl("");

    // 初始化结构
    this.rebuildClassStructure_();
  },

  /**
   * 格式化参数显示
   */
  formatParamsDisplay: function (params) {
    return params.map(param =>
      param.type && param.type !== '' ? `${param.name}: ${param.type}` : param.name
    ).join(', ');
  },

  /**
   * 重建类的结构，顺序：类定义 -> 继承 -> 类变量 -> 属性 -> 构造函数 -> 方法
   */
  rebuildClassStructure_: function () {
    // 保存现有输入内容
    let constructorInput = null;
    let propertyInputs = [];
    let classVarInputs = [];
    let methodInputs = [];

    // 移除所有输入，除了类名定义
    let inputs = this.inputList.slice();
    for (let i = 1; i < inputs.length; i++) {
      let input = inputs[i];
      if (input.name === 'CONSTRUCTOR') {
        constructorInput = this.getInputTargetBlock('CONSTRUCTOR');
      } else if (input.name.startsWith('PROPERTY')) {
        propertyInputs.push({
          index: parseInt(input.name.substring(8)),
          name: this.getFieldValue('PROPERTY_NAME' + parseInt(input.name.substring(8))),
          target: this.getInputTargetBlock(input.name)
        });
      } else if (input.name.startsWith('CLASS_VAR')) {
        classVarInputs.push({
          index: parseInt(input.name.substring(9)),
          name: this.getFieldValue('CLASS_VAR_NAME' + parseInt(input.name.substring(9))),
          target: this.getInputTargetBlock(input.name)
        });
      } else if (input.name.startsWith('METHOD_NAME')) {
        let index = parseInt(input.name.substring(11));
        methodInputs.push({
          index: index,
          name: this.getFieldValue(input.name),
          bodyTarget: this.getInputTargetBlock('METHOD' + index)
        });
      }
      this.removeInput(input.name);
    }

    // 添加继承关系
    if (this.hasParent_) {
      this.appendDummyInput('INHERITANCE')
        .appendField("继承自")
        .appendField(new Blockly.FieldTextInput(this.parentClass_), "PARENT_CLASS");
    }

    // 添加类变量
    if (this.classVarCount_ > 0) {
      this.appendDummyInput('CLASS_VARS_HEADER')
        .appendField("类变量：");
      for (let i = 0; i < this.classVarCount_; i++) {
        this.appendValueInput('CLASS_VAR' + i)
          .setCheck(null)
          .appendField("类变量")
          .appendField(new Blockly.FieldTextInput(
            classVarInputs[i]?.name || "class_var" + i), "CLASS_VAR_NAME" + i)
          .appendField("=");

        // 恢复连接
        let savedVar = classVarInputs.find(v => v.index === i);
        if (savedVar && savedVar.target) {
          this.getInput('CLASS_VAR' + i).connection.connect(savedVar.target.outputConnection);
        }
      }
    }

    // 添加构造函数
    this.appendDummyInput('CONSTRUCTOR_HEADER')
      .appendField("构造函数：");

    // 构造参数输入
    let initParamsDisplay = this.formatParamsDisplay(this.initParams_);
    this.appendDummyInput('CONSTRUCTOR_PARAMS')
      .appendField("    def __init__")
      .appendField("(" + initParamsDisplay + "):");

    // 添加属性
    if (this.propertyCount_ > 0) {
      this.appendDummyInput('PROPERTIES_HEADER')
        .appendField("实例属性：");
      for (let i = 0; i < this.propertyCount_; i++) {
        this.appendValueInput('PROPERTY' + i)
          .setCheck(null)
          .appendField("self.")
          .appendField(new Blockly.FieldTextInput(
            propertyInputs[i]?.name || "property" + i), "PROPERTY_NAME" + i)
          .appendField("=");

        // 恢复连接
        let savedProperty = propertyInputs.find(p => p.index === i);
        if (savedProperty && savedProperty.target) {
          this.getInput('PROPERTY' + i).connection.connect(savedProperty.target.outputConnection);
        }
      }
    }

    this.appendStatementInput('CONSTRUCTOR')
      .setCheck(null);

    // 恢复构造函数连接
    if (constructorInput) {
      this.getInput('CONSTRUCTOR').connection.connect(constructorInput.previousConnection);
    }

    // 添加方法
    if (this.methodCount_ > 0) {
      this.appendDummyInput('METHODS_HEADER')
        .appendField("方法：");

      for (let i = 0; i < this.methodCount_; i++) {
        let savedMethod = methodInputs.find(m => m.index === i);
        let methodName = savedMethod?.name || "method" + i;

        // 确保方法参数列表正确
        if (!this.methodParams_[i] || this.methodParams_[i].length === 0) {
          this.methodParams_[i] = [{ name: 'self', type: '' }];
        } else if (this.methodParams_[i][0].name !== 'self') {
          this.methodParams_[i].unshift({ name: 'self', type: '' });
        }

        // 格式化方法参数显示
        let methodParamsDisplay = this.formatParamsDisplay(this.methodParams_[i]);

        this.appendDummyInput('METHOD_NAME' + i)
          .appendField("    def")
          .appendField(new Blockly.FieldTextInput(methodName), "METHOD_NAME" + i)
          .appendField("(" + methodParamsDisplay + "):");

        this.appendStatementInput('METHOD' + i)
          .setCheck(null);

        // 恢复方法体连接
        if (savedMethod && savedMethod.bodyTarget) {
          this.getInput('METHOD' + i).connection.connect(savedMethod.bodyTarget.previousConnection);
        }
      }
    }
  },

  /**
   * 创建变形器对话框中的块
   */
  decompose: function (workspace) {
    // 创建容器块
    var containerBlock = workspace.newBlock('class_container');
    containerBlock.initSvg();
    var connection = containerBlock.getInput('MEMBERS').connection;

    // 添加继承块（如果存在）
    if (this.hasParent_) {
      var inheritanceBlock = workspace.newBlock('class_inheritance_item');
      inheritanceBlock.initSvg();
      inheritanceBlock.setFieldValue(this.parentClass_, 'PARENT_CLASS');
      connection.connect(inheritanceBlock.previousConnection);
      connection = inheritanceBlock.nextConnection;
    }

    // 添加类变量块
    for (var i = 0; i < this.classVarCount_; i++) {
      var classVarBlock = workspace.newBlock('class_class_var_item');
      classVarBlock.initSvg();
      connection.connect(classVarBlock.previousConnection);
      connection = classVarBlock.nextConnection;
    }

    // 添加属性块
    for (var i = 0; i < this.propertyCount_; i++) {
      var propertyBlock = workspace.newBlock('class_property_item');
      propertyBlock.initSvg();
      connection.connect(propertyBlock.previousConnection);
      connection = propertyBlock.nextConnection;
    }

    // 添加构造函数参数设置块
    var initBlock = workspace.newBlock('class_init_params');
    initBlock.initSvg();
    connection.connect(initBlock.previousConnection);
    connection = initBlock.nextConnection;

    // 添加构造函数参数
    var paramConnection = initBlock.getInput('PARAMS').connection;
    for (var i = 0; i < this.initParams_.length; i++) {
      var paramBlock = workspace.newBlock('class_param_item');
      paramBlock.initSvg();
      paramBlock.setFieldValue(this.initParams_[i].name, 'PARAM_NAME');
      paramBlock.setFieldValue(this.initParams_[i].type || '', 'PARAM_TYPE');
      paramConnection.connect(paramBlock.previousConnection);
      paramConnection = paramBlock.nextConnection;
    }

    // 添加方法块
    for (var i = 0; i < this.methodCount_; i++) {
      var methodBlock = workspace.newBlock('class_method_item');
      methodBlock.initSvg();
      methodBlock.setFieldValue(this.getFieldValue('METHOD_NAME' + i) || 'method' + i, 'METHOD_NAME');
      connection.connect(methodBlock.previousConnection);
      connection = methodBlock.nextConnection;

      // 添加该方法的参数
      var methodParamConnection = methodBlock.getInput('METHOD_PARAMS').connection;
      if (this.methodParams_[i]) {
        for (var j = 0; j < this.methodParams_[i].length; j++) {
          var methodParamBlock = workspace.newBlock('class_param_item');
          methodParamBlock.initSvg();
          methodParamBlock.setFieldValue(this.methodParams_[i][j].name, 'PARAM_NAME');
          methodParamBlock.setFieldValue(this.methodParams_[i][j].type || '', 'PARAM_TYPE');
          methodParamConnection.connect(methodParamBlock.previousConnection);
          methodParamConnection = methodParamBlock.nextConnection;
        }
      }
    }

    return containerBlock;
  },

  /**
   * 根据变形器对话框中的块重建类定义块
   */
  compose: function (containerBlock) {
    // 重置状态
    this.removeMembers_();
    this.methodCount_ = 0;
    this.propertyCount_ = 0;
    this.classVarCount_ = 0;
    this.hasParent_ = false;
    this.parentClass_ = "";
    this.initParams_ = [{ name: 'self', type: '' }];
    this.methodParams_ = [];

    // 跟踪当前处理的方法索引
    let currentMethodIndex = -1;

    // 遍历子块并添加相应的输入
    var itemBlock = containerBlock.getInputTargetBlock('MEMBERS');
    while (itemBlock) {
      if (itemBlock.type === 'class_inheritance_item') {
        this.hasParent_ = true;
        this.parentClass_ = itemBlock.getFieldValue('PARENT_CLASS') || "";
      } else if (itemBlock.type === 'class_method_item') {
        // 记录方法信息
        const methodName = itemBlock.getFieldValue('METHOD_NAME') || 'method' + this.methodCount_;
        this.methodCount_++;
        currentMethodIndex = this.methodCount_ - 1;

        // 初始化该方法的参数列表
        this.methodParams_[currentMethodIndex] = [{ name: 'self', type: '' }];

        // 处理方法参数
        let methodParamBlock = itemBlock.getInputTargetBlock('METHOD_PARAMS');
        while (methodParamBlock && methodParamBlock.type === 'class_param_item') {
          const paramName = methodParamBlock.getFieldValue('PARAM_NAME') || 'arg';
          const paramType = methodParamBlock.getFieldValue('PARAM_TYPE') || '';

          // 只添加非self参数
          if (paramName !== 'self') {
            this.methodParams_[currentMethodIndex].push({
              name: paramName,
              type: paramType
            });
          }

          methodParamBlock = methodParamBlock.nextConnection &&
            methodParamBlock.nextConnection.targetBlock();
        }
      } else if (itemBlock.type === 'class_property_item') {
        this.propertyCount_++;
      } else if (itemBlock.type === 'class_class_var_item') {
        this.classVarCount_++;
      } else if (itemBlock.type === 'class_init_params') {
        // 处理构造函数参数
        this.initParams_ = [{ name: 'self', type: '' }];

        let paramBlock = itemBlock.getInputTargetBlock('PARAMS');
        while (paramBlock && paramBlock.type === 'class_param_item') {
          const paramName = paramBlock.getFieldValue('PARAM_NAME') || 'arg';
          const paramType = paramBlock.getFieldValue('PARAM_TYPE') || '';

          // 只添加非self参数
          if (paramName !== 'self') {
            this.initParams_.push({
              name: paramName,
              type: paramType
            });
          }

          paramBlock = paramBlock.nextConnection &&
            paramBlock.nextConnection.targetBlock();
        }
      }

      itemBlock = itemBlock.nextConnection &&
        itemBlock.nextConnection.targetBlock();
    }

    // 重新构建类结构
    this.rebuildClassStructure_();
  },

  /**
   * 当字段改变时触发
   */
  onchange: function (e) {
    if (e.type === Blockly.Events.BLOCK_CHANGE &&
      e.blockId === this.id &&
      e.element === 'field' &&
      e.name === 'PARENT_CLASS') {
      this.parentClass_ = e.newValue;
    }
  },

  /**
   * 保存变形器的状态
   */
  saveExtraState: function () {
    return {
      'methodCount': this.methodCount_,
      'propertyCount': this.propertyCount_,
      'classVarCount': this.classVarCount_,
      'hasParent': this.hasParent_,
      'parentClass': this.parentClass_,
      'initParams': this.initParams_,
      'methodParams': this.methodParams_
    };
  },

  /**
   * 加载变形器的状态
   */
  loadExtraState: function (state) {
    // 移除所有现有的成员输入
    this.removeMembers_();

    // 加载状态
    this.methodCount_ = state['methodCount'] || 0;
    this.propertyCount_ = state['propertyCount'] || 0;
    this.classVarCount_ = state['classVarCount'] || 0;
    this.hasParent_ = state['hasParent'] || false;
    this.parentClass_ = state['parentClass'] || "";

    // 加载参数，确保始终包含self
    this.initParams_ = state['initParams'] || [{ name: 'self', type: '' }];
    if (this.initParams_.length === 0 || this.initParams_[0].name !== 'self') {
      this.initParams_.unshift({ name: 'self', type: '' });
    }

    this.methodParams_ = state['methodParams'] || [];
    // 确保每个方法的参数列表都包含self
    for (let i = 0; i < this.methodParams_.length; i++) {
      if (!this.methodParams_[i] || this.methodParams_[i].length === 0) {
        this.methodParams_[i] = [{ name: 'self', type: '' }];
      } else if (this.methodParams_[i][0].name !== 'self') {
        this.methodParams_[i].unshift({ name: 'self', type: '' });
      }
    }

    // 重新构建类结构
    this.rebuildClassStructure_();
  },

  /**
   * 移除所有成员输入
   */
  removeMembers_: function () {
    for (let i = 0; i < this.inputList.length; i++) {
      const input = this.inputList[i];
      if (input.name !== 'CLASS_DEF') {
        this.removeInput(input.name);
        i--; // 因为移除了一个输入，所以索引需要减1
      }
    }
  }
};

// 变形器的容器块
Blockly.Blocks['class_container'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("类成员");
    this.appendStatementInput('MEMBERS');
    this.setTooltip("添加成员到类中");
    this.contextMenu = false;
  }
};

// 继承项块（用于变形器）
Blockly.Blocks['class_inheritance_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("继承自")
      .appendField(new Blockly.FieldTextInput("ParentClass"), "PARENT_CLASS");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("设置类的父类");
    this.contextMenu = false;
  }
};

// 构造函数参数块（用于变形器）
Blockly.Blocks['class_init_params'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("构造函数参数");
    this.appendStatementInput('PARAMS')
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("设置构造函数参数");
    this.contextMenu = false;
  }
};

// 方法项块（用于变形器）
Blockly.Blocks['class_method_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("方法")
      .appendField(new Blockly.FieldTextInput("my_method"), "METHOD_NAME");
    this.appendStatementInput('METHOD_PARAMS')
      .appendField("参数")
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("添加一个方法到类中");
    this.contextMenu = false;
  }
};

// 参数项块（用于变形器）
Blockly.Blocks['class_param_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("参数名")
      .appendField(new Blockly.FieldTextInput("arg"), "PARAM_NAME")
      .appendField("类型")
      .appendField(new Blockly.FieldTextInput(""), "PARAM_TYPE");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("方法参数");
    this.contextMenu = false;
  }
};

// 属性项块（用于变形器）
Blockly.Blocks['class_property_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("实例属性");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("添加一个实例属性到类中");
    this.contextMenu = false;
  }
};

// 类变量项块（用于变形器）
Blockly.Blocks['class_class_var_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("类变量");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("添加一个类变量到类中");
    this.contextMenu = false;
  }
};

// Python代码生成
Blockly.Python.forBlock['class_definition'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');

  // 生成Python类定义
  let code;
  if (block.hasParent_ && block.parentClass_) {
    code = `class ${className}(${block.parentClass_}):\n`;
  } else {
    code = `class ${className}:\n`;
  }

  // 生成类变量
  let hasClassVars = false;
  for (let i = 0; i < block.classVarCount_; i++) {
    const classVarName = block.getFieldValue('CLASS_VAR_NAME' + i) || `class_var${i}`;
    const classVarValue = Blockly.Python.valueToCode(block, 'CLASS_VAR' + i, Blockly.Python.ORDER_NONE) || 'None';
    code += `    ${classVarName} = ${classVarValue}\n`;
    hasClassVars = true;
  }

  // 如果有类变量，添加空行分隔
  if (hasClassVars) {
    code += '\n';
  }

  // 生成构造函数
  let initParamsString = block.formatParamsDisplay(block.initParams_);
  let constructorCode = '';

  // 添加属性初始化
  for (let i = 0; i < block.propertyCount_; i++) {
    const propertyName = block.getFieldValue('PROPERTY_NAME' + i) || `property${i}`;
    const propertyValue = Blockly.Python.valueToCode(block, 'PROPERTY' + i, Blockly.Python.ORDER_NONE) || 'None';
    constructorCode += `        self.${propertyName} = ${propertyValue}\n`;
  }

  // 添加构造函数的其他代码
  let constructorBody = Blockly.Python.statementToCode(block, 'CONSTRUCTOR') || '';
  if (constructorBody.trim()) {
    // 确保构造函数体正确缩进
    constructorBody = constructorBody.split('\n').map(line => 
      line ? '    ' + line : line
    ).join('\n');
    constructorCode += constructorBody;
  }

  // 如果有构造函数代码或属性，输出完整的构造函数
  if (constructorCode) {
    code += `    def __init__(${initParamsString}):\n${constructorCode}`;
  } else {
    code += `    def __init__(${initParamsString}):\n        pass\n`;
  }

  // 生成方法
  for (let i = 0; i < block.methodCount_; i++) {
    const methodName = block.getFieldValue('METHOD_NAME' + i) || `method${i}`;
    const methodParamsString = block.methodParams_[i] ?
      block.formatParamsDisplay(block.methodParams_[i]) : 'self';

    // 获取方法体代码
    let methodBody = Blockly.Python.statementToCode(block, 'METHOD' + i);

    // 如果方法体为空，添加pass语句
    if (!methodBody) {
      methodBody = '        pass\n';
    } else {
      // 缩进
      methodBody = methodBody.split('\n').map(line =>
        line ? '    ' + line : line
      ).join('\n');
    }

    code += '\n';
    code += `    def ${methodName}(${methodParamsString}):\n${methodBody}`;
  }

  // 如果类中没有任何内容，确保至少有一个pass语句
  if (block.classVarCount_ === 0 && !constructorCode && block.methodCount_ === 0) {
    code += '    pass\n';
  }

  return code;
};

// 创建类实例块
Blockly.Blocks['class_instantiate'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("创建")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("的实例")
      .appendField(new Blockly.FieldVariable("my_instance"), "VAR_NAME");

    // 初始化参数计数
    this.paramCount_ = 0;

    // 添加变形器
    this.setMutator(new Blockly.icons.MutatorIcon(['param_input_item'], this));

    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("创建类的新实例并赋值给变量");
    this.setHelpUrl("");

    // 更新参数输入
    this.updateParams_();
  },

  /**
   * 更新参数输入
   */
  updateParams_: function () {
    // 移除旧的参数输入
    for (let i = 0; i < this.inputList.length; i++) {
      const input = this.inputList[i];
      if (input.name.startsWith('ARG')) {
        this.removeInput(input.name);
        i--;
      }
    }

    // 添加新的参数输入
    for (let i = 0; i < this.paramCount_; i++) {
      this.appendValueInput('ARG' + i)
        .setCheck(null)
        .setAlign(Blockly.ALIGN_RIGHT)
        .appendField(i === 0 ? "参数：" : ",");
    }
  },

  /**
   * 创建变形器对话框中的块
   */
  decompose: function (workspace) {
    // 创建容器块
    var containerBlock = workspace.newBlock('param_input_container');
    containerBlock.initSvg();

    var connection = containerBlock.getInput('PARAMS').connection;

    // 添加参数块
    for (var i = 0; i < this.paramCount_; i++) {
      var paramBlock = workspace.newBlock('param_input_item');
      paramBlock.initSvg();
      connection.connect(paramBlock.previousConnection);
      connection = paramBlock.nextConnection;
    }

    return containerBlock;
  },

  /**
   * 根据变形器对话框中的块重建参数输入
   */
  compose: function (containerBlock) {
    // 计算参数数量
    var paramCount = 0;
    var paramBlock = containerBlock.getInputTargetBlock('PARAMS');
    while (paramBlock && paramBlock.type === 'param_input_item') {
      paramCount++;
      paramBlock = paramBlock.nextConnection && paramBlock.nextConnection.targetBlock();
    }

    // 更新参数计数并重构
    this.paramCount_ = paramCount;
    this.updateParams_();
  },

  /**
   * 保存变形器的状态
   */
  saveExtraState: function () {
    return {
      'paramCount': this.paramCount_
    };
  },

  /**
   * 加载变形器的状态
   */
  loadExtraState: function (state) {
    this.paramCount_ = state['paramCount'] || 0;
    this.updateParams_();
  }
};

// 参数输入容器块（用于变形器）
Blockly.Blocks['param_input_container'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("参数");
    this.appendStatementInput('PARAMS');
    this.setTooltip("添加参数");
    this.contextMenu = false;
  }
};

// 参数输入项块（用于变形器）
Blockly.Blocks['param_input_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("参数");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("参数输入");
    this.contextMenu = false;
  }
};

Blockly.Python.forBlock['class_instantiate'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');
  const varName = Blockly.Python.nameDB_.getName(
    block.getFieldValue('VAR_NAME'),
    Blockly.VARIABLE_CATEGORY_NAME);

  // 收集参数值
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) {
    const argCode = Blockly.Python.valueToCode(block, 'ARG' + i, Blockly.Python.ORDER_COMMA) || 'None';
    args.push(argCode);
  }

  return `${varName} = ${className}(${args.join(', ')})\n`;
};

// 获取类实例块
Blockly.Blocks['class_get_instance'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("类实例")
      .appendField(new Blockly.FieldVariable("my_instance"), "VAR_NAME");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("获取已创建的类实例");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_get_instance'] = function (block) {
  // 使用Blockly内置的变量名处理系统
  var varName = Blockly.Python.nameDB_.getName(
    block.getFieldValue('VAR_NAME'),
    Blockly.VARIABLE_CATEGORY_NAME);

  return [varName, Blockly.Python.ORDER_ATOMIC];
};

// 调用实例方法块
Blockly.Blocks['class_method_call'] = {
  init: function () {
    this.appendValueInput("INSTANCE")
      .setCheck(null)
      .appendField("调用实例");
    this.appendDummyInput()
      .appendField("的方法")
      .appendField(new Blockly.FieldTextInput("my_method"), "METHOD_NAME");

    // 初始化参数计数和输出模式
    this.paramCount_ = 0;
    this.outputMode_ = true; // 默认作为表达式使用（有返回值）

    // 添加变形器
    this.setMutator(new Blockly.icons.MutatorIcon(['param_input_item', 'output_mode_item'], this));

    this.setOutput(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("调用类实例的方法");
    this.setHelpUrl("");

    // 更新参数输入
    this.updateParams_();
  },

  /**
   * 更新参数输入和连接类型
   */
  updateParams_: function () {
    // 移除旧的参数输入
    for (let i = 0; i < this.inputList.length; i++) {
      const input = this.inputList[i];
      if (input.name.startsWith('ARG')) {
        this.removeInput(input.name);
        i--;
      }
    }

    // 添加新的参数输入
    for (let i = 0; i < this.paramCount_; i++) {
      this.appendValueInput('ARG' + i)
        .setCheck(null)
        .setAlign(Blockly.ALIGN_RIGHT)
        .appendField(i === 0 ? "参数：" : ",");
    }

    // 更新连接类型（表达式或语句）
    if (this.outputMode_) {
      this.setOutput(true, null);
      this.setPreviousStatement(false);
      this.setNextStatement(false);
    } else {
      this.setOutput(false);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
    }
  },

  /**
   * 创建变形器对话框中的块
   */
  decompose: function (workspace) {
    // 创建容器块
    var containerBlock = workspace.newBlock('param_input_container');
    containerBlock.initSvg();

    // 添加输出模式设置块
    var outputModeBlock = workspace.newBlock('output_mode_item');
    outputModeBlock.initSvg();
    outputModeBlock.setFieldValue(this.outputMode_ ? 'TRUE' : 'FALSE', 'HAS_OUTPUT');
    containerBlock.getInput('PARAMS').connection.connect(outputModeBlock.previousConnection);
    var connection = outputModeBlock.nextConnection;

    // 添加参数块
    for (var i = 0; i < this.paramCount_; i++) {
      var paramBlock = workspace.newBlock('param_input_item');
      paramBlock.initSvg();
      connection.connect(paramBlock.previousConnection);
      connection = paramBlock.nextConnection;
    }

    return containerBlock;
  },

  /**
   * 根据变形器对话框中的块重建参数输入
   */
  compose: function (containerBlock) {
    // 重置参数计数
    var paramCount = 0;

    // 遍历所有子块，不关心顺序
    var itemBlock = containerBlock.getInputTargetBlock('PARAMS');
    while (itemBlock) {
      if (itemBlock.type === 'output_mode_item') {
        // 处理输出模式块
        this.outputMode_ = itemBlock.getFieldValue('HAS_OUTPUT') === 'TRUE';
      } else if (itemBlock.type === 'param_input_item') {
        // 处理参数块
        paramCount++;
      }
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }

    // 更新参数计数并重构
    this.paramCount_ = paramCount;
    this.updateParams_();
  },

  /**
   * 保存变形器的状态
   */
  saveExtraState: function () {
    return {
      'paramCount': this.paramCount_,
      'outputMode': this.outputMode_
    };
  },

  /**
   * 加载变形器的状态
   */
  loadExtraState: function (state) {
    this.paramCount_ = state['paramCount'] || 0;
    this.outputMode_ = state['outputMode'] !== undefined ? state['outputMode'] : true;
    this.updateParams_();
  }
};

// 输出模式设置块（用于变形器）
Blockly.Blocks['output_mode_item'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("保存返回值")
      .appendField(new Blockly.FieldCheckbox('TRUE'), 'HAS_OUTPUT');
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip("设置是否保存返回值");
    this.contextMenu = false;
  }
};

Blockly.Python.forBlock['class_method_call'] = function (block) {
  const instance = Blockly.Python.valueToCode(block, 'INSTANCE', Blockly.Python.ORDER_MEMBER) || 'obj';
  const methodName = block.getFieldValue('METHOD_NAME');

  // 收集参数值
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) {
    const argCode = Blockly.Python.valueToCode(block, 'ARG' + i, Blockly.Python.ORDER_COMMA) || 'None';
    args.push(argCode);
  }

  const code = `${instance}.${methodName}(${args.join(', ')})`;

  // 如果是输出模式（表达式），返回值和优先级；否则返回语句
  if (block.outputMode_) {
    return [code, Blockly.Python.ORDER_FUNCTION_CALL];
  } else {
    return code + '\n';
  }
};

// 获取实例属性块
Blockly.Blocks['class_property_get'] = {
  init: function () {
    this.appendValueInput("INSTANCE")
      .setCheck(null)
      .appendField("获取实例");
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
  return [`${instance}.${propertyName}`, Blockly.Python.ORDER_MEMBER];
};

// 设置实例属性块
Blockly.Blocks['class_property_set'] = {
  init: function () {
    this.appendValueInput("INSTANCE")
      .setCheck(null)
      .appendField("设置实例");
    this.appendDummyInput()
      .appendField("的属性")
      .appendField(new Blockly.FieldTextInput("my_property"), "PROPERTY_NAME");
    this.appendValueInput("VALUE")
      .setCheck(null)
      .appendField("=");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("设置类实例的属性值");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_property_set'] = function (block) {
  const instance = Blockly.Python.valueToCode(block, 'INSTANCE', Blockly.Python.ORDER_MEMBER) || 'obj';
  const propertyName = block.getFieldValue('PROPERTY_NAME');
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_ATOMIC) || 'None';
  return `${instance}.${propertyName} = ${value}\n`;
};

// 获取类变量块
Blockly.Blocks['class_class_var_get'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("获取类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("的类变量")
      .appendField(new Blockly.FieldTextInput("class_var"), "VAR_NAME");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("获取类的类变量值");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_class_var_get'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');
  const varName = block.getFieldValue('VAR_NAME');
  return [`${className}.${varName}`, Blockly.Python.ORDER_MEMBER];
};

// 设置类变量块
Blockly.Blocks['class_class_var_set'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("设置类")
      .appendField(new Blockly.FieldTextInput("MyClass"), "CLASS_NAME")
      .appendField("的类变量")
      .appendField(new Blockly.FieldTextInput("class_var"), "VAR_NAME");
    this.appendValueInput("VALUE")
      .setCheck(null)
      .appendField("=");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("设置类的类变量值");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_class_var_set'] = function (block) {
  const className = block.getFieldValue('CLASS_NAME');
  const varName = block.getFieldValue('VAR_NAME');
  const value = Blockly.Python.valueToCode(block, 'VALUE', Blockly.Python.ORDER_ATOMIC) || 'None';
  return `${className}.${varName} = ${value}\n`;
};

// 参数容器块（用于变形器）
Blockly.Blocks['params_container'] = {
  init: function () {
    this.setColour(180);
    this.appendDummyInput()
      .appendField("参数");
    this.appendStatementInput('PARAMS');
    this.setTooltip("添加参数");
    this.contextMenu = false;
  }
};

// 调用父类方法块
Blockly.Blocks['class_super_call'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("调用父类的")
      .appendField(new Blockly.FieldTextInput("method"), "METHOD_NAME")
      .appendField("方法");

    // 初始化参数计数和输出模式
    this.paramCount_ = 0;
    this.outputMode_ = true; // 默认作为表达式使用（有返回值）

    // 添加变形器
    this.setMutator(new Blockly.icons.MutatorIcon(['param_input_item', 'output_mode_item'], this));

    this.setOutput(true, null);
    this.setInputsInline(true);
    this.setColour(180);
    this.setTooltip("调用父类的方法");
    this.setHelpUrl("");

    // 更新参数输入
    this.updateParams_();
  },

  /**
   * 更新参数输入和连接类型
   */
  updateParams_: function () {
    // 移除旧的参数输入
    for (let i = 0; i < this.inputList.length; i++) {
      const input = this.inputList[i];
      if (input.name.startsWith('ARG')) {
        this.removeInput(input.name);
        i--;
      }
    }

    // 添加新的参数输入
    for (let i = 0; i < this.paramCount_; i++) {
      this.appendValueInput('ARG' + i)
        .setCheck(null)
        .setAlign(Blockly.ALIGN_RIGHT)
        .appendField(i === 0 ? "参数：" : ",");
    }

    // 更新连接类型（表达式或语句）
    if (this.outputMode_) {
      this.setOutput(true, null);
      this.setPreviousStatement(false);
      this.setNextStatement(false);
    } else {
      this.setOutput(false);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
    }
  },

  /**
   * 创建变形器对话框中的块
   */
  decompose: function (workspace) {
    // 创建容器块
    var containerBlock = workspace.newBlock('param_input_container');
    containerBlock.initSvg();

    // 添加输出模式设置块
    var outputModeBlock = workspace.newBlock('output_mode_item');
    outputModeBlock.initSvg();
    outputModeBlock.setFieldValue(this.outputMode_ ? 'TRUE' : 'FALSE', 'HAS_OUTPUT');
    containerBlock.getInput('PARAMS').connection.connect(outputModeBlock.previousConnection);
    var connection = outputModeBlock.nextConnection;

    // 添加参数块
    for (var i = 0; i < this.paramCount_; i++) {
      var paramBlock = workspace.newBlock('param_input_item');
      paramBlock.initSvg();
      connection.connect(paramBlock.previousConnection);
      connection = paramBlock.nextConnection;
    }

    return containerBlock;
  },

  /**
   * 根据变形器对话框中的块重建参数输入
   */
  compose: function (containerBlock) {
    // 重置参数计数
    var paramCount = 0;

    // 遍历所有子块，不关心顺序
    var itemBlock = containerBlock.getInputTargetBlock('PARAMS');
    while (itemBlock) {
      if (itemBlock.type === 'output_mode_item') {
        // 处理输出模式块
        this.outputMode_ = itemBlock.getFieldValue('HAS_OUTPUT') === 'TRUE';
      } else if (itemBlock.type === 'param_input_item') {
        // 处理参数块
        paramCount++;
      }
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }

    // 更新参数计数并重构
    this.paramCount_ = paramCount;
    this.updateParams_();
  },

  /**
   * 保存变形器的状态
   */
  saveExtraState: function () {
    return {
      'paramCount': this.paramCount_,
      'outputMode': this.outputMode_
    };
  },

  /**
   * 加载变形器的状态
   */
  loadExtraState: function (state) {
    this.paramCount_ = state['paramCount'] || 0;
    this.outputMode_ = state['outputMode'] !== undefined ? state['outputMode'] : true;
    this.updateParams_();
  }
};

Blockly.Python.forBlock['class_super_call'] = function (block) {
  const methodName = block.getFieldValue('METHOD_NAME');

  // 收集参数值
  const args = [];
  for (let i = 0; i < block.paramCount_; i++) {
    const argCode = Blockly.Python.valueToCode(block, 'ARG' + i, Blockly.Python.ORDER_COMMA) || 'None';
    args.push(argCode);
  }

  const code = `super().${methodName}(${args.join(', ')})`;

  // 如果是输出模式（表达式），返回值和优先级；否则返回语句
  if (block.outputMode_) {
    return [code, Blockly.Python.ORDER_FUNCTION_CALL];
  } else {
    return code + '\n';
  }
};

// self引用块
Blockly.Blocks['class_self'] = {
  init: function () {
    this.appendDummyInput()
      .appendField("self");
    this.setOutput(true, null);
    this.setColour(180);
    this.setTooltip("当前实例的引用");
    this.setHelpUrl("");
  }
};

Blockly.Python.forBlock['class_self'] = function (block) {
  return ["self", Blockly.Python.ORDER_ATOMIC];
};