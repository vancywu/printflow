function wrapWithComments(code, blockType) {
  return `#BLOCKLY START:${blockType}#${code}#BLOCKLY END:${blockType}#`;
}

//检查自定义块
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
  const code= `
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
`
  return wrapWithComments(code, 'check_flow');
};

Blockly.Python.forBlock['import_lib'] = function (block) {
  // 注册函数定义
  const code= `
try:
    import P3dDevRTDS
except ImportError:
    raise ImportError(-1)
`

  return wrapWithComments(code, 'import_lib');
};

// 修改check_build_plat的生成器
Blockly.Python.forBlock['check_build_plat'] = function (block) {
  // 注册函数定义
  const code=`
try:
    from P3dDevRTDS import buildPlat
except ImportError:
    log.error("buildplatform isn't defined")
    raise ImportError(-1)
if buildPlat.m_axis is None:
    log.error("buildPlat.m_axis isn't defined")
    raise ImportError(-1)
`

  return wrapWithComments(code, 'check_build_plat');
};

Blockly.Python.forBlock['check_recoater'] = function (block) {

  const code = `
try:
    from P3dDevRTDS import recoater
except ImportError:
    log.error("recoater isn't defined")
    raise ImportError(-1)
if (recoater.m_axis is None):
    log.error("buildPlat.m_axis isn't defined")
    raise ImportError(-1)
`
  return wrapWithComments(code, 'check_recoater');
};

Blockly.Python.forBlock['check_powder_bed'] = function (block) {
  const code=`
try:
    from P3dDevRTDS import powderBed
except ImportError:
    log.error("powderBed isn't defined")
    raise ImportError(-1)
if (powderBed.m_axis is None):
    log.error("powderBed.m_axis isn't defined")
    raise ImportError(-1)
`
  return wrapWithComments(code, 'check_powder_bed');
};
