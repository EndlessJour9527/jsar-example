/**
 * 示例项目页面逻辑
 * 只显示example类型的项目
 */

import BaseApp from '../common/base-app.js';

class ExampleApp extends BaseApp {

  async loadConfigs() {
    // 检查URL参数来决定使用哪种加载方式
    const urlParams = new URLSearchParams(window.location.search);
    const loadMethod = urlParams.get('loadMethod') || 'index'; // 默认使用索引方式
    
    if (loadMethod === 'merged') {
      // 使用合并配置文件加载方法
      this.allConfigs = await this.configLoader.loadConfigsFromMerged('example');
      console.log('📦 已从合并文件加载示例配置:', this.allConfigs.length, '个项目');
    } else {
      // 使用配置索引加载方法（默认）
      this.allConfigs = await this.configLoader.loadConfigsFromIndex('example');
      console.log('📦 已从索引文件加载示例配置:', this.allConfigs.length, '个项目');
    }
    
    this.filteredConfigs = [...this.allConfigs];
    
    // 在页面上显示当前使用的加载方式
    this.showLoadMethod(loadMethod);
  }
  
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

  createFilter(tags) {
    // 使用简化的筛选器（不包含模块类型筛选）
    return this.createSimpleFilter(tags);
  }

  getErrorMessage() {
    return '加载示例项目配置失败';
  }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  new ExampleApp();
});