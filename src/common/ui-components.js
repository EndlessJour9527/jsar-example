/**
 * UI组件库
 * 提供通用的UI组件和功能
 */

class UIComponents {
  /**
   * 创建项目卡片
   * @param {Object} config - 项目配置
   * @returns {HTMLElement} 卡片元素
   */
  static createCard(config) {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('data-id', config.id);
    card.setAttribute('data-module-type', config.moduleType || '');

    // 添加标签数据属性
    if (config.tags && config.tags.length > 0) {
      card.setAttribute('data-tags', config.tags.join(','));
    }

    // 创建卡片预览区域
    const cardPreview = document.createElement('div');
    cardPreview.className = 'card-preview';

    // 创建iframe预览
    if (config.scenePath) {
      const iframe = document.createElement('iframe');
      iframe.src = config.scenePath;
      iframe.title = config.title;
      iframe.className = 'card-iframe';
      cardPreview.appendChild(iframe);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'card-placeholder';
      placeholder.textContent = '预览';
      cardPreview.appendChild(placeholder);
    }

    // 创建卡片信息区域
    const cardInfo = document.createElement('div');
    cardInfo.className = 'card-info';

    // 标题
    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = config.title;
    cardInfo.appendChild(title);

    // 描述
    const description = document.createElement('p');
    description.className = 'card-description';
    description.textContent = config.description;
    cardInfo.appendChild(description);

    // 标签
    if (config.tags && config.tags.length > 0) {
      const tagsContainer = document.createElement('div');
      tagsContainer.className = 'card-tags';

      config.tags.forEach(tag => {
        const tagElement = document.createElement('span');
        tagElement.className = 'tag';
        tagElement.textContent = tag;
        tagsContainer.appendChild(tagElement);
      });

      cardInfo.appendChild(tagsContainer);
    }

    // 模块类型标识
    if (config.moduleType) {
      const moduleType = document.createElement('div');
      moduleType.className = 'module-type';
      moduleType.textContent = config.moduleType.toUpperCase();
      cardInfo.appendChild(moduleType);
    }

    // 操作按钮
    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const previewBtn = document.createElement('button');
    previewBtn.className = 'btn btn-primary';
    previewBtn.textContent = '打开';
    previewBtn.onclick = () => UIComponents.openPreview({ scenePath: config.scenePath, jsarPath: config.jsarPath });
    actions.appendChild(previewBtn);

    cardInfo.appendChild(actions);

    // 组装卡片
    card.appendChild(cardPreview);
    card.appendChild(cardInfo);

    return card;
  }

  /**
   * 创建筛选器
   * @param {Array} tags - 所有可用标签
   * @param {Function} onFilterChange - 筛选变化回调
   * @returns {HTMLElement} 筛选器元素
   */
  static createFilter(tags, onFilterChange) {
    const filterContainer = document.createElement('div');
    filterContainer.className = 'filter-container';

    // 模块类型筛选
    const moduleTypeFilter = document.createElement('div');
    moduleTypeFilter.className = 'filter-group';

    const moduleTypeLabel = document.createElement('label');
    moduleTypeLabel.textContent = '模块类型:';
    moduleTypeFilter.appendChild(moduleTypeLabel);

    const moduleTypeSelect = document.createElement('select');
    moduleTypeSelect.id = 'module-type-filter';
    moduleTypeSelect.innerHTML = `
      <option value="all">全部</option>
      <option value="example">示例</option>
      <option value="test">测试</option>
    `;
    moduleTypeSelect.onchange = onFilterChange;
    moduleTypeFilter.appendChild(moduleTypeSelect);

    filterContainer.appendChild(moduleTypeFilter);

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

    tagSelect.onchange = onFilterChange;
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
    searchInput.oninput = onFilterChange;
    searchFilter.appendChild(searchInput);

    filterContainer.appendChild(searchFilter);

    return filterContainer;
  }

  /**
   * 打开预览
   * @param {string} scenePath - 场景路径
   */
  static openPreview({ scenePath, jsarPath }) {
    let url = UIComponents.getModelURL(scenePath);
    // 检测环境：JSAR环境使用webview.raiseEvent，浏览器环境使用window.open
    if (window.webview && window.webview.raiseEvent) {
      // JSAR环境
      url = UIComponents.getModelURL(jsarPath || scenePath );
      console.log(url);
      window.webview.raiseEvent("requestSpatialPresentation", url);
    } else {
      // 浏览器环境
      window.open(url, '_blank');
    }
  }

  static getModelURL(modelUrl) {
    if (modelUrl.startsWith('http')) {
      return modelUrl;
    } else {
      return window.location.origin + modelUrl
    }
  }

  /**
   * 打开JSAR
   * @param {string} jsarPath - JSAR路径
   */
  static openJSAR(jsarPath) {
    if (jsarPath.startsWith('http')) {
      window.open(jsarPath, '_blank');
    } else {
      const basePath = window.location.pathname.includes('/src/') ? '../' : './';
      window.open(basePath + jsarPath, '_blank');
    }
  }

  /**
   * 显示加载状态
   * @param {HTMLElement} container - 容器元素
   */
  static showLoading(container) {
    container.innerHTML = '<div class="loading">加载中...</div>';
  }

  /**
   * 显示错误信息
   * @param {HTMLElement} container - 容器元素
   * @param {string} message - 错误信息
   */
  static showError(container, message) {
    container.innerHTML = `<div class="error">错误: ${message}</div>`;
  }

  /**
   * 显示空状态
   * @param {HTMLElement} container - 容器元素
   */
  static showEmpty(container) {
    container.innerHTML = '<div class="empty">没有找到匹配的项目</div>';
  }
}

export default UIComponents;