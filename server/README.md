# Node.js API 服务器

## 概述
本服务器提供 Python 代码执行功能、代码安全检查和静态文件服务，是低代码平台的后端服务组件。

## API 端点

### POST `/api/python/run`

执行 Python 代码并返回结果，同时进行代码安全检查。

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

### 单命令启动（推荐）
项目已集成前后端服务，可通过以下命令同时启动：

```bash
# 安装依赖
npm install

# 开发模式（同时启动前端和后端）
npm run dev
```

### 单独启动服务器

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

## 代码安全检查

服务器集成了代码安全检查功能，会自动检测并阻止以下危险操作：

- 危险模块导入（如 `os`, `sys`, `subprocess` 等）
- 系统命令执行
- 文件系统操作

如果代码中包含这些操作，请求将被拒绝并返回安全警告。

## 静态文件服务

在生产环境中，服务器提供静态文件服务功能，可直接访问前端构建后的静态资源。

- 静态文件目录：`../dist`
- SPA 路由支持：自动处理前端路由，确保刷新页面时正确加载

## 构建项目

要构建完整项目（包括前端），请使用：

```bash
npm run build
```

构建完成后，可通过 `npm run server` 启动生产服务器访问应用。
