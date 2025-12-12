# AI File Organizer

[English](#english) | [中文](#中文)

---

## English

An Obsidian plugin that uses AI to automatically classify and organize your notes into appropriate folders.

### Features

- **Multiple LLM Support**: Claude (Anthropic), OpenAI, and Ollama (local)
- **Smart Classification**: AI analyzes file content and suggests the best folder
- **Auto-Watch Mode**: Automatically classify new files in monitored folders
- **Confidence-Based Actions**: Auto-move high-confidence results, confirm low-confidence ones
- **Multi-Language UI**: English and Chinese interface

### Installation

1. Open Obsidian Settings → Community Plugins
2. Disable Safe Mode
3. Click Browse and search for "AI File Organizer"
4. Install and enable the plugin

### Usage

1. **Configure API**: Go to plugin settings and enter your API key (Claude/OpenAI) or Ollama endpoint
2. **Scan Directories**: Click "Scan Directories" to detect available folders
3. **Add Descriptions**: Add descriptions to folders to help AI understand their purpose
4. **Classify Files**:
   - Use command palette: `AI Organizer: Classify current file`
   - Or enable auto-watch for automatic classification

### Commands

| Command | Description |
|---------|-------------|
| Classify current file | Classify the currently open file |
| Classify all files in inbox | Batch classify files in watched folders |
| Scan directories | Refresh the directory list |
| Toggle auto-watch | Enable/disable automatic file monitoring |

### Settings

- **LLM Provider**: Choose between Claude, OpenAI, or Ollama
- **Watch Folders**: Folders to monitor for new files (e.g., `Clippings`, `Inbox`)
- **Move Mode**: Auto, Always Confirm, or Smart (based on confidence)
- **Confidence Threshold**: Minimum confidence level for classification

---

## 中文

一个使用 AI 自动分类和整理笔记的 Obsidian 插件。

### 功能特性

- **多 LLM 支持**：Claude (Anthropic)、OpenAI、Ollama (本地)
- **智能分类**：AI 分析文件内容并建议最合适的文件夹
- **自动监控模式**：自动分类监控文件夹中的新文件
- **基于置信度的操作**：高置信度自动移动，低置信度需确认
- **多语言界面**：支持中文和英文

### 安装

1. 打开 Obsidian 设置 → 第三方插件
2. 关闭安全模式
3. 点击浏览并搜索 "AI File Organizer"
4. 安装并启用插件

### 使用方法

1. **配置 API**：进入插件设置，输入 API 密钥（Claude/OpenAI）或 Ollama 端点
2. **扫描目录**：点击"扫描目录"检测可用文件夹
3. **添加描述**：为文件夹添加描述，帮助 AI 理解其用途
4. **分类文件**：
   - 使用命令面板：`AI Organizer: 分类当前文件`
   - 或启用自动监控进行自动分类

### 命令

| 命令 | 描述 |
|------|------|
| 分类当前文件 | 分类当前打开的文件 |
| 批量分类收件箱文件 | 批量分类监控文件夹中的文件 |
| 扫描目录 | 刷新目录列表 |
| 切换自动监控 | 启用/禁用自动文件监控 |

### 设置说明

- **LLM 提供商**：选择 Claude、OpenAI 或 Ollama
- **监控文件夹**：要监控的文件夹（如 `Clippings`、`Inbox`）
- **移动模式**：自动、始终确认、智能（基于置信度）
- **置信度阈值**：分类的最低置信度要求

---

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- [GitHub Issues](https://github.com/mageia/obsidian-ai-file-organizer/issues)
- [Obsidian Forum](https://forum.obsidian.md/)
