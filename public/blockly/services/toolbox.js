// toolbox-manager.js

console.log('[blockly] toolbox.js loaded');

function postDebug(message, data) {
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'blockly-debug', data: { message, data } }, '*');
    }
  } catch { }
}

postDebug('toolbox.js loaded');

/**
 * 工具箱管理器类 - 负责管理Blockly工具箱的分类菜单和主题
 */
class ToolboxManager {
  /**
   * 构造函数 - 初始化工具箱管理器的基本属性
   */
  constructor() {
    this.workspace = null;                 // Blockly工作区实例
    this.toolboxDom = null;               // 工具箱DOM元素
    this.menuData = [];                   // 菜单数据结构
    this.openMenusByLevel = new Map();    // 按层级记录打开的菜单
    this.openTopMenu = null;              // 当前打开的第一级菜单
    this.currentCategory = null;          // 当前选中的分类
    this.currentCustomType = null;        // 当前分类的 Blockly 自定义类型（VARIABLE/PROCEDURE）
    this.categoryCustomMap = new Map();   // 记录分类ID到custom属性
    this.currentTheme = 'dark';           // 当前主题（默认为暗色）
    this.flyoutVisible = true;   // Flyout 当前是否显示
    this.lastFlyoutToolbox = null; // 记住上一次的 toolbox
  }

  isAnyMenuOpen() {
    try {
      return !!document.querySelector('#toolbox-container .submenu.open, #toolbox-container .nested-menu.open');
    } catch {
      return false;
    }
  }

  _ensureFlyoutCollapsedHint() {
    try {
      let el = document.getElementById('flyoutCollapsedHint');
      if (el) return el;

      const host = document.getElementById('workspaceDiv') || document.body;
      el = document.createElement('div');
      el.id = 'flyoutCollapsedHint';

      const icon = document.createElement('div');
      icon.className = 'flyout-collapsed-hint-icon';
      icon.textContent = '▶';
      el.appendChild(icon);

      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        try { this.showFlyout(); } catch { }
      }, true);

