const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const { randomBytes } = require('crypto');
const { executePythonCode, setPythonPath, setCondaEnvironment } = require('./python_runner');

const PORT = 8080;

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.cur': 'image/x-icon'
};

// 临时目录，用于保存Python代码文件
const TEMP_DIR = path.join(__dirname, '../temp');
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR);
}

// 解析POST请求体
function parsePostData(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        resolve(data);
      } catch (e) {
        reject(new Error('无效的JSON数据'));
      }
    });
  });
}

// 发送JSON响应
function sendJsonResponse(res, data, statusCode = 200) {
  res.writeHead(statusCode, { 
    'Content-Type': 'application/json; charset=utf-8' 
  });
  res.end(JSON.stringify(data), 'utf8');
}

const server = http.createServer((req, res) => {
  console.log(`请求: ${req.method} ${req.url}`);

  // 处理Python代码执行请求
  if (req.method === 'POST' && req.url === '/run-python') {
    parsePostData(req)
      .then(data => {
        const { code } = data;
        return executePythonCode(code);
      })
      .then(result => {
        sendJsonResponse(res, result);
      })
      .catch(error => {
        sendJsonResponse(res, { error: error.message }, 500);
      });
    
    return;
  }

  // 处理Python配置请求
  if (req.method === 'POST' && req.url === '/config-python') {
    parsePostData(req)
      .then(config => {
        const result = { success: false, message: '未提供有效的配置' };

        // 配置Python路径
        if (config.pythonPath) {
          const success = setPythonPath(config.pythonPath);
          if (success) {
            result.success = true;
            result.message = `已设置Python路径: ${config.pythonPath}`;
          }
        }

        // 配置Conda环境
        if (config.conda) {
          const condaSuccess = setCondaEnvironment({
            enabled: config.conda.enabled,
            condaPath: config.conda.condaPath,
            envName: config.conda.envName
          });
          
          if (condaSuccess) {
            result.success = true;
            result.message = `已设置Conda环境: ${config.conda.envName}`;
            if (config.conda.condaPath) {
              result.message += `, 路径: ${config.conda.condaPath}`;
            }
          }
        }

        sendJsonResponse(res, result);
      })
      .catch(error => {
        sendJsonResponse(res, { success: false, error: error.message }, 400);
      });
    
    return;
  }

  // 过滤掉外部追踪请求
  if (req.url.includes('zybTrackerStatisticsAction') ||
    req.url.includes('.well-known') ||
    req.url.includes('apm-volcano')) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  // 规范化URL路径
  let filePath = req.url === '/'
    ? path.join(__dirname, '../public/index.html')
    : path.join(__dirname, '..', req.url);

  // 如果请求favicon.ico但在项目根目录下不存在，使用public文件夹中的版本
  if (req.url === '/favicon.ico') {
    filePath = path.join(__dirname, '../public/favicon.ico');
  }

  // 获取文件扩展名
  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  // 读取文件
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // 文件不存在
        console.error(`文件不存在: ${filePath}`);
        res.writeHead(404);
        res.end('404 Not Found');
      } else {
        // 服务器错误
        console.error(`服务器错误: ${err.code}`);
        res.writeHead(500);
        res.end(`服务器错误: ${err.code}`);
      }
    } else {
      // 成功响应
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`在浏览器中访问 http://localhost:${PORT} 查看Blockly编程环境`);
  console.log(`现在支持JavaScript和Python代码生成和执行`);
  console.log(`使用 /config-python 端点来配置Python解释器或Conda环境`);
}); 