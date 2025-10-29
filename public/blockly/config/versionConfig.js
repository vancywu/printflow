/**
 * 版本配置文件 - 用于控制生成代码的版本信息和一致性标定
 */
const versionConfig = {
  // 代码生成器版本
  generatorVersion: '1.0.0',
  
  // 3D打印运动控制库API版本
  apiVersion: '1.0.0',
  
  // 标准模块映射配置
  moduleMappings: {
    printFlow: {
      compatibleApiVersions: ['1.0.0', '1.0.0'],
      requiredFunctions: ['onMarkStart', 'onLayerStart', 'onLayerFinish', 'onMarkStop'],
      apiMapping: {
        'recoater.moveToOrigin': 'recoater.moveOrigin',
        'recoater.moveToPosition': 'recoater.move',
        'materialTank.moveUp': 'materialTank.up',
        'materialTank.moveDown': 'materialTank.down'
      }
    }
  },
  
  // 检查代码与API版本兼容性
  checkCompatibility(generatedApiVersion) {
    const currentApiVersion = this.apiVersion;
    const currentMajor = parseInt(currentApiVersion.split('.')[0]);
    const generatedMajor = parseInt(generatedApiVersion.split('.')[0]);
    
    // 检查主版本号是否兼容
    if (currentMajor !== generatedMajor) {
      return {
        compatible: false,
        message: `API版本不兼容: 当前版本 ${currentApiVersion}, 生成版本 ${generatedApiVersion}`
      };
    }
    
    return { compatible: true };
  }
};

// 导出配置对象
if (typeof module !== 'undefined' && module.exports) {
  module.exports = versionConfig;
} else {
  window.versionConfig = versionConfig;
}