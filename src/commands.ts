import { App, SuggestModal, Notice, normalizePath, TFile } from 'obsidian';
import type { BiblePluginSettings } from './settings';
import type { VerseRow } from './types';
import { parseCSV } from './csv-parser';
import { getVersePath } from './uuid';
import { BOOK_NUMBER_TO_NAME } from './books';

// ---------------------------------------------------------------------------
// Verse search modal — fuzzy-search "John 3:16" → open the note
// ---------------------------------------------------------------------------

interface VerseEntry {
  book_number: number;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
  searchKey: string;
}

export class VerseSearchModal extends SuggestModal<VerseEntry> {
  private verses: VerseEntry[];
  private settings: BiblePluginSettings;

  constructor(app: App, verses: VerseEntry[], settings: BiblePluginSettings) {
    super(app);
    this.verses = verses;
    this.settings = settings;
    this.setPlaceholder('Type a verse reference (e.g. John 3:16)...');
  }

  getSuggestions(query: string): VerseEntry[] {
    if (!query) return this.verses.slice(0, 20);
    const lower = query.toLowerCase();
    return this.verses
      .filter(v => v.searchKey.includes(lower))
      .slice(0, 20);
  }

  renderSuggestion(entry: VerseEntry, el: HTMLElement): void {
    el.createEl('div', {
      text: `${entry.book_name} ${entry.chapter}:${entry.verse}`,
      cls: 'bible-verse-suggestion-title',
    });
    el.createEl('small', {
      text: entry.text.length > 100 ? entry.text.substring(0, 100) + '...' : entry.text,
      cls: 'bible-verse-suggestion-text',
    });
  }

  async onChooseSuggestion(entry: VerseEntry): Promise<void> {
    const path = normalizePath(
      getVersePath(entry.book_number, entry.book_name, entry.chapter, entry.verse, this.settings.verseFolder)
    );

    const file = this.app.vault.getAbstractFileByPath(path);
    if (file instanceof TFile) {
      await this.app.workspace.getLeaf().openFile(file);
    } else {
      new Notice(`Verse note not found: ${path}. Run an import first.`);
    }
  }
}

/**
 * Load verse data from CSV and build VerseEntry list for the search modal.
 */
export async function loadVerseIndex(app: App, settings: BiblePluginSettings): Promise<VerseEntry[]> {
  const path = normalizePath(`${settings.dataFolder}/verses.csv`);
  const file = app.vault.getAbstractFileByPath(path);

  if (!file || !(file instanceof TFile)) {
    new Notice('verses.csv not found. Please check your data folder setting.');
    return [];
  }

  const text = await app.vault.read(file);
  const rows = parseCSV(text);

  return rows.map(row => {
    const bookNum = parseInt(row.book_number, 10) || 0;
    const bookName = row.book_name || BOOK_NUMBER_TO_NAME[bookNum] || 'Unknown';
    const chapter = parseInt(row.chapter, 10) || 0;
    const verse = parseInt(row.verse, 10) || 0;
    return {
      book_number: bookNum,
      book_name: bookName,
      chapter,
      verse,
      text: row.text || '',
      searchKey: `${bookName} ${chapter}:${verse}`.toLowerCase(),
    };
  });
}

/**
 * Open the verse search modal.
 */
export async function openVerseModal(app: App, settings: BiblePluginSettings): Promise<void> {
  new Notice('Loading verse index...');
  const entries = await loadVerseIndex(app, settings);
  if (entries.length === 0) return;
  new VerseSearchModal(app, entries, settings).open();
}
