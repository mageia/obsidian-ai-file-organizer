export const zh = {
  // 插件名称
  pluginName: 'AI 文件整理器',

  // 设置页面
  settings: {
    // LLM 设置
    llmSection: 'LLM 配置',
    llmProvider: 'LLM 提供商',
    llmProviderDesc: '选择用于文件分类的 AI 提供商',
    claudeApiKey: 'Claude API Key',
    claudeApiKeyDesc: '输入你的 Anthropic API 密钥',
    claudeModel: 'Claude 模型',
    openaiApiKey: 'OpenAI API Key',
    openaiApiKeyDesc: '输入你的 OpenAI API 密钥',
    openaiModel: 'OpenAI 模型',
    openaiBaseUrl: 'OpenAI Base URL',
    openaiBaseUrlDesc: '自定义 API 端点（用于兼容服务）',
    ollamaEndpoint: 'Ollama 端点',
    ollamaEndpointDesc: '本地 Ollama 服务器地址',
    ollamaModel: 'Ollama 模型',
    testConnection: '测试连接',
    connectionSuccess: '连接成功！',
    connectionFailed: '连接失败：',

    // 监控设置
    watchSection: '文件监控',
    watchEnabled: '启用自动监控',
    watchEnabledDesc: '自动分类监控文件夹中的新文件',
    watchFolders: '监控文件夹',
    watchFoldersDesc: '要监控的文件夹（每行一个）',

    // 目录设置
    dirSection: '目录配置',
    scanDirectories: '扫描目录',
    scanDirectoriesDesc: '扫描 vault 中的可用目录',
    directories: '目标目录',
    directoriesDesc: '配置目标目录及其描述',
    excludeFolders: '排除文件夹',
    excludeFoldersDesc: '扫描时排除的文件夹（每行一个）',
    editDescription: '编辑描述',
    noDescription: '无描述',

    // 行为设置
    behaviorSection: '行为设置',
    moveMode: '移动模式',
    moveModeDesc: '分类后如何处理文件移动',
    moveModeAuto: '自动移动',
    moveModeConfirm: '始终确认',
    moveModeSmart: '智能判断（基于置信度）',
    autoMoveThreshold: '自动移动阈值',
    autoMoveThresholdDesc: '智能模式下自动移动的置信度阈值',
    minConfidence: '最低置信度',
    minConfidenceDesc: '建议分类的最低置信度',
    showNotification: '显示通知',
    showNotificationDesc: '分类后显示通知',

    // 语言设置
    langSection: '语言',
    language: '界面语言',
    languageDesc: '选择界面语言',
  },

  // 命令
  commands: {
    classifyCurrent: '分类当前文件',
    classifyAll: '批量分类收件箱文件',
    scanDirs: '扫描目录',
    toggleWatch: '切换自动监控',
  },

  // 分类弹窗
  modal: {
    title: '分类结果',
    suggestedDir: '建议目录',
    confidence: '置信度',
    reason: '理由',
    selectOther: '选择其他目录',
    move: '移动',
    cancel: '取消',
    skip: '跳过',
    lowConfidence: '置信度较低 - 请仔细确认',
  },

  // 通知
  notices: {
    classifying: '正在分类文件...',
    classified: '文件分类成功',
    moved: '文件已移动到：',
    error: '错误：',
    noApiKey: '请在设置中配置 API 密钥',
    watchEnabled: '自动监控已启用',
    watchDisabled: '自动监控已禁用',
    scanComplete: '目录扫描完成',
    noFileOpen: '当前没有打开的文件',
  },
};
