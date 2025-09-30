# JSAR Web3D 展示平台 - 重构版本

这是一个重构后的JSAR Web3D项目展示平台，采用模块化架构，支持示例项目和测试项目的分类展示。

## 🏗️ 项目结构

```
src/
├── common/                 # 共用组件和工具
│   ├── config-loader.js    # 配置加载器
│   ├── ui-components.js    # UI组件库
│   └── styles.css          # 通用样式
├── example/                # 示例项目模块
│   ├── index.html          # 示例项目入口页面
│   ├── main.js             # 示例项目逻辑
│   └── config.json         # 示例项目配置
├── test/                   # 测试项目模块
│   ├── index.html          # 测试项目入口页面
│   ├── main.js             # 测试项目逻辑
│   └── config.json         # 测试项目配置
├── index.html              # 主入口页面
├── main.js                 # 主页面逻辑
├── config.json             # 主配置文件
├── build.js                # 构建脚本
├── package.json            # 项目配置
└── README.md               # 项目文档
```

## 🚀 快速开始

### 开发模式

```bash
# 启动开发服务器
npm run dev

# 或者指定端口
npm run preview
```

### 构建部署

```bash
# 开发构建
npm run build:dev

# 生产构建
npm run build

# 清理输出目录
npm run clean

# 构建并准备部署
npm run deploy
```

## 📁 模块说明

### 主入口页面 (`/`)
- 展示所有项目（示例 + 测试）
- 支持按模块类型筛选
- 支持按标签筛选
- 支持搜索功能

### 示例项目模块 (`/example/`)
- 展示实际应用案例
- 包含3D渲染、交互演示等
- 面向最终用户的展示内容

### 测试项目模块 (`/test/`)
- 展示技术验证项目
- 包含兼容性测试、性能测试等
- 面向开发者的技术验证

## 🔧 配置系统

### 主配置文件 (`config.json`)
```json
{
  "modules": {
    "example": {
      "name": "示例项目",
      "configPath": "./example/config.json",
      "entryPath": "./example/index.html"
    },
    "test": {
      "name": "测试项目",
      "configPath": "./test/config.json",
      "entryPath": "./test/index.html"
    }
  },
  "settings": {
    "defaultModule": "example",
    "enableSearch": true,
    "enableTagFilter": true
  }
}
```

### 项目配置格式
```json
[
  {
    "id": "project-id",
    "title": "项目标题",
    "description": "项目描述",
    "tags": ["标签1", "标签2"],
    "thumbnailUrl": "缩略图URL（可选）",
    "scenePath": "场景文件路径",
    "jsarPath": "JSAR文件路径（可选）"
  }
]
```

## 🎨 UI组件

### ConfigLoader
- 负责加载和管理配置文件
- 支持模块化配置
- 提供筛选和搜索功能

### UIComponents
- 提供通用UI组件
- 包含卡片、筛选器、状态显示等
- 支持响应式设计

## 🔨 构建系统

构建脚本 (`build.js`) 提供以下功能：

- **文件复制**: 复制HTML、CSS、JS、配置文件
- **资源优化**: 支持压缩和优化（生产模式）
- **开发服务器**: 内置HTTP服务器，支持热重载
- **部署清单**: 生成部署文件清单

### 构建命令

```bash
# 构建项目
node build.js build [development|production]

# 启动开发服务器
node build.js dev [port]

# 清理输出目录
node build.js clean
```

## 📱 响应式设计

- 支持桌面端、平板、手机等多种设备
- 采用CSS Grid和Flexbox布局
- 断点设置：768px（平板）、480px（手机）

## 🌐 浏览器兼容性

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📝 开发指南

### 添加新项目

1. 在对应模块的 `config.json` 中添加项目配置
2. 将项目文件放入 `jsarcase` 目录
3. 重新构建或刷新页面

### 自定义样式

1. 修改 `common/styles.css` 中的CSS变量
2. 在 `config.json` 中调整主题配置
3. 重新构建项目

### 扩展功能

1. 在 `common/` 目录中添加新的工具类
2. 在各模块的 `main.js` 中引入和使用
3. 更新配置文件以支持新功能

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

MIT License - 详见 LICENSE 文件