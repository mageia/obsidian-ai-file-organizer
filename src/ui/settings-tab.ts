import { App, PluginSettingTab, Setting, Notice, TextAreaComponent } from 'obsidian';
import type AIFileOrganizerPlugin from '../main';
import { DirectoryConfig, Language, LLMProviderType, MoveMode } from '../types';
import { t, setLanguage } from '../i18n';
import { DirectoryScanner } from '../services/directory-scanner';

export class SettingsTab extends PluginSettingTab {
  plugin: AIFileOrganizerPlugin;

  constructor(app: App, plugin: AIFileOrganizerPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    const i18n = t();

    containerEl.empty();

    // ========== 语言设置 ==========
    containerEl.createEl('h3', { text: i18n.settings.langSection });

    new Setting(containerEl)
      .setName(i18n.settings.language)
      .setDesc(i18n.settings.languageDesc)
      .addDropdown((dropdown) => {
        dropdown
          .addOption('en', 'English')
          .addOption('zh', '中文')
          .setValue(this.plugin.settings.language)
          .onChange(async (value: string) => {
            this.plugin.settings.language = value as Language;
            setLanguage(value as Language);
            await this.plugin.saveSettings();
            this.display(); // 刷新界面
          });
      });

    // ========== LLM 设置 ==========
    containerEl.createEl('h3', { text: i18n.settings.llmSection });

    new Setting(containerEl)
      .setName(i18n.settings.llmProvider)
      .setDesc(i18n.settings.llmProviderDesc)
      .addDropdown((dropdown) => {
        dropdown
          .addOption('claude', 'Claude (Anthropic)')
          .addOption('openai', 'OpenAI')
          .addOption('ollama', 'Ollama (本地)')
          .setValue(this.plugin.settings.llmProvider)
          .onChange(async (value: string) => {
            this.plugin.settings.llmProvider = value as LLMProviderType;
            await this.plugin.saveSettings();
            this.display();
          });
      });

    // 根据选择的提供商显示不同的配置
    if (this.plugin.settings.llmProvider === 'claude') {
      new Setting(containerEl)
        .setName(i18n.settings.claudeApiKey)
        .setDesc(i18n.settings.claudeApiKeyDesc)
        .addText((text) => {
          text
            .setPlaceholder('sk-ant-...')
            .setValue(this.plugin.settings.claudeApiKey)
            .onChange(async (value) => {
              this.plugin.settings.claudeApiKey = value;
              await this.plugin.saveSettings();
            });
          text.inputEl.type = 'password';
        });

      new Setting(containerEl).setName(i18n.settings.claudeModel).addDropdown((dropdown) => {
        dropdown
          .addOption('claude-sonnet-4-20250514', 'Claude Sonnet 4')
          .addOption('claude-3-5-sonnet-20241022', 'Claude 3.5 Sonnet')
          .addOption('claude-3-haiku-20240307', 'Claude 3 Haiku')
          .setValue(this.plugin.settings.claudeModel)
          .onChange(async (value) => {
            this.plugin.settings.claudeModel = value;
            await this.plugin.saveSettings();
          });
      });
    } else if (this.plugin.settings.llmProvider === 'openai') {
      new Setting(containerEl)
        .setName(i18n.settings.openaiApiKey)
        .setDesc(i18n.settings.openaiApiKeyDesc)
        .addText((text) => {
          text
            .setPlaceholder('sk-...')
            .setValue(this.plugin.settings.openaiApiKey)
            .onChange(async (value) => {
              this.plugin.settings.openaiApiKey = value;
              await this.plugin.saveSettings();
            });
          text.inputEl.type = 'password';
        });

      new Setting(containerEl).setName(i18n.settings.openaiModel).addDropdown((dropdown) => {
        dropdown
          .addOption('gpt-4o', 'GPT-4o')
          .addOption('gpt-4o-mini', 'GPT-4o Mini')
          .addOption('gpt-4-turbo', 'GPT-4 Turbo')
          .setValue(this.plugin.settings.openaiModel)
          .onChange(async (value) => {
            this.plugin.settings.openaiModel = value;
            await this.plugin.saveSettings();
          });
      });

      new Setting(containerEl)
        .setName(i18n.settings.openaiBaseUrl)
        .setDesc(i18n.settings.openaiBaseUrlDesc)
        .addText((text) => {
          text
            .setPlaceholder('https://api.openai.com/v1')
            .setValue(this.plugin.settings.openaiBaseUrl)
            .onChange(async (value) => {
              this.plugin.settings.openaiBaseUrl = value;
              await this.plugin.saveSettings();
            });
        });
    } else if (this.plugin.settings.llmProvider === 'ollama') {
      new Setting(containerEl)
        .setName(i18n.settings.ollamaEndpoint)
        .setDesc(i18n.settings.ollamaEndpointDesc)
        .addText((text) => {
          text
            .setPlaceholder('http://localhost:11434')
            .setValue(this.plugin.settings.ollamaEndpoint)
            .onChange(async (value) => {
              this.plugin.settings.ollamaEndpoint = value;
              await this.plugin.saveSettings();
            });
        });

      new Setting(containerEl).setName(i18n.settings.ollamaModel).addText((text) => {
        text
          .setPlaceholder('llama3.2')
          .setValue(this.plugin.settings.ollamaModel)
          .onChange(async (value) => {
            this.plugin.settings.ollamaModel = value;
            await this.plugin.saveSettings();
          });
      });
    }

    // 测试连接按钮
    new Setting(containerEl).setName(i18n.settings.testConnection).addButton((button) => {
      button.setButtonText(i18n.settings.testConnection).onClick(async () => {
        button.setDisabled(true);
        const success = await this.plugin.classifier.testConnection();
        button.setDisabled(false);

        if (success) {
          new Notice(i18n.settings.connectionSuccess);
        } else {
          new Notice(i18n.settings.connectionFailed);
        }
      });
    });

    // ========== 监控设置 ==========
    containerEl.createEl('h3', { text: i18n.settings.watchSection });

    new Setting(containerEl)
      .setName(i18n.settings.watchEnabled)
      .setDesc(i18n.settings.watchEnabledDesc)
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.watchEnabled).onChange(async (value) => {
          this.plugin.settings.watchEnabled = value;
          await this.plugin.saveSettings();
          this.plugin.updateWatcher();
        });
      });

    new Setting(containerEl)
      .setName(i18n.settings.watchFolders)
      .setDesc(i18n.settings.watchFoldersDesc)
      .addTextArea((text) => {
        text
          .setPlaceholder('Clippings\n00-Inbox')
          .setValue(this.plugin.settings.watchFolders.join('\n'))
          .onChange(async (value) => {
            this.plugin.settings.watchFolders = value
              .split('\n')
              .map((s) => s.trim())
              .filter((s) => s);
            await this.plugin.saveSettings();
          });
        text.inputEl.rows = 4;
      });

    // ========== 目录设置 ==========
    containerEl.createEl('h3', { text: i18n.settings.dirSection });

    new Setting(containerEl)
      .setName(i18n.settings.scanDirectories)
      .setDesc(i18n.settings.scanDirectoriesDesc)
      .addButton((button) => {
        button.setButtonText(i18n.settings.scanDirectories).onClick(async () => {
          await this.scanAndUpdateDirectories();
          new Notice(i18n.notices.scanComplete);
          this.display();
        });
      });

    new Setting(containerEl)
      .setName(i18n.settings.excludeFolders)
      .setDesc(i18n.settings.excludeFoldersDesc)
      .addTextArea((text) => {
        text
          .setPlaceholder('.obsidian\n.trash')
          .setValue(this.plugin.settings.excludeFolders.join('\n'))
          .onChange(async (value) => {
            this.plugin.settings.excludeFolders = value
              .split('\n')
              .map((s) => s.trim())
              .filter((s) => s);
            await this.plugin.saveSettings();
          });
        text.inputEl.rows = 4;
      });

    // 目录列表
    containerEl.createEl('h4', { text: i18n.settings.directories });

    const dirContainer = containerEl.createDiv('ai-file-organizer-directories');

    for (const dir of this.plugin.settings.directories) {
      this.createDirectoryItem(dirContainer, dir);
    }

    // ========== 行为设置 ==========
    containerEl.createEl('h3', { text: i18n.settings.behaviorSection });

    new Setting(containerEl)
      .setName(i18n.settings.moveMode)
      .setDesc(i18n.settings.moveModeDesc)
      .addDropdown((dropdown) => {
        dropdown
          .addOption('auto', i18n.settings.moveModeAuto)
          .addOption('confirm', i18n.settings.moveModeConfirm)
          .addOption('smart', i18n.settings.moveModeSmart)
          .setValue(this.plugin.settings.moveMode)
          .onChange(async (value: string) => {
            this.plugin.settings.moveMode = value as MoveMode;
            await this.plugin.saveSettings();
            this.display();
          });
      });

    if (this.plugin.settings.moveMode === 'smart') {
      new Setting(containerEl)
        .setName(i18n.settings.autoMoveThreshold)
        .setDesc(i18n.settings.autoMoveThresholdDesc)
        .addSlider((slider) => {
          slider
            .setLimits(0.5, 1, 0.05)
            .setValue(this.plugin.settings.autoMoveThreshold)
            .setDynamicTooltip()
            .onChange(async (value) => {
              this.plugin.settings.autoMoveThreshold = value;
              await this.plugin.saveSettings();
            });
        });
    }

    new Setting(containerEl)
      .setName(i18n.settings.minConfidence)
      .setDesc(i18n.settings.minConfidenceDesc)
      .addSlider((slider) => {
        slider
          .setLimits(0, 1, 0.05)
          .setValue(this.plugin.settings.minConfidence)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.minConfidence = value;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName(i18n.settings.showNotification)
      .setDesc(i18n.settings.showNotificationDesc)
      .addToggle((toggle) => {
        toggle.setValue(this.plugin.settings.showNotification).onChange(async (value) => {
          this.plugin.settings.showNotification = value;
          await this.plugin.saveSettings();
        });
      });
  }

  private createDirectoryItem(container: HTMLElement, dir: DirectoryConfig): void {
    const i18n = t();
    const item = container.createDiv('ai-file-organizer-dir-item');

    // 启用开关
    const toggle = item.createEl('input', { type: 'checkbox' });
    toggle.checked = dir.enabled;
    toggle.addEventListener('change', async () => {
      dir.enabled = toggle.checked;
      await this.plugin.saveSettings();
    });

    // 路径
    item.createSpan({ text: dir.path, cls: 'dir-path' });

    // 描述
    const descInput = item.createEl('input', {
      type: 'text',
      placeholder: i18n.settings.noDescription,
      cls: 'dir-description',
    });
    descInput.value = dir.description;
    descInput.addEventListener('change', async () => {
      dir.description = descInput.value;
      await this.plugin.saveSettings();
    });
  }

  private async scanAndUpdateDirectories(): Promise<void> {
    const scanner = new DirectoryScanner(this.app, this.plugin.settings.excludeFolders);
    const scanned = scanner.scanDirectories();
    this.plugin.settings.directories = scanner.mergeWithExisting(
      scanned,
      this.plugin.settings.directories
    );
    await this.plugin.saveSettings();
  }
}
