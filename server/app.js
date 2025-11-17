import express from 'express';
import cors from 'cors';
import { spawn } from 'child_process';
import os from 'os';
import helmet from 'helmet';
import path from 'path';

const app = express();

// 中间件
app.use(cors()); // 允许跨域请求
app.use(express.json());
app.use(helmet()); // 安全响应头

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
  // 动态导入安全检查模块
  const { checkCodeSafety } = await import('./safetyChecker.js');
  
  // 检查代码安全性
  if (!checkCodeSafety(code)) {
    return Promise.resolve({
      success: false,
      output: '',
      error: '代码包含不安全的操作，无法执行'
    });
  }
  
  return new Promise((resolve) => {
    const command = buildCommand(interpreterSettings);

    let stdout = '';
    let stderr = '';

    // 设置可配置超时（默认5000毫秒，范围100毫秒-60000毫秒）
    const configuredTimeoutMs = Number(interpreterSettings?.timeoutMs) || 60000;
    const timeoutMs = Math.max(100, Math.min(60000, configuredTimeoutMs));

    const env = { ...process.env, PYTHONUNBUFFERED: '1' };

    // 如果有自定义库路径，添加到 PYTHONPATH
    if (interpreterSettings.libPaths && Array.isArray(interpreterSettings.libPaths)) {
      const customPaths = interpreterSettings.libPaths.join(path.delimiter);
      env.PYTHONPATH = env.PYTHONPATH
          ? `${customPaths}${path.delimiter}${env.PYTHONPATH}`
          : customPaths;
    }

    const child = spawn(command[0], command.slice(1), {
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: false,
      env: env
    });

    // 收集标准输出/错误
    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });
    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    // 把代码通过 stdin 传给 Python，并立即关闭写端
    child.stdin.write(code ?? '');
    child.stdin.end();

    const timeout = setTimeout(() => {
      child.kill();
      resolve({
        success: false,
        output: '',
        error: `代码执行超时${timeoutMs}毫秒`
      });
    }, timeoutMs);

    child.on('close', (exitCode) => {
      clearTimeout(timeout);
      if (exitCode === 0) {
        resolve({
          success: true,
          output: stdout || '代码执行成功，无输出'
        });
      } else {
        const stdoutTrimmed = (stdout || '').trim();
        const stderrTrimmed = (stderr || '').trim();
        const errorOutput = stdoutTrimmed
          ? (stderrTrimmed ? `${stdoutTrimmed}\n${stderrTrimmed}` : stdoutTrimmed)
          : stderrTrimmed;
        resolve({
          success: false,
          output: stdoutTrimmed,
          error: errorOutput
        });
      }
    });

    child.on('error', (error) => {
      clearTimeout(timeout);
      resolve({
        success: false,
        output: '',
        error: `进程执行错误: ${error.message}`
      });
    });
  });
}

/**
 * 根据解释器设置构建执行命令
 */
function buildCommand(interpreterSettings) {
  // 获取解释器设置参数
  const interpreterType = interpreterSettings.interpreterType || 'local';
  const pythonPath = interpreterSettings.pythonPath || '';
  const condaPath = interpreterSettings.condaPath || '';
  const condaEnv = interpreterSettings.condaEnv || 'base';

  // 判断是否为Windows系统
  const isWindows = os.platform() === 'win32';

  // 统一使用从 stdin 执行脚本：python -u -
  const pythonArgs = ['-u', '-'];

  if (interpreterType === 'conda') {
    // 使用Conda环境
    const condaExe = condaPath || (isWindows ? 'conda.exe' : 'conda');
    const args = ['run', '--no-capture-output', '-n', condaEnv];

    // 如果指定了 pythonPath，则优先使用，否则使用默认 python
    const pythonExecutable = pythonPath || 'python';
    return [condaExe, ...args, pythonExecutable, ...pythonArgs];
  }

  // 使用本地Python解释器
  if (pythonPath) {
    return [pythonPath, ...pythonArgs];
  }

  // 未指定路径，使用系统默认Python
  return [isWindows ? 'python' : 'python3', ...pythonArgs];
}

// 配置静态文件服务（仅在生产环境中启用）
if (process.env.NODE_ENV === 'production') {
  // 静态文件目录
  const staticDir = path.join(__dirname, '../dist');
  
  // 提供静态文件服务
  app.use(express.static(staticDir));
  
  // SPA路由 fallback
  app.get('*', (req, res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
  });
}

// 启动服务器
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`API端点: http://localhost:${PORT}/api/python/run`);
  if (process.env.NODE_ENV === 'production') {
    console.log('静态文件服务已启用');
  }
});

export default app;
