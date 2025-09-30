/**
 * 主入口页面逻辑
 * 支持加载所有模块的配置并提供筛选功能
 */

import BaseApp from './common/base-app.js';

class MainApp extends BaseApp {
  async loadConfigs() {
    // 分别加载各个模块的合并配置文件
    const exampleConfigs = await this.configLoader.loadConfigsFromMerged('example');
    const testConfigs = await this.configLoader.loadConfigsFromMerged('test');
    
    // 合并所有配置
    const allConfigs = [...exampleConfigs, ...testConfigs];
    
    this.allConfigs = allConfigs;
    this.filteredConfigs = [...this.allConfigs];
  }

  getErrorMessage() {
    return '加载配置文件失败';
  }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new MainApp();
});