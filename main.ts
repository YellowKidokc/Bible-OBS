import { Plugin } from 'obsidian';
import { BiblePluginSettings, DEFAULT_SETTINGS, BibleSettingTab } from './src/settings';
import { runFullImport, runVerseOnlyImport, runEntityImport } from './src/importer';
import { openVerseModal } from './src/commands';

export default class BibleStudyPlugin extends Plugin {
  settings: BiblePluginSettings = DEFAULT_SETTINGS;

  async onload(): Promise<void> {
    await this.loadSettings();

    // Settings tab
    this.addSettingTab(new BibleSettingTab(this.app, this));

    // Ribbon icon
    this.addRibbonIcon('book-open', 'Bible Study', () => {
      openVerseModal(this.app, this.settings);
    });

    // Commands
    this.addCommand({
      id: 'import-full-bible',
      name: 'Bible: Full Import (all data)',
      callback: () => runFullImport(this.app, this.settings),
    });

    this.addCommand({
      id: 'import-verses-only',
      name: 'Bible: Import Verses Only (fast)',
      callback: () => runVerseOnlyImport(this.app, this.settings),
    });

    this.addCommand({
      id: 'import-entities-only',
      name: 'Bible: Import People/Places/Topics',
      callback: () => runEntityImport(this.app, this.settings),
    });

    this.addCommand({
      id: 'open-verse',
      name: 'Bible: Open Verse by Reference',
      callback: () => openVerseModal(this.app, this.settings),
    });

    console.log('Bible Study UUID plugin loaded.');
  }

  onunload(): void {
    console.log('Bible Study UUID plugin unloaded.');
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}
