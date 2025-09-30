/**
 * 配置文件加载器
 * 用于加载和合并各个模块的配置文件
 */

class ConfigLoader {
  constructor() {
    this.configs = new Map();
  }

  /**
   * 加载配置文件
   * @param {string} configPath - 配置文件路径
   * @param {string} moduleType - 模块类型 (example/test)
   * @returns {Promise<Array>} 配置数组
   */
  async loadConfig(configPath, moduleType = '') {
    try {
      const response = await fetch(configPath);
      if (!response.ok) {
        throw new Error(`Failed to load config: ${configPath}`);
      }
      const config = await response.json();
      
      // 为每个配置项添加模块类型标识
      const configWithType = config.map(item => ({
        ...item,
        moduleType,
        configPath
      }));
      
      this.configs.set(configPath, configWithType);
      return configWithType;
    } catch (error) {
      console.error(`Error loading config from ${configPath}:`, error);
      return [];
    }
  }

  /**
   * 加载多个配置文件
   * @param {Array} configPaths - 配置文件路径数组
   * @returns {Promise<Array>} 合并后的配置数组
   */
  async loadMultipleConfigs(configPaths) {
    const promises = configPaths.map(({ path, type }) => 
      this.loadConfig(path, type)
    );
    
    const results = await Promise.all(promises);
    return results.flat();
  }

  /**
   * 从合并的配置文件加载配置
   * @param {string} moduleType - 模块类型 (example/test)
   * @returns {Promise<Array>} 配置数组
   */
  async loadConfigsFromMerged(moduleType = '') {
    try {
      let mergedConfigs;
      let configSource;
      
      // 如果指定了模块类型，优先尝试加载模块特定的合并文件
      if (moduleType) {
        try {
          const moduleResponse = await fetch(`${moduleType}/merged-configs-${moduleType}.json`);
          if (moduleResponse.ok) {
            mergedConfigs = await moduleResponse.json();
            configSource = `${moduleType}/merged-configs-${moduleType}.json`;
            console.log(`✅ 使用模块特定配置文件: ${configSource}`);
          }
        } catch (moduleError) {
          console.log(`模块特定配置文件不存在，回退到全量配置文件`);
        }
      }
      
      // 如果没有找到模块特定文件，使用全量合并文件
      if (!mergedConfigs) {
        const response = await fetch('/merged-configs.json');
        if (!response.ok) {
          throw new Error('Failed to load merged configs');
        }
        const allConfigs = await response.json();
        configSource = 'merged-configs.json';
        
        if (moduleType && allConfigs[moduleType]) {
          mergedConfigs = allConfigs[moduleType];
        } else if (!moduleType) {
          // 如果没有指定模块类型，返回所有配置
          const allConfigsArray = [];
          Object.keys(allConfigs).forEach(module => {
            Object.keys(allConfigs[module]).forEach(key => {
              const configData = allConfigs[module][key];
              const { _meta, ...configContent } = configData;
              const configArray = Array.isArray(configContent) ? configContent : [configContent];
              const configsWithMeta = configArray.map(item => ({
                ...item,
                moduleType: module,
                configPath: _meta ? _meta.originalPath : key,
                directory: _meta ? _meta.directory : key
              }));
              allConfigsArray.push(...configsWithMeta);
            });
          });
          this.configs.set('merged-all', allConfigsArray);
          return allConfigsArray;
        } else {
          console.warn(`No configs found for module type: ${moduleType}`);
          return [];
        }
      }
      
      const configs = [];
      
      // 遍历配置数据
      Object.keys(mergedConfigs).forEach(key => {
        const configData = mergedConfigs[key];
        const { _meta, ...configContent } = configData;
        
        // 遍历配置内容中的数字键（"0", "1", "2" 等）
        Object.keys(configContent).forEach(itemKey => {
          const item = configContent[itemKey];
          if (typeof item === 'object' && item !== null) {
            // 为每个配置项添加元数据
            const configWithMeta = {
              ...item,
              moduleType,
              configPath: _meta ? _meta.originalPath : key,
              directory: _meta ? _meta.directory : key
            };
            configs.push(configWithMeta);
          }
        });
      });
      
      // 缓存结果
      this.configs.set(`merged-${moduleType}`, configs);
      console.log(`✅ 从 ${configSource} 加载了 ${configs.length} 个配置项`);
      return configs;
      
    } catch (error) {
      console.error('Error loading configs from merged file:', error);
      return [];
    }
  }

