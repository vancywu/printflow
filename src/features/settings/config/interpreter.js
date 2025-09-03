// 解释器设置分类配置
import { i18nActions } from '../i18n/index.js';

// 获取翻译函数
const getTranslation = (key, params = {}) => i18nActions.getTranslation(key, params);

export const interpreterCategory = {
  id: 'interpreter',
  get name() { return '解释器'; },
  get description() { return '配置Python解释器和环境'; },
  icon: 'code',
  settings: [
    {
      key: 'interpreterType',
      get name() { return '解释器类型'; },
      get description() { return '选择使用本地Python还是Conda环境'; },
      type: 'select',
      default: 'local',
      get options() {
        return [
          {
            value: 'local',
            get label() { return '本地Python'; },
            get description() { return '使用本地安装的Python解释器'; }
          },
          {
            value: 'conda',
            get label() { return 'Conda环境'; },
            get description() { return '使用Conda虚拟环境'; }
          }
        ];
      }
    },
    {
      key: 'pythonPath',
      get name() { return 'Python路径'; },
      get description() { return '本地Python解释器的完整路径'; },
      type: 'text',
      default: '',
      placeholder: '例如: C:\\Python39\\python.exe 或 /usr/bin/python3'
    },
    {
      key: 'condaPath',
      get name() { return 'Conda路径'; },
      get description() { return 'Conda可执行文件的完整路径'; },
      type: 'text',
      default: '',
      placeholder: '例如: C:\\ProgramData\\Anaconda3\\Scripts\\conda.exe 或 /usr/bin/conda'
    },
    {
      key: 'condaEnv',
      get name() { return 'Conda环境'; },
      get description() { return '要使用的Conda环境名称'; },
      type: 'text',
      default: 'base',
      placeholder: '例如: base 或 myenv'
    },
    {
      key: 'autoDetect',
      get name() { return '自动检测'; },
      get description() { return '尝试自动检测系统中的Python和Conda环境'; },
      type: 'checkbox',
      default: true
    }
  ]
};