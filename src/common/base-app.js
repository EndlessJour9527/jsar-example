/**
 * 基础应用类
 * 提供通用的配置加载、筛选和显示功能
 */

import ConfigLoader from './config-loader.js';
import UIComponents from './ui-components.js';

export default class BaseApp {
  constructor() {
    this.configLoader = new ConfigLoader();
    this.allConfigs = [];
    this.filteredConfigs = [];
    this.init();
  }

  async init() {
    try {
      // 显示加载状态
      const container = document.getElementById('card-container');
      UIComponents.showLoading(container);

      // 加载配置文件（由子类实现）
      await this.loadConfigs();
      
      // 初始化筛选器
      this.initializeFilter();
      
      // 初始化卡片显示
      this.updateDisplay();
      
    } catch (error) {
      console.error('初始化失败:', error);
      const container = document.getElementById('card-container');
      UIComponents.showError(container, this.getErrorMessage());
    }
  }

  /**
   * 加载配置文件 - 由子类实现
   */
  async loadConfigs() {
    throw new Error('loadConfigs() 方法必须由子类实现');
  }

  /**
   * 获取错误信息 - 由子类实现
   */
  getErrorMessage() {
    return '加载配置文件失败';
  }

  /**
   * 初始化筛选器 - 可由子类重写
   */
  initializeFilter() {
    const filterContainer = document.getElementById('filter-container');
    const tags = this.configLoader.getAllTags();
    
    const filter = this.createFilter(tags);
    filterContainer.appendChild(filter);
  }

  /**
   * 创建筛选器 - 可由子类重写
   */
  createFilter(tags) {
    return UIComponents.createFilter(tags, () => this.handleFilterChange());
  }

  /**
   * 创建简化筛选器（不包含模块类型筛选）
   */
  createSimpleFilter(tags) {
    const filterContainer = document.createElement('div');
    filterContainer.className = 'filter-container';

    // 标签筛选
    const tagFilter = document.createElement('div');
    tagFilter.className = 'filter-group';
    
    const tagLabel = document.createElement('label');
    tagLabel.textContent = '标签筛选:';
    tagFilter.appendChild(tagLabel);
    
    const tagSelect = document.createElement('select');
    tagSelect.id = 'tag-filter';
    tagSelect.multiple = true;
    
    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = '全部标签';
    tagSelect.appendChild(allOption);
    
    tags.forEach(tag => {
      const option = document.createElement('option');
      option.value = tag;
      option.textContent = tag;
      tagSelect.appendChild(option);
    });
    
    tagSelect.onchange = () => this.handleFilterChange();
    tagFilter.appendChild(tagSelect);
    
    filterContainer.appendChild(tagFilter);

    // 搜索框
    const searchFilter = document.createElement('div');
    searchFilter.className = 'filter-group';
    
    const searchLabel = document.createElement('label');
    searchLabel.textContent = '搜索:';
    searchFilter.appendChild(searchLabel);
    
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.id = 'search-filter';
    searchInput.placeholder = '搜索标题或描述...';
    searchInput.oninput = () => this.handleFilterChange();
    searchFilter.appendChild(searchInput);
    
    filterContainer.appendChild(searchFilter);

    return filterContainer;
  }

  /**
   * 处理筛选变化 - 可由子类重写
   */
  handleFilterChange() {
    const moduleTypeSelect = document.getElementById('module-type-filter');
    const tagSelect = document.getElementById('tag-filter');
    const searchInput = document.getElementById('search-filter');

    const selectedModuleType = moduleTypeSelect ? moduleTypeSelect.value : null;
    const selectedTags = Array.from(tagSelect.selectedOptions).map(option => option.value).filter(v => v);
    const searchTerm = searchInput.value.toLowerCase().trim();

    // 开始筛选
    let filtered = [...this.allConfigs];

    // 按模块类型筛选（如果存在模块类型选择器）
    if (selectedModuleType && selectedModuleType !== 'all') {
      filtered = filtered.filter(config => config.moduleType === selectedModuleType);
    }

    // 按标签筛选
    if (selectedTags.length > 0) {
      filtered = filtered.filter(config => {
        if (!config.tags || config.tags.length === 0) return false;
        return selectedTags.some(tag => config.tags.includes(tag));
      });
    }

    // 按搜索词筛选
    if (searchTerm) {
      filtered = filtered.filter(config => {
        const title = (config.title || '').toLowerCase();
        const description = (config.description || '').toLowerCase();
        const tags = (config.tags || []).join(' ').toLowerCase();
        
        return title.includes(searchTerm) || 
               description.includes(searchTerm) || 
               tags.includes(searchTerm);
      });
    }

    this.filteredConfigs = filtered;
    this.updateDisplay();
  }

  /**
   * 更新显示
   */
  updateDisplay() {
    const container = document.getElementById('card-container');
    
    if (this.filteredConfigs.length === 0) {
      UIComponents.showEmpty(container);
      return;
    }

    // 清空容器
    container.innerHTML = '';

    // 生成卡片
    this.filteredConfigs.forEach(config => {
      const card = UIComponents.createCard(config);
      container.appendChild(card);
    });
  }

  /**
   * 显示加载方式信息（用于示例页面）
   */
  showLoadMethod(method) {
    const methodInfo = document.createElement('div');
    methodInfo.className = 'load-method-info';
    methodInfo.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #007bff;
      color: white;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 12px;
      z-index: 1000;
    `;
    methodInfo.innerHTML = `
      <div>加载方式: ${method === 'merged' ? '合并文件' : '索引文件'}</div>
      <div style="margin-top: 4px;">
        <a href="?loadMethod=index" style="color: white; margin-right: 8px;">索引方式</a>
        <a href="?loadMethod=merged" style="color: white;">合并方式</a>
      </div>
    `;
    document.body.appendChild(methodInfo);
  }
}