  /**
   * 扫描指定目录及其子目录中的config.json文件（传统方法，作为备用）
   * @param {string} basePath - 基础路径
   * @param {string} moduleType - 模块类型
   * @returns {Promise<Array>} 所有找到的配置项
   */
  async scanDirectoryConfigs(basePath, moduleType = '') {
    const allConfigs = [];
    
    try {
      // 首先尝试加载根目录的config.json
      const rootConfigPath = `${basePath}/config.json`;
      const rootConfigs = await this.loadConfig(rootConfigPath, moduleType);
      allConfigs.push(...rootConfigs);
    } catch (error) {
      console.log(`No config.json found in root: ${basePath}`);
    }

    // 扫描子目录中的config.json文件
    const subDirConfigs = await this.scanSubDirectories(basePath, moduleType);
    allConfigs.push(...subDirConfigs);

    return allConfigs;
  }

  /**
   * 扫描子目录中的config.json文件
   * @param {string} basePath - 基础路径
   * @param {string} moduleType - 模块类型
   * @returns {Promise<Array>} 子目录中的配置项
   */
  async scanSubDirectories(basePath, moduleType = '') {
    const allConfigs = [];
    
    // 常见的子目录名称列表（可以根据需要扩展）
    const commonSubDirs = [
      'spatial-photo', '3DGS', 'webgl', 'webgl2', 'effect', 
      'spatial-case', 'badcase', 'test', 'conformance2'
    ];
    
    // 尝试加载每个可能的子目录中的config.json
    for (const subDir of commonSubDirs) {
      try {
        const configPath = `${basePath}/${subDir}/config.json`;
        const configs = await this.loadConfig(configPath, moduleType);
        allConfigs.push(...configs);
      } catch (error) {
        // 忽略不存在的配置文件
        console.log(`No config.json found in: ${basePath}/${subDir}`);
      }
    }
    
    return allConfigs;
  }

  /**
   * 获取所有已加载的配置
   * @returns {Array} 所有配置项
   */
  getAllConfigs() {
    const allConfigs = [];
    for (const config of this.configs.values()) {
      allConfigs.push(...config);
    }
    return allConfigs;
  }

  /**
   * 根据标签筛选配置
   * @param {Array} tags - 标签数组
   * @returns {Array} 筛选后的配置
   */
  filterByTags(tags) {
    const allConfigs = this.getAllConfigs();
    if (!tags || tags.length === 0) {
      return allConfigs;
    }
    
    return allConfigs.filter(config => {
      if (!config.tags || config.tags.length === 0) {
        return false;
      }
      return tags.some(tag => config.tags.includes(tag));
    });
  }

  /**
   * 根据模块类型筛选配置
   * @param {string} moduleType - 模块类型
   * @returns {Array} 筛选后的配置
   */
  filterByModuleType(moduleType) {
    const allConfigs = this.getAllConfigs();
    if (!moduleType || moduleType === 'all') {
      return allConfigs;
    }
    
    return allConfigs.filter(config => config.moduleType === moduleType);
  }

  /**
   * 获取所有可用的标签
   * @returns {Array} 标签数组
   */
  getAllTags() {
    const allConfigs = this.getAllConfigs();
    const tagSet = new Set();
    
    allConfigs.forEach(config => {
      if (config.tags && Array.isArray(config.tags)) {
        config.tags.forEach(tag => tagSet.add(tag));
      }
    });
    
    return Array.from(tagSet).sort();
  }
}

export default ConfigLoader;