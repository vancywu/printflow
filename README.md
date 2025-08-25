# BlocklyIDE

[![Svelte](https://img.shields.io/badge/Svelte-5.38.1-orange.svg)](https://svelte.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.1.2-blue.svg)](https://vitejs.dev/)
[![Monaco Editor](https://img.shields.io/badge/Monaco%20Editor-0.52.2-green.svg)](https://microsoft.github.io/monaco-editor/)
[![Blockly](https://img.shields.io/badge/Blockly-12.2.0-purple.svg)](https://developers.google.com/blockly)

## 🚀 快速开始

### 环境要求

- Node.js 16+ 
- npm 7+ 或 yarn 1.22+

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

项目将在 `http://localhost:5173` 启动

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 🏗️ 项目设计

### 整体架构

1. **核心层 (Core Layer)**
   - 状态管理：基于 Svelte 的响应式状态管理
   - 服务层：提供核心业务逻辑服务
   - 工具层：通用工具函数和辅助方法

2. **功能层 (Features Layer)**
   - 可视化编程：Blockly 积木式编程界面
   - 代码编辑：Monaco Editor 传统代码编辑
   - 设置系统：主题、配置管理
   - 工作区：项目管理、文件操作
   - 扩展系统：插件和扩展支持

3. **组件层 (Components Layer)**
   - 基础组件：可复用的 UI 基础组件
   - 面板组件：编辑器、侧边栏等主要界面组件
   - 功能面板：文件浏览器、搜索、Git、运行等专业功能

4. **应用层 (Application Layer)**
   - 主应用：App.svelte 作为应用入口
   - 路由管理：页面导航和状态管理

### 技术栈

- **前端框架**: Svelte 5.38.1
- **构建工具**: Vite 7.1.2
- **代码编辑器**: Monaco Editor 0.52.2
- **可视化编程**: Blockly 12.2.0
- **图标库**: Lucide Svelte
- **状态管理**: Svelte Stores
- **样式**: CSS Variables + 模块化样式
- **代码混淆**: JavaScript Obfuscator (生产构建)

## 📁 项目文件结构

```
BlocklyIDE/
├── public/                         # 静态资源
│   ├── blockly/                    # Blockly 可视化编程模块
│   │   ├── index.html              # Blockly 独立页面
│   │   ├── main.js                 # Blockly 主逻辑
│   │   ├── style.css               # Blockly 样式
│   │   ├── toolbox.xml             # Blockly 工具箱配置
│   │   ├── libs/                   # Blockly 核心库文件
│   │   ├── media/                  # Blockly 媒体资源
│   │   └── services/               # Blockly 服务模块
│   ├── icons/                      # 应用图标
│   └── manifest.json               # PWA 配置
│
├── src/                            # 源代码目录
│   ├── core/                       # 核心系统
│   │   ├── stores/                 # 全局状态管理
│   │   │   ├── files.js            # 文件状态管理
│   │   │   ├── project.js          # 项目状态管理
│   │   │   ├── ui.js               # UI 状态管理
│   │   │   └── index.js            # 状态管理入口
│   │   ├── services/               # 核心服务
│   │   └── utils/                  # 工具函数
│   │
│   ├── components/                     # UI 组件
│   │   ├── basic/                      # 基础 UI 组件
│   │   │   ├── BlocklyWorkspace.svelte # Blockly 可视化工作区组件
│   │   │   ├── CodeEditor.svelte       # 代码编辑器组件
│   │   │   ├── ContextMenu.svelte      # 上下文菜单
│   │   │   ├── CustomSelect.svelte     # 自定义选择器
│   │   │   ├── LanguageSelector.svelte # 语言选择器
│   │   │   ├── Modal.svelte            # 模态框组件
│   │   │   └── Toast.svelte            # 消息提示组件
│   │   ├── pane/                       # 主要界面组件
│   │   │   ├── EditorArea.svelte       # 编辑器区域
│   │   │   ├── Sidebar.svelte          # 侧边栏容器
│   │   │   ├── StatusBar.svelte        # 状态栏
│   │   │   └── Toolbar.svelte          # 工具栏
│   │   └── panels/                     # 功能面板组件
│   │       ├── FileExplorer.svelte     # 文件浏览器
│   │       ├── SearchPanel.svelte      # 搜索面板
│   │       ├── GitPanel.svelte         # Git 面板
│   │       ├── RunPanel.svelte         # 运行面板
│   │       ├── ExtensionsPanel.svelte  # 扩展面板
│   │       └── SettingsPanel.svelte    # 设置面板
│   │
│   ├── features/                   # 功能模块
│   │   ├── settings/               # 设置系统
│   │   │   ├── settingsStore.js    # 设置状态管理
│   │   │   ├── config/             # 配置定义
│   │   │   │   ├── general.js      # 通用设置配置
│   │   │   │   ├── editor.js       # 编辑器设置配置
│   │   │   │   └── index.js        # 设置配置入口
│   │   │   └── themes/             # 主题系统
│   │   │       ├── themes.js       # 主题定义
│   │   │       ├── themeStore.js   # 主题状态管理
│   │   │       └── index.js        # 主题系统入口
│   │   └── workspace/              # 工作区功能
│   │
│   ├── assets/            # 静态资源
│   │   ├── styles/        # 样式文件
│   │   ├── icons/         # 图标资源
│   │   └── fonts/         # 字体文件
│   │
│   ├── App.svelte         # 根组件
│   ├── app.css            # 全局样式
│   ├── main.js            # 应用入口
│   └── vite-env.d.ts      # Vite 类型声明
│
├── scripts/                   # 构建脚本
│   └── obfuscate-blockly.cjs  # Blockly 代码混淆脚本
│
├── index.html             # HTML 入口文件
├── package.json           # 项目配置和依赖
├── vite.config.js         # Vite 构建配置
├── svelte.config.js       # Svelte 配置
└── README.md              # 项目说明文档
```