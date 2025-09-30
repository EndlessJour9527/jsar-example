#!/usr/bin/env node

/**
 * 构建脚本 - 用于编译和部署JSAR项目
 * 支持开发模式和生产模式
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class ProjectBuilder {
  constructor() {
    this.srcDir = __dirname;
    this.distDir = path.join(this.srcDir, '../dist');
    this.jsarcaseDir = path.join(this.srcDir, '../jsarcase');
  }

  // 清理输出目录
  clean() {
    console.log('🧹 清理输出目录...');
    if (fs.existsSync(this.distDir)) {
      fs.rmSync(this.distDir, { recursive: true, force: true });
    }
    fs.mkdirSync(this.distDir, { recursive: true });
  }

  // 复制静态文件
  copyStaticFiles() {
    console.log('📁 复制静态文件...');
    
    // 复制HTML文件
    this.copyFile('index.html', 'index.html');
    this.copyFile('example/index.html', 'example/index.html');
    this.copyFile('test/index.html', 'test/index.html');
    
    // 复制CSS文件
    this.copyFile('common/styles.css', 'common/styles.css');
    
    // 复制配置文件
    this.copyFile('config.json', 'config.json');
    this.copyFile('example/config.json', 'example/config.json');
    this.copyFile('test/config.json', 'test/config.json');
    
    // 复制jsarcase目录 - 已禁用，只编译src目录
    // if (fs.existsSync(this.jsarcaseDir)) {
    //   this.copyDirectory(this.jsarcaseDir, path.join(this.distDir, 'jsarcase'));
    // }
  }

  // 处理JavaScript文件
  processJavaScript() {
    console.log('⚙️ 处理JavaScript文件...');
    
    // 复制JS文件（在生产环境中可以添加压缩等处理）
    this.copyFile('main.js', 'main.js');
    this.copyFile('example/main.js', 'example/main.js');
    this.copyFile('test/main.js', 'test/main.js');
    this.copyFile('common/config-loader.js', 'common/config-loader.js');
    this.copyFile('common/ui-components.js', 'common/ui-components.js');
  }

  // 优化资源
  optimizeAssets() {
    console.log('🚀 优化资源...');
    
    // 在这里可以添加CSS压缩、JS压缩、图片优化等
    // 目前只是简单复制，后续可以集成webpack或其他构建工具
  }

  // 扫描配置文件
  scanConfigFiles() {
    console.log('🔍 扫描配置文件...');
    
    const configIndex = {
      example: this.findConfigFiles(path.join(this.srcDir, 'example')),
      test: this.findConfigFiles(path.join(this.srcDir, 'test'))
    };
    
    // 生成配置索引文件
    fs.writeFileSync(
      path.join(this.srcDir, 'config-index.json'),
      JSON.stringify(configIndex, null, 2)
    );
    
    // 生成合并的配置文件
    this.generateMergedConfigs(configIndex);
    
    console.log('✅ 配置索引已生成:', configIndex);
    return configIndex;
  }
  
  // 生成合并的配置文件
  generateMergedConfigs(configIndex) {
    console.log('📦 生成合并配置文件...');
    
    const allMergedConfigs = {};
    
    // 为每个模块生成独立的合并配置文件
    Object.keys(configIndex).forEach(module => {
      const moduleConfigs = {};
      
      // 遍历每个模块下的配置文件
      configIndex[module].forEach(configInfo => {
        try {
          // 读取配置文件内容
          const configContent = JSON.parse(fs.readFileSync(configInfo.fullPath, 'utf8'));
          
          // 使用目录路径作为键
          const key = configInfo.directory === '.' ? 'root' : configInfo.directory.replace(/\//g, '_');
          moduleConfigs[key] = {
            ...configContent,
            _meta: {
              originalPath: configInfo.path,
              directory: configInfo.directory
            }
          };
        } catch (error) {
          console.warn(`⚠️ 无法读取配置文件 ${configInfo.fullPath}:`, error.message);
        }
      });
      
      // 为每个模块写入独立的合并配置文件到对应的模块文件夹
      const moduleConfigFile = `merged-configs-${module}.json`;
      const moduleDir = path.join(this.srcDir, module);
      fs.writeFileSync(
        path.join(moduleDir, moduleConfigFile),
        JSON.stringify(moduleConfigs, null, 2)
      );
      
      allMergedConfigs[module] = moduleConfigs;
      console.log(`✅ ${module} 模块合并配置文件已生成: ${moduleConfigFile}`);
    });
    
    // 保留原有的全量合并文件以兼容主页面
    fs.writeFileSync(
      path.join(this.srcDir, 'merged-configs.json'),
      JSON.stringify(allMergedConfigs, null, 2)
    );
    
    console.log('✅ 所有合并配置文件已生成:', Object.keys(allMergedConfigs));
    return allMergedConfigs;
  }
  
  // 递归查找配置文件
  findConfigFiles(dir, basePath = '') {
    const configs = [];
    
    if (!fs.existsSync(dir)) {
      return configs;
    }
    
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
      const itemPath = path.join(dir, item);
      const stat = fs.statSync(itemPath);
      
      if (stat.isDirectory()) {
        // 递归扫描子目录
        const subConfigs = this.findConfigFiles(itemPath, path.join(basePath, item));
        configs.push(...subConfigs);
      } else if (item === 'config.json') {
        // 找到配置文件
        const relativePath = basePath ? `${basePath}/config.json` : 'config.json';
        configs.push({
          path: relativePath,
          fullPath: itemPath,
          directory: basePath || '.'
        });
      }
    });
    
    return configs;
  }

  // 生成部署清单
  generateManifest() {
    console.log('📋 生成部署清单...');
    
    const manifest = {
      buildTime: new Date().toISOString(),
      version: '1.0.0',
      files: this.getFileList(this.distDir),
      modules: ['example', 'test'],
      entryPoints: {
        main: 'index.html',
        example: 'example/index.html',
        test: 'test/index.html'
      }
    };
    
    fs.writeFileSync(
      path.join(this.distDir, 'manifest.json'),
      JSON.stringify(manifest, null, 2)
    );
  }

  // 启动开发服务器
  startDevServer(port = 8080) {
    console.log(`🌐 启动开发服务器 (端口: ${port})...`);
    
    // 在开发模式下也扫描配置文件
    this.scanConfigFiles();
    
    const serverScript = `
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url);
  let pathname = parsedUrl.pathname;
  
  // 默认页面
  if (pathname === '/') {
    pathname = '/index.html';
  }
  
  const filePath = path.join('${this.srcDir}', pathname);
  
  // 检查文件是否存在
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - 文件未找到</h1>');
    return;
  }
  
  // 获取文件扩展名
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml'
  };
  
  const contentType = mimeTypes[ext] || 'application/octet-stream';
  
  // 读取并返回文件
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/html' });
      res.end('<h1>500 - 服务器错误</h1>');
      return;
    }
    
    res.writeHead(200, { 
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*'
    });
    res.end(data);
  });
});

server.listen(${port}, () => {
  console.log('开发服务器运行在: http://localhost:${port}');
});
`;
    
    const serverPath = path.join(this.srcDir, 'dev-server.cjs');
    fs.writeFileSync(serverPath, serverScript);
    
    try {
      execSync(`node "${serverPath}"`, { stdio: 'inherit' });
    } catch (error) {
      console.error('启动开发服务器失败:', error.message);
    }
  }

  // 工具方法
  copyFile(src, dest) {
    const srcPath = path.join(this.srcDir, src);
    const destPath = path.join(this.distDir, dest);
    
    if (!fs.existsSync(srcPath)) {
      console.warn(`⚠️ 文件不存在: ${srcPath}`);
      return;
    }
    
    // 确保目标目录存在
    const destDir = path.dirname(destPath);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    
    fs.copyFileSync(srcPath, destPath);
  }

  copyDirectory(src, dest) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    
    const items = fs.readdirSync(src);
    
    items.forEach(item => {
      const srcPath = path.join(src, item);
      const destPath = path.join(dest, item);
      
      if (fs.statSync(srcPath).isDirectory()) {
        this.copyDirectory(srcPath, destPath);
      } else {
        fs.copyFileSync(srcPath, destPath);
      }
    });
  }

  getFileList(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const relativePath = path.relative(this.distDir, filePath);
      
      if (fs.statSync(filePath).isDirectory()) {
        this.getFileList(filePath, fileList);
      } else {
        fileList.push(relativePath.replace(/\\/g, '/'));
      }
    });
    
    return fileList;
  }

  // 主构建方法
  build(mode = 'development') {
    console.log(`🔨 开始构建 (模式: ${mode})...`);
    
    // 扫描配置文件
    this.scanConfigFiles();
    
    this.clean();
    this.copyStaticFiles();
    this.processJavaScript();
    
    if (mode === 'production') {
      this.optimizeAssets();
    }
    
    this.generateManifest();
    
    console.log('✅ 构建完成!');
    console.log(`📦 输出目录: ${this.distDir}`);
  }
}

// 命令行接口
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const command = args[0] || 'build';
  const mode = args[1] || 'development';
  
  const builder = new ProjectBuilder();
  
  switch (command) {
    case 'build':
      builder.build(mode);
      break;
    case 'dev':
      const port = parseInt(args[1]) || 8080;
      builder.startDevServer(port);
      break;
    case 'clean':
      builder.clean();
      console.log('✅ 清理完成!');
      break;
    default:
      console.log('用法:');
      console.log('  node build.js build [development|production]  - 构建项目');
      console.log('  node build.js dev [port]                     - 启动开发服务器');
      console.log('  node build.js clean                          - 清理输出目录');
  }
}

export default ProjectBuilder;