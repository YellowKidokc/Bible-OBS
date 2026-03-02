import { App, PluginSettingTab, Setting } from 'obsidian';
import type BibleStudyPlugin from '../main';

export interface BiblePluginSettings {
  dataFolder: string;
  verseFolder: string;
  peopleFolder: string;
  placesFolder: string;
  topicsFolder: string;
  eventsFolder: string;
  commentaryFolder: string;
  indexFolder: string;
  commentaryEnabled: boolean;
  macarthurEnabled: boolean;
  henryEnabled: boolean;
  crossRefsEnabled: boolean;
  lexiconEnabled: boolean;
  createIndexNote: boolean;
  overwriteExisting: boolean;
  batchSize: number;
}

export const DEFAULT_SETTINGS: BiblePluginSettings = {
  dataFolder: 'BibleData',
  verseFolder: 'Bible/Verses',
  peopleFolder: 'Bible/People',
  placesFolder: 'Bible/Places',
  topicsFolder: 'Bible/Topics',
  eventsFolder: 'Bible/Events',
  commentaryFolder: 'Bible/Commentary',
  indexFolder: 'Bible/_index',
  commentaryEnabled: true,
  macarthurEnabled: true,
  henryEnabled: true,
  crossRefsEnabled: true,
  lexiconEnabled: true,
  createIndexNote: true,
  overwriteExisting: false,
  batchSize: 500,
};

export class BibleSettingTab extends PluginSettingTab {
  plugin: BibleStudyPlugin;

  constructor(app: App, plugin: BibleStudyPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl('h2', { text: 'Bible Study UUID — Settings' });

    // Data folder
    containerEl.createEl('h3', { text: 'Data Source' });

    new Setting(containerEl)
      .setName('Data folder')
      .setDesc('Vault-relative folder containing CSV data files (verses.csv, people.csv, etc.)')
      .addText(text => text
        .setPlaceholder('BibleData')
        .setValue(this.plugin.settings.dataFolder)
        .onChange(async (value) => {
          this.plugin.settings.dataFolder = value;
          await this.plugin.saveSettings();
        }));

    // Output folders
    containerEl.createEl('h3', { text: 'Output Folders' });

    new Setting(containerEl)
      .setName('Verse notes folder')
      .setDesc('Where verse Markdown files are created')
      .addText(text => text
        .setPlaceholder('Bible/Verses')
        .setValue(this.plugin.settings.verseFolder)
        .onChange(async (value) => {
          this.plugin.settings.verseFolder = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('People folder')
      .addText(text => text
        .setPlaceholder('Bible/People')
        .setValue(this.plugin.settings.peopleFolder)
        .onChange(async (value) => {
          this.plugin.settings.peopleFolder = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Places folder')
      .addText(text => text
        .setPlaceholder('Bible/Places')
        .setValue(this.plugin.settings.placesFolder)
        .onChange(async (value) => {
          this.plugin.settings.placesFolder = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Topics folder')
      .addText(text => text
        .setPlaceholder('Bible/Topics')
        .setValue(this.plugin.settings.topicsFolder)
        .onChange(async (value) => {
          this.plugin.settings.topicsFolder = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Events folder')
      .addText(text => text
        .setPlaceholder('Bible/Events')
        .setValue(this.plugin.settings.eventsFolder)
        .onChange(async (value) => {
          this.plugin.settings.eventsFolder = value;
          await this.plugin.saveSettings();
        }));

    // Commentary
    containerEl.createEl('h3', { text: 'Commentary' });

    new Setting(containerEl)
      .setName('Enable commentary')
      .setDesc('Include commentary sections in verse notes')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.commentaryEnabled)
        .onChange(async (value) => {
          this.plugin.settings.commentaryEnabled = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('MacArthur commentary')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.macarthurEnabled)
        .onChange(async (value) => {
          this.plugin.settings.macarthurEnabled = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Matthew Henry commentary')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.henryEnabled)
        .onChange(async (value) => {
          this.plugin.settings.henryEnabled = value;
          await this.plugin.saveSettings();
        }));

    // Features
    containerEl.createEl('h3', { text: 'Features' });

    new Setting(containerEl)
      .setName('Cross-references')
      .setDesc('Link verse notes to cross-referenced verses')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.crossRefsEnabled)
        .onChange(async (value) => {
          this.plugin.settings.crossRefsEnabled = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Lexicon entries')
      .setDesc('Include Hebrew/Greek lexicon references')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.lexiconEnabled)
        .onChange(async (value) => {
          this.plugin.settings.lexiconEnabled = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Create UUID Registry')
      .setDesc('Generate a master UUID lookup note in _index/')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.createIndexNote)
        .onChange(async (value) => {
          this.plugin.settings.createIndexNote = value;
          await this.plugin.saveSettings();
        }));

    // Import behavior
    containerEl.createEl('h3', { text: 'Import Behavior' });

    new Setting(containerEl)
      .setName('Overwrite existing notes')
      .setDesc('If enabled, re-import will overwrite existing notes. Otherwise, skip them.')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.overwriteExisting)
        .onChange(async (value) => {
          this.plugin.settings.overwriteExisting = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Batch size')
      .setDesc('Number of notes created per batch (lower = more responsive UI during import)')
      .addText(text => text
        .setPlaceholder('500')
        .setValue(String(this.plugin.settings.batchSize))
        .onChange(async (value) => {
          const num = parseInt(value, 10);
          if (!isNaN(num) && num > 0) {
            this.plugin.settings.batchSize = num;
            await this.plugin.saveSettings();
          }
        }));
  }
}
