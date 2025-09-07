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
     - `TerminalPanel.svelte` - 终端面板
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
- **可视化编程**: Blockly 12.2.0 - Google 开源的可视化编程库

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
BlocklyIDE/
├── public/                              # 静态资源
│   ├── blockly/                         # Blockly 可视化编程模块
│   │   ├── index.html                   # Blockly 独立页面
│   │   ├── main.js                      # Blockly 主逻辑
│   │   ├── style.css                    # Blockly 样式
│   │   ├── toolbox.xml                  # Blockly 工具箱配置
│   │   ├── blocks/                      # 自定义积木块定义
│   │   │   ├── 3DPrint/                 # 3D打印相关积木
│   │   │   │   ├── check_blocks.js      # 检查类积木
│   │   │   │   ├── log_blocks.js        # 日志类积木
│   │   │   │   ├── motion_logic_control_blocks.js  # 运动逻辑控制积木
│   │   │   │   ├── print_flow_blocks_section.js    # 打印流程积木
│   │   │   │   └── printerAxis_blocks.js           # 打印机轴控制积木
│   │   │   ├── advanced/                # 高级功能积木
│   │   │   │   ├── class_blocks.js      # 类定义积木
│   │   │   │   ├── main_block.js        # 主函数积木
│   │   │   │   └── try_except_blocks.js # 异常处理积木
│   │   │   └── basic/                   # 基础逻辑积木
│   │   │       ├── date_blocks.js       # 日期时间积木
│   │   │       ├── logic_blocks.js      # 逻辑运算积木
│   │   │       └── math_blocks.js       # 数学运算积木
│   │   ├── i18n/                        # 国际化资源
│   │   │   └── ui-messages.js           # UI 消息定义
│   │   ├── libs/                        # Blockly 核心库文件
│   │   │   ├── blockly-workspace/       # Blockly 工作区库
│   │   │   │   ├── blockly_compressed.js    # Blockly 核心库
│   │   │   │   ├── blocks_compressed.js     # 积木块库
│   │   │   │   ├── python_compressed.js     # Python 代码生成器
│   │   │   │   └── msg/                     # 多语言消息
│   │   │   │       ├── en.js                # 英文语言包
│   │   │   │       └── zh-hans.js           # 简体中文语言包
│   │   │   └── monaco-editor/           # Monaco 编辑器库
│   │   │       └── vs/                  # Monaco 核心文件
│   │   ├── media/                       # Blockly 媒体资源
│   │   │   ├── icons/                   # 图标文件
│   │   │   └── sounds/                  # 音效文件
│   │   └── services/                    # Blockly 服务模块
│   │       └── storage.js               # 本地存储服务
│   ├── icons/                           # 应用图标
│   │   ├── icon_128.png                 # 128x128 图标
│   │   ├── icon_256.png                 # 256x256 图标
│   │   ├── icon_512.png                 # 512x512 图标
│   │   ├── icon_1024.png                # 1024x1024 图标
│   │   └── icon_2160.png                # 2160x2160 图标
│   └── manifest.json                    # PWA 配置文件
│
├── src/                                 # 源代码目录
│   ├── core/                            # 核心系统层
│   │   ├── stores/                      # 全局状态管理
│   │   │   ├── blockly.js               # Blockly 工作区状态
│   │   │   ├── files.js                 # 文件系统状态
│   │   │   ├── project.js               # 项目管理状态
│   │   │   ├── ui.js                    # UI 界面状态
│   │   │   ├── language.js              # 多语言状态
│   │   │   ├── modal.js                 # 模态框状态
│   │   │   ├── toast.js                 # 消息提示状态
│   │   │   └── index.js                 # 状态管理统一入口
│   │   ├── services/                    # 核心业务服务
│   │   │   ├── editorManager.js         # 编辑器管理服务
│   │   │   ├── fileSystem.js            # 文件系统操作
│   │   │   ├── pythonRunner.js          # Python 代码执行
│   │   │   ├── autoSaveService.js       # 自动保存服务
│   │   │   ├── beforeUnloadService.js   # 页面卸载处理
│   │   │   └── editorConfig.js          # 编辑器配置服务
│   │   └── utils/                       # 通用工具函数
│   │
│   ├── components/                      # UI 组件层
│   │   ├── basic/                       # 基础 UI 组件
│   │   │   ├── BlocklyWorkspace.svelte  # Blockly 可视化工作区
│   │   │   ├── CodeEditor.svelte        # 代码编辑器组件
│   │   │   ├── ContextMenu.svelte       # 右键上下文菜单
│   │   │   ├── CustomSelect.svelte      # 自定义下拉选择器
│   │   │   ├── LanguageSelector.svelte  # 语言切换选择器
│   │   │   ├── Modal.svelte             # 通用模态框组件
│   │   │   └── Toast.svelte             # 消息提示组件
│   │   ├── pane/                        # 主要界面布局组件
│   │   │   ├── EditorArea.svelte        # 编辑器主区域
│   │   │   ├── Sidebar.svelte           # 左侧边栏容器
│   │   │   ├── StatusBar.svelte         # 底部状态栏
│   │   │   ├── Toolbar.svelte           # 顶部工具栏
│   │   │   └── ToastContainer.svelte    # 消息提示容器
│   │   └── panels/                      # 功能面板组件
│   │       ├── FileExplorer.svelte      # 文件浏览器面板
│   │       ├── SearchPanel.svelte       # 搜索功能面板
│   │       ├── GitPanel.svelte          # Git 版本控制面板
│   │       ├── RunPanel.svelte          # 代码运行面板
│   │       ├── TerminalPanel.svelte     # 终端命令面板
│   │       ├── ExtensionsPanel.svelte   # 扩展管理面板
│   │       └── SettingsPanel.svelte     # 设置配置面板
│   │
│   ├── features/                        # 功能模块层
│   │   ├── settings/                    # 设置系统
│   │   │   ├── settingsStore.js         # 设置状态管理
│   │   │   ├── config/                  # 设置配置定义
│   │   │   │   ├── general.js           # 通用设置配置
│   │   │   │   ├── editor.js            # 编辑器设置配置
│   │   │   │   ├── interpreter.js       # 解释器设置配置
│   │   │   │   └── index.js             # 设置配置统一入口
│   │   │   ├── themes/                  # 主题系统
│   │   │   │   ├── themes.js            # 主题样式定义
│   │   │   │   ├── themeStore.js        # 主题状态管理
│   │   │   │   └── index.js             # 主题系统入口
│   │   │   ├── i18n/                    # 国际化系统
│   │   │   │   ├── en.js                # 英文语言包
│   │   │   │   ├── zh-cn.js             # 中文语言包
│   │   │   │   ├── i18nStore.js         # 国际化状态管理
│   │   │   │   ├── languageReload.js    # 语言切换重载
│   │   │   │   └── index.js             # 国际化系统入口
│   │   │   └── shared/                  # 设置系统共享组件
│   │   │       ├── reloadManager.js     # 重载管理器
│   │   │       └── reloadOverlay.js     # 重载覆盖层
│   │   └── workspace/                   # 工作区功能模块
│   │
│   ├── assets/                          # 前端静态资源
│   │   ├── styles/                      # 样式文件
│   │   ├── icons/                       # 图标资源
│   │   └── fonts/                       # 字体文件
│   │
│   ├── App.svelte                       # 根应用组件
│   ├── app.css                          # 全局样式定义
│   ├── main.js                          # 应用程序入口
│   └── vite-env.d.ts                    # Vite 环境类型声明
│
├── server/                              # 后端服务器（可选）
│   ├── app.js                           # 服务器主应用
│   └── README.md                        # 服务器说明文档
│
├── scripts/                             # 构建和部署脚本
│   └── obfuscate-blockly.cjs            # Blockly 代码混淆脚本
│
├── index.html                           # HTML 应用入口文件
├── package.json                         # 项目配置和依赖管理
├── jsconfig.json                        # JavaScript 项目配置
├── vite.config.js                       # Vite 构建工具配置
├── svelte.config.js                     # Svelte 框架配置
└── README.md                            # 项目说明文档
```