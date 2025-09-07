//检查自定义块
//这里将总检查、检查成型缸、检查铺粉车、检查粉料缸的具体实现代码各封装为一个实用方法，定义在python代码开头
//如果工作区存在使用该方法的块，就自动生成一个实用方法（每个实用方法定义只会出现一次）
//在生成代码时，检查块的代码就会调用该实用方法
Blockly.Python.provideFunction_ = function (name, code) {
  //在每一行元素后添加回车
  if (Blockly.Python.definitions_[name] === undefined) {
    Blockly.Python.definitions_[name] = code.join('\n');
  }
  return name;
};

Blockly.Blocks['check_flow'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("总检查");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
  }
};

Blockly.Blocks['import_lib'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("导入打印库");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
  }
}

Blockly.Blocks['check_build_plat'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("检查成型缸");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
  }
}

Blockly.Blocks['check_recoater'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("检查铺粉车");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
  }
}

Blockly.Blocks['check_powder_bed'] = {
  init: function () {
    this.setInputsInline(true);
    this.appendDummyInput()
      .appendField("检查粉料缸");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(300);
  }
}

Blockly.Python.forBlock['check_flow'] = function (block) {
  // 注册函数定义
  const funcCheckBuildPlat = Blockly.Python.provideFunction_(
    'checkBuildPlat',
    [
      'try:',
      '    from P3dDevRTDS import buildPlat',
      'except ImportError:',
      '    log.error("buildplatform isn\'t defined")',
      '    raise ImportError(-1)',
      'if buildPlat.m_axis is None:',
      '    log.error("buildPlat.m_axis isn\'t defined")',
      '    raise ImportError(-1)'
    ]
  );
  const funcCheckRecoater = Blockly.Python.provideFunction_(
    'checkRecoater',
    [
      'try:',
      '    from P3dDevRTDS import recoater',
      'except ImportError:',
      '    log.error("recoater isn\'t defined")',
      '    raise ImportError(-1)',
      'if (recoater.m_axis is None):',
      '    log.error("buildPlat.m_axis isn\'t defined")',
      '    raise ImportError(-1)'
    ]
  );
  const funcCheckPowderBed = Blockly.Python.provideFunction_(
    'checkPowderBed',
    [
      'try:',
      '    from P3dDevRTDS import powderBed',
      'except ImportError:',
      '    log.error("powderBed isn\'t defined")',
      '    raise ImportError(-1)',
      'if (powderBed.m_axis is None):',
      '    log.error("powderBed.m_axis isn\'t defined")',
      '    raise ImportError(-1)'
    ]
  );
  return ``;
};

Blockly.Python.forBlock['import_lib'] = function (block) {
  // 注册函数定义
  const funcName = Blockly.Python.provideFunction_(
    'p3dImport',
    [
      'try:',
      '    import P3dDevRTDS',
      'except ImportError:',
      '    raise ImportError(-1)'
    ]
  );

  return ``;
};

// 修改check_build_plat的生成器
Blockly.Python.forBlock['check_build_plat'] = function (block) {
  // 注册函数定义
  const funcName = Blockly.Python.provideFunction_(
    'checkBuildPlat',
    [
      'try:',
      '    from P3dDevRTDS import buildPlat',
      'except ImportError:',
      '    log.error("buildplatform isn\'t defined")',
      '    raise ImportError(-1)',
      'if buildPlat.m_axis is None:',
      '    log.error("buildPlat.m_axis isn\'t defined")',
      '    raise ImportError(-1)'
    ]
  );

  return ``;
};

Blockly.Python.forBlock['check_recoater'] = function (block) {

  const funcName = Blockly.Python.provideFunction_(
    'checkRecoater',
    [
      'try:',
      '    from P3dDevRTDS import recoater',
      'except ImportError:',
      '    log.error("recoater isn\'t defined")',
      '    raise ImportError(-1)',
      'if (recoater.m_axis is None):',
      '    log.error("buildPlat.m_axis isn\'t defined")',
      '    raise ImportError(-1)'
    ]
  );
  return ``;
};

Blockly.Python.forBlock['check_powder_bed'] = function (block) {
  const funcName = Blockly.Python.provideFunction_(
    'checkPowderBed',
    [
      'try:',
      '    from P3dDevRTDS import powderBed',
      'except ImportError:',
      '    log.error("powderBed isn\'t defined")',
      '    raise ImportError(-1)',
      'if (powderBed.m_axis is None):',
      '    log.error("powderBed.m_axis isn\'t defined")',
      '    raise ImportError(-1)'
    ]
  );
  return ``;
};
