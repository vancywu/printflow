# PrintFlow3D 流程建模软件

[![Svelte](https://img.shields.io/badge/Svelte-5.38.1-orange.svg)](https://svelte.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.1.2-blue.svg)](https://vitejs.dev/)
[![Monaco Editor](https://img.shields.io/badge/Monaco%20Editor-0.52.2-green.svg)](https://microsoft.github.io/monaco-editor/)

## 🚀 快速开始

### 环境要求

- Node.js 18+（建议 18.18+ 或 20+）
- npm 8+（或 pnpm / yarn 亦可）
- Windows 下如遇到 `node-pty` 构建失败，可能需要安装 Visual Studio Build Tools

### 安装依赖

```bash
npm install
```

说明：项目依赖 `node-pty`，安装后会自动执行 `electron-rebuild`（见 `package.json` 的 `postinstall`），用于确保 Electron 原生模块可用

### 开发模式（Web）

```bash
npm run dev
```

项目将在 `http://localhost:5173` 启动

不建议继续使用Web开发，相关功能实现已逐步迁移到Electron桌面端

### 开发模式（Electron 桌面端）

```bash
npm run electron:dev
```

说明：该命令会同时启动 Vite 开发服务器，并在其可用后启动 Electron

### 构建生产版本

```bash
npm run build
```

说明：构建后会额外执行 `scripts/obfuscate-blockly.cjs` 对 Blockly 相关资源进行处理

### 打包桌面应用（Electron）

```bash
npm run electron:build
```

产物默认输出到 `dist-electron/`

### 预览生产版本

```bash
npm run preview
```

## 🏗️ 项目设计

### 整体架构

1. **核心层 (Core Layer) - `src/core/`**
   - **状态管理**: 基于 Svelte Stores 的响应式状态管理
     - `blockly.js` - Blockly 工作区状态
     - `files.js` - 文件系统状态
     - `project.js` - 项目管理状态
     - `ui.js` - UI 界面状态
     - `language.js` - 多语言状态
     - `modal.js`、`toast.js` - 弹窗和提示状态
   - **服务层**: 核心业务逻辑服务
     - `editorManager.js` - 编辑器管理服务
     - `fileSystem.js` - 文件系统操作
     - `pythonRunner.js` - Python 代码执行
     - `autoSaveService.js` - 自动保存服务
     - `beforeUnloadService.js` - 页面卸载处理
   - **工具层**: 通用工具函数和辅助方法

2. **功能层 (Features Layer) - `src/features/`**
   - **设置系统**: 完整的配置管理体系
     - 通用设置、编辑器设置、解释器设置
     - 主题系统（深色/浅色主题切换）
     - 国际化支持（中英文切换）
     - 重载管理和配置持久化
   - **工作区功能**: 项目和文件管理
   - **Blockly 可视化编程**: 基于 Google Blockly 的拖拽式编程界面
   - **Monaco 代码编辑**: 专业的代码编辑体验

3. **组件层 (Components Layer) - `src/components/`**
   - **基础组件 (`basic/`)**: 可复用的 UI 基础组件
     - `BlocklyWorkspace.svelte` - Blockly 工作区组件
     - `CodeEditor.svelte` - 代码编辑器组件
     - `ContextMenu.svelte` - 右键菜单
     - `Modal.svelte`、`Toast.svelte` - 弹窗和提示组件
     - `LanguageSelector.svelte` - 语言切换器
   - **界面组件 (`pane/`)**: 主要界面布局组件
     - `EditorArea.svelte` - 编辑器区域
     - `Sidebar.svelte` - 侧边栏容器
     - `Toolbar.svelte` - 顶部工具栏
     - `StatusBar.svelte` - 底部状态栏
   - **功能面板 (`panels/`)**: 专业功能面板
     - `FileExplorer.svelte` - 文件浏览器
     - `SearchPanel.svelte` - 搜索面板
     - `GitPanel.svelte` - Git 版本控制
     - `RunPanel.svelte` - 代码运行面板
     - `TerminalPanel.svelte` - 终端命令面板
     - `ExtensionsPanel.svelte` - 扩展管理
     - `SettingsPanel.svelte` - 设置面板

4. **静态资源层 (`public/`)**
   - **Blockly 模块**: 独立的可视化编程环境
     - 自定义积木块定义（3D打印、基础逻辑、高级功能）
     - 多语言支持（中英文）
     - 工具箱配置和媒体资源
   - **应用资源**: 图标、PWA 配置等

5. **应用层**
   - **主应用**: `App.svelte` 作为应用入口
   - **全局样式**: CSS Variables 主题系统
   - **构建配置**: Vite + Svelte 构建流程

### 技术栈

#### 核心技术
- **前端框架**: Svelte 5.38.1 - 编译时优化的响应式框架
- **构建工具**: Vite 7.1.2 - 快速的前端构建工具
- **代码编辑器**: Monaco Editor 0.52.2 - VS Code 同款编辑器
- **可视化编程**: 拖拽式图形化编程界面 - 支持3D打印流程建模

#### 功能特性
- **状态管理**: Svelte Stores - 响应式状态管理
- **图标系统**: Lucide Svelte - 现代化图标库
- **样式方案**: CSS Variables + 模块化样式
- **主题系统**: 深色/浅色主题动态切换
- **国际化**: i18n 多语言支持（中文/英文）
- **PWA 支持**: 渐进式 Web 应用功能

#### 开发工具
- **代码混淆**: JavaScript Obfuscator - 生产环境代码保护
- **类型检查**: JSDoc + TypeScript 类型定义
- **开发服务**: Hot Module Replacement (HMR)

## 📁 项目文件结构

```
PrintFlow3D/
├── electron/                    # Electron 主进程与 preload
│   ├── main.js                  # 主进程入口（加载 Vite dev 或 dist）
│   └── preload.cjs              # preload（IPC Bridge）
├── public/                      # 静态资源
│   ├── blockly/                 # Blockly 独立资源（运行/打包时会作为资源拷贝）
│   ├── blockfactory/            # Blockly 工厂工具（如需自定义积木可用）
│   ├── icons/                   # 应用图标
│   └── manifest.json            # PWA 配置
├── src/                         # 前端源代码（Svelte）
│   ├── components/              # UI 组件
│   ├── core/                    # 核心服务/状态/工具
│   ├── features/                # 功能模块
│   ├── App.svelte               # 根组件
│   └── main.js                  # Web 入口
├── python_libs/                 # Python 相关库
├── blocklyData/                 # Blockly 流程数据示例/模板
├── scripts/                     # 构建脚本
│   └── obfuscate-blockly.cjs    # Blockly 相关资源处理脚本
├── dist/                        # Web 构建产物
├── dist-electron/               # Electron 打包产物
├── index.html                   # Vite HTML 入口
├── package.json                 # 项目配置与脚本
├── vite.config.js               # Vite 配置
├── svelte.config.js             # Svelte 配置
└── README.md                    # 项目说明
```

## 🧩 常见问题

### 1) 安装依赖时 `node-pty` 报错

建议：

- **Windows**：安装 Visual Studio Build Tools（勾选 C++ build tools）后重试
- 执行 `npm rebuild` 或重新执行 `npm install`

### 2) Electron 打包下载失败

项目已在 `package.json` 中配置 `electronDownload.mirror` 以提升国内网络环境下的下载成功率