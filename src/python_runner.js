/**
 * Python代码安全执行模块
 * 
 * 这个模块用于安全地执行用户的Python代码，并添加一些基本的安全限制
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { randomBytes } = require('crypto');

// 临时目录用于保存Python代码文件
const TEMP_DIR = path.join(__dirname, '../temp');

// 确保临时目录存在
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR);
}

// 限制Python代码执行的超时时间（毫秒）
const EXECUTION_TIMEOUT = 5000;

// Python解释器配置
const pythonConfig = {
  // 默认使用环境变量中的python命令
  defaultCommand: 'python',
  // 可以指定Python解释器的完整路径，例如：'C:\\Python310\\python.exe'
  pythonPath: '',
  // Conda环境配置
  conda: {
    enabled: false,
    // Conda安装路径，用于激活环境
    condaPath: '',
    // 要使用的Conda环境名称
    envName: 'base'
  }
};

// 禁止导入的危险模块列表
const FORBIDDEN_IMPORTS = [
  'os', 'subprocess', 'shutil', 'socket', 
  'urllib', 'urllib2', 'requests', 'flask', 'django',
  'multiprocessing', 'threading', 'ctypes', 'pickle'
];

/**
 * 设置Python解释器路径
 * @param {string} path Python解释器的完整路径
 */
function setPythonPath(path) {
  if (path && typeof path === 'string') {
    pythonConfig.pythonPath = path;
    console.log(`已设置Python解释器路径: ${path}`);
    return true;
  }
  return false;
}

/**
 * 设置Conda环境
 * @param {Object} options Conda配置选项
 * @param {boolean} options.enabled 是否启用Conda
 * @param {string} options.condaPath Conda安装路径
 * @param {string} options.envName Conda环境名称
 */
function setCondaEnvironment(options) {
  if (!options) return false;
  
  if (typeof options.enabled === 'boolean') {
    pythonConfig.conda.enabled = options.enabled;
  }
  
  if (options.condaPath && typeof options.condaPath === 'string') {
    pythonConfig.conda.condaPath = options.condaPath;
  }
  
  if (options.envName && typeof options.envName === 'string') {
    pythonConfig.conda.envName = options.envName;
  }
  
  console.log(`Conda环境设置: ${JSON.stringify(pythonConfig.conda)}`);
  return true;
}

/**
 * 获取用于执行Python代码的命令
 * @returns {string} 执行Python代码的命令
 */
function getPythonCommand() {
  // 如果指定了Python路径，使用该路径
  if (pythonConfig.pythonPath) {
    return `"${pythonConfig.pythonPath}"`;
  }
  
  // 使用默认命令
  return pythonConfig.defaultCommand;
}

/**
 * 检查Python代码是否包含危险的导入语句
 * @param {string} code Python代码
 * @returns {boolean} 如果代码安全返回true，否则返回false
 */
function checkCodeSafety(code) {
  // 检查禁止的模块导入
  for (const moduleName of FORBIDDEN_IMPORTS) {
    const importRegex = new RegExp(`(^|\\s)import\\s+${moduleName}|from\\s+${moduleName}\\s+import`, 'i');
    if (importRegex.test(code)) {
      return false;
    }
  }

  // 检查执行系统命令的模式
  if (/os\.system|subprocess\.|\beval\(|\bexec\(|\bcompile\(|\b__import__\(/.test(code)) {
    return false;
  }

  // 检查文件操作
  if (/\bopen\s*\(|\bfile\s*\(/.test(code)) {
    return false;
  }

  return true;
}

/**
 * 安全地执行Python代码
 * @param {string} code 要执行的Python代码
 * @returns {Promise<Object>} 包含执行结果的Promise
 */
function executePythonCode(code) {
  return new Promise((resolve, reject) => {
    // 检查代码安全性
    if (!checkCodeSafety(code)) {
      return reject(new Error('代码包含不安全的操作，无法执行'));
    }

    // 生成唯一的临时文件名
    const fileId = randomBytes(8).toString('hex');
    const tempFilePath = path.join(TEMP_DIR, `${fileId}.py`);
    
    // 添加Python版本的print函数包装和编码设置，确保正确处理中文
    const wrappedCode = `# -*- coding: utf-8 -*-
from __future__ import print_function
import sys
import io

# 确保stdout使用utf-8编码
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

${code}
`;
    
    // 使用utf-8编码写入Python代码到临时文件
    fs.writeFile(tempFilePath, wrappedCode, {encoding: 'utf8'}, err => {
      if (err) {
        return reject(new Error(`无法创建Python文件: ${err.message}`));
      }
      
      // 构建执行命令
      let execCommand;
      const execOptions = {
        timeout: EXECUTION_TIMEOUT,
        shell: true,
        // 设置环境变量以确保Python使用UTF-8编码
        env: Object.assign({}, process.env, {
          PYTHONIOENCODING: 'utf-8',
          PYTHONUTF8: '1'
        })
      };
      
      if (pythonConfig.conda.enabled && pythonConfig.conda.condaPath && pythonConfig.conda.envName) {
        // 在Windows上使用conda环境
        if (process.platform === 'win32') {
          // Windows上激活conda环境后执行Python
          const condaActivatePath = path.join(pythonConfig.conda.condaPath, 'Scripts', 'activate');
          execCommand = `"${condaActivatePath}" ${pythonConfig.conda.envName} && set PYTHONIOENCODING=utf-8 && python "${tempFilePath}"`;
        } else {
          // Linux/Mac上激活conda环境
          const condaActivatePath = path.join(pythonConfig.conda.condaPath, 'bin', 'activate');
          execCommand = `source "${condaActivatePath}" ${pythonConfig.conda.envName} && PYTHONIOENCODING=utf-8 python "${tempFilePath}"`;
        }
      } else {
        // 使用配置的Python解释器
        const pythonCommand = getPythonCommand();
        execCommand = `${pythonCommand} "${tempFilePath}"`;
      }
      
      console.log(`执行命令: ${execCommand}`);
      
      // 执行Python代码，添加超时限制
      const pythonProcess = exec(execCommand, execOptions, (error, stdout, stderr) => {
        // 无论执行结果如何，都删除临时文件
        fs.unlink(tempFilePath, () => {});
        
        if (error) {
          if (error.signal === 'SIGTERM') {
            return resolve({ error: '执行超时，代码运行时间过长' });
          }
          console.error(`执行错误: ${error.message}`);
          return resolve({ error: stderr || error.message });
        }
        
        resolve({ output: stdout });
      });
    });
  });
}

module.exports = { 
  executePythonCode,
  setPythonPath,
  setCondaEnvironment
}; 