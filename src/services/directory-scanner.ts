import { App, TFolder } from 'obsidian';
import { DirectoryConfig } from '../types';

export class DirectoryScanner {
  private app: App;
  private excludeFolders: string[];

  constructor(app: App, excludeFolders: string[] = []) {
    this.app = app;
    this.excludeFolders = excludeFolders;
  }

  setExcludeFolders(folders: string[]): void {
    this.excludeFolders = folders;
  }

  /**
   * 扫描 vault 中的所有目录
   */
  scanDirectories(): DirectoryConfig[] {
    const directories: DirectoryConfig[] = [];
    const rootFolder = this.app.vault.getRoot();

    this.scanFolder(rootFolder, directories);

    return directories.sort((a, b) => a.path.localeCompare(b.path));
  }

  private scanFolder(folder: TFolder, result: DirectoryConfig[]): void {
    for (const child of folder.children) {
      if (child instanceof TFolder) {
        // 检查是否应该排除
        if (this.shouldExclude(child.path)) {
          continue;
        }

        result.push({
          path: child.path,
          description: '',
          enabled: true,
        });

        // 递归扫描子目录
        this.scanFolder(child, result);
      }
    }
  }

  private shouldExclude(path: string): boolean {
    const folderName = path.split('/').pop() || '';

    // 检查是否以点开头（隐藏文件夹）
    if (folderName.startsWith('.')) {
      return true;
    }

    // 检查是否在排除列表中
    for (const exclude of this.excludeFolders) {
      if (path === exclude || path.startsWith(exclude + '/') || folderName === exclude) {
        return true;
      }
    }

    return false;
  }

  /**
   * 获取目录中的示例文件名（用于帮助 AI 理解目录内容）
   */
  getSampleFiles(dirPath: string, limit: number = 5): string[] {
    const folder = this.app.vault.getAbstractFileByPath(dirPath);
    if (!(folder instanceof TFolder)) {
      return [];
    }

    const files: string[] = [];
    for (const child of folder.children) {
      if (child.name.endsWith('.md')) {
        files.push(child.name);
        if (files.length >= limit) {
          break;
        }
      }
    }

    return files;
  }

  /**
   * 合并扫描结果和现有配置（保留用户的描述）
   */
  mergeWithExisting(
    scanned: DirectoryConfig[],
    existing: DirectoryConfig[]
  ): DirectoryConfig[] {
    const existingMap = new Map(existing.map((d) => [d.path, d]));

    return scanned.map((dir) => {
      const existingDir = existingMap.get(dir.path);
      if (existingDir) {
        return {
          ...dir,
          description: existingDir.description,
          enabled: existingDir.enabled,
        };
      }
      return dir;
    });
  }
}
