export const en = {
  // 插件名称
  pluginName: 'AI File Organizer',

  // 设置页面
  settings: {
    // LLM 设置
    llmSection: 'LLM Configuration',
    llmProvider: 'LLM Provider',
    llmProviderDesc: 'Select the AI provider for file classification',
    claudeApiKey: 'Claude API Key',
    claudeApiKeyDesc: 'Enter your Anthropic API key',
    claudeModel: 'Claude Model',
    openaiApiKey: 'OpenAI API Key',
    openaiApiKeyDesc: 'Enter your OpenAI API key',
    openaiModel: 'OpenAI Model',
    openaiBaseUrl: 'OpenAI Base URL',
    openaiBaseUrlDesc: 'Custom API endpoint (for compatible services)',
    ollamaEndpoint: 'Ollama Endpoint',
    ollamaEndpointDesc: 'Local Ollama server address',
    ollamaModel: 'Ollama Model',
    testConnection: 'Test Connection',
    connectionSuccess: 'Connection successful!',
    connectionFailed: 'Connection failed: ',

    // 监控设置
    watchSection: 'File Watching',
    watchEnabled: 'Enable Auto-Watch',
    watchEnabledDesc: 'Automatically classify new files in watched folders',
    watchFolders: 'Watch Folders',
    watchFoldersDesc: 'Folders to monitor for new files (one per line)',

    // 目录设置
    dirSection: 'Directory Configuration',
    scanDirectories: 'Scan Directories',
    scanDirectoriesDesc: 'Scan vault for available directories',
    directories: 'Target Directories',
    directoriesDesc: 'Configure target directories and their descriptions',
    excludeFolders: 'Exclude Folders',
    excludeFoldersDesc: 'Folders to exclude from scanning (one per line)',
    editDescription: 'Edit Description',
    noDescription: 'No description',

    // 行为设置
    behaviorSection: 'Behavior',
    moveMode: 'Move Mode',
    moveModeDesc: 'How to handle file movement after classification',
    moveModeAuto: 'Auto Move',
    moveModeConfirm: 'Always Confirm',
    moveModeSmart: 'Smart (based on confidence)',
    autoMoveThreshold: 'Auto-Move Threshold',
    autoMoveThresholdDesc: 'Confidence threshold for automatic moving (smart mode)',
    minConfidence: 'Minimum Confidence',
    minConfidenceDesc: 'Minimum confidence to suggest a classification',
    showNotification: 'Show Notifications',
    showNotificationDesc: 'Show notification after classification',

    // 语言设置
    langSection: 'Language',
    language: 'Interface Language',
    languageDesc: 'Select the interface language',
  },

  // 命令
  commands: {
    classifyCurrent: 'Classify current file',
    classifyAll: 'Classify all files in inbox',
    scanDirs: 'Scan directories',
    toggleWatch: 'Toggle auto-watch',
  },

  // 分类弹窗
  modal: {
    title: 'Classification Result',
    suggestedDir: 'Suggested Directory',
    confidence: 'Confidence',
    reason: 'Reason',
    selectOther: 'Select Other Directory',
    move: 'Move',
    cancel: 'Cancel',
    skip: 'Skip',
    lowConfidence: 'Low confidence - please review carefully',
  },

  // 通知
  notices: {
    classifying: 'Classifying file...',
    classified: 'File classified successfully',
    moved: 'File moved to: ',
    error: 'Error: ',
    noApiKey: 'Please configure API key in settings',
    watchEnabled: 'Auto-watch enabled',
    watchDisabled: 'Auto-watch disabled',
    scanComplete: 'Directory scan complete',
    noFileOpen: 'No file is currently open',
  },
};
