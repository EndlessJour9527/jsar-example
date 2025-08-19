# Script Loading Issue - Bad Case Analysis

## 问题描述

在 JSAR Runtime 中，`webgloutput.html` 文件使用的 `loadScript` 函数存在路径解析问题。该函数通过 `document.location.href` 获取当前页面URL，然后拼接相对路径来加载脚本文件，但在 JSAR Runtime 环境中这种方式可能导致路径解析错误。

## 原始问题代码

在 `/Users/next/develop/git-proj/jsar-zone/example/jsar-example/jsarcase/webgl2/webgloutput.html` 第41-53行：

```javascript
async function loadScript(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const herf = document.location.href;
    // 移除最后一个 /
    const origin = herf.substring(0, herf.lastIndexOf('/'));
    script.src = origin + url;
    console.log("script.src" + script.src);
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
    document.head.appendChild(script);
  });
}
```

## 问题分析

1. **路径拼接问题**: 使用 `document.location.href` 和字符串操作来构建脚本路径可能在不同环境中产生不一致的结果
2. **环境差异**: JSAR Runtime 和浏览器环境对 URL 解析的处理可能存在差异
3. **相对路径解析**: 在 JSAR Runtime 中，相对路径的基准可能与浏览器不同

## 测试案例

### 1. script-loading-issue.html
最小复现案例，重现原始问题的脚本加载方式，包含详细的日志输出来诊断问题。

### 2. script-loading-comparison.html
对比测试案例，测试三种不同的脚本加载方式：
- **Test 1**: 原始的有问题的方法
- **Test 2**: 使用绝对URL的方法
- **Test 3**: 使用相对路径的方法

### 3. resources/webgl-utils.js
简化版的 webgl-utils.js 文件，用于测试脚本加载功能。

## 使用方法

1. 在浏览器中打开测试文件，观察正常行为
2. 在 JSAR Runtime 中运行相同的测试文件，对比差异
3. 查看控制台日志，分析路径解析的差异

## 预期结果

- **浏览器环境**: 所有测试应该成功加载脚本
- **JSAR Runtime**: 可能出现路径解析错误，导致脚本加载失败

## 解决方案建议

1. **使用标准的相对路径**: 避免复杂的字符串操作，直接使用相对路径
2. **使用 URL 构造函数**: 使用标准的 URL API 来构建路径
3. **环境检测**: 检测运行环境，针对不同环境使用不同的路径解析策略

## 运行测试

```bash
# 在 JSAR Runtime 中运行测试
cd /Users/next/develop/git-proj/jsar-zone/jsar-runtime
make darwin
# 然后在 JSAR Runtime 中打开测试文件
```

## 日志分析

查看 JSAR Runtime 日志文件 `/Users/next/develop/git-proj/jsar-zone/jsar-runtime/.cache/logs/*.out.log` 来分析脚本加载过程中的错误信息。