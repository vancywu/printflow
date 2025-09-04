import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import os from 'os';
import { v4 as uuidv4 } from 'uuid';

const app = express();

// 中间件
app.use(cors()); // 允许跨域请求
app.use(express.json());

// API路由：执行Python代码
app.post('/api/python/run', async (req, res) => {
  try {
    // 获取代码和解释器配置
    const { code, interpreterSettings } = req.body;

    if (!code) {
      return res.json({
        success: false,
        output: '',
        error: '代码不能为空'
      });
    }

    // 根据解释器设置执行代码
    const result = await executeCodeWithSelectedInterpreter(code, interpreterSettings || {});
    res.json(result);
  } catch (error) {
    res.json({
      success: false,
      output: '',
      error: error.message
    });
  }
});

/**
 * 使用用户选择的解释器执行代码
 */
async function executeCodeWithSelectedInterpreter(code, interpreterSettings) {
  return new Promise((resolve) => {
    // 创建临时文件来存储代码
    const tempFileName = `temp_${uuidv4()}.py`;
    const tempFilePath = path.join(os.tmpdir(), tempFileName);

    try {
      // 写入临时文件
      fs.writeFileSync(tempFilePath, code, 'utf8');

      console.log(`创建临时文件: ${tempFilePath}`);

      // 构建执行命令
      const command = buildCommand(tempFilePath, interpreterSettings);

      console.log(`执行命令: ${command.join(' ')}`);

      // 执行命令并捕获输出
      const child = spawn(command[0], command.slice(1), {
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: os.platform() === 'win32' && (command[0] === 'cmd' || command[0] === 'bash')
      });

      let stdout = '';
      let stderr = '';

      // 收集标准输出
      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      // 收集错误输出
      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      // 设置超时（5秒）
      const timeout = setTimeout(() => {
        child.kill();
        cleanup();
        resolve({
          success: false,
          output: '',
          error: '代码执行超时5秒'
        });
      }, 5000);

      // 进程结束处理
      child.on('close', (code) => {
        clearTimeout(timeout);
        cleanup();

        if (code === 0) {
          const output = stdout || '代码执行成功，无输出';
          resolve({
            success: true,
            output: output
          });
        } else {
          // 合并标准输出和错误输出
          const errorOutput = stderr ? `标准输出: ${stdout}\n错误输出: ${stderr}` : stdout;
          resolve({
            success: false,
            output: stdout,
            error: errorOutput
          });
        }
      });

      // 进程错误处理
      child.on('error', (error) => {
        clearTimeout(timeout);
        cleanup();
        resolve({
          success: false,
          output: '',
          error: `进程执行错误: ${error.message}`
        });
      });

    } catch (error) {
      cleanup();
      resolve({
        success: false,
        output: '',
        error: `文件操作错误: ${error.message}`
      });
    }

    // 清理临时文件的函数
    function cleanup() {
      try {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
          console.log(`删除临时文件: ${tempFilePath}`);
        }
      } catch (cleanupError) {
        console.warn(`清理临时文件失败: ${cleanupError.message}`);
      }
    }
  });
}

/**
 * 根据解释器设置构建执行命令
 */
function buildCommand(tempFilePath, interpreterSettings) {
  // 获取解释器设置参数
  const interpreterType = interpreterSettings.interpreterType || 'local';
  const pythonPath = interpreterSettings.pythonPath || '';
  const condaPath = interpreterSettings.condaPath || '';
  const condaEnv = interpreterSettings.condaEnv || 'base';
  const autoDetect = interpreterSettings.autoDetect !== undefined ? interpreterSettings.autoDetect : true;

  // 判断是否为Windows系统
  const isWindows = os.platform() === 'win32';

  if (autoDetect || interpreterType === 'local') {
    // 使用本地Python解释器
    if (pythonPath) {
      // 如果指定了Python路径，使用它
      return [pythonPath, tempFilePath];
    } else {
      // 否则使用系统默认Python
      if (isWindows) {
        return ['python', tempFilePath];
      } else {
        return ['python3', tempFilePath];
      }
    }
  } else if (interpreterType === 'conda') {
    // 使用Conda环境
    const condaExe = condaPath || (isWindows ? 'conda.exe' : 'conda');

    if (isWindows) {
      // Windows系统下的Conda命令格式
      return ['cmd', '/c', condaExe, 'run', '-n', condaEnv, 'python', tempFilePath];
    } else {
      // 非Windows系统下的Conda命令格式
      return ['bash', '-c', `${condaExe} run -n ${condaEnv} python ${tempFilePath}`];
    }
  } else {
    // 默认使用系统Python
    if (isWindows) {
      return ['python', tempFilePath];
    } else {
      return ['python3', tempFilePath];
    }
  }
}

// 启动服务器
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`API端点: http://localhost:${PORT}/api/python/run`);
});

export default app;