      host.appendChild(el);
      return el;
    } catch {
      return null;
    }
  }

  _syncFlyoutCollapsedHintState() {
    const el = this._ensureFlyoutCollapsedHint();
    if (!el) return;
    if (this.flyoutVisible) el.classList.remove('visible');
    else el.classList.add('visible');
  }

  _syncFlyoutToggleBtnState() {
    try {
      const btn = document.getElementById('flyoutToggleBtn');
      if (!btn) return;
      if (this.flyoutVisible) btn.classList.remove('closed');
      else btn.classList.add('closed');
    } catch { }
  }

  /**
   * 设置主题
   * @param {string} theme - 主题名称 ('light' 或 'dark')
   */
  setTheme(theme) {
    console.log('Setting theme to:', theme);
    this.currentTheme = theme;
    this.applyTheme();
  }

  /**
   * 应用当前主题到所有UI元素
   */
  applyTheme() {
    const mainMenuBar = document.querySelector('.main-menu-bar');
    if (mainMenuBar) {
      // 更新主菜单栏主题类
      mainMenuBar.classList.remove('theme-light', 'theme-dark');
      mainMenuBar.classList.add(`theme-${this.currentTheme}`);
    }

    // 更新所有分类按钮
    const categoryButtons = document.querySelectorAll('.category-button');
    categoryButtons.forEach(button => {
      button.classList.remove('theme-light', 'theme-dark');
      button.classList.add(`theme-${this.currentTheme}`);
    });

    // 更新所有子菜单项
    const submenuItems = document.querySelectorAll('.submenu-item');
    submenuItems.forEach(item => {
      item.classList.remove('theme-light', 'theme-dark');
      item.classList.add(`theme-${this.currentTheme}`);
    });

    // 更新所有子菜单容器
    const submenus = document.querySelectorAll('.submenu, .nested-menu');
    submenus.forEach(menu => {
      menu.classList.remove('theme-light', 'theme-dark');
      menu.classList.add(`theme-${this.currentTheme}`);
    });
  }

  /**
   * 初始化工具箱管理器
   * @param {Object} workspace - Blockly工作区实例
   * @param {Element} toolboxDom - 工具箱DOM元素
   * @returns {Array} 解析后的菜单数据
   */
  async init(workspace, toolboxDom) {
    this.workspace = workspace;
    this.toolboxDom = toolboxDom;

    if (toolboxDom) {
      const toolboxXmlText = new XMLSerializer().serializeToString(toolboxDom);
      this.menuData = this.parseToolboxCategories(toolboxXmlText);
    }

    this.initEventListeners();
    this.initFlyoutToggleButton();
    this.applyTheme(); // 初始化时应用主题
    return this.menuData;
  }

  /**
   * 解析工具箱XML并提取分类结构
   * @param {string} toolboxXml - 工具箱XML字符串
   * @returns {Array} 分类数据结构数组
   */
  parseToolboxCategories(toolboxXml) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(toolboxXml, 'text/xml');
    // 清空旧记录
    this.categoryCustomMap.clear();

    // 递归解析category节点（使用箭头保证 this 绑定）
    const parseCategory = (categoryNode, parentId = '') => {
      const categoryName = categoryNode.getAttribute('name');
      const categoryId = parentId ? `${parentId}-${categoryName}` : categoryName;
      const customType = categoryNode.getAttribute('custom');

      const category = {
        id: categoryId,
        name: categoryName
      };

      if (customType) {
        category.custom = customType;
        this.categoryCustomMap.set(categoryId, customType);
      }

      const children = [];
      const childNodes = categoryNode.children;

      for (let i = 0; i < childNodes.length; i++) {
        const node = childNodes[i];
        if (node.tagName === 'category') {
          children.push(parseCategory(node, categoryId));
        }
      }

      // 只有当有子节点时才添加 children 属性
      if (children.length > 0) {
        category.children = children;
      }

      return category;
    };

    // 获取所有顶级分类
    const topLevelCategories = xmlDoc.querySelectorAll('xml > category');
    const menuData = [];

    topLevelCategories.forEach(categoryNode => {
      menuData.push(parseCategory(categoryNode));
    });

    return menuData;
  }

  /**
   * 初始化菜单组件 - 创建主菜单栏和分类按钮
   */
  initMenu() {
    const mainMenuBar = document.querySelector('.main-menu-bar');

    // 清空现有内容
    if (mainMenuBar) {
      mainMenuBar.innerHTML = '';

      // 创建主分类按钮
      this.menuData.forEach(category => {
        const button = this.createCategoryButton(category);
        mainMenuBar.appendChild(button);
      });
    }
  }

  /**
   * 创建分类按钮
   * @param {Object} category - 分类对象
   * @returns {HTMLElement} 分类按钮元素
   */
  createCategoryButton(category) {
    const button = document.createElement('button');
    button.className = `category-button theme-${this.currentTheme}`; // 添加主题类
    button.textContent = category.name;

    // 添加点击事件
    button.addEventListener('click', (e) => {
      e.stopPropagation();

      // 设置当前选中的类别路径
      this.currentCategory = category.id;

      // 如果分类有子菜单，则展开子菜单
      if (category.children && category.children.length > 0) {
        this.toggleSubmenu(button, category.children);
      } else {
        // 如果没有子菜单，渲染该分类下的块
        this.renderCategoryBlocks(category.name);
      }
    });

    return button;
  }

  /**
   * 切换子菜单显示状态
   * @param {HTMLElement} button - 触发的按钮元素
   * @param {Array} children - 子分类数组
   */
  toggleSubmenu(button, children) {
    // 检查是否存在子菜单
    let submenu = button.querySelector('.submenu');
    if (submenu) {
      // 切换显示状态
      if (submenu.classList.contains('open')) {
        submenu.classList.remove('open');
        // 清理嵌套菜单
        this.cleanupAllNestedMenus(submenu);
        // 清除当前展开的第一级菜单
        if (this.openTopMenu === button) {
          this.openTopMenu = null;
        }
      } else {
        // 关闭其他第一级菜单
        this.closeOtherTopMenus(button);
        submenu.classList.add('open');
        // 设置当前展开的第一级菜单
        this.openTopMenu = button;
        // 动态重新计算位置
        const buttonRect = button.getBoundingClientRect();
        const containerRect = document.querySelector('#toolbox-container').getBoundingClientRect();
        submenu.style.left = (buttonRect.left - containerRect.left) + 'px';
      }
    } else {
      // 关闭其他第一级菜单
      this.closeOtherTopMenus(button);

      // 创建子菜单
      submenu = this.createSubmenu(children, 1);
      button.appendChild(submenu);
      submenu.classList.add('open');

      // 动态设置子菜单位置，使其与按钮对齐
      const buttonRect = button.getBoundingClientRect();
      const containerRect = document.querySelector('#toolbox-container').getBoundingClientRect();
      submenu.style.left = (buttonRect.left - containerRect.left) + 'px';

      // 设置当前展开的第一级菜单
      this.openTopMenu = button;
    }
  }

  /**
   * 关闭其他第一级菜单
   * @param {HTMLElement} currentButton - 当前点击的按钮
   */
  closeOtherTopMenus(currentButton) {
    if (this.openTopMenu && this.openTopMenu !== currentButton) {
      // 关闭已展开的菜单
      const submenu = this.openTopMenu.querySelector('.submenu');
      if (submenu && submenu.classList.contains('open')) {
        submenu.classList.remove('open');
        this.cleanupAllNestedMenus(submenu);
      }
      this.openTopMenu = null;
    }
  }

  /**
   * 清理所有嵌套菜单和重置图标
   * @param {HTMLElement} parentMenu - 父级菜单元素
   */
  cleanupAllNestedMenus(parentMenu) {
    // 查找并移除所有嵌套菜单
    const nestedMenus = parentMenu.querySelectorAll('.nested-menu');
    nestedMenus.forEach(menu => {
      menu.remove();
    });

    // 重置所有展开图标
    const itemsWithIcons = parentMenu.querySelectorAll('.submenu-item.has-children');
    itemsWithIcons.forEach(item => {
      const icon = item.querySelector('.expand-icon');
      if (icon) {
        icon.innerHTML = '▶';
      }

      // 清除子菜单标记和引用
      const menuId = item.dataset.menuId;
      if (menuId) {
        // 清除标记
        item.dataset.hasSubmenu = 'false';

        // 清除存储的子菜单引用
        const submenuKeys = Object.keys(item).filter(key => key.startsWith('submenu-'));
        submenuKeys.forEach(key => {
          delete item[key];
        });
      }
    });

    // 清理层级管理中的引用
    this.openMenusByLevel.forEach((item, level) => {
      if (parentMenu.contains(item) || parentMenu === item) {
        this.openMenusByLevel.delete(level);
      }
    });
  }

  /**
   * 创建子菜单
   * @param {Array} children - 子项数组
   * @param {number} level - 菜单层级
   * @returns {HTMLElement} 子菜单元素
   */
  createSubmenu(children, level = 1) {

    // 添加对 children 的检查
    if (!children || !Array.isArray(children)) {
      return document.createElement('div'); // 返回空的 div
    }

    const submenu = document.createElement('div');

    // 根据层级设置类名和宽度
    if (level === 1) {
      submenu.className = `submenu theme-${this.currentTheme}`; // 添加主题类
    } else {
      submenu.className = `nested-menu theme-${this.currentTheme}`; // 添加主题类
    }

    // 动态计算宽度：每层减少10%
    const baseWidth = 200; // 基础宽度
    const width = baseWidth * Math.pow(0.9, level - 1);
    submenu.style.width = width + 'px';

    // 创建子菜单项
    children.forEach(child => {
      const item = document.createElement('div');
      item.className = `submenu-item theme-${this.currentTheme}`; // 添加主题
      item.textContent = child.name;
      item.dataset.menuId = child.id || child.name; // 添加唯一标识

      // 如果有子菜单，添加展开图标
      if (child.children && child.children.length > 0) {
        item.classList.add('has-children');
        const expandIcon = document.createElement('span');
        expandIcon.className = 'expand-icon';
        expandIcon.innerHTML = '▶';
        expandIcon.style.float = 'right';
        item.appendChild(expandIcon);
      }

      // 为所有子菜单项添加点击事件监听器
      item.addEventListener('click', (e) => {
        e.stopPropagation();

        // 检查是否有子菜单
        if (item.classList.contains('has-children')) {
          // 有子菜单的情况，展开/收起子菜单
          this.toggleNestedSubmenu(item, child.children, level + 1);
        } else {
          // 没有子菜单的情况，渲染该分类的块
          const categoryName = item.textContent.replace('▶', '').replace('▼', '').trim();
          this.currentCategory = item.dataset.menuId;
          this.renderCategoryBlocks(categoryName);
        }
      });

      submenu.appendChild(item);
    });

    return submenu;
  }

  /**
   * 切换嵌套子菜单显示状态
   * @param {HTMLElement} parentItem - 父级菜单项
   * @param {Array} children - 子项数组
   * @param {number} level - 菜单层级
   */
  toggleNestedSubmenu(parentItem, children, level) {
    // 使用标记来判断是否已存在子菜单，而不是检测元素
    const menuId = parentItem.dataset.menuId;
    const submenuKey = `submenu-${menuId}-${level}`;

    // 检查是否已存在子菜单（通过标记判断）
    if (parentItem.dataset.hasSubmenu === 'true' && parentItem[submenuKey]) {
      const nestedMenu = parentItem[submenuKey];

      // 切换显示状态
      if (nestedMenu.classList.contains('open')) {
        nestedMenu.classList.remove('open');
        // 清理所有子嵌套菜单
        this.cleanupAllNestedMenus(nestedMenu);
        // 更新图标
        const icon = parentItem.querySelector('.expand-icon');
        if (icon) {
          icon.innerHTML = '▶';
        }

        // 从层级管理中移除
        if (this.openMenusByLevel.get(level) === parentItem) {
          this.openMenusByLevel.delete(level);
        }
      } else {
        // 关闭同层级其他菜单
        this.closeSameLevelMenus(level, parentItem);

        nestedMenu.classList.add('open');
        // 更新图标
        const icon = parentItem.querySelector('.expand-icon');
        if (icon) {
          icon.innerHTML = '▼';
        }

        // 记录当前展开的菜单
        this.openMenusByLevel.set(level, parentItem);
      }
    } else {
      // 关闭同层级其他菜单
      this.closeSameLevelMenus(level, parentItem);

      // 创建嵌套子菜单
      const nestedMenu = this.createSubmenu(children, level);
      nestedMenu.className = 'nested-menu';

      // 插入到父项后面
      parentItem.parentNode.insertBefore(nestedMenu, parentItem.nextSibling);

      // 添加标记
      parentItem.dataset.hasSubmenu = 'true';
      parentItem[submenuKey] = nestedMenu;

      nestedMenu.classList.add('open');

      // 更新图标
      const icon = parentItem.querySelector('.expand-icon');
      if (icon) {
        icon.innerHTML = '▼';
      }

      // 记录当前展开的菜单
      this.openMenusByLevel.set(level, parentItem);
    }
  }

  /**
   * 实现：点击后立即执行并关闭所有菜单栏
   */
  closeAllMenus() {
    // 关闭所有一级菜单
    document.querySelectorAll('.submenu.open').forEach(submenu => {
      submenu.classList.remove('open');
      this.cleanupAllNestedMenus(submenu);
    });

    // 清空层级记录
    this.openMenusByLevel.clear();
    this.openTopMenu = null;
  }

  /**
   * 关闭同层级其他菜单
   * @param {number} level - 菜单层级
   * @param {HTMLElement} currentItem - 当前菜单项
   */
  closeSameLevelMenus(level, currentItem) {
    const openItem = this.openMenusByLevel.get(level);
    if (openItem && openItem !== currentItem) {
      // 关闭已展开的菜单
      const menuId = openItem.dataset.menuId;
      const submenuKey = `submenu-${menuId}-${level}`;

      if (openItem.dataset.hasSubmenu === 'true' && openItem[submenuKey]) {
        const nestedMenu = openItem[submenuKey];
        nestedMenu.classList.remove('open');
        this.cleanupAllNestedMenus(nestedMenu);

        // 更新图标
        const icon = openItem.querySelector('.expand-icon');
        if (icon) {
          icon.innerHTML = '▶';
        }
      }

      // 从层级管理中移除
      this.openMenusByLevel.delete(level);
    }
  }

  /**
   * 提取指定分类的块元素
   * @param {string} categoryId - 分类ID路径
   * @returns {Element} 包含块元素的XML元素
   */
  extractCategoryBlocks(categoryId) {
    // 创建一个新的空工具箱XML（用于 flyout 模式）
    const flyoutToolbox = document.createElement('xml');

    // 根据ID路径查找对应的分类节点
    function findCategoryByPath(root, path) {
      const pathParts = path.split('-');
      let current = root;

      for (let i = 0; i < pathParts.length; i++) {
        const part = pathParts[i];
        let found = null;

        // 查找匹配的category
        const categories = current.querySelectorAll(':scope > category');
        for (let j = 0; j < categories.length; j++) {
          const category = categories[j];
          if (category.getAttribute('name') === part) {
            found = category;
            break;
          }
        }

        if (!found) {
          return null;
        }

        if (i === pathParts.length - 1) {
          // 最后一级，返回找到的分类
          return found;
        }

        current = found;
      }

      return null;
    }

    // 查找目标分类
    const targetCategory = findCategoryByPath(this.toolboxDom, categoryId);

    // 记录并处理自定义类别（变量/函数）
    this.currentCustomType = targetCategory ? targetCategory.getAttribute('custom') : this.categoryCustomMap.get(categoryId) || null;
    if (this.currentCustomType && !targetCategory) {
      // 找不到节点时，直接用动态生成
      const dynamicBlocks = this.generateDynamicCategoryBlocks(this.currentCustomType);
      dynamicBlocks.forEach(node => {
        const cloned = node.cloneNode(true);
        flyoutToolbox.appendChild(cloned);
      });
    } else if (targetCategory && this.currentCustomType) {
      const dynamicBlocks = this.generateDynamicCategoryBlocks(this.currentCustomType);
      dynamicBlocks.forEach(node => {
        // flyoutCategory 已返回真正的 XML/按钮节点，这里直接附加
        const cloned = node.cloneNode(true);
        flyoutToolbox.appendChild(cloned);
      });
    } else if (targetCategory) {
      // 只提取直接子块，不包括嵌套的分类块
      const directBlocks = targetCategory.children;
      for (let i = 0; i < directBlocks.length; i++) {
        const node = directBlocks[i];
        if (node.tagName === 'block' || node.tagName === 'button') {
          // 克隆块并添加到 flyout 工具箱
          const clonedBlock = node.cloneNode(true);
          flyoutToolbox.appendChild(clonedBlock);
        }
      }
      // 非动态类别清空标记
      this.currentCustomType = null;
    } else {
      this.currentCustomType = null;
    }

    // 确保工具箱有正确的ID
    flyoutToolbox.setAttribute('id', 'flyout-toolbox');

    return flyoutToolbox;
  }

  /**
   * 生成 Blockly 自带的动态类别（变量/函数）的块列表
   * @param {string} customType - VARIABLE 或 PROCEDURE
   * @returns {Array<Element>}
   */
  generateDynamicCategoryBlocks(customType) {
    if (!this.workspace || !window.Blockly) return [];

    try {
      if (customType === 'VARIABLE' && window.Blockly.Variables?.flyoutCategory) {
        const res = window.Blockly.Variables.flyoutCategory(this.workspace, true);
        // flyoutCategory 在 Blockly 内部会注册默认回调，可能覆盖外部逻辑；这里强制重绑一次。
        try {
          this.workspace.registerButtonCallback('CREATE_VARIABLE', (btn) => {
            try {
              console.log('CREATE_VARIABLE clicked (toolbox)');
              postDebug('CREATE_VARIABLE clicked (toolbox)');
              window.Blockly.Variables.createVariableButtonHandler(btn.getTargetWorkspace());
              this.refreshCurrentDynamicCategory?.();
            } catch (e) {
              console.error('CREATE_VARIABLE handler failed:', e);
              postDebug('CREATE_VARIABLE handler failed', String(e && (e.stack || e.message || e)));
            }
          });
        } catch (e) {
          console.warn('重绑 CREATE_VARIABLE 回调失败:', e);
        }
        if (Array.isArray(res)) return res;
        if (res && typeof res === 'object' && typeof res.length === 'number') return Array.from(res);
        return [];
      }
      if (customType === 'PROCEDURE' && window.Blockly.Procedures?.flyoutCategory) {
        const res = window.Blockly.Procedures.flyoutCategory(this.workspace, true);
        // flyoutCategory 在 Blockly 内部会注册默认回调，可能覆盖外部逻辑；这里强制重绑一次。
        try {
          const procHandler = (btn) => {
            try {
              console.log('CREATE_PROCEDURE clicked (toolbox)');
              postDebug('CREATE_PROCEDURE clicked (toolbox)');
              window.Blockly.Procedures.createProcedureDefCallback(btn.getTargetWorkspace());
              this.refreshCurrentDynamicCategory?.();
            } catch (e) {
              console.error('CREATE_PROCEDURE handler failed:', e);
              postDebug('CREATE_PROCEDURE handler failed', String(e && (e.stack || e.message || e)));
            }
          };
          this.workspace.registerButtonCallback('CREATE_FUNCTION', procHandler);
          this.workspace.registerButtonCallback('CREATE_PROCEDURE', procHandler);
        } catch (e) {
          console.warn('重绑 CREATE_PROCEDURE 回调失败:', e);
        }
        if (Array.isArray(res)) return res;
        if (res && typeof res === 'object' && typeof res.length === 'number') return Array.from(res);
        return [];
      }
    } catch (e) {
      console.warn('生成动态类别失败:', e);
    }
    return [];
  }

  /**
   * 刷新当前动态类别（变量/函数）以响应创建/删除/重命名
   */
  refreshCurrentDynamicCategory() {
    if (!this.currentCategory || !this.currentCustomType) return;
    const filteredToolbox = this.extractCategoryBlocks(this.currentCategory);
    const hasBlocks = filteredToolbox.querySelectorAll('block, button').length > 0;
    if (hasBlocks) {
      this.lastFlyoutToolbox = filteredToolbox;
      this.workspace.updateToolbox(filteredToolbox);
      this.flyoutVisible = true;
      this._syncFlyoutCollapsedHintState();
    } else {
      this.hideToolbox();
    }
  }

  /**
   * 渲染指定分类的块到工作区
   * @param {string} categoryName - 分类名称
   */
  renderCategoryBlocks(categoryName) {
    if (!this.toolboxDom || !this.workspace) return;

    try {
      // 抽取指定类别的块，使用完整的分类路径
      const filteredToolbox = this.extractCategoryBlocks(this.currentCategory);

      // 检查工具箱是否为空
      const hasBlocks = filteredToolbox.querySelectorAll('block, button').length > 0;

      if (hasBlocks) {
        // 更新工作区工具箱
        this.lastFlyoutToolbox = filteredToolbox; // 记住
        this.workspace.updateToolbox(filteredToolbox);
        this.flyoutVisible = true;
        this._syncFlyoutCollapsedHintState();
      } else {
        // 如果工具箱为空，隐藏工具箱
        this.hideToolbox();
      }
    } catch (error) {
      // 出错时使用空工具箱
      const emptyToolbox = document.createElement('xml');
      emptyToolbox.setAttribute('id', 'error-toolbox');
      this.workspace.updateToolbox(emptyToolbox);
      this.hideToolbox();
    }
  }

  /**
   * 隐藏工具箱（显示空白工具箱）
   */
  hideToolbox() {
    //创建一个空的工具箱XML
    // const emptyToolbox = document.createElement('xml');
    // this.workspace.updateToolbox(emptyToolbox);
    this.hideFlyout();
  }

  hideFlyout() {
    const emptyToolbox = document.createElement('xml');
    this.workspace.updateToolbox(emptyToolbox);
    this.flyoutVisible = false;

    this._syncFlyoutToggleBtnState();
    this._syncFlyoutCollapsedHintState();

    // ⭐ 让 Blockly 重新铺满
    requestAnimationFrame(() => {
      Blockly.svgResize(this.workspace);
    });
  }

  showFlyout() {
    if (!this.lastFlyoutToolbox) return;

    this.workspace.updateToolbox(this.lastFlyoutToolbox);
    this.flyoutVisible = true;

    this._syncFlyoutToggleBtnState();
    this._syncFlyoutCollapsedHintState();

    requestAnimationFrame(() => {
      Blockly.svgResize(this.workspace);
    });
  }

  initFlyoutToggleButton() {
    const btn = document.getElementById('flyoutToggleBtn');
    if (!btn) return;

    // 初始同步一次
    this._syncFlyoutToggleBtnState();
    this._syncFlyoutCollapsedHintState();

    btn.addEventListener('click', () => {
      if (this.flyoutVisible) {
        this.hideFlyout();
      } else {
        this.showFlyout();
      }
      this._syncFlyoutToggleBtnState();
      this._syncFlyoutCollapsedHintState();
    });
  }



  /**
   * 初始化全局事件监听器
   */
  initEventListeners() {
    // 点击外部关闭所有菜单
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.category-button')) {
        document.querySelectorAll('.submenu').forEach(submenu => {
          if (submenu.classList.contains('open')) {
            submenu.classList.remove('open');
            // 清理嵌套菜单
            this.cleanupAllNestedMenus(submenu);
          }
        });
        // 清除第一级菜单引用
        this.openTopMenu = null;
      }
    });

    // 监听窗口大小变化，重新定位打开的子菜单
    window.addEventListener('resize', () => {
      // 重新定位所有打开的第一级子菜单
      if (this.openTopMenu) {
        const openSubmenu = this.openTopMenu.querySelector('.submenu.open');
        if (openSubmenu) {
          const buttonRect = this.openTopMenu.getBoundingClientRect();
          const containerRect = document.querySelector('#toolbox-container').getBoundingClientRect();
          openSubmenu.style.left = (buttonRect.left - containerRect.left) + 'px';
        }
      }
    });

    window.addEventListener('message', (event) => {
      if (event.data?.type === 'apply-theme' && event.data?.data?.theme) {
        this.setTheme(event.data.data.theme);
      }
    });
  }
}

// 导出工具箱管理器
window.ToolboxManager = ToolboxManager;
