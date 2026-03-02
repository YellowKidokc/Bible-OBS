import { App, Notice, TFile, TFolder, normalizePath } from 'obsidian';
import type { BiblePluginSettings } from './settings';
import type {
  VerseRow, PersonRow, PlaceRow, TopicRow, EventRow,
  VerseEntityRow, CrossRefRow, CommentaryRow,
  EntityInfo, LinkedEntity, ResolvedXref, ImportStats,
} from './types';
import { parseCSV } from './csv-parser';
import { generateVerseUUID, getVersePath, parseVerseRef } from './uuid';
import { BOOK_NUMBER_TO_NAME } from './books';
import {
  renderVerseNote, renderPersonNote, renderPlaceNote,
  renderTopicNote, renderEventNote, VerseRenderData,
} from './template';
import { entityFilename, getFolderForType } from './linker';

// ---------------------------------------------------------------------------
// Index types
// ---------------------------------------------------------------------------

type EntityIndex = Map<string, EntityInfo>;
type LinkIndex = Map<string, VerseEntityRow[]>;
type XrefIndex = Map<string, CrossRefRow[]>;
type CommentaryIndex = Map<string, CommentaryRow>;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Run a full import: all CSVs → entity notes + verse notes + index files.
 */
export async function runFullImport(app: App, settings: BiblePluginSettings): Promise<void> {
  const stats = newStats();

  try {
    new Notice('Bible Import: Loading data files...');

    // Step 1 — Load CSVs
    const verses = await loadCSVFile<VerseRow>(app, settings, 'verses.csv', parseVerseRow);
    const people = await loadCSVFile<PersonRow>(app, settings, 'people.csv', identity);
    const places = await loadCSVFile<PlaceRow>(app, settings, 'places.csv', identity);
    const topics = await loadCSVFile<TopicRow>(app, settings, 'topics.csv', identity);
    const events = await loadCSVFile<EventRow>(app, settings, 'events.csv', identity);
    const entityLinks = await loadCSVFile<VerseEntityRow>(app, settings, 'verse_entities.csv', identity);
    const crossRefs = await loadCSVFile<CrossRefRow>(app, settings, 'cross_references.csv', identity);
    const macarthurRows = await loadCSVFile<CommentaryRow>(app, settings, 'commentary_macarthur.csv', identity);
    const henryRows = await loadCSVFile<CommentaryRow>(app, settings, 'commentary_henry.csv', identity);

    new Notice(`Bible Import: Loaded ${verses.length} verses, ${people.length} people, ${places.length} places`);

    // Step 2 — Build indices
    const entityIndex = buildEntityIndex(people, places, topics, events, settings);
    const linkIndex = buildLinkIndex(entityLinks);
    const xrefIndex = buildXrefIndex(crossRefs);
    const maIndex = buildCommentaryIndex(macarthurRows);
    const mhIndex = buildCommentaryIndex(henryRows);

    // Step 3 — Generate entity notes
    new Notice('Bible Import: Creating entity notes...');
    stats.peopleCreated = await generatePersonNotes(app, people, settings);
    stats.placesCreated = await generatePlaceNotes(app, places, settings);
    stats.topicsCreated = await generateTopicNotes(app, topics, settings);
    stats.eventsCreated = await generateEventNotes(app, events, settings);

    // Step 4 — Generate verse notes in batches
    new Notice('Bible Import: Creating verse notes...');
    stats.versesCreated = await generateVerseNotes(
      app, verses, entityIndex, linkIndex, xrefIndex, maIndex, mhIndex, settings, stats
    );

    // Step 5 — Write index files
    stats.endTime = new Date();
    if (settings.createIndexNote) {
      await writeUUIDRegistry(app, entityIndex, verses, settings);
    }
    await writeImportLog(app, stats, settings);

    new Notice(
      `Bible Import Complete: ${stats.versesCreated} verses, ` +
      `${stats.peopleCreated} people, ${stats.placesCreated} places, ` +
      `${stats.topicsCreated} topics, ${stats.eventsCreated} events` +
      (stats.errors.length ? ` (${stats.errors.length} errors)` : '')
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    stats.errors.push(`Fatal: ${msg}`);
    new Notice(`Bible Import FAILED: ${msg}`);
    console.error('Bible Import error:', err);
    stats.endTime = new Date();
    await writeImportLog(app, stats, settings);
  }
}

/**
 * Import only verses (skip entity note creation).
 */
export async function runVerseOnlyImport(app: App, settings: BiblePluginSettings): Promise<void> {
  const stats = newStats();

  try {
    new Notice('Bible Import: Loading verse data...');
    const verses = await loadCSVFile<VerseRow>(app, settings, 'verses.csv', parseVerseRow);
    const entityLinks = await loadCSVFile<VerseEntityRow>(app, settings, 'verse_entities.csv', identity);
    const crossRefs = await loadCSVFile<CrossRefRow>(app, settings, 'cross_references.csv', identity);
    const macarthurRows = await loadCSVFile<CommentaryRow>(app, settings, 'commentary_macarthur.csv', identity);
    const henryRows = await loadCSVFile<CommentaryRow>(app, settings, 'commentary_henry.csv', identity);
    const people = await loadCSVFile<PersonRow>(app, settings, 'people.csv', identity);
    const places = await loadCSVFile<PlaceRow>(app, settings, 'places.csv', identity);
    const topics = await loadCSVFile<TopicRow>(app, settings, 'topics.csv', identity);
    const events = await loadCSVFile<EventRow>(app, settings, 'events.csv', identity);

    const entityIndex = buildEntityIndex(people, places, topics, events, settings);
    const linkIndex = buildLinkIndex(entityLinks);
    const xrefIndex = buildXrefIndex(crossRefs);
    const maIndex = buildCommentaryIndex(macarthurRows);
    const mhIndex = buildCommentaryIndex(henryRows);

    new Notice('Bible Import: Creating verse notes...');
    stats.versesCreated = await generateVerseNotes(
      app, verses, entityIndex, linkIndex, xrefIndex, maIndex, mhIndex, settings, stats
    );
    stats.endTime = new Date();
    await writeImportLog(app, stats, settings);

    new Notice(`Bible Verse Import Complete: ${stats.versesCreated} verses`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    new Notice(`Bible Import FAILED: ${msg}`);
    console.error('Bible Import error:', err);
  }
}

/**
 * Import only entity notes (people, places, topics, events).
 */
export async function runEntityImport(app: App, settings: BiblePluginSettings): Promise<void> {
  const stats = newStats();

  try {
    new Notice('Bible Import: Loading entity data...');
    const people = await loadCSVFile<PersonRow>(app, settings, 'people.csv', identity);
    const places = await loadCSVFile<PlaceRow>(app, settings, 'places.csv', identity);
    const topics = await loadCSVFile<TopicRow>(app, settings, 'topics.csv', identity);
    const events = await loadCSVFile<EventRow>(app, settings, 'events.csv', identity);

    stats.peopleCreated = await generatePersonNotes(app, people, settings);
    stats.placesCreated = await generatePlaceNotes(app, places, settings);
    stats.topicsCreated = await generateTopicNotes(app, topics, settings);
    stats.eventsCreated = await generateEventNotes(app, events, settings);
    stats.endTime = new Date();

    new Notice(
      `Entity Import Complete: ${stats.peopleCreated} people, ${stats.placesCreated} places, ` +
      `${stats.topicsCreated} topics, ${stats.eventsCreated} events`
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    new Notice(`Bible Import FAILED: ${msg}`);
    console.error('Bible Import error:', err);
  }
}

// ---------------------------------------------------------------------------
// CSV Loading
// ---------------------------------------------------------------------------

async function loadCSVFile<T>(
  app: App,
  settings: BiblePluginSettings,
  filename: string,
  transform: (row: Record<string, string>) => T,
): Promise<T[]> {
  const path = normalizePath(`${settings.dataFolder}/${filename}`);
  const file = app.vault.getAbstractFileByPath(path);

  if (!file || !(file instanceof TFile)) {
    // File doesn't exist — return empty (not all CSVs are required)
    console.log(`Bible Import: ${filename} not found at ${path}, skipping.`);
    return [];
  }

  const text = await app.vault.read(file);
  const rows = parseCSV(text);
  return rows.map(transform);
}

function parseVerseRow(row: Record<string, string>): VerseRow {
  return {
    book_number: parseInt(row.book_number, 10) || 0,
    book_name: row.book_name || '',
    book_abbr: row.book_abbr || '',
    chapter: parseInt(row.chapter, 10) || 0,
    verse: parseInt(row.verse, 10) || 0,
    text: row.text || '',
  };
}

function identity<T>(row: Record<string, string>): T {
  return row as unknown as T;
}

// ---------------------------------------------------------------------------
// Index Building
// ---------------------------------------------------------------------------

function buildEntityIndex(
  people: PersonRow[],
  places: PlaceRow[],
  topics: TopicRow[],
  events: EventRow[],
  settings: BiblePluginSettings,
): EntityIndex {
  const index: EntityIndex = new Map();

  for (const p of people) {
    const fname = entityFilename(p.person_id, p.name);
    index.set(p.person_id, {
      id: p.person_id,
      name: p.name,
      type: 'person',
      description: p.description || '',
      folder: settings.peopleFolder,
      filename: fname,
    });
  }

  for (const p of places) {
    const fname = entityFilename(p.place_id, p.name);
    index.set(p.place_id, {
      id: p.place_id,
      name: p.name,
      type: 'place',
      description: p.description || '',
      folder: settings.placesFolder,
      filename: fname,
    });
  }

  for (const t of topics) {
    const fname = entityFilename(t.topic_id, t.topic_name);
    index.set(t.topic_id, {
      id: t.topic_id,
      name: t.topic_name,
      type: 'topic',
      description: t.description || '',
      folder: settings.topicsFolder,
      filename: fname,
    });
  }

  for (const e of events) {
    const fname = entityFilename(e.event_id, e.label);
    index.set(e.event_id, {
      id: e.event_id,
      name: e.label,
      type: 'event',
      description: e.description || '',
      folder: settings.eventsFolder,
      filename: fname,
    });
  }

  return index;
}

function buildLinkIndex(links: VerseEntityRow[]): LinkIndex {
  const index: LinkIndex = new Map();
  for (const link of links) {
    const key = link.verse_ref;
    if (!index.has(key)) index.set(key, []);
    index.get(key)!.push(link);
  }
  return index;
}

function buildXrefIndex(xrefs: CrossRefRow[]): XrefIndex {
  const index: XrefIndex = new Map();
  for (const xref of xrefs) {
    const key = xref.from_ref;
    if (!index.has(key)) index.set(key, []);
    index.get(key)!.push(xref);
  }
  return index;
}

function buildCommentaryIndex(rows: CommentaryRow[]): CommentaryIndex {
  const index: CommentaryIndex = new Map();
  for (const row of rows) {
    index.set(row.verse_ref, row);
  }
  return index;
}

// ---------------------------------------------------------------------------
// Note Generation
// ---------------------------------------------------------------------------

async function generateVerseNotes(
  app: App,
  verses: VerseRow[],
  entityIndex: EntityIndex,
  linkIndex: LinkIndex,
  xrefIndex: XrefIndex,
  maIndex: CommentaryIndex,
  mhIndex: CommentaryIndex,
  settings: BiblePluginSettings,
  stats: ImportStats,
): Promise<number> {
  let created = 0;

  for (let i = 0; i < verses.length; i += settings.batchSize) {
    const batch = verses.slice(i, i + settings.batchSize);

    for (const verse of batch) {
      try {
        const uuid = generateVerseUUID(verse.book_number, verse.chapter, verse.verse);
        const abbr = verse.book_abbr || '';
        const verseRef = `${abbr}.${verse.chapter}.${verse.verse}`;

        // Resolve linked entities for this verse
        const links = linkIndex.get(verseRef) || [];
        const people: EntityInfo[] = [];
        const places: EntityInfo[] = [];
        const topics: EntityInfo[] = [];
        const events: EntityInfo[] = [];

        for (const link of links) {
          const entity = entityIndex.get(link.entity_id);
          if (!entity) continue;
          switch (entity.type) {
            case 'person': people.push(entity); break;
            case 'place': places.push(entity); break;
            case 'topic': topics.push(entity); break;
            case 'event': events.push(entity); break;
          }
        }

        // Resolve cross-references
        const xrefRows = xrefIndex.get(verseRef) || [];
        const crossRefs: ResolvedXref[] = xrefRows.map(xr => ({
          targetUUID: '',
          targetRef: xr.to_ref,
          targetPath: '',
          targetDisplay: '',
          relationship: xr.relationship || '',
          note: xr.note || '',
        }));

        // Commentary
        const macarthur = maIndex.get(verseRef) || null;
        const henry = mhIndex.get(verseRef) || null;

        const renderData: VerseRenderData = {
          verse, uuid, people, places, topics, events,
          crossRefs, macarthur, henry, settings,
        };

        const content = renderVerseNote(renderData);
        const notePath = normalizePath(
          getVersePath(verse.book_number, verse.book_name, verse.chapter, verse.verse, settings.verseFolder)
        );

        await createNoteIfNeeded(app, notePath, content, settings.overwriteExisting);
        created++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        stats.errors.push(`Verse ${verse.book_name} ${verse.chapter}:${verse.verse}: ${msg}`);
      }
    }

    // Yield between batches so Obsidian UI stays responsive
    if (i + settings.batchSize < verses.length) {
      new Notice(`Bible Import: ${Math.min(i + settings.batchSize, verses.length)}/${verses.length} verses...`);
      await sleep(10);
    }
  }

  return created;
}

async function generatePersonNotes(app: App, people: PersonRow[], settings: BiblePluginSettings): Promise<number> {
  let created = 0;
  for (const person of people) {
    const fname = entityFilename(person.person_id, person.name);
    const path = normalizePath(`${settings.peopleFolder}/${fname}`);
    const content = renderPersonNote(person, settings);
    await createNoteIfNeeded(app, path, content, settings.overwriteExisting);
    created++;
  }
  return created;
}

async function generatePlaceNotes(app: App, places: PlaceRow[], settings: BiblePluginSettings): Promise<number> {
  let created = 0;
  for (const place of places) {
    const fname = entityFilename(place.place_id, place.name);
    const path = normalizePath(`${settings.placesFolder}/${fname}`);
    const content = renderPlaceNote(place, settings);
    await createNoteIfNeeded(app, path, content, settings.overwriteExisting);
    created++;
  }
  return created;
}

async function generateTopicNotes(app: App, topics: TopicRow[], settings: BiblePluginSettings): Promise<number> {
  let created = 0;
  for (const topic of topics) {
    const fname = entityFilename(topic.topic_id, topic.topic_name);
    const path = normalizePath(`${settings.topicsFolder}/${fname}`);
    const content = renderTopicNote(topic, settings);
    await createNoteIfNeeded(app, path, content, settings.overwriteExisting);
    created++;
  }
  return created;
}

async function generateEventNotes(app: App, events: EventRow[], settings: BiblePluginSettings): Promise<number> {
  let created = 0;
  for (const event of events) {
    const fname = entityFilename(event.event_id, event.label);
    const path = normalizePath(`${settings.eventsFolder}/${fname}`);
    const content = renderEventNote(event, settings);
    await createNoteIfNeeded(app, path, content, settings.overwriteExisting);
    created++;
  }
  return created;
}

// ---------------------------------------------------------------------------
// File utilities
// ---------------------------------------------------------------------------

async function createNoteIfNeeded(
  app: App,
  path: string,
  content: string,
  overwrite: boolean,
): Promise<void> {
  const existing = app.vault.getAbstractFileByPath(path);

  if (existing instanceof TFile) {
    if (overwrite) {
      await app.vault.modify(existing, content);
    }
    return; // skip if not overwriting
  }

  // Ensure parent folder exists
  const parentPath = path.substring(0, path.lastIndexOf('/'));
  if (parentPath) {
    await ensureFolderExists(app, parentPath);
  }

  await app.vault.create(path, content);
}

async function ensureFolderExists(app: App, folderPath: string): Promise<void> {
  const normalized = normalizePath(folderPath);
  const existing = app.vault.getAbstractFileByPath(normalized);
  if (existing instanceof TFolder) return;

  // Recursively create parent folders
  const parts = normalized.split('/');
  let current = '';
  for (const part of parts) {
    current = current ? `${current}/${part}` : part;
    const folder = app.vault.getAbstractFileByPath(current);
    if (!folder) {
      await app.vault.createFolder(current);
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Index / Log files
// ---------------------------------------------------------------------------

async function writeUUIDRegistry(
  app: App,
  entityIndex: EntityIndex,
  verses: VerseRow[],
  settings: BiblePluginSettings,
): Promise<void> {
  const lines: string[] = [];
  lines.push('---');
  lines.push('tags: [bible, index, uuid-registry]');
  lines.push('---');
  lines.push('');
  lines.push('# UUID Registry');
  lines.push('');
  lines.push('Master lookup of all UUIDs generated by the Bible Study Plugin.');
  lines.push('');
  lines.push('## Entity UUIDs');
  lines.push('');
  lines.push('| UUID | Type | Name |');
  lines.push('|------|------|------|');
  for (const [id, entity] of entityIndex) {
    lines.push(`| ${id} | ${entity.type} | [[${entity.folder}/${entity.filename}\\|${entity.name}]] |`);
  }
  lines.push('');
  lines.push('## Verse UUIDs');
  lines.push('');
  lines.push('```dataview');
  lines.push('TABLE uuid, reference, book');
  lines.push(`FROM "${settings.verseFolder}"`);
  lines.push('SORT uuid ASC');
  lines.push('LIMIT 100');
  lines.push('```');
  lines.push('');
  lines.push(`*Total verses: ${verses.length} | Total entities: ${entityIndex.size}*`);
  lines.push('');

  const path = normalizePath(`${settings.indexFolder}/UUID_Registry.md`);
  await createNoteIfNeeded(app, path, lines.join('\n'), true);
}

async function writeImportLog(
  app: App,
  stats: ImportStats,
  settings: BiblePluginSettings,
): Promise<void> {
  const duration = stats.endTime
    ? ((stats.endTime.getTime() - stats.startTime.getTime()) / 1000).toFixed(1)
    : '?';

  const lines: string[] = [];
  lines.push('---');
  lines.push('tags: [bible, index, import-log]');
  lines.push('---');
  lines.push('');
  lines.push('# Import Log');
  lines.push('');
  lines.push(`**Last import:** ${stats.startTime.toISOString()}`);
  lines.push(`**Duration:** ${duration}s`);
  lines.push('');
  lines.push('## Counts');
  lines.push('');
  lines.push(`| Category | Count |`);
  lines.push(`|----------|-------|`);
  lines.push(`| Verses | ${stats.versesCreated} |`);
  lines.push(`| People | ${stats.peopleCreated} |`);
  lines.push(`| Places | ${stats.placesCreated} |`);
  lines.push(`| Topics | ${stats.topicsCreated} |`);
  lines.push(`| Events | ${stats.eventsCreated} |`);
  lines.push('');

  if (stats.errors.length > 0) {
    lines.push('## Errors');
    lines.push('');
    for (const err of stats.errors.slice(0, 100)) {
      lines.push(`- ${err}`);
    }
    if (stats.errors.length > 100) {
      lines.push(`- ... and ${stats.errors.length - 100} more`);
    }
    lines.push('');
  }

  lines.push(`*Generated by Bible Study Plugin*`);
  lines.push('');

  const path = normalizePath(`${settings.indexFolder}/Import_Log.md`);
  await createNoteIfNeeded(app, path, lines.join('\n'), true);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function newStats(): ImportStats {
  return {
    versesCreated: 0,
    peopleCreated: 0,
    placesCreated: 0,
    topicsCreated: 0,
    eventsCreated: 0,
    crossRefsLinked: 0,
    errors: [],
    startTime: new Date(),
  };
}
