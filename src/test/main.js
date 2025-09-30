/**
 * 测试项目页面逻辑
 * 只显示test类型的项目
 */

import BaseApp from '../common/base-app.js';

class TestApp extends BaseApp {

  async loadConfigs() {
    // 使用新的配置索引加载方法
    this.allConfigs = await this.configLoader.loadConfigsFromIndex('test');
    this.filteredConfigs = [...this.allConfigs];
    
    console.log('🧪 已加载测试配置:', this.allConfigs.length, '个项目');
  }

  createFilter(tags) {
    // 使用简化的筛选器（不包含模块类型筛选）
    return this.createSimpleFilter(tags);
  }

  getErrorMessage() {
    return '加载测试项目配置失败';
  }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new TestApp();
});