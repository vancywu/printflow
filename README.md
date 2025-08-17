# BlocklyIDE

[![Svelte](https://img.shields.io/badge/Svelte-5.38.1-orange.svg)](https://svelte.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.1.2-blue.svg)](https://vitejs.dev/)
[![Monaco Editor](https://img.shields.io/badge/Monaco%20Editor-0.52.2-green.svg)](https://microsoft.github.io/monaco-editor/)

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

## 📁 项目架构

```
src/
├── 📁 core/                    # 核心系统
│   ├── 📁 stores/              # 全局状态管理
│   │   ├── files.js            # 文件状态管理
│   │   ├── ui.js               # UI 状态管理
│   │   └── index.js            # 状态管理入口
│   ├── 📁 services/            # 核心服务 (预留)
│   └── 📁 utils/               # 工具函数 (预留)
│
├── 📁 components/              # 通用 UI 组件
│   ├── 📁 ui/                  # 基础 UI 组件
│   │   ├── Button.svelte       # 通用按钮组件
│   │   └── Input.svelte        # 通用输入组件
│   ├── 📁 editor/              # 编辑器相关组件
│   │   ├── CodeEditor.svelte   # Monaco 编辑器
│   │   └── EditorArea.svelte   # 编辑器区域
│   └── 📁 common/              # 公共组件
│       ├── StatusBar.svelte    # 状态栏
│       └── Toolbar.svelte      # 工具栏
│
├── 📁 features/                # 功能模块
│   ├── 📁 sidebar/             # 侧边栏功能
│   │   ├── Sidebar.svelte      # 侧边栏容器
│   │   └── 📁 panels/          # 各功能面板
│   │       ├── FileExplorer.svelte    # 文件浏览器
│   │       ├── SearchPanel.svelte     # 搜索面板
│   │       ├── GitPanel.svelte        # Git 面板
│   │       ├── DebugPanel.svelte      # 调试面板
│   │       ├── ExtensionsPanel.svelte # 扩展面板
│   │       └── SettingsPanel.svelte   # 设置面板
│   │
│   ├── 📁 settings/            # 设置系统
│   │   ├── settingsStore.js    # 设置状态管理
│   │   ├── 📁 config/          # 配置定义
│   │   │   ├── general.js      # 通用设置配置
│   │   │   ├── editor.js       # 编辑器设置配置
│   │   │   └── index.js        # 设置配置入口
│   │   └── 📁 themes/          # 主题系统
│   │       ├── themes.js       # 主题定义
│   │       ├── themeStore.js   # 主题状态管理
│   │       └── index.js        # 主题系统入口
│   │
│   └── 📁 workspace/           # 工作区功能 (预留)
│
├── 📁 assets/                  # 静态资源
│   ├── 📁 styles/              # 样式文件
│   ├── 📁 icons/               # 图标资源
│   └── 📁 fonts/               # 字体文件
│
├── 📁 layouts/                 # 布局组件 (预留)
├── App.svelte                  # 根组件
└── main.js                     # 应用入口
```

## ⚙️ 配置说明

### 路径别名

项目配置了以下路径别名（在 `vite.config.js` 中）：

```javascript
{
  '@': 'src',
  '@components': 'src/components',
  '@features': 'src/features', 
  '@core': 'src/core',
  '@assets': 'src/assets'
}
```

## 🔧 开发指南

### 添加新功能

1. **创建功能模块**：在 `src/features/` 下创建新目录
2. **状态管理**：在 `src/core/stores/` 中添加相应的状态管理
3. **UI 组件**：在 `src/components/` 中创建可复用组件
4. **配置选项**：在设置系统中添加相关配置

### 添加新组件

1. **基础组件**：放在 `src/components/ui/`
2. **业务组件**：放在对应的功能模块下
3. **公共组件**：放在 `src/components/common/`

### 状态管理规范

1. **创建 Store**：在 `src/core/stores/` 中定义状态
2. **导出 Actions**：提供状态操作方法
3. **统一导出**：在 `index.js` 中统一导出

### 样式规范

1. **CSS Variables**：使用 CSS 变量进行主题适配
2. **模块化样式**：组件样式写在组件内部
3. **全局样式**：公共样式放在 `src/assets/styles/`

<div align="center">

**[⬆ 回到顶部](#blocklyide)**

好好看看吧 💗 好好看看吧

</div>
