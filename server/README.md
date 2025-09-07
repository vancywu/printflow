# Node.js API 服务器

## API 端点

### POST `/api/python/run`

执行 Python 代码并返回结果。

**请求体:**
```json
{
  "code": "print('Hello, World!')",
  "interpreterSettings": {
    "interpreterType": "local",
    "pythonPath": "",
    "condaPath": "",
    "condaEnv": "base",
    "autoDetect": true
  }
}
```

**响应:**
```json
{
  "success": true,
  "output": "Hello, World!\n"
}
```

或错误情况：
```json
{
  "success": false,
  "output": "",
  "error": "错误信息"
}
```

## 安装和运行

1. **安装依赖:**
   ```bash
   npm install
   ```

2. **启动服务器:**
   ```bash
   # 生产模式
   npm run server
   
   # 开发模式（自动重启）
   npm run server:dev
   ```

3. **服务器信息:**
   - 默认端口: 5000
   - API 地址: `http://localhost:5000/api/python/run`

## 解释器设置

### interpreterType 选项:
- `"local"`: 使用本地 Python 解释器
- `"conda"`: 使用 Conda 环境中的 Python

### 配置示例:

**使用系统默认 Python:**
```json
{
  "interpreterType": "local",
  "autoDetect": true
}
```

**使用指定 Python 路径:**
```json
{
  "interpreterType": "local",
  "pythonPath": "/usr/bin/python3",
  "autoDetect": false
}
```

**使用 Conda 环境:**
```json
{
  "interpreterType": "conda",
  "condaPath": "/opt/conda/bin/conda",
  "condaEnv": "myenv"
}
```